import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Film, Shuffle, Sparkles, Star } from 'lucide-react';
import { ScreenId, VideoSource } from '../types/app';
import { useAppStore } from '../store/useAppStore';
import { YTPlayerInstance, loadYouTubeIframeApi } from '../services/youtubeApi';
import { BunnyMascot } from './art/BunnyMascot';
import { soundEngine } from '../services/soundEngine';
import { speakVi } from '../services/voiceEngine';

interface YouTubeCinemaProps {
  onNavigate: (screen: ScreenId) => void;
}

function formatMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const YouTubeCinema: React.FC<YouTubeCinemaProps> = ({ onNavigate }) => {
  const { state, startYoutubeSession, endYoutubeSession, markYoutubeWarned } = useAppStore();
  const { stars, settings, today, activeYoutubeSession, videos } = state;

  const enabledVideos = useMemo(() => videos.filter((v) => v.enabled), [videos]);
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    () => enabledVideos[0]?.id || ''
  );
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [sessionJustEnded, setSessionJustEnded] = useState(false);

  const selectedSource: VideoSource | undefined = useMemo(
    () => enabledVideos.find((v) => v.id === selectedVideoId) || enabledVideos[0],
    [enabledVideos, selectedVideoId]
  );

  // Unmanaged DOM wrapper so YouTube iframe replacement never collides with React
  const mountNodeRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const wasActiveRef = useRef(activeYoutubeSession.active);

  const dailyYoutubeLeftSec = Math.max(
    0,
    settings.dailyYoutubeLimitMin * 60 - today.youtubeSec
  );
  const dailyTotalLeftSec = Math.max(
    0,
    settings.dailyTotalLimitMin * 60 - (today.learningSec + today.youtubeSec)
  );
  const maxAvailableSec = Math.min(dailyYoutubeLeftSec, dailyTotalLeftSec);
  const starsNeeded = Math.max(0, settings.starsPerYoutubeSession - stars);

  // Detect natural timer expiration -> gentle voice & auto-close screen
  useEffect(() => {
    if (wasActiveRef.current && !activeYoutubeSession.active) {
      setSessionJustEnded(true);
      soundEngine.playLullaby();
      speakVi('Hết giờ xem phim rồi Bé Bông ơi! Mình nghỉ mắt một chút nhé!');
    }
    wasActiveRef.current = activeYoutubeSession.active;
  }, [activeYoutubeSession.active]);

  // 1-minute gentle reminder banner + voice
  useEffect(() => {
    if (
      activeYoutubeSession.active &&
      activeYoutubeSession.remainingSec <= 60 &&
      activeYoutubeSession.remainingSec > 0 &&
      !activeYoutubeSession.warnedOneMin
    ) {
      markYoutubeWarned();
      speakVi('Còn 1 phút nữa là rạp phim đóng cửa rồi nha Bé Bông!');
    }
  }, [
    activeYoutubeSession.active,
    activeYoutubeSession.remainingSec,
    activeYoutubeSession.warnedOneMin,
    markYoutubeWarned,
  ]);

  // Mount & manage YouTube IFrame Player safely
  useEffect(() => {
    if (!activeYoutubeSession.active || !selectedSource || !mountNodeRef.current) {
      return;
    }

    let cancelled = false;
    let consecutiveErrors = 0;
    setPlayerError(null);
    const container = mountNodeRef.current;
    container.innerHTML = '';

    const originParam =
      typeof window !== 'undefined' && window.location?.origin
        ? `&origin=${encodeURIComponent(window.location.origin)}`
        : '';
    const embedSrc =
      selectedSource.type === 'playlist'
        ? `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(
            selectedSource.youtubeId
          )}&enablejsapi=1&autoplay=1&rel=0&modestbranding=1&playsinline=1&fs=1${originParam}`
        : `https://www.youtube.com/embed/${encodeURIComponent(
            selectedSource.youtubeId
          )}?enablejsapi=1&autoplay=1&rel=0&modestbranding=1&playsinline=1&fs=1${originParam}`;

    const iframeEl = document.createElement('iframe');
    iframeEl.className = 'h-full w-full border-0';
    iframeEl.src = embedSrc;
    iframeEl.allow =
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframeEl.allowFullscreen = true;
    iframeEl.referrerPolicy = 'strict-origin-when-cross-origin';
    container.appendChild(iframeEl);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(iframeEl, {
          events: {
            onError: (e) => {
              if (cancelled) return;
              // If one video in playlist isn't embeddable or invalid (2/100/101/150), auto-skip to next
              if (
                selectedSource.type === 'playlist' &&
                consecutiveErrors < 5 &&
                (e.data === 2 || e.data === 100 || e.data === 101 || e.data === 150)
              ) {
                consecutiveErrors += 1;
                try {
                  playerRef.current?.nextVideo();
                  return;
                } catch {
                  // fall through
                }
              }
              setPlayerError(
                'Video này chưa cho phép phát nhúng hoặc đang mất mạng. Bé chọn kênh Nastya khác nhé!'
              );
            },
          },
        });
      })
      .catch(() => {
        // Even if YT JS API fails to attach, the native iframe still plays videoseries
      });

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
      if (container) container.innerHTML = '';
    };
  }, [activeYoutubeSession.active, selectedSource]);

  const handleUnlockCinema = () => {
    soundEngine.unlockAudio();
    const ok = startYoutubeSession();
    if (ok) {
      setSessionJustEnded(false);
      soundEngine.playMagic();
      speakVi('Rạp phim Like Nastya mở cửa rồi! Chúc Bé Bông xem vui vẻ!');
    } else {
      soundEngine.playWrong();
    }
  };

  const handleShuffleEpisode = () => {
    soundEngine.playTap();
    if (!playerRef.current) return;
    try {
      const list = playerRef.current.getPlaylist?.();
      if (list && list.length > 1 && playerRef.current.playVideoAt) {
        const randIdx = Math.floor(Math.random() * Math.min(list.length, 40));
        playerRef.current.playVideoAt(randIdx);
      } else {
        playerRef.current.nextVideo();
      }
    } catch {
      // ignore
    }
  };

  // Screen 1: Ticket Exchange / Locked / Ended
  if (!activeYoutubeSession.active) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-10 pt-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('home');
            }}
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-black text-slate-800">🎬 Rạp Phim Like Nastya</h1>
        </div>

        <div className="flex flex-col items-center rounded-[2rem] border-4 border-white bg-white/95 p-6 text-center shadow-toy md:p-8">
          <BunnyMascot mood={sessionJustEnded ? 'sleepy' : starsNeeded === 0 ? 'excited' : 'happy'} size={135} />

          {sessionJustEnded ? (
            <>
              <h2 className="mt-2 text-2xl font-black text-pink-600">
                Hết Giờ Xem Phim Rồi Bé Bông Ơi! ⏰
              </h2>
              <p className="mt-1 max-w-md text-sm font-bold text-slate-600">
                Rạp phim đã tự động tắt để bảo vệ đôi mắt xinh của bé. Mình chơi thêm trò học chữ hoặc toán để kiếm sao nhé!
              </p>
            </>
          ) : maxAvailableSec < 10 ? (
            <>
              <h2 className="mt-2 text-2xl font-black text-amber-700">
                Hôm Nay Bé Đã Xem Đủ Thời Gian Rồi! 🌙
              </h2>
              <p className="mt-1 max-w-md text-sm font-bold text-slate-600">
                Ngày mai rạp phim sẽ mở lại cho Bé Bông nha! Hôm nay bé vào trang trí lâu đài công chúa nhé!
              </p>
            </>
          ) : starsNeeded === 0 ? (
            <>
              <h2 className="mt-2 text-2xl font-black text-emerald-600">
                Bé Bông Đủ Sao Rồi! Mở Rạp Thôi! 🎉
              </h2>
              <p className="mt-1 text-base font-bold text-slate-600">
                Đổi <strong>{settings.starsPerYoutubeSession} ⭐</strong> để xem{' '}
                <strong>
                  {Math.min(settings.youtubeSessionMin, Math.ceil(maxAvailableSec / 60))} phút
                </strong>{' '}
                Like Nastya tiếng Anh!
              </p>
              <button
                type="button"
                onClick={handleUnlockCinema}
                className="toy-btn animate-rainbow-glow mt-5 flex items-center gap-2 rounded-3xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 px-8 py-4 text-xl font-black text-white shadow-toy"
              >
                <Film className="h-6 w-6" />
                <span>Mở Rạp Phim Ngay!</span>
              </button>
            </>
          ) : (
            <>
              <h2 className="mt-2 text-2xl font-black text-slate-800">
                Cần Thêm {starsNeeded} Ngôi Sao Nữa! ⭐
              </h2>
              <p className="mt-1 text-sm font-bold text-slate-600">
                Hiện bé có <strong>{stars} / {settings.starsPerYoutubeSession} ⭐</strong>. Chọn một trò chơi bên dưới để kiếm thêm sao thật nhanh nhé!
              </p>
              <div className="mt-4 flex w-full max-w-sm items-center gap-2 rounded-full bg-amber-100 p-1.5">
                <div
                  className="h-4 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((stars / Math.max(1, settings.starsPerYoutubeSession)) * 100)
                    )}%`,
                  }}
                />
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('vietnamese')}
                  className="toy-btn rounded-2xl bg-rose-500 px-5 py-3 text-sm font-black text-white shadow-toy-sm"
                >
                  🔤 Chơi Ghép Chữ
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('math')}
                  className="toy-btn rounded-2xl bg-sky-500 px-5 py-3 text-sm font-black text-white shadow-toy-sm"
                >
                  🐰 Đếm Toán Vui
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('english')}
                  className="toy-btn rounded-2xl bg-purple-500 px-5 py-3 text-sm font-black text-white shadow-toy-sm"
                >
                  🗣️ Nói Tiếng Anh
                </button>
              </div>
            </>
          )}

          <div className="mt-6 flex items-center gap-2 rounded-2xl bg-pink-50 px-4 py-2 text-xs font-extrabold text-pink-700">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            <span>
              Thời gian xem YouTube còn lại hôm nay: {Math.floor(maxAvailableSec / 60)} phút{' '}
              {maxAvailableSec % 60} giây
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Screen 2: Active Timed YouTube Cinema
  const totalSessionSec = Math.max(60, settings.youtubeSessionMin * 60);
  const pct = Math.min(100, Math.round((activeYoutubeSession.remainingSec / totalSessionSec) * 100));
  const isAlmostDone = activeYoutubeSession.remainingSec <= 60;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 pb-4 pt-2 md:px-5">
      {/* Top Timer Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border-4 border-white bg-white/95 px-4 py-2 shadow-toy-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('home');
            }}
            className="toy-btn flex h-10 w-10 items-center justify-center rounded-2xl bg-pink-100 text-pink-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-black text-slate-800 md:text-xl">
              🎬 Rạp Chiếu Phim của {settings.childName}
            </h1>
            <p className="text-xs font-bold text-slate-500">
              {selectedSource ? selectedSource.title : 'Chọn kênh bên dưới để xem'}
            </p>
          </div>
        </div>

        {/* Countdown */}
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 rounded-2xl px-4 py-2 font-black ${
              isAlmostDone
                ? 'animate-pulse bg-rose-100 text-rose-700'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            <span>⏳ Còn lại:</span>
            <span className="text-xl tabular-nums">{formatMMSS(activeYoutubeSession.remainingSec)}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              endYoutubeSession();
            }}
            className="rounded-2xl bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-600 hover:bg-slate-200"
          >
            Tắt sớm
          </button>
        </div>
      </div>

      {/* Sand timer bar */}
      <div className="h-3 w-full overflow-hidden rounded-full border-2 border-white bg-pink-100 shadow-inner">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            isAlmostDone
              ? 'bg-gradient-to-r from-rose-400 to-orange-400'
              : 'bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {isAlmostDone && (
        <div className="animate-pop-in rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-2 text-center text-sm font-black text-amber-800">
          ⏰ Sắp hết giờ xem rồi Bé Bông ơi! Chút nữa rạp phim sẽ tự động tắt nhé!
        </div>
      )}

      {/* Video Player + Controls */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-8">
          <div className="relative aspect-video w-full overflow-hidden rounded-[1.75rem] border-4 border-white bg-slate-900 shadow-toy">
            <div ref={mountNodeRef} className="h-full w-full" />
            {playerError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-pink-50/95 p-6 text-center">
                <span className="text-5xl">📺</span>
                <p className="mt-3 max-w-md text-base font-black text-slate-700">{playerError}</p>
              </div>
            )}
          </div>

          {selectedSource?.type === 'playlist' && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  playerRef.current?.previousVideo();
                }}
                className="toy-btn flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-slate-700 shadow-toy-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Tập Trước</span>
              </button>

              <button
                type="button"
                onClick={handleShuffleEpisode}
                className="toy-btn flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-purple-400 to-pink-400 px-5 py-2.5 text-sm font-black text-white shadow-toy-sm"
              >
                <Shuffle className="h-4 w-4" />
                <span>Đổi Tập Ngẫu Nhiên</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  playerRef.current?.nextVideo();
                }}
                className="toy-btn flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-slate-700 shadow-toy-sm"
              >
                <span>Tập Tiếp Theo</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Video/Channel Picker */}
        <div className="flex flex-col gap-3 rounded-[1.75rem] border-4 border-white bg-white/95 p-4 shadow-toy lg:col-span-4">
          <div className="flex items-center gap-1.5 text-base font-black text-pink-700">
            <Sparkles className="h-4 w-4" />
            <span>Chọn Kênh &amp; Tập Phim ({enabledVideos.length})</span>
          </div>

          {enabledVideos.length === 0 ? (
            <p className="rounded-2xl bg-pink-50 p-4 text-sm font-bold text-slate-600">
              Ba mẹ chưa bật video nào. Hãy vào mục Ba Mẹ → Quản lý video để thêm nhé!
            </p>
          ) : (
            <div className="pastel-scroll flex max-h-[400px] flex-col gap-2.5 overflow-y-auto pr-1">
              {enabledVideos.map((vid) => {
                const active = selectedSource?.id === vid.id;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setSelectedVideoId(vid.id);
                    }}
                    className={`toy-btn flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-all ${
                      active
                        ? 'border-pink-400 bg-pink-50 shadow-sm'
                        : 'border-slate-100 bg-slate-50/70 hover:border-pink-200'
                    }`}
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${vid.color} text-2xl`}
                    >
                      {vid.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-black text-slate-800">{vid.title}</div>
                      <div className="truncate text-xs font-bold text-slate-500">
                        {vid.subtitle || (vid.type === 'playlist' ? 'Nhiều tập tiếng Anh' : 'Video chọn lọc')}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
