import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Eye, Flame, SkipForward, Volume2 } from 'lucide-react';
import { ScreenId } from '../../types/app';
import { useAppStore } from '../../store/useAppStore';
import { GameShell } from './GameShell';
import {
  AIMathProblem,
  generateAdaptiveMathBatch,
  getActiveGeminiKeys,
} from '../../services/geminiService';
import { soundEngine } from '../../services/soundEngine';
import { speakVi, stopSpeaking } from '../../services/voiceEngine';

interface MathGameProps {
  onNavigate: (screen: ScreenId) => void;
}

type MathLevel = 1 | 2 | 3 | 4 | 5;

const LEVEL_INFO: Record<MathLevel, { label: string; desc: string }> = {
  1: { label: 'Cấp 1', desc: 'Cộng dễ (≤ 5)' },
  2: { label: 'Cấp 2', desc: 'Cộng (≤ 10)' },
  3: { label: 'Cấp 3', desc: 'Trừ dễ (≤ 10)' },
  4: { label: 'Cấp 4', desc: 'Cộng Trừ (≤ 15)' },
  5: { label: 'Cấp 5', desc: 'Siêu sao (≤ 20 & ?)' },
};

const CUTE_COUNTERS = [
  { emoji: '🍓', name: 'trái dâu tây' },
  { emoji: '🐰', name: 'bạn thỏ bông' },
  { emoji: '🌸', name: 'bông hoa hồng' },
  { emoji: '🧁', name: 'chiếc bánh cupcake' },
  { emoji: '🦋', name: 'bạn bươm bướm' },
  { emoji: '⭐', name: 'ngôi sao vàng' },
  { emoji: '🍎', name: 'quả táo đỏ' },
  { emoji: '🐱', name: 'chú mèo con' },
  { emoji: '🍦', name: 'cây kem ngọt' },
  { emoji: '🍭', name: 'chiếc kẹo mút' },
  { emoji: '🦄', name: 'bạn kỳ lân' },
  { emoji: '🎈', name: 'quả bóng bay' },
  { emoji: '🐠', name: 'chú cá vàng' },
  { emoji: '🎀', name: 'chiếc nơ hồng' },
  { emoji: '👑', name: 'chiếc vương miện' },
  { emoji: '🧸', name: 'bạn gấu bông' },
  { emoji: '🍊', name: 'quả cam ngọt' },
  { emoji: '🍩', name: 'chiếc bánh rán' },
  { emoji: '🐥', name: 'chú vịt vàng' },
  { emoji: '🍌', name: 'quả chuối vàng' },
];

interface ArithmeticQuestion {
  eqKey: string;
  level: MathLevel;
  item: { emoji: string; name: string };
  opA: number;
  opB: number;
  operator: '+' | '-';
  missingPosition: 'result' | 'middle';
  resultValue: number;
  answer: number;
  options: number[];
  promptText: string;
  storyText: string;
}

function buildArithmeticQuestion(
  level: MathLevel,
  recentKeys: string[]
): ArithmeticQuestion {
  let opA = 1;
  let opB = 1;
  let operator: '+' | '-' = '+';
  let missingPosition: 'result' | 'middle' = 'result';
  let eqKey = '';

  for (let attempt = 0; attempt < 15; attempt += 1) {
    missingPosition = 'result';
    if (level === 1) {
      operator = '+';
      opA = 1 + Math.floor(Math.random() * 4); // 1..4
      opB = 1 + Math.floor(Math.random() * Math.max(1, 5 - opA));
    } else if (level === 2) {
      operator = '+';
      opA = 2 + Math.floor(Math.random() * 6); // 2..7
      opB = 1 + Math.floor(Math.random() * Math.max(1, 10 - opA));
    } else if (level === 3) {
      operator = '-';
      opA = 3 + Math.floor(Math.random() * 7); // 3..9
      opB = 1 + Math.floor(Math.random() * (opA - 1));
    } else if (level === 4) {
      operator = Math.random() > 0.45 ? '+' : '-';
      if (operator === '+') {
        opA = 3 + Math.floor(Math.random() * 8);
        opB = 2 + Math.floor(Math.random() * Math.max(1, 15 - opA));
      } else {
        opA = 6 + Math.floor(Math.random() * 9);
        opB = 2 + Math.floor(Math.random() * (opA - 2));
      }
    } else {
      operator = Math.random() > 0.45 ? '+' : '-';
      const useMissingMiddle = Math.random() > 0.55;
      if (useMissingMiddle && operator === '+') {
        missingPosition = 'middle';
        opA = 2 + Math.floor(Math.random() * 7);
        opB = 1 + Math.floor(Math.random() * 6);
      } else if (operator === '+') {
        opA = 5 + Math.floor(Math.random() * 9);
        opB = 2 + Math.floor(Math.random() * Math.max(1, 20 - opA));
      } else {
        opA = 8 + Math.floor(Math.random() * 11);
        opB = 2 + Math.floor(Math.random() * (opA - 3));
      }
    }
    eqKey = `${level}-${missingPosition}-${opA}${operator}${opB}`;
    if (!recentKeys.includes(eqKey)) break;
  }

  const item = CUTE_COUNTERS[Math.floor(Math.random() * CUTE_COUNTERS.length)];
  const resultValue = operator === '+' ? opA + opB : opA - opB;
  const answer = missingPosition === 'middle' ? opB : resultValue;

  const opts = new Set<number>([answer]);
  while (opts.size < 4) {
    const delta = Math.floor(Math.random() * 7) - 3;
    const cand = Math.max(0, Math.min(20, answer + delta));
    opts.add(cand);
  }

  const storyTemplatesAdd = [
    `Có ${opA} ${item.name}, thêm ${opB} ${item.name} nữa thành mấy nhỉ?`,
    `Bé Bông có ${opA} ${item.name}, được tặng thêm ${opB} nữa là có mấy?`,
  ];
  const storyTemplatesSub = [
    `Có ${opA} ${item.name}, bớt đi ${opB} thì còn mấy ${item.name}?`,
    `Trong giỏ có ${opA} ${item.name}, cho bạn ${opB} thì còn lại mấy?`,
  ];

  const storyText =
    missingPosition === 'middle'
      ? `Có ${opA} ${item.name}, cần thêm mấy nữa để đủ ${resultValue} ${item.name}?`
      : operator === '+'
      ? storyTemplatesAdd[Math.floor(Math.random() * storyTemplatesAdd.length)]
      : storyTemplatesSub[Math.floor(Math.random() * storyTemplatesSub.length)];

  const promptText =
    missingPosition === 'middle'
      ? `${opA} cộng thêm mấy để được ${resultValue} nhỉ?`
      : storyText;

  return {
    eqKey,
    level,
    item,
    opA,
    opB,
    operator,
    missingPosition,
    resultValue,
    answer,
    options: Array.from(opts).sort((a, b) => a - b),
    promptText,
    storyText,
  };
}

function buildSuccessExplanation(q: ArithmeticQuestion): string {
  if (q.missingPosition === 'middle') {
    return `Bé Bông giỏi lắm, chọn đúng rồi! Số ${q.answer}, ${q.opA} cộng thêm ${q.answer} bằng ${q.resultValue} ${q.item.name}!`;
  }
  if (q.operator === '+') {
    return `Bé Bông giỏi lắm, chọn đúng rồi! Số ${q.answer} là có ${q.answer} ${q.item.name}, ${q.opA} cộng ${q.opB} bằng ${q.answer}!`;
  }
  return `Bé Bông giỏi lắm, chọn đúng rồi! Số ${q.answer} là còn ${q.answer} ${q.item.name}, ${q.opA} trừ ${q.opB} bằng ${q.answer}!`;
}

export const MathGame: React.FC<MathGameProps> = ({ onNavigate }) => {
  const { state, recordAttempt, addReward, setLearningLevel } = useAppStore();
  const savedLevel =
    state.learningLevels.math >= 1 && state.learningLevels.math <= 5
      ? (state.learningLevels.math as MathLevel)
      : 1;
  const totalSteps = 5;

  const recentEqKeysRef = useRef<string[]>([]);
  const aiQueueRef = useRef<Array<AIMathProblem & { level: MathLevel }>>([]);
  const aiFetchingRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const [isAiItem, setIsAiItem] = useState(false);

  const nextQuestionForLevel = useCallback((lv: MathLevel): ArithmeticQuestion => {
    const aiIdx = aiQueueRef.current.findIndex((p) => p.level === lv);
    if (aiIdx !== -1) {
      const [ai] = aiQueueRef.current.splice(aiIdx, 1);
      setIsAiItem(true);
      const resultValue = ai.operator === '+' ? ai.opA + ai.opB : ai.opA - ai.opB;
      const answer = ai.missingPosition === 'middle' ? ai.opB : resultValue;
      const opts = new Set<number>([answer]);
      while (opts.size < 4) {
        const delta = Math.floor(Math.random() * 7) - 3;
        opts.add(Math.max(0, Math.min(20, answer + delta)));
      }
      const eqKey = `${lv}-${ai.missingPosition}-${ai.opA}${ai.operator}${ai.opB}`;
      recentEqKeysRef.current = [...recentEqKeysRef.current.slice(-8), eqKey];
      return {
        eqKey,
        level: lv,
        item: { emoji: ai.emoji, name: ai.itemName },
        opA: ai.opA,
        opB: ai.opB,
        operator: ai.operator,
        missingPosition: ai.missingPosition,
        resultValue,
        answer,
        options: Array.from(opts).sort((a, b) => a - b),
        promptText: ai.storyText,
        storyText: ai.storyText,
      };
    }

    setIsAiItem(false);
    const q = buildArithmeticQuestion(lv, recentEqKeysRef.current);
    recentEqKeysRef.current = [...recentEqKeysRef.current.slice(-8), q.eqKey];
    return q;
  }, []);

  const [level, setLevel] = useState<MathLevel>(savedLevel);
  const [streak, setStreak] = useState(0);
  const [step, setStep] = useState(0);
  const [roundFinished, setRoundFinished] = useState(false);
  const [roundStars, setRoundStars] = useState(0);
  const [roundGems, setRoundGems] = useState(0);
  const [question, setQuestion] = useState<ArithmeticQuestion>(() =>
    nextQuestionForLevel(savedLevel)
  );
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [showVisualHelper, setShowVisualHelper] = useState(savedLevel <= 3);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'try'; message: string } | null>(
    null
  );

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      stopSpeaking();
    };
  }, []);

  const speakPrompt = useCallback((q: ArithmeticQuestion) => {
    speakVi(q.promptText);
  }, []);

  useEffect(() => {
    if (!roundFinished) {
      speakPrompt(question);
    }
  }, [question, roundFinished, speakPrompt]);

  // Background non-blocking Gemini 3.8 Flash prefetch based on recent attempts
  useEffect(() => {
    const apiKeys = getActiveGeminiKeys(
      state.settings.aiApiKeysOverride,
      state.settings.aiApiKeyOverride
    );
    if (!state.settings.aiEnabled || apiKeys.length === 0 || aiFetchingRef.current) return;
    const queuedForLv = aiQueueRef.current.filter((p) => p.level === level).length;
    if (queuedForLv >= 2) return;

    aiFetchingRef.current = true;
    generateAdaptiveMathBatch(
      level,
      state.recentAttempts,
      apiKeys,
      state.settings.aiModel
    )
      .then((problems) => {
        if (problems.length > 0) {
          const tagged = problems.map((p) => ({ ...p, level }));
          aiQueueRef.current = [...aiQueueRef.current, ...tagged].slice(0, 12);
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

  const startRoundAtLevel = (nextLevel: MathLevel) => {
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    setLevel(nextLevel);
    setLearningLevel('math', nextLevel);
    setStreak(0);
    setStep(0);
    setRoundFinished(false);
    setRoundStars(0);
    setRoundGems(0);
    setCountedIndices([]);
    setShowVisualHelper(nextLevel <= 3);
    setLocked(false);
    setFeedback(null);
    setQuestion(nextQuestionForLevel(nextLevel));
  };

  const handleTapVisualIcon = (idx: number) => {
    soundEngine.unlockAudio();
    if (countedIndices.includes(idx)) return;
    const next = [...countedIndices, idx];
    setCountedIndices(next);
    soundEngine.playBubblePop();
    speakVi(String(next.length));
  };

  const handleAnswer = (choice: number) => {
    if (locked) return;
    soundEngine.unlockAudio();

    if (choice === question.answer) {
      setLocked(true);
      recordAttempt(
        'math',
        true,
        `${question.opA} ${question.operator} ${question.opB}`,
        question.level
      );
      soundEngine.playCorrect();

      const nextStreak = streak + 1;
      const shouldPromote = nextStreak >= 3 && level < 5;
      const nextLevel = shouldPromote ? ((level + 1) as MathLevel) : level;
      const starsEarned = level >= 4 ? 3 : 2;
      const gemsEarned = shouldPromote ? 2 : 1;

      const explanation = buildSuccessExplanation(question);
      const levelUpSpeech = shouldPromote
        ? ` Bé Bông trả lời đúng 3 câu liên tiếp và lên ${LEVEL_INFO[nextLevel].label} rồi!`
        : '';

      if (shouldPromote) {
        setStreak(0);
        setLevel(nextLevel);
        setLearningLevel('math', nextLevel);
        setShowVisualHelper(nextLevel <= 3);
        confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });
      } else {
        setStreak(nextStreak);
      }

      setFeedback({
        type: 'success',
        message: `${explanation}${shouldPromote ? ` 🎉 Lên ${LEVEL_INFO[nextLevel].label}!` : ''} +${starsEarned} ⭐`,
      });

      let moved = false;
      const proceed = () => {
        if (moved) return;
        moved = true;
        if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);

        setRoundStars((s) => s + starsEarned);
        setRoundGems((g) => g + gemsEarned);

        if (step + 1 >= totalSteps) {
          const bonusS = 2;
          const bonusG = 3;
          addReward(starsEarned + bonusS, gemsEarned + bonusG, 'math');
          setRoundStars((s) => s + bonusS);
          setRoundGems((g) => g + bonusG);
          soundEngine.playVictory();
          confetti({ particleCount: 75, spread: 75, origin: { y: 0.6 } });
          setRoundFinished(true);
        } else {
          addReward(starsEarned, gemsEarned, 'math');
          setStep((s) => s + 1);
          setCountedIndices([]);
          setLocked(false);
          setShowVisualHelper(nextLevel <= 3);
          setFeedback(null);
          setQuestion(nextQuestionForLevel(nextLevel));
        }
      };

      // Safety fallback in case SpeechSynthesis callbacks don't fire
      const fullSpeech = explanation + levelUpSpeech;
      advanceTimerRef.current = window.setTimeout(proceed, Math.max(8500, fullSpeech.length * 130));

      speakVi(fullSpeech, 0.95, () => {
        if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = window.setTimeout(proceed, 550);
      });
    } else {
      setStreak(0);
      setShowVisualHelper(true);
      recordAttempt(
        'math',
        false,
        `${question.opA} ${question.operator} ${question.opB}`,
        question.level
      );
      soundEngine.playWrong();
      speakVi('Chưa đúng rồi! Bé xem hình minh họa và đếm lại nhé!');
      setFeedback({
        type: 'try',
        message: 'Chưa đúng rồi! Bông bấm vào từng hình để đếm lại chậm rãi nha!',
      });
    }
  };

  return (
    <GameShell
      title="Phép Tính Tăng Dần"
      emoji="➕"
      accentGradient="from-sky-100 via-cyan-100 to-teal-100"
      currentStep={step}
      totalSteps={totalSteps}
      roundFinished={roundFinished}
      roundStars={roundStars}
      roundGems={roundGems}
      feedbackBanner={feedback}
      onPlayAgain={() => startRoundAtLevel(level)}
      onNavigate={onNavigate}
      headerExtra={
        <div className="flex items-center gap-1.5 rounded-2xl bg-white/90 px-3 py-1.5 text-xs font-black text-orange-600 shadow-sm">
          <Flame className="h-4 w-4 fill-orange-400 text-orange-500" />
          <span>{level < 5 ? `Đúng liên tiếp: ${streak}/3` : 'Cấp cao nhất!'}</span>
        </div>
      }
    >
      {/* 5 Progressive Level Pills */}
      <div className="mb-5 flex flex-wrap justify-center gap-2">
        {([1, 2, 3, 4, 5] as MathLevel[]).map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => {
              soundEngine.playTap();
              startRoundAtLevel(lv);
            }}
            className={`toy-btn flex flex-col items-center rounded-2xl px-3.5 py-2 text-xs font-black transition-all ${
              level === lv
                ? 'bg-sky-500 text-white shadow-toy-sm'
                : 'bg-sky-50 text-sky-800 hover:bg-sky-100'
            }`}
          >
            <span>{LEVEL_INFO[lv].label}</span>
            <span className={`text-[10px] ${level === lv ? 'text-sky-100' : 'text-sky-600'}`}>
              {LEVEL_INFO[lv].desc}
            </span>
          </button>
        ))}
      </div>

      {/* Big Equation Card */}
      <div className="flex flex-col items-center gap-5">
        <div className="flex flex-col items-center gap-2 text-center">
          {isAiItem && (
            <span className="rounded-full bg-sky-100 px-3 py-0.5 text-[11px] font-black text-sky-700">
              ✨ Bài toán AI sáng tác cho Bông
            </span>
          )}
          <div className="flex items-center gap-3 rounded-3xl border-4 border-sky-100 bg-gradient-to-r from-sky-50 via-white to-teal-50 px-8 py-4 shadow-sm">
            <span className="text-4xl font-black text-sky-900 md:text-5xl">{question.opA}</span>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pink-500 text-2xl font-black text-white shadow">
              {question.operator}
            </span>
            <span className="text-4xl font-black text-sky-900 md:text-5xl">
              {question.missingPosition === 'middle'
                ? locked
                  ? question.answer
                  : '?'
                : question.opB}
            </span>
            <span className="text-4xl font-black text-slate-400 md:text-5xl">=</span>
            <span className="flex h-14 min-w-[3.5rem] items-center justify-center rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 px-3 text-4xl font-black text-amber-600 md:text-5xl">
              {question.missingPosition === 'middle'
                ? question.resultValue
                : locked
                ? question.answer
                : '?'}
            </span>
          </div>

          <p className="text-sm font-bold text-sky-800">{question.storyText}</p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => speakPrompt(question)}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-4 py-1.5 text-sm font-black text-sky-700"
            >
              <Volume2 className="h-4 w-4" />
              <span>Nghe đọc phép tính</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (locked) return;
                stopSpeaking();
                soundEngine.playTap();
                setCountedIndices([]);
                setFeedback(null);
                setQuestion(nextQuestionForLevel(level));
              }}
              disabled={locked}
              className="toy-btn inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-black text-amber-800 disabled:opacity-50"
            >
              <SkipForward className="h-4 w-4" />
              <span>Đổi Bài Khác</span>
            </button>

            {level >= 4 && !showVisualHelper && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setShowVisualHelper(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-black text-amber-800"
              >
                <Eye className="h-4 w-4" />
                <span>Xem hình đếm giúp</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Tappable Visual Helper */}
        {showVisualHelper && (
          <div className="flex max-w-2xl flex-wrap items-center justify-center gap-3 rounded-3xl border-2 border-sky-100 bg-sky-50/75 p-4">
            {question.operator === '+' ? (
              <>
                <div className="flex flex-wrap justify-center gap-1.5 rounded-2xl bg-white p-3 shadow-sm">
                  {Array.from({ length: question.opA }).map((_, i) => {
                    const order = countedIndices.indexOf(i);
                    const isCounted = order !== -1;
                    return (
                      <button
                        key={`a-${i}`}
                        type="button"
                        onClick={() => handleTapVisualIcon(i)}
                        className={`relative rounded-xl p-1 text-3xl transition-transform ${
                          isCounted ? 'scale-110 bg-pink-100' : 'hover:scale-105'
                        }`}
                      >
                        {question.item.emoji}
                        {isCounted && (
                          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-[10px] font-black text-white">
                            {order + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <span className="text-2xl font-black text-pink-500">+</span>
                <div className="flex flex-wrap justify-center gap-1.5 rounded-2xl bg-white p-3 shadow-sm">
                  {Array.from({ length: question.opB }).map((_, i) => {
                    const globalIdx = 100 + i;
                    const order = countedIndices.indexOf(globalIdx);
                    const isCounted = order !== -1;
                    return (
                      <button
                        key={`b-${i}`}
                        type="button"
                        onClick={() => handleTapVisualIcon(globalIdx)}
                        className={`relative rounded-xl p-1 text-3xl transition-transform ${
                          question.missingPosition === 'middle' && !locked
                            ? 'opacity-30'
                            : isCounted
                            ? 'scale-110 bg-pink-100'
                            : 'hover:scale-105'
                        }`}
                      >
                        {question.item.emoji}
                        {isCounted && (
                          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-[10px] font-black text-white">
                            {order + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap justify-center gap-2 rounded-2xl bg-white p-3 shadow-sm">
                {Array.from({ length: question.opA }).map((_, i) => {
                  const isSubtracted = i >= question.opA - question.opB;
                  const order = countedIndices.indexOf(i);
                  const isCounted = order !== -1;
                  return (
                    <button
                      key={`sub-${i}`}
                      type="button"
                      disabled={isSubtracted}
                      onClick={() => handleTapVisualIcon(i)}
                      className={`relative rounded-xl p-1 text-3xl transition-transform ${
                        isSubtracted
                          ? 'opacity-30 grayscale line-through'
                          : isCounted
                          ? 'scale-110 bg-emerald-100'
                          : 'hover:scale-105'
                      }`}
                    >
                      {question.item.emoji}
                      {isSubtracted && (
                        <span className="absolute inset-0 flex items-center justify-center text-xl font-black text-rose-500">
                          ✕
                        </span>
                      )}
                      {!isSubtracted && isCounted && (
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white">
                          {order + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4 Number Answer Buttons */}
        <div className="grid w-full max-w-lg grid-cols-4 gap-3">
          {question.options.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleAnswer(num)}
              className="toy-btn rounded-3xl border-4 border-white bg-gradient-to-b from-teal-100 to-emerald-200 py-5 text-3xl font-black text-emerald-900 shadow-toy-sm hover:brightness-105"
            >
              {num}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
};
