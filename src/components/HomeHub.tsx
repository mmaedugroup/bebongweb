import React, { useMemo, useState } from 'react';
import { ENABLE_CASTLE_WORLD, ScreenId } from '../types/app';
import { useAppStore } from '../store/useAppStore';
import { computeActivityMetrics } from '../services/metricsService';
import { BunnyMascot } from './art/BunnyMascot';
import { PrincessDoll } from './art/PrincessDoll';
import { soundEngine } from '../services/soundEngine';
import { speakVi } from '../services/voiceEngine';

interface HomeHubProps {
  onNavigate: (screen: ScreenId) => void;
}

const BUNNY_GREETINGS = [
  'Chào Bé Bông xinh! Hôm nay mình cùng chơi chữ, đếm số và nói tiếng Anh nhé!',
  'Bé Bông ơi, kiếm đủ sao để mở rạp phim chị Nastya nha!',
  'Công chúa Bông thật giỏi! Chạm vào một ngôi nhà để bắt đầu nào!',
];

export const HomeHub: React.FC<HomeHubProps> = ({ onNavigate }) => {
  const { state } = useAppStore();
  const { stars, settings, equippedOutfit, activeYoutubeSession, today, history, lifetime } = state;
  const [bunnyMood, setBunnyMood] = useState<'happy' | 'excited'>('happy');
  const [greeting, setGreeting] = useState<string>(BUNNY_GREETINGS[0]);

  const metrics = useMemo(
    () => computeActivityMetrics(today, history, lifetime),
    [today, history, lifetime]
  );

  const starsNeeded = Math.max(0, settings.starsPerYoutubeSession - stars);
  const canOpenCinema = activeYoutubeSession.active || starsNeeded === 0;

  const learningUsedMin = Math.floor(today.learningSec / 60);
  const learningLeftMin = Math.max(0, settings.dailyLearningLimitMin - learningUsedMin);

  const handleBunnyTap = () => {
    soundEngine.unlockAudio();
    soundEngine.playMagic();
    const nextMsg = BUNNY_GREETINGS[Math.floor(Math.random() * BUNNY_GREETINGS.length)];
    setGreeting(nextMsg);
    setBunnyMood('excited');
    speakVi(nextMsg);
    window.setTimeout(() => setBunnyMood('happy'), 1800);
  };

  const handleOpenCard = (screen: ScreenId, voiceIntro: string) => {
    soundEngine.unlockAudio();
    soundEngine.playTap();
    speakVi(voiceIntro);
    onNavigate(screen);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pb-10 pt-4">
      {/* Hero Greeting Banner */}
      <section className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-r from-pink-100/95 via-purple-100/90 to-sky-100/95 p-4 shadow-soft-card md:p-6">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-3 md:gap-5">
            <BunnyMascot mood={bunnyMood} size={115} onClick={handleBunnyTap} />
            <div className="max-w-md">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-extrabold text-pink-600 shadow-sm">
                <span>✨ Chạm vào Thỏ Bông để nghe nhé!</span>
              </div>
              <h1 className="mt-2 text-2xl font-black text-slate-800 md:text-3xl">
                Học Vui Cùng {settings.childName}
              </h1>
              <p className="mt-1 rounded-2xl bg-white/75 px-3.5 py-2 text-sm font-bold text-slate-600">
                💬 “{greeting}”
              </p>
            </div>
          </div>

          {/* Mini Princess Preview Card (only when Castle is enabled) */}
          {ENABLE_CASTLE_WORLD ? (
            <button
              type="button"
              onClick={() => handleOpenCard('castle', 'Vào phòng công chúa thay váy và trang trí lâu đài nào!')}
              className="toy-btn group flex items-center gap-3 rounded-3xl border-2 border-white bg-white/80 px-4 py-2 shadow-toy-sm hover:bg-white"
            >
              <PrincessDoll outfit={equippedOutfit} size={105} />
              <div className="text-left">
                <div className="text-xs font-extrabold uppercase tracking-wide text-purple-500">
                  Công chúa của bé
                </div>
                <div className="text-base font-black text-slate-800">Thay Váy &amp; Vườn</div>
                <div className="mt-1 inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-extrabold text-purple-700">
                  💎 {state.gems} đá quý →
                </div>
              </div>
            </button>
          ) : (
            <div className="flex flex-col items-center gap-1.5 rounded-3xl border-2 border-white bg-white/85 px-5 py-3.5 text-center shadow-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-0.5 text-xs font-black text-purple-700">
                <span>{metrics.rankBadge.emoji}</span>
                <span>{metrics.rankBadge.title}</span>
              </span>
              <div className="flex items-center gap-3 text-sm font-black text-slate-800">
                <span>🏆 {lifetime.lifetimeStars} sao lũy kế</span>
                <span className="text-orange-600">🔥 {metrics.currentStudyStreak} ngày</span>
              </div>
              <span className="rounded-full bg-sky-100 px-3 py-0.5 text-xs font-extrabold text-sky-700">
                🕒 Học hôm nay còn: {learningLeftMin}p • Xem {Math.round(today.youtubeSec / 60)}p
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Main 3 Learning Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* 1. English Speaking with Pronunciation Scoring */}
        <button
          type="button"
          onClick={() =>
            handleOpenCard(
              'english',
              'Cùng nghe và đọc lại từ, câu ngắn tiếng Anh thật chuẩn để nhận sao nhé!'
            )
          }
          className="toy-btn group relative flex flex-col items-center rounded-[2rem] border-4 border-white bg-gradient-to-br from-violet-100 via-purple-100 to-fuchsia-100 p-6 text-center shadow-toy hover:brightness-105"
        >
          <span className="absolute right-4 top-4 rounded-full bg-white/80 px-2.5 py-1 text-xs font-black text-purple-700">
            🎤 Đọc Đúng Có ⭐
          </span>
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/85 text-5xl shadow-sm transition-transform group-hover:scale-110">
            🗣️
          </div>
          <h2 className="text-xl font-black text-purple-900">Đọc Tiếng Anh Chuẩn</h2>
          <p className="mt-1 text-sm font-bold text-purple-800/90">
            Nghe và đọc lại từ, câu ngắn tiếng Anh — đúng phát âm được sao!
          </p>
          <span className="mt-4 rounded-2xl bg-purple-500 px-5 py-2 text-sm font-black text-white shadow-sm">
            Đọc Tiếng Anh →
          </span>
        </button>

        {/* 2. Vietnamese Đánh Vần Word Assembly */}
        <button
          type="button"
          onClick={() => handleOpenCard('vietnamese', 'Cùng ghép từ đánh vần tiếng Việt vui nhộn nào!')}
          className="toy-btn group relative flex flex-col items-center rounded-[2rem] border-4 border-white bg-gradient-to-br from-rose-100 via-pink-100 to-rose-200 p-6 text-center shadow-toy hover:brightness-105"
        >
          <span className="absolute right-4 top-4 rounded-full bg-white/80 px-2.5 py-1 text-xs font-black text-rose-600">
            ⭐ +2..3 / từ
          </span>
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/85 text-5xl shadow-sm transition-transform group-hover:scale-110">
            🧩
          </div>
          <h2 className="text-xl font-black text-rose-900">Ghép Từ Đánh Vần</h2>
          <p className="mt-1 text-sm font-bold text-rose-700/90">
            Ghép âm đầu, vần và dấu thanh để đánh vần tiếng Việt!
          </p>
          <span className="mt-4 rounded-2xl bg-rose-500 px-5 py-2 text-sm font-black text-white shadow-sm">
            Ghép Chữ Ngay →
          </span>
        </button>

        {/* 3. Progressive Math Arithmetic */}
        <button
          type="button"
          onClick={() => handleOpenCard('math', 'Vào khu vườn toán học làm phép tính tăng dần độ khó nhé!')}
          className="toy-btn group relative flex flex-col items-center rounded-[2rem] border-4 border-white bg-gradient-to-br from-sky-100 via-cyan-100 to-teal-100 p-6 text-center shadow-toy hover:brightness-105"
        >
          <span className="absolute right-4 top-4 rounded-full bg-white/80 px-2.5 py-1 text-xs font-black text-sky-700">
            📈 Cấp 1 → Cấp 5
          </span>
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/85 text-5xl shadow-sm transition-transform group-hover:scale-110">
            ➕
          </div>
          <h2 className="text-xl font-black text-sky-900">Phép Tính Tăng Dần</h2>
          <p className="mt-1 text-sm font-bold text-sky-800/90">
            Cộng, trừ đơn giản từ dễ đến khó có hình minh họa vui!
          </p>
          <span className="mt-4 rounded-2xl bg-sky-500 px-5 py-2 text-sm font-black text-white shadow-sm">
            Tính Toán Nào →
          </span>
        </button>
      </section>

      {/* Bottom Row: YouTube Cinema Ticket (+ Princess Castle if enabled) */}
      <section
        className={`grid grid-cols-1 gap-4 ${
          ENABLE_CASTLE_WORLD ? 'md:grid-cols-2' : ''
        }`}
      >
        <button
          type="button"
          onClick={() =>
            handleOpenCard(
              'cinema',
              canOpenCinema
                ? 'Hoan hô! Rạp phim Nastya đã mở cửa rồi!'
                : `Bé Bông cần thêm ${starsNeeded} ngôi sao nữa để mở rạp phim nhé!`
            )
          }
          className={`toy-btn relative flex items-center gap-4 rounded-[2rem] border-4 border-white p-5 text-left shadow-toy transition-all ${
            canOpenCinema
              ? 'animate-rainbow-glow bg-gradient-to-r from-amber-100 via-rose-100 to-pink-100'
              : 'bg-gradient-to-r from-amber-50 to-orange-100/90'
          }`}
        >
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm">
            🎬
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black text-slate-800">Rạp Phim Like Nastya</h2>
              {canOpenCinema ? (
                <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-black text-white">
                  ĐÃ MỞ KHÓA ✨
                </span>
              ) : (
                <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-black text-amber-900">
                  Cần thêm {starsNeeded} ⭐
                </span>
              )}
            </div>
            <p className="mt-1 text-sm font-bold text-slate-600">
              {activeYoutubeSession.active
                ? `Đang có vé xem phim còn ${Math.ceil(activeYoutubeSession.remainingSec / 60)} phút!`
                : canOpenCinema
                ? `Đổi ${settings.starsPerYoutubeSession} sao lấy ${settings.youtubeSessionMin} phút xem Nastya tiếng Anh!`
                : `Chơi thêm vài câu học vui để nhận đủ ${settings.starsPerYoutubeSession} sao nhé!`}
            </p>
          </div>
        </button>

        {ENABLE_CASTLE_WORLD && (
          <button
            type="button"
            onClick={() => handleOpenCard('castle', 'Cùng thay váy công chúa và trang trí khu vườn nhé!')}
            className="toy-btn flex items-center gap-4 rounded-[2rem] border-4 border-white bg-gradient-to-r from-fuchsia-100 via-pink-100 to-purple-100 p-5 text-left shadow-toy"
          >
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm">
              🏰
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-800">Phòng Công Chúa &amp; Khu Vườn</h2>
              </div>
              <p className="mt-1 text-sm font-bold text-slate-600">
                Thay váy tiên cá, gọi Mèo Máy Xanh &amp; dán sticker vào lâu đài phép thuật!
              </p>
              <div className="mt-1.5 text-xs font-extrabold text-purple-600">
                🕒 Thời gian học hôm nay còn: {learningLeftMin} phút
              </div>
            </div>
          </button>
        )}
      </section>
    </div>
  );
};
