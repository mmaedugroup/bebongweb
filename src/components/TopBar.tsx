import React, { useMemo } from 'react';
import { Home, Lock, Music, Star, Volume2, VolumeX, Sparkles, Clock } from 'lucide-react';
import { ENABLE_CASTLE_WORLD, ScreenId } from '../types/app';
import { useAppStore } from '../store/useAppStore';
import { computeActivityMetrics } from '../services/metricsService';
import { soundEngine } from '../services/soundEngine';

interface TopBarProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ currentScreen, onNavigate }) => {
  const { state, updateSettings } = useAppStore();
  const { stars, gems, settings, today, history, lifetime, activeYoutubeSession } = state;

  const metrics = useMemo(
    () => computeActivityMetrics(today, history, lifetime),
    [today, history, lifetime]
  );

  const targetStars = settings.starsPerYoutubeSession;
  const starPercent = Math.min(100, Math.round((stars / Math.max(1, targetStars)) * 100));

  const totalUsedMin = Math.floor((today.learningSec + today.youtubeSec) / 60);
  const remainingTotalMin = Math.max(0, settings.dailyTotalLimitMin - totalUsedMin);

  const toggleSound = () => {
    soundEngine.unlockAudio();
    const next = !settings.sfxEnabled;
    soundEngine.setSfxEnabled(next);
    updateSettings({ sfxEnabled: next });
    if (next) soundEngine.playTap();
  };

  const toggleMusic = () => {
    soundEngine.unlockAudio();
    soundEngine.playTap();
    updateSettings({ bgMusicEnabled: !settings.bgMusicEnabled });
  };

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-pink-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 md:px-5 md:py-2">
        {/* Left: Home + Child Name */}
        <div className="flex items-center gap-2">
          {currentScreen !== 'home' ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onNavigate('home');
              }}
              className="toy-btn flex items-center gap-1.5 rounded-2xl bg-gradient-to-b from-pink-400 to-pink-500 px-3.5 py-2 text-sm font-extrabold text-white shadow-toy-sm"
            >
              <Home className="h-4 w-4" />
              <span>Trang chủ</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl bg-pink-100/90 px-3 py-1.5">
              <span className="text-xl">👑</span>
              <span className="text-base font-black text-pink-700">{settings.childName}</span>
            </div>
          )}

          {/* Remaining time badge */}
          <div
            className="hidden items-center gap-1 rounded-2xl bg-sky-100/90 px-3 py-1.5 text-xs font-bold text-sky-700 sm:flex"
            title="Thời gian màn hình còn lại hôm nay"
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Còn {remainingTotalMin}p hôm nay</span>
          </div>
        </div>

        {/* Center: Stars progress toward YouTube + Gems */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('cinema');
            }}
            className="toy-btn flex items-center gap-2 rounded-2xl border-2 border-amber-200 bg-amber-50 px-3 py-1.5 shadow-sm"
            title="Số sao để mở Rạp Phim Nastya"
          >
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
            <div className="flex flex-col items-start leading-tight">
              <span className="text-xs font-black text-amber-800">
                {activeYoutubeSession.active
                  ? `Đang xem (${Math.ceil(activeYoutubeSession.remainingSec / 60)}p)`
                  : `${stars} / ${targetStars} sao`}
              </span>
              <div className="mt-0.5 h-1.5 w-20 overflow-hidden rounded-full bg-amber-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-400 transition-all duration-500"
                  style={{ width: `${activeYoutubeSession.active ? 100 : starPercent}%` }}
                />
              </div>
            </div>
          </button>

          {/* Cumulative Lifetime Stars + Streak */}
          <div
            className="hidden items-center gap-1 rounded-2xl bg-purple-100/90 px-3 py-2 text-xs font-black text-purple-800 md:flex"
            title="Tổng sao lũy kế trọn đời (không bị trừ khi đổi YouTube)"
          >
            <span>🏆 {lifetime.lifetimeStars}</span>
          </div>

          <div
            className="hidden items-center gap-1 rounded-2xl bg-orange-100/90 px-2.5 py-2 text-xs font-black text-orange-700 lg:flex"
            title="Chuỗi ngày học liên tục"
          >
            <span>🔥 {metrics.currentStudyStreak} ngày</span>
          </div>

          {ENABLE_CASTLE_WORLD && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onNavigate('castle');
              }}
              className="toy-btn flex items-center gap-1.5 rounded-2xl border-2 border-purple-200 bg-purple-50 px-3 py-2 shadow-sm"
              title="Đá quý để mua váy công chúa & sticker"
            >
              <Sparkles className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-black text-purple-700">💎 {gems}</span>
            </button>
          )}
        </div>

        {/* Right: Audio controls & Parent lock */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleSound}
            aria-label="Bật tắt âm thanh"
            className={`toy-btn rounded-xl p-2 ${
              settings.sfxEnabled
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-slate-100 text-slate-400'
            }`}
            title={settings.sfxEnabled ? 'Đang bật âm thanh' : 'Đang tắt âm thanh'}
          >
            {settings.sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleMusic}
            aria-label="Bật tắt nhạc nền"
            className={`toy-btn rounded-xl p-2 ${
              settings.bgMusicEnabled
                ? 'bg-pink-100 text-pink-600'
                : 'bg-slate-100 text-slate-400'
            }`}
            title={settings.bgMusicEnabled ? 'Đang bật nhạc nền dịu nhẹ' : 'Đang tắt nhạc nền'}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('parent');
            }}
            className="toy-btn flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-2 text-xs font-extrabold text-slate-600 hover:bg-slate-200"
            title="Góc dành cho Ba Mẹ"
          >
            <Lock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ba Mẹ</span>
          </button>
        </div>
      </div>
    </header>
  );
};
