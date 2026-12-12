import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Mic, MicOff, SkipForward, Turtle, Volume2 } from 'lucide-react';
import { ScreenId } from '../../types/app';
import { useAppStore } from '../../store/useAppStore';
import { ENGLISH_SPEAK_ITEMS, EnglishSpeakItem, EnglishTheme } from '../../data/englishData';
import { GameShell } from './GameShell';
import { soundEngine } from '../../services/soundEngine';
import {
  generateAdaptiveEnglishBatch,
  getActiveGeminiKeys,
} from '../../services/geminiService';
import {
  PronunciationWordMatch,
  SpeakAlongSession,
  isSpeechRecognitionSupported,
  speakEn,
  speakVi,
  startPronunciationCheck,
  stopSpeaking,
} from '../../services/voiceEngine';

interface EnglishGameProps {
  onNavigate: (screen: ScreenId) => void;
}

const THEME_FILTERS: Array<{ id: 'all' | EnglishTheme; label: string }> = [
  { id: 'all', label: '✨ Tất cả' },
  { id: 'princess', label: '👑 Công chúa' },
  { id: 'animals', label: '🐰 Con vật' },
  { id: 'food', label: '🍓 Món ngon & Màu' },
  { id: 'chat', label: '💬 Giao tiếp' },
];

export const EnglishGame: React.FC<EnglishGameProps> = ({ onNavigate }) => {
  const { state, recordAttempt, addReward, setLearningLevel } = useAppStore();
  const savedLevel = state.learningLevels.english === 2 ? 2 : 1;
  const totalSteps = 5;

  const [level, setLevel] = useState<1 | 2>(savedLevel);
  const [themeFilter, setThemeFilter] = useState<'all' | EnglishTheme>('all');
  const [step, setStep] = useState(0);
  const [roundFinished, setRoundFinished] = useState(false);
  const [roundStars, setRoundStars] = useState(0);
  const [roundGems, setRoundGems] = useState(0);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const aiQueueRef = useRef<EnglishSpeakItem[]>([]);
  const aiFetchingRef = useRef(false);
  const [isAiItem, setIsAiItem] = useState(false);

  const pickNextItem = useCallback(
    (lv: 1 | 2, theme: 'all' | EnglishTheme, excludeId?: string): EnglishSpeakItem => {
      // Check adaptive AI queue first if matching level & theme
      const aiIdx = aiQueueRef.current.findIndex(
        (item) => item.level === lv && (theme === 'all' || item.theme === theme)
      );
      if (aiIdx !== -1) {
        const [aiItem] = aiQueueRef.current.splice(aiIdx, 1);
        seenIdsRef.current.add(aiItem.id);
        setIsAiItem(true);
        return aiItem;
      }

      setIsAiItem(false);
      const pool = ENGLISH_SPEAK_ITEMS.filter(
        (item) => item.level === lv && (theme === 'all' || item.theme === theme)
      );
      let unseen = pool.filter((item) => !seenIdsRef.current.has(item.id) && item.id !== excludeId);
      if (unseen.length === 0) {
        seenIdsRef.current.clear();
        unseen = pool.filter((item) => item.id !== excludeId);
        if (unseen.length === 0) unseen = pool;
      }
      const picked = unseen[Math.floor(Math.random() * unseen.length)];
      seenIdsRef.current.add(picked.id);
      return picked;
    },
    []
  );

  const [currentItem, setCurrentItem] = useState<EnglishSpeakItem>(() =>
    pickNextItem(savedLevel, 'all')
  );
  const [listening, setListening] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [locked, setLocked] = useState(false);
  const [wordMatches, setWordMatches] = useState<PronunciationWordMatch[] | null>(null);
  const [heardText, setHeardText] = useState<string | null>(null);
  const [micUnsupported, setMicUnsupported] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'try'; message: string } | null>(
    null
  );

  const sessionRef = useRef<SpeakAlongSession | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const speechSupported = isSpeechRecognitionSupported();

  const poolCount = useMemo(
    () =>
      ENGLISH_SPEAK_ITEMS.filter(
        (i) => i.level === level && (themeFilter === 'all' || i.theme === themeFilter)
      ).length,
    [level, themeFilter]
  );

  useEffect(() => {
    return () => {
      sessionRef.current?.stop();
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      stopSpeaking();
    };
  }, []);

  const playModel = useCallback((item: EnglishSpeakItem, slow = false) => {
    speakEn(item.text, slow);
  }, []);

  const handleSwitchWord = () => {
    if (locked) return;
    sessionRef.current?.stop();
    stopSpeaking();
    soundEngine.playTap();
    setListening(false);
    setMicVolume(0);
    setWordMatches(null);
    setHeardText(null);
    setFeedback(null);
    setCurrentItem((prev) => pickNextItem(level, themeFilter, prev.id));
  };

  useEffect(() => {
    if (!roundFinished) {
      playModel(currentItem, false);
    }
  }, [currentItem, roundFinished, playModel]);

  // Background non-blocking Gemini 3.8 Flash prefetch based on recent attempts
  useEffect(() => {
    const apiKeys = getActiveGeminiKeys(
      state.settings.aiApiKeysOverride,
      state.settings.aiApiKeyOverride
    );
    if (!state.settings.aiEnabled || apiKeys.length === 0 || aiFetchingRef.current) return;
    const queuedForCurrent = aiQueueRef.current.filter(
      (i) => i.level === level && (themeFilter === 'all' || i.theme === themeFilter)
    ).length;
    if (queuedForCurrent >= 2) return;

    aiFetchingRef.current = true;
    const existing = [
      ...ENGLISH_SPEAK_ITEMS.map((i) => i.text),
      ...aiQueueRef.current.map((i) => i.text),
    ];
    generateAdaptiveEnglishBatch(
      level,
      themeFilter,
      state.recentAttempts,
      existing,
      apiKeys,
      state.settings.aiModel
    )
      .then((items) => {
        if (items.length > 0) {
          aiQueueRef.current = [...aiQueueRef.current, ...items].slice(0, 12);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        aiFetchingRef.current = false;
      });
  }, [
    level,
    themeFilter,
    step,
    state.settings.aiEnabled,
    state.settings.aiApiKeysOverride,
    state.settings.aiApiKeyOverride,
    state.settings.aiModel,
    state.recentAttempts,
  ]);

  const startRound = (nextLevel: 1 | 2, nextTheme: 'all' | EnglishTheme = themeFilter) => {
    sessionRef.current?.stop();
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    setListening(false);
    setMicVolume(0);
    setLevel(nextLevel);
    setThemeFilter(nextTheme);
    setLearningLevel('english', nextLevel);
    setStep(0);
    setRoundFinished(false);
    setRoundStars(0);
    setRoundGems(0);
    setLocked(false);
    setWordMatches(null);
    setHeardText(null);
    setFeedback(null);
    setCurrentItem(pickNextItem(nextLevel, nextTheme));
  };

  const advanceOrFinish = (starsEarned: number, gemsEarned: number) => {
    setRoundStars((s) => s + starsEarned);
    setRoundGems((g) => g + gemsEarned);

    if (step + 1 >= totalSteps) {
      const bonusS = 2;
      const bonusG = 3;
      addReward(starsEarned + bonusS, gemsEarned + bonusG, 'english');
      setRoundStars((s) => s + bonusS);
      setRoundGems((g) => g + bonusG);
      soundEngine.playVictory();
      confetti({ particleCount: 75, spread: 75, origin: { y: 0.6 } });
      if (level === 1) {
        setLearningLevel('english', 2);
      }
      setRoundFinished(true);
    } else {
      addReward(starsEarned, gemsEarned, 'english');
      setStep((s) => s + 1);
      setLocked(false);
      setWordMatches(null);
      setHeardText(null);
      setFeedback(null);
      setCurrentItem((prev) => pickNextItem(level, themeFilter, prev.id));
    }
  };

  const handleStartMic = () => {
    if (locked || listening) return;
    stopSpeaking();
    soundEngine.unlockAudio();
    soundEngine.playTap();
    setListening(true);
    setFeedback(null);
    setWordMatches(null);
    setHeardText(null);

    let cancelledBeforeStart = false;
    const startTimer = window.setTimeout(() => {
      if (cancelledBeforeStart) return;
      sessionRef.current = startPronunciationCheck(
        currentItem.text,
        currentItem.phoneticAliases,
        (lvl) => setMicVolume(lvl),
        (res) => {
          setListening(false);
          setMicVolume(0);

          if (res.unsupportedOrDenied) {
            setMicUnsupported(true);
            setFeedback({
              type: 'try',
              message:
                'Trình duyệt chưa cấp quyền Micro hoặc chưa hỗ trợ chấm phát âm. Ba mẹ hãy mở app trên Chrome và cho phép Micro nhé!',
            });
            return;
          }

          setWordMatches(res.wordMatches);
          setHeardText(res.heardTranscript || null);

          if (res.passed) {
            setLocked(true);
            recordAttempt('english', true, currentItem.text, level);
            soundEngine.playCorrect();

            const isSuper = res.scorePct >= 80;
            const starsEarned = isSuper ? 3 : 2;
            const gemsEarned = isSuper ? 2 : 1;

            if (isSuper) {
              confetti({ particleCount: 40, spread: 55, origin: { y: 0.65 } });
            }

            setFeedback({
              type: 'success',
              message: isSuper
                ? `Xuất sắc quá Bé Bông ơi! "${currentItem.text}" (${currentItem.viMeaning}) siêu chuẩn! +${starsEarned} ⭐`
                : `Giỏi lắm! Bông đọc "${currentItem.text}" (${currentItem.viMeaning}) rất tốt rồi! +${starsEarned} ⭐`,
            });

            let moved = false;
            const proceed = () => {
              if (moved) return;
              moved = true;
              if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
              advanceOrFinish(starsEarned, gemsEarned);
            };

            // Safety fallback in case SpeechSynthesis callbacks don't fire
            advanceTimerRef.current = window.setTimeout(proceed, 8500);

            // Speak explicit confirmation + Vietnamese meaning + English answer (helps improve even on lenient pass)
            speakVi(
              isSuper
                ? `Xuất sắc quá Bé Bông ơi! ${currentItem.viMeaning}, tiếng Anh là`
                : `Giỏi lắm Bé Bông! Bông nghe lại để nói tròn vành hơn nữa nhé`,
              0.98,
              () => {
                speakEn(currentItem.text, false, () => {
                  advanceTimerRef.current = window.setTimeout(proceed, 450);
                });
              }
            );
          } else {
            recordAttempt('english', false, currentItem.text, level);
            soundEngine.playWrong();
            if (res.speechError === 'audio-capture') {
              speakVi('Chưa mở được Micro trên máy, ba mẹ kiểm tra quyền Micro giúp bé nhé!');
              setFeedback({
                type: 'try',
                message:
                  'Chưa mở được Micro trên máy (có thể trình duyệt chưa được cấp quyền Micro hoặc app khác đang dùng Mic).',
              });
            } else if (res.speechError === 'network') {
              speakVi('Mạng hơi yếu nên chưa nhận diện được giọng nói, mình thử lại nhé!');
              setFeedback({
                type: 'try',
                message: 'Cần kết nối Wi-Fi ổn định để nhận diện giọng nói tiếng Anh nhé!',
              });
            } else if (res.noSpeechDetected) {
              speakVi('Thỏ chưa nghe rõ, Bé Bông nói to hơn một chút nhé!');
              setFeedback({
                type: 'try',
                message: 'Thỏ chưa nghe thấy tiếng Bé Bông. Bông bấm Micro và nói to hơn một chút nhé!',
              });
            } else {
              speakVi('Gần đúng rồi! Bông nghe chậm lại một chút rồi đọc lại nhé!', 0.98, () => {
                speakEn(currentItem.text, true);
              });
              setFeedback({
                type: 'try',
                message: 'Gần đúng rồi! Bông nghe chậm lại câu mẫu rồi đọc lại nhé!',
              });
            }
          }
        }
      );
    }, 140);

    sessionRef.current = {
      stop: () => {
        cancelledBeforeStart = true;
        window.clearTimeout(startTimer);
        setListening(false);
        setMicVolume(0);
      },
    };
  };

  return (
    <GameShell
      title="Đọc Tiếng Anh Chuẩn"
      emoji="🎤"
      accentGradient="from-violet-100 via-purple-100 to-fuchsia-100"
      currentStep={step}
      totalSteps={totalSteps}
      roundFinished={roundFinished}
      roundStars={roundStars}
      roundGems={roundGems}
      feedbackBanner={feedback}
      onPlayAgain={() => startRound(level === 1 && roundFinished ? 2 : level, themeFilter)}
      onNavigate={onNavigate}
      headerExtra={
        <span className="rounded-2xl bg-white/90 px-3 py-1.5 text-xs font-black text-purple-700 shadow-sm">
          📚 {poolCount} bài ({ENGLISH_SPEAK_ITEMS.length} tổng)
        </span>
      }
    >
      {/* Level Selector Pills */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        {[
          { lv: 1 as const, label: '🌟 Cấp 1: Đọc Từ Ngắn (48 từ)' },
          { lv: 2 as const, label: '💬 Cấp 2: Đọc Câu Ngắn (44 câu)' },
        ].map((pill) => (
          <button
            key={pill.lv}
            type="button"
            onClick={() => {
              soundEngine.playTap();
              startRound(pill.lv, themeFilter);
            }}
            className={`toy-btn rounded-2xl px-4 py-2 text-sm font-black transition-all ${
              level === pill.lv
                ? 'bg-purple-500 text-white shadow-toy-sm'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Theme Filter Pills */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-1.5">
        {THEME_FILTERS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              soundEngine.playTap();
              startRound(level, t.id);
            }}
            className={`rounded-full px-3 py-1 text-xs font-black transition-all ${
              themeFilter === t.id
                ? 'bg-pink-500 text-white shadow-sm'
                : 'bg-purple-50/80 text-purple-700 hover:bg-purple-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-5 text-center">
        {/* Prompt Card */}
        <div
          className={`relative flex w-full max-w-xl flex-col items-center rounded-3xl border-4 border-white bg-gradient-to-br ${currentItem.cardGradient} p-6 shadow-sm`}
        >
          {isAiItem && (
            <span className="mb-1 rounded-full bg-white/90 px-3 py-0.5 text-[11px] font-black text-purple-600 shadow-sm">
              ✨ Đề AI tạo riêng cho Bông
            </span>
          )}
          <span className="text-7xl">{currentItem.emoji}</span>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-2xl font-black md:text-4xl">
            {wordMatches
              ? wordMatches.map((wm, idx) => (
                  <span
                    key={idx}
                    className={`rounded-xl px-2 py-0.5 ${
                      wm.matched
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-600 underline decoration-wavy'
                    }`}
                  >
                    {wm.word}
                  </span>
                ))
              : <span className="text-purple-950">“{currentItem.text}”</span>}
          </div>

          <p className="mt-1.5 text-sm font-bold text-purple-700">{currentItem.viMeaning}</p>

          {heardText && (
            <div className="mt-2 rounded-full bg-white/85 px-3.5 py-1 text-xs font-extrabold text-slate-600">
              👂 Máy nghe được: <span className="text-purple-700">“{heardText}”</span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => playModel(currentItem, false)}
              className="toy-btn flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-purple-700 shadow-sm"
            >
              <Volume2 className="h-5 w-5" />
              <span>Nghe Mẫu</span>
            </button>
            <button
              type="button"
              onClick={() => playModel(currentItem, true)}
              className="toy-btn flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-2.5 text-sm font-black text-sky-700 shadow-sm"
            >
              <Turtle className="h-5 w-5" />
              <span>Nghe Chậm</span>
            </button>
            <button
              type="button"
              onClick={handleSwitchWord}
              disabled={locked}
              className="toy-btn flex items-center gap-2 rounded-2xl bg-amber-100 px-4 py-2.5 text-sm font-black text-amber-800 shadow-sm disabled:opacity-50"
            >
              <SkipForward className="h-4 w-4" />
              <span>Đổi Từ Khác</span>
            </button>
          </div>
        </div>

        {/* Strict Pronunciation Mic Control */}
        {!speechSupported || micUnsupported ? (
          <div className="max-w-lg rounded-3xl border-2 border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900">
            ⚠️ Chức năng chấm phát âm cần dùng trình duyệt <strong>Google Chrome</strong> (trên máy tính bảng Android, điện thoại hoặc laptop) và bấm <strong>Cho phép Micro</strong>.
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={listening ? () => sessionRef.current?.stop() : handleStartMic}
              className={`toy-btn flex items-center gap-3 rounded-full px-8 py-4 text-lg font-black text-white shadow-toy ${
                listening
                  ? 'animate-pulse bg-gradient-to-r from-rose-500 to-pink-500'
                  : 'bg-gradient-to-r from-purple-500 to-pink-500'
              }`}
            >
              {listening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
              <span>{listening ? 'Đang Chấm Phát Âm...' : 'Bấm Micro & Đọc Lại'}</span>
            </button>

            {listening && (
              <div className="flex h-10 items-end gap-1.5">
                {[0.5, 0.9, 1.2, 1.0, 0.7, 1.1, 0.6].map((mult, idx) => {
                  const h = Math.max(8, Math.min(40, Math.round(10 + micVolume * 34 * mult)));
                  const colors = [
                    'bg-pink-400',
                    'bg-rose-400',
                    'bg-amber-400',
                    'bg-emerald-400',
                    'bg-sky-400',
                    'bg-purple-400',
                    'bg-fuchsia-400',
                  ];
                  return (
                    <span
                      key={idx}
                      className={`w-3 rounded-full transition-all duration-75 ${colors[idx]}`}
                      style={{ height: `${h}px` }}
                    />
                  );
                })}
              </div>
            )}

            <p className="text-xs font-extrabold text-purple-700/80">
              ⭐ Đọc đúng phát âm mới được cộng sao nha Bé Bông!
            </p>
          </div>
        )}
      </div>
    </GameShell>
  );
};
