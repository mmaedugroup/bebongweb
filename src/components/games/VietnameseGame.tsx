import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { BookOpen, Lightbulb, SkipForward, Volume2, X } from 'lucide-react';
import { ScreenId } from '../../types/app';
import { useAppStore } from '../../store/useAppStore';
import {
  PHONICS_SPEAK_MAP,
  VIETNAMESE_LETTERS,
  VIETNAMESE_SPELLING_WORDS,
  VIETNAMESE_TONES,
  VietnameseSpellingWord,
  VietnameseTone,
} from '../../data/vietnameseData';
import { GameShell } from './GameShell';
import {
  generateAdaptiveVietnameseBatch,
  getActiveGeminiKeys,
} from '../../services/geminiService';
import { soundEngine } from '../../services/soundEngine';
import { speakVi, stopSpeaking } from '../../services/voiceEngine';

interface VietnameseGameProps {
  onNavigate: (screen: ScreenId) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface SpellingChallenge {
  item: VietnameseSpellingWord;
  tilePool: string[];
}

export const VietnameseGame: React.FC<VietnameseGameProps> = ({ onNavigate }) => {
  const { state, recordAttempt, addReward, setLearningLevel } = useAppStore();
  const savedLevel =
    state.learningLevels.vietnamese >= 1 && state.learningLevels.vietnamese <= 3
      ? (state.learningLevels.vietnamese as 1 | 2 | 3)
      : 1;
  const totalSteps = 5;

  const [level, setLevel] = useState<1 | 2 | 3>(savedLevel);
  const [step, setStep] = useState(0);
  const [roundFinished, setRoundFinished] = useState(false);
  const [roundStars, setRoundStars] = useState(0);
  const [roundGems, setRoundGems] = useState(0);

  const seenIdsRef = useRef<Set<string>>(new Set());
  const aiQueueRef = useRef<VietnameseSpellingWord[]>([]);
  const aiFetchingRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const [isAiItem, setIsAiItem] = useState(false);

  const buildChallenge = useCallback(
    (lv: 1 | 2 | 3, excludeId?: string): SpellingChallenge => {
      const pool = VIETNAMESE_SPELLING_WORDS.filter((w) => w.level === lv);
      const aiIdx = aiQueueRef.current.findIndex((w) => w.level === lv);
      let item: VietnameseSpellingWord;
      if (aiIdx !== -1) {
        [item] = aiQueueRef.current.splice(aiIdx, 1);
        seenIdsRef.current.add(item.id);
        setIsAiItem(true);
      } else {
        setIsAiItem(false);
        let unseen = pool.filter((w) => !seenIdsRef.current.has(w.id) && w.id !== excludeId);
        if (unseen.length === 0) {
          seenIdsRef.current.clear();
          unseen = pool.filter((w) => w.id !== excludeId);
          if (unseen.length === 0) unseen = pool;
        }
        item = unseen[Math.floor(Math.random() * unseen.length)];
        seenIdsRef.current.add(item.id);
      }

      const allPartsInLevel = Array.from(new Set(pool.flatMap((w) => w.parts)));
      const distractors = shuffle(
        allPartsInLevel.filter((p) => !item.parts.includes(p))
      ).slice(0, 3);

      return {
        item,
        tilePool: shuffle([...item.parts, ...distractors]),
      };
    },
    []
  );

  const [challenge, setChallenge] = useState<SpellingChallenge>(() => buildChallenge(savedLevel));
  const [pickedPartIndices, setPickedPartIndices] = useState<number[]>([]);
  const [pickedTone, setPickedTone] = useState<VietnameseTone['id'] | null>(null);
  const [showHint, setShowHint] = useState(savedLevel === 1);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'try'; message: string } | null>(
    null
  );
  const [showAlphabetBoard, setShowAlphabetBoard] = useState(false);

  const levelCounts = useMemo(
    () => ({
      1: VIETNAMESE_SPELLING_WORDS.filter((w) => w.level === 1).length,
      2: VIETNAMESE_SPELLING_WORDS.filter((w) => w.level === 2).length,
      3: VIETNAMESE_SPELLING_WORDS.filter((w) => w.level === 3).length,
    }),
    []
  );

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      stopSpeaking();
    };
  }, []);

  const speakWordPrompt = useCallback((w: VietnameseSpellingWord) => {
    speakVi(`Bé Bông hãy ghép từ ${w.word}. ${w.spellingAudio}`);
  }, []);

  const handleSwitchWord = () => {
    if (locked) return;
    stopSpeaking();
    soundEngine.playTap();
    setPickedPartIndices([]);
    setPickedTone(null);
    setFeedback(null);
    setChallenge((prev) => buildChallenge(level, prev.item.id));
  };

  useEffect(() => {
    if (!roundFinished && !showAlphabetBoard) {
      speakWordPrompt(challenge.item);
    }
  }, [challenge.item, roundFinished, showAlphabetBoard, speakWordPrompt]);

  // Background non-blocking Gemini 3.8 Flash prefetch based on recent attempts
  useEffect(() => {
    const apiKeys = getActiveGeminiKeys(
      state.settings.aiApiKeysOverride,
      state.settings.aiApiKeyOverride
    );
    if (!state.settings.aiEnabled || apiKeys.length === 0 || aiFetchingRef.current) return;
    const queuedForLv = aiQueueRef.current.filter((w) => w.level === level).length;
    if (queuedForLv >= 2) return;

    aiFetchingRef.current = true;
    const existing = [
      ...VIETNAMESE_SPELLING_WORDS.map((w) => w.word),
      ...aiQueueRef.current.map((w) => w.word),
    ];
    generateAdaptiveVietnameseBatch(
      level,
      state.recentAttempts,
      existing,
      apiKeys,
      state.settings.aiModel
    )
      .then((words) => {
        if (words.length > 0) {
          aiQueueRef.current = [...aiQueueRef.current, ...words].slice(0, 12);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        aiFetchingRef.current = false;
      });
  }, [
    level,
    step,
    state.settings.aiEnabled,
    state.settings.aiApiKeysOverride,
    state.settings.aiApiKeyOverride,
    state.settings.aiModel,
    state.recentAttempts,
  ]);

  const startNewRound = (nextLevel: 1 | 2 | 3 = level) => {
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    setLevel(nextLevel);
    setLearningLevel('vietnamese', nextLevel);
    setStep(0);
    setRoundFinished(false);
    setRoundStars(0);
    setRoundGems(0);
    setPickedPartIndices([]);
    setPickedTone(null);
    setShowHint(nextLevel === 1);
    setLocked(false);
    setFeedback(null);
    setChallenge(buildChallenge(nextLevel));
  };

  const advanceOrFinish = (earnedStars: number, earnedGems: number) => {
    setRoundStars((s) => s + earnedStars);
    setRoundGems((g) => g + earnedGems);

    if (step + 1 >= totalSteps) {
      const bonusStars = 2;
      const bonusGems = 3;
      addReward(earnedStars + bonusStars, earnedGems + bonusGems, 'vietnamese');
      setRoundStars((s) => s + bonusStars);
      setRoundGems((g) => g + bonusGems);
      soundEngine.playVictory();
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
      if (level < 3) {
        setLearningLevel('vietnamese', level + 1);
      }
      setRoundFinished(true);
    } else {
      addReward(earnedStars, earnedGems, 'vietnamese');
      setStep((prev) => prev + 1);
      setPickedPartIndices([]);
      setPickedTone(null);
      setLocked(false);
      setFeedback(null);
      setChallenge((prev) => buildChallenge(level, prev.item.id));
    }
  };

  const validateAssembly = (partIndices: number[], toneId: VietnameseTone['id'] | null) => {
    const { item, tilePool } = challenge;
    const needsTone = Boolean(item.tone);
    if (partIndices.length < 2) return;
    if (needsTone && !toneId) return;

    const part0 = tilePool[partIndices[0]];
    const part1 = tilePool[partIndices[1]];
    const partsMatch = part0 === item.parts[0] && part1 === item.parts[1];
    const toneMatch = !needsTone || toneId === item.tone;

    if (partsMatch && toneMatch) {
      setLocked(true);
      recordAttempt('vietnamese', true, item.word, level);
      soundEngine.playCorrect();
      const earnedStars = level === 1 ? 2 : 3;

      setFeedback({
        type: 'success',
        message: `Bé Bông giỏi lắm, ghép đúng rồi! Từ ${item.word} (${item.meaning})! +${earnedStars} ⭐`,
      });

      let moved = false;
      const proceed = () => {
        if (moved) return;
        moved = true;
        if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
        advanceOrFinish(earnedStars, 1);
      };

      const successSpeech = `Bé Bông giỏi lắm, ghép đúng rồi! Đánh vần là: ${item.spellingAudio}`;
      const fallbackMs = Math.max(9500, successSpeech.length * 140);
      advanceTimerRef.current = window.setTimeout(proceed, fallbackMs);

      speakVi(
        successSpeech,
        0.95,
        () => {
          if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
          advanceTimerRef.current = window.setTimeout(proceed, 650);
        }
      );
    } else {
      recordAttempt('vietnamese', false, item.word, level);
      soundEngine.playWrong();
      speakVi('Chưa đúng thứ tự rồi, Bé Bông nghe lại và ghép lại nhé!');
      setFeedback({
        type: 'try',
        message: 'Chưa khớp rồi! Bông bấm nghe đánh vần rồi ghép lại từ đầu nhé!',
      });
      window.setTimeout(() => {
        setPickedPartIndices([]);
        setPickedTone(null);
      }, 900);
    }
  };

  const handleTapPartTile = (tileIndex: number) => {
    if (locked) return;
    soundEngine.unlockAudio();

    if (pickedPartIndices.includes(tileIndex)) {
      soundEngine.playTap();
      setPickedPartIndices((prev) => prev.filter((i) => i !== tileIndex));
      return;
    }

    if (pickedPartIndices.length >= 2) return;

    const partText = challenge.tilePool[tileIndex];
    soundEngine.playBubblePop();
    speakVi(PHONICS_SPEAK_MAP[partText] || partText.toLowerCase());

    const nextIndices = [...pickedPartIndices, tileIndex];
    setPickedPartIndices(nextIndices);
    validateAssembly(nextIndices, pickedTone);
  };

  const handleTapToneTile = (tone: VietnameseTone) => {
    if (locked || !challenge.item.tone) return;
    soundEngine.unlockAudio();
    soundEngine.playBubblePop();
    speakVi(tone.speakName);
    const nextTone = pickedTone === tone.id ? null : tone.id;
    setPickedTone(nextTone);
    validateAssembly(pickedPartIndices, nextTone);
  };

  const { item, tilePool } = challenge;
  const expectedToneObj = item.tone
    ? VIETNAMESE_TONES.find((t) => t.id === item.tone)
    : undefined;
  const pickedToneObj = pickedTone
    ? VIETNAMESE_TONES.find((t) => t.id === pickedTone)
    : undefined;

  return (
    <GameShell
      title="Ghép Từ Đánh Vần"
      emoji="🧩"
      accentGradient="from-rose-100 via-pink-100 to-fuchsia-100"
      currentStep={step}
      totalSteps={totalSteps}
      roundFinished={roundFinished}
      roundStars={roundStars}
      roundGems={roundGems}
      feedbackBanner={feedback}
      onPlayAgain={() => startNewRound(level < 3 && roundFinished ? ((level + 1) as 1 | 2 | 3) : level)}
      onNavigate={onNavigate}
      headerExtra={
        <div className="flex items-center gap-2">
          <span className="hidden rounded-2xl bg-white/90 px-3 py-2 text-xs font-black text-rose-700 shadow-sm sm:inline-block">
            📚 {VIETNAMESE_SPELLING_WORDS.length} từ đánh vần
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setShowAlphabetBoard(true);
            }}
            className="toy-btn flex items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2 text-xs font-black text-rose-600 shadow-sm sm:text-sm"
          >
            <BookOpen className="h-4 w-4" />
            <span>Bảng 29 Chữ</span>
          </button>
        </div>
      }
    >
      {/* 3 Level Pills */}
      <div className="mb-5 flex flex-wrap justify-center gap-2">
        {[
          { lv: 1 as const, label: `🌱 Cấp 1: Không Dấu (${levelCounts[1]})` },
          { lv: 2 as const, label: `🌸 Cấp 2: Có Dấu Thanh (${levelCounts[2]})` },
          { lv: 3 as const, label: `👑 Cấp 3: Ghép Vần (${levelCounts[3]})` },
        ].map((p) => (
          <button
            key={p.lv}
            type="button"
            onClick={() => {
              soundEngine.playTap();
              startNewRound(p.lv);
            }}
            className={`toy-btn rounded-2xl px-4 py-2 text-sm font-black transition-all ${
              level === p.lv
                ? 'bg-rose-500 text-white shadow-toy-sm'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-6">
        {/* Target Word Card */}
        <div className="flex flex-col items-center rounded-3xl border-2 border-pink-200 bg-pink-50/75 px-8 py-4 text-center">
          {isAiItem && (
            <span className="mb-1 rounded-full bg-white px-3 py-0.5 text-[11px] font-black text-rose-600 shadow-sm">
              ✨ Từ AI gợi ý riêng cho Bông
            </span>
          )}
          <span className="text-7xl">{item.emoji}</span>
          <h2 className="mt-2 text-2xl font-black text-rose-900">
            Đánh vần từ: <span className="text-rose-500">{item.word}</span>
          </h2>
          <p className="text-sm font-bold text-slate-600">{item.meaning}</p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => speakWordPrompt(item)}
              className="toy-btn inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-4 py-2 text-sm font-black text-white shadow-sm"
            >
              <Volume2 className="h-4 w-4" />
              <span>Nghe Đánh Vần</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setShowHint((h) => !h);
              }}
              className={`toy-btn inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-black shadow-sm ${
                showHint ? 'bg-amber-200 text-amber-900' : 'bg-white text-slate-600'
              }`}
            >
              <Lightbulb className="h-4 w-4" />
              <span>{showHint ? 'Đang bật gợi ý' : 'Bật gợi ý'}</span>
            </button>
            <button
              type="button"
              onClick={handleSwitchWord}
              disabled={locked}
              className="toy-btn inline-flex items-center gap-1 rounded-full bg-amber-100 px-3.5 py-2 text-xs font-black text-amber-800 shadow-sm disabled:opacity-50"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Đổi Từ Khác</span>
            </button>
          </div>
        </div>

        {/* Visual Phonics Equation Slots */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {/* Slot 1: Âm đầu */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[11px] font-extrabold text-slate-500">Âm đầu</span>
            <div
              className={`flex h-20 w-20 items-center justify-center rounded-3xl border-4 text-3xl font-black transition-all ${
                pickedPartIndices[0] !== undefined
                  ? 'border-pink-400 bg-pink-100 text-pink-800 shadow-sm'
                  : 'border-dashed border-pink-300 bg-pink-50/50 text-pink-300'
              }`}
            >
              {pickedPartIndices[0] !== undefined
                ? tilePool[pickedPartIndices[0]]
                : showHint
                ? item.parts[0].toLowerCase()
                : '?'}
            </div>
          </div>

          <span className="mt-4 text-2xl font-black text-pink-400">+</span>

          {/* Slot 2: Vần */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[11px] font-extrabold text-slate-500">Vần</span>
            <div
              className={`flex h-20 min-w-[5rem] px-3 items-center justify-center rounded-3xl border-4 text-3xl font-black transition-all ${
                pickedPartIndices[1] !== undefined
                  ? 'border-pink-400 bg-pink-100 text-pink-800 shadow-sm'
                  : 'border-dashed border-pink-300 bg-pink-50/50 text-pink-300'
              }`}
            >
              {pickedPartIndices[1] !== undefined
                ? tilePool[pickedPartIndices[1]]
                : showHint
                ? item.parts[1].toLowerCase()
                : '?'}
            </div>
          </div>

          {/* Slot 3: Dấu thanh (if word has tone) */}
          {item.tone && (
            <>
              <span className="mt-4 text-2xl font-black text-purple-400">+</span>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[11px] font-extrabold text-purple-600">Dấu thanh</span>
                <div
                  className={`flex h-20 w-20 flex-col items-center justify-center rounded-3xl border-4 font-black transition-all ${
                    pickedToneObj
                      ? 'border-purple-400 bg-purple-100 text-purple-800 shadow-sm'
                      : 'border-dashed border-purple-300 bg-purple-50/50 text-purple-300'
                  }`}
                >
                  <span className="text-3xl leading-none">
                    {pickedToneObj
                      ? pickedToneObj.symbol
                      : showHint
                      ? expectedToneObj?.symbol
                      : '?'}
                  </span>
                  {(pickedToneObj || (showHint && expectedToneObj)) && (
                    <span className="mt-1 text-[10px] font-extrabold">
                      {pickedToneObj?.name || expectedToneObj?.name}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}

          <span className="mt-4 text-2xl font-black text-slate-400">=</span>

          {/* Result Badge */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[11px] font-extrabold text-emerald-600">Từ hoàn chỉnh</span>
            <div
              className={`flex h-20 min-w-[6rem] items-center justify-center rounded-3xl border-4 px-4 text-3xl font-black ${
                locked
                  ? 'border-emerald-400 bg-emerald-100 text-emerald-700 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-300'
              }`}
            >
              {locked ? item.word : '...'}
            </div>
          </div>
        </div>

        {/* Letter & Rhyme Tile Pool */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-black uppercase tracking-wide text-rose-600">
            1. Chạm ghép Âm đầu &amp; Vần:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {tilePool.map((part, idx) => {
              const used = pickedPartIndices.includes(idx);
              return (
                <button
                  key={`${part}-${idx}`}
                  type="button"
                  onClick={() => handleTapPartTile(idx)}
                  className={`toy-btn flex h-16 min-w-[4.5rem] items-center justify-center rounded-2xl border-2 px-4 text-2xl font-black shadow-toy-sm md:h-20 md:text-3xl ${
                    used
                      ? 'border-pink-300 bg-pink-200/60 text-pink-400'
                      : 'border-white bg-gradient-to-b from-amber-100 to-rose-100 text-slate-800 hover:brightness-105'
                  }`}
                >
                  {part}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tone Tray when word has a tone */}
        {item.tone && (
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wide text-purple-600">
              2. Chọn Dấu Thanh phù hợp:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {VIETNAMESE_TONES.map((tone) => {
                const selected = pickedTone === tone.id;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => handleTapToneTile(tone)}
                    className={`toy-btn flex h-16 w-20 flex-col items-center justify-center rounded-2xl border-2 shadow-toy-sm ${
                      selected
                        ? 'border-purple-500 bg-purple-500 text-white'
                        : 'border-white bg-purple-100/90 text-purple-900 hover:bg-purple-200'
                    }`}
                  >
                    <span className="text-2xl font-black leading-none">{tone.symbol}</span>
                    <span className="mt-1 text-xs font-extrabold">{tone.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Interactive 29 Talking Vietnamese Letters Modal */}
      {showAlphabetBoard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-sm">
          <div className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-[2rem] border-4 border-white bg-pink-50 p-4 shadow-2xl md:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-black text-rose-800">
                📖 Bảng 29 Chữ Cái Biết Nói (Chạm từng chữ để nghe!)
              </h2>
              <button
                type="button"
                onClick={() => setShowAlphabetBoard(false)}
                className="rounded-full bg-white p-2 text-slate-600 shadow-sm hover:bg-rose-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="pastel-scroll grid grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-5 md:grid-cols-6">
              {VIETNAMESE_LETTERS.map((letterItem) => (
                <button
                  key={letterItem.letter}
                  type="button"
                  onClick={() => {
                    soundEngine.unlockAudio();
                    soundEngine.playBubblePop();
                    speakVi(letterItem.speakCue);
                  }}
                  className={`toy-btn flex flex-col items-center rounded-2xl border-2 border-white ${letterItem.cardBg} p-3 shadow-sm hover:brightness-105`}
                >
                  <span className="text-3xl font-black text-slate-800">{letterItem.letter}</span>
                  <span className="mt-1 text-2xl">{letterItem.emoji}</span>
                  <span className="mt-0.5 text-xs font-bold text-slate-600">
                    {letterItem.exampleWord}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </GameShell>
  );
};
