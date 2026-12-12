import React from 'react';
import { ArrowLeft, Film, RotateCcw, Sparkles } from 'lucide-react';
import { ENABLE_CASTLE_WORLD, ScreenId } from '../../types/app';
import { useAppStore } from '../../store/useAppStore';
import { BunnyMascot } from '../art/BunnyMascot';
import { soundEngine } from '../../services/soundEngine';

interface GameShellProps {
  title: string;
  emoji: string;
  accentGradient: string;
  currentStep: number; // 0-based
  totalSteps: number;
  roundFinished: boolean;
  roundStars: number;
  roundGems: number;
  feedbackBanner?: { type: 'success' | 'try'; message: string } | null;
  onPlayAgain: () => void;
  onNavigate: (screen: ScreenId) => void;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  title,
  emoji,
  accentGradient,
  currentStep,
  totalSteps,
  roundFinished,
  roundStars,
  roundGems,
  feedbackBanner,
  onPlayAgain,
  onNavigate,
  headerExtra,
  children,
}) => {
  const { state } = useAppStore();
  const canOpenCinema = state.stars >= state.settings.starsPerYoutubeSession;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 px-3 pb-4 pt-2 sm:px-4">
      {/* Header strip */}
      <div className={`flex flex-wrap items-center justify-between gap-2 rounded-3xl border-4 border-white bg-gradient-to-r ${accentGradient} px-4 py-2.5 shadow-toy-sm md:py-3`}>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('home');
            }}
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-slate-700 shadow-sm"
            aria-label="Quay lại trang chủ"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="flex items-center gap-2 text-xl font-black text-slate-800 md:text-2xl">
              <span>{emoji}</span>
              <span>{title}</span>
            </h1>
            {/* Step progress stars */}
            <div className="mt-1 flex items-center gap-1.5">
              {Array.from({ length: totalSteps }).map((_, idx) => {
                const done = roundFinished || idx < currentStep;
                const active = !roundFinished && idx === currentStep;
                return (
                  <span
                    key={idx}
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-black transition-all ${
                      done
                        ? 'bg-amber-400 text-white shadow-sm'
                        : active
                        ? 'scale-110 border-2 border-pink-400 bg-white text-pink-600'
                        : 'bg-white/60 text-slate-400'
                    }`}
                  >
                    {done ? '★' : idx + 1}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
        {headerExtra && <div className="flex items-center gap-2">{headerExtra}</div>}
      </div>

      {/* Positive Feedback Toast */}
      {feedbackBanner && !roundFinished && (
        <div
          className={`animate-pop-in flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-center text-base font-black shadow-sm ${
            feedbackBanner.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          <span>{feedbackBanner.message}</span>
        </div>
      )}

      {/* Main Content or Celebration Modal */}
      {roundFinished ? (
        <div className="animate-pop-in flex flex-col items-center rounded-[2rem] border-4 border-white bg-white/95 p-6 text-center shadow-toy md:p-8">
          <BunnyMascot mood="excited" size={135} />
          <h2 className="mt-2 text-2xl font-black text-pink-600 md:text-3xl">
            Hoan hô {state.settings.childName}! 🎉
          </h2>
          <p className="mt-1 text-base font-bold text-slate-600">
            Bé vừa hoàn thành xuất sắc một chặng chơi rồi!
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
            <div className="rounded-3xl bg-amber-100 px-6 py-3 shadow-sm">
              <div className="text-xs font-extrabold uppercase text-amber-700">Ngôi sao nhận được</div>
              <div className="text-2xl font-black text-amber-600">+{roundStars} ⭐</div>
            </div>
            {ENABLE_CASTLE_WORLD && (
              <div className="rounded-3xl bg-purple-100 px-6 py-3 shadow-sm">
                <div className="text-xs font-extrabold uppercase text-purple-700">Đá quý thưởng thêm</div>
                <div className="text-2xl font-black text-purple-600">+{roundGems} 💎</div>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onPlayAgain();
              }}
              className="toy-btn flex items-center gap-2 rounded-2xl bg-gradient-to-b from-pink-400 to-pink-500 px-6 py-3.5 text-base font-black text-white shadow-toy-sm"
            >
              <RotateCcw className="h-5 w-5" />
              <span>Chơi Tiếp Vòng Mới</span>
            </button>

            {ENABLE_CASTLE_WORLD && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onNavigate('castle');
                }}
                className="toy-btn flex items-center gap-2 rounded-2xl bg-gradient-to-b from-purple-400 to-purple-500 px-5 py-3.5 text-base font-black text-white shadow-toy-sm"
              >
                <Sparkles className="h-5 w-5" />
                <span>Đổi Váy &amp; Quà</span>
              </button>
            )}

            {canOpenCinema && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMagic();
                  onNavigate('cinema');
                }}
                className="toy-btn animate-rainbow-glow flex items-center gap-2 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 px-6 py-3.5 text-base font-black text-white shadow-toy-sm"
              >
                <Film className="h-5 w-5" />
                <span>Mở Rạp Nastya Ngay!</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-[2rem] border-4 border-white bg-white/92 p-4 shadow-toy md:p-5">
          {children}
        </div>
      )}
    </div>
  );
};
