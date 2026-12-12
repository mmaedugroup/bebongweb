import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bot,
  Clock,
  Cloud,
  Download,
  Film,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { ScreenId } from '../types/app';
import { useAppStore } from '../store/useAppStore';
import { fetchVideoTitleOembed, parseYouTubeInput } from '../services/youtubeApi';
import { exportStateJson, parseImportedStateJson } from '../services/syncService';
import { computeActivityMetrics } from '../services/metricsService';
import {
  GEMINI_MODELS,
  generateDailyParentCoachSummary,
  getActiveGeminiKeys,
  getGeminiKeySlots,
  testAllGeminiKeys,
} from '../services/geminiService';
import { soundEngine } from '../services/soundEngine';

type ParentTab = 'stats' | 'limits' | 'videos' | 'ai' | 'sync';

interface ParentDashboardProps {
  onNavigate: (screen: ScreenId) => void;
  initialTab?: ParentTab;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  onNavigate,
  initialTab = 'stats',
}) => {
  const {
    state,
    syncStatus,
    syncError,
    updateSettings,
    resetWhoDefaults,
    addVideo,
    removeVideo,
    toggleVideo,
    resetTodayTimers,
    grantBonusMinutes,
    grantBonusStars,
    updateSyncConfig,
    syncNow,
    importFullState,
  } = useAppStore();

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [tab, setTab] = useState<ParentTab>(initialTab);

  // Add video form
  const [ytInput, setYtInput] = useState('');
  const [ytTitle, setYtTitle] = useState('');
  const [ytStatus, setYtStatus] = useState<string | null>(null);
  const [addingVideo, setAddingVideo] = useState(false);

  // Sync & PIN edit states
  const [newPin, setNewPin] = useState(state.settings.parentPin);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // AI Coach & Gemini test states
  const [aiCoachText, setAiCoachText] = useState<string | null>(null);
  const [aiCoachLoading, setAiCoachLoading] = useState(false);
  const [aiTestResults, setAiTestResults] = useState<
    Array<{ slot: 1 | 2 | 3; ok: boolean; message: string }> | null
  >(null);
  const [aiTesting, setAiTesting] = useState(false);

  const metrics = useMemo(
    () => computeActivityMetrics(state.today, state.history, state.lifetime),
    [state.today, state.history, state.lifetime]
  );

  const handleDigit = (d: string) => {
    soundEngine.playTap();
    if (pinInput.length >= 4) return;
    const next = pinInput + d;
    setPinInput(next);
    setPinError(false);

    if (next.length === 4) {
      if (next === state.settings.parentPin) {
        soundEngine.playCorrect();
        setUnlocked(true);
      } else {
        soundEngine.playWrong();
        setPinError(true);
        window.setTimeout(() => setPinInput(''), 550);
      }
    }
  };

  if (!unlocked) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5 px-4 pb-12 pt-8">
        <div className="flex w-full items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="text-sm font-black text-slate-500">Khu Vực Phụ Huynh</span>
          <div className="w-11" />
        </div>

        <div className="flex w-full flex-col items-center rounded-[2rem] border-4 border-white bg-white/95 p-6 text-center shadow-toy">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-purple-600">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="mt-3 text-xl font-black text-slate-800">Nhập Mã PIN Phụ Huynh</h1>
          <p className="mt-1 text-xs font-bold text-slate-500">
            {state.settings.parentPin === '1234'
              ? 'Mã PIN mặc định ban đầu: 1234 (Ba mẹ có thể đổi sau khi vào)'
              : 'Nhập mã PIN 4 số của ba mẹ'}
          </p>

          {/* PIN Dots */}
          <div className="my-5 flex gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-2xl font-black transition-all ${
                  pinError
                    ? 'border-rose-400 bg-rose-50 text-rose-500'
                    : i < pinInput.length
                    ? 'border-purple-400 bg-purple-100 text-purple-700'
                    : 'border-slate-200 bg-slate-50 text-slate-300'
                }`}
              >
                {i < pinInput.length ? '●' : '○'}
              </div>
            ))}
          </div>

          {pinError && (
            <p className="mb-3 text-xs font-black text-rose-500">Mã PIN chưa đúng, thử lại nhé!</p>
          )}

          {/* Keypad */}
          <div className="grid w-full max-w-[260px] grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="toy-btn rounded-2xl bg-slate-100 py-3.5 text-xl font-black text-slate-700 hover:bg-purple-100"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPinInput('')}
              className="toy-btn rounded-2xl bg-rose-50 py-3.5 text-xs font-black text-rose-600"
            >
              Xóa
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="toy-btn rounded-2xl bg-slate-100 py-3.5 text-xl font-black text-slate-700 hover:bg-purple-100"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPinInput((p) => p.slice(0, -1))}
              className="toy-btn rounded-2xl bg-slate-100 py-3.5 text-sm font-black text-slate-600"
            >
              ←
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { settings, today, lifetime, recentAttempts, videos, sync } = state;
  const learningMin = Math.round(today.learningSec / 60);
  const youtubeMin = Math.round(today.youtubeSec / 60);
  const totalMin = Math.round((today.learningSec + today.youtubeSec) / 60);
  const lifetimeLearningMin = Math.round(lifetime.lifetimeLearningSec / 60);
  const lifetimeYoutubeMin = Math.round(lifetime.lifetimeYoutubeSec / 60);
  const accuracyPct =
    today.totalAnswers > 0 ? Math.round((today.correctAnswers / today.totalAnswers) * 100) : 0;

  const safeOverrideKeys: [string, string, string] = Array.isArray(settings.aiApiKeysOverride)
    ? [
        settings.aiApiKeysOverride[0] || '',
        settings.aiApiKeysOverride[1] || '',
        settings.aiApiKeysOverride[2] || '',
      ]
    : [settings.aiApiKeyOverride || '', '', ''];

  const geminiSlots = getGeminiKeySlots(safeOverrideKeys, settings.aiApiKeyOverride);
  const activeGeminiKeys = getActiveGeminiKeys(safeOverrideKeys, settings.aiApiKeyOverride);

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseYouTubeInput(ytInput);
    if (!parsed) {
      setYtStatus('Link hoặc ID YouTube không hợp lệ. Ba mẹ thử dán link youtube.com/watch?v=... hoặc playlist?list=... nhé.');
      return;
    }
    setAddingVideo(true);
    let finalTitle = ytTitle.trim();
    if (!finalTitle && parsed.type === 'video') {
      finalTitle = (await fetchVideoTitleOembed(parsed.youtubeId)) || 'Video chọn lọc cho Bé Bông';
    }
    if (!finalTitle) {
      finalTitle = parsed.type === 'playlist' ? 'Danh sách phát YouTube của Bé' : 'Video YouTube của Bé';
    }

    addVideo({
      title: finalTitle,
      subtitle: parsed.type === 'playlist' ? 'Danh sách phát ba mẹ thêm' : 'Video ba mẹ chọn',
      type: parsed.type,
      youtubeId: parsed.youtubeId,
      category: 'custom',
      emoji: parsed.type === 'playlist' ? '📺' : '🎀',
      color: 'from-pink-200 to-purple-200',
      enabled: true,
    });
    setYtInput('');
    setYtTitle('');
    setAddingVideo(false);
    setYtStatus(`Đã thêm "${finalTitle}" vào Rạp Phim!`);
  };

  const handleExportJson = () => {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `be-bong-backup-${today.dateKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedStateJson(String(reader.result || ''));
      if (parsed) {
        importFullState(parsed);
        setSyncMessage('Đã khôi phục dữ liệu thành công!');
      } else {
        setSyncMessage('File không đúng định dạng backup của app.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pb-12 pt-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-4 border-white bg-white/95 p-4 shadow-toy-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 text-purple-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800">👨‍👩‍👧 Bảng Điều Khiển Phụ Huynh</h1>
            <p className="text-xs font-bold text-slate-500">
              Tùy chỉnh linh động thời gian học, giới hạn YouTube, video Nastya &amp; đồng bộ 3 thiết bị
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="rounded-2xl bg-pink-500 px-4 py-2 text-sm font-black text-white shadow-sm"
        >
          Về Màn Hình Bé
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'stats' as ParentTab, label: 'Tổng Quan & Lũy Kế', icon: BarChart3 },
          { id: 'limits' as ParentTab, label: 'Giới Hạn & Bảo Vệ Mắt', icon: Clock },
          { id: 'videos' as ParentTab, label: 'Quản Lý Video Nastya', icon: Film },
          { id: 'ai' as ParentTab, label: 'AI Gemini 3.8', icon: Bot },
          { id: 'sync' as ParentTab, label: 'Đồng Bộ 3 Thiết Bị', icon: Cloud },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setTab(t.id);
              }}
              className={`toy-btn flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-black ${
                tab === t.id
                  ? 'bg-purple-600 text-white shadow-toy-sm'
                  : 'bg-white text-slate-700 hover:bg-purple-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STATS & CUMULATIVE METRICS */}
      {tab === 'stats' && (
        <div className="space-y-4">
          {/* 4 Cumulative KPI Cards */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-3xl border-4 border-white bg-gradient-to-br from-amber-50 to-pink-50 p-4 shadow-toy-sm">
              <div className="text-xs font-extrabold text-amber-700">🏆 Tổng sao lũy kế</div>
              <div className="mt-1 text-2xl font-black text-amber-900">{lifetime.lifetimeStars} ⭐</div>
              <div className="mt-1 text-[11px] font-bold text-pink-700">
                {metrics.rankBadge.emoji} {metrics.rankBadge.title}
              </div>
            </div>

            <div className="rounded-3xl border-4 border-white bg-gradient-to-br from-orange-50 to-rose-50 p-4 shadow-toy-sm">
              <div className="text-xs font-extrabold text-orange-700">🔥 Chuỗi ngày học</div>
              <div className="mt-1 text-2xl font-black text-orange-900">
                {metrics.currentStudyStreak} ngày liên tục
              </div>
              <div className="mt-1 text-[11px] font-bold text-slate-600">
                Tổng đã học: {metrics.totalStudyDays} ngày (Kỷ lục: {metrics.longestStudyStreak})
              </div>
            </div>

            <div className="rounded-3xl border-4 border-white bg-gradient-to-br from-emerald-50 to-teal-50 p-4 shadow-toy-sm">
              <div className="text-xs font-extrabold text-emerald-700">📚 Phút học cộng dồn</div>
              <div className="mt-1 text-2xl font-black text-emerald-900">
                {learningMin}p hôm nay
              </div>
              <div className="mt-1 text-[11px] font-bold text-slate-600">
                Lũy kế: {lifetimeLearningMin} phút ({lifetime.totalCorrect} câu đúng)
              </div>
            </div>

            <div className="rounded-3xl border-4 border-white bg-gradient-to-br from-sky-50 to-purple-50 p-4 shadow-toy-sm">
              <div className="text-xs font-extrabold text-sky-700">📺 Phút xem YouTube</div>
              <div className="mt-1 text-2xl font-black text-sky-900">{youtubeMin}p hôm nay</div>
              <div className="mt-1 text-[11px] font-bold text-slate-600">
                Lũy kế: {lifetimeYoutubeMin}p • Xem {metrics.totalYoutubeDays} ngày ({metrics.currentYoutubeStreak} liên tục)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm">
              <h2 className="text-lg font-black text-slate-800">⏱️ Thời Gian Hôm Nay ({today.dateKey})</h2>
              <div className="mt-4 space-y-4">
                {[
                  { label: 'Tổng thời gian màn hình', used: totalMin, max: settings.dailyTotalLimitMin, color: 'bg-purple-500' },
                  { label: 'Thời gian học vui', used: learningMin, max: settings.dailyLearningLimitMin, color: 'bg-emerald-500' },
                  { label: 'Thời gian xem YouTube', used: youtubeMin, max: settings.dailyYoutubeLimitMin, color: 'bg-pink-500' },
                ].map((bar) => {
                  const pct = Math.min(100, Math.round((bar.used / Math.max(1, bar.max)) * 100));
                  return (
                    <div key={bar.label}>
                      <div className="flex justify-between text-xs font-extrabold text-slate-600">
                        <span>{bar.label}</span>
                        <span>{bar.used} / {bar.max} phút</span>
                      </div>
                      <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => grantBonusMinutes(5)}
                  className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-black text-emerald-800 hover:bg-emerald-200"
                >
                  +5 phút thưởng hôm nay
                </button>
                <button
                  type="button"
                  onClick={() => grantBonusStars(5)}
                  className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-black text-amber-800 hover:bg-amber-200"
                >
                  +5 ⭐ thưởng cho bé
                </button>
                <button
                  type="button"
                  onClick={resetTodayTimers}
                  className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-200"
                >
                  Đặt lại đồng hồ hôm nay
                </button>
              </div>
            </div>

            <div className="rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm">
              <h2 className="text-lg font-black text-slate-800">🌟 Kết Quả Học Tập Hôm Nay</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-pink-50 p-3">
                  <div className="text-xs font-bold text-pink-700">Ghép Từ Tiếng Việt</div>
                  <div className="text-2xl font-black text-pink-900">{today.bySubject.vietnamese} câu đúng</div>
                </div>
                <div className="rounded-2xl bg-sky-50 p-3">
                  <div className="text-xs font-bold text-sky-700">Toán Tư Duy</div>
                  <div className="text-2xl font-black text-sky-900">{today.bySubject.math} câu đúng</div>
                </div>
                <div className="rounded-2xl bg-purple-50 p-3">
                  <div className="text-xs font-bold text-purple-700">Đọc Tiếng Anh</div>
                  <div className="text-2xl font-black text-purple-900">{today.bySubject.english} câu đúng</div>
                </div>
                <div className="rounded-2xl bg-amber-50 p-3">
                  <div className="text-xs font-bold text-amber-700">Độ chính xác</div>
                  <div className="text-2xl font-black text-amber-900">{accuracyPct}%</div>
                </div>
              </div>

              {/* AI Daily Coach */}
              <div className="mt-4 rounded-2xl border border-purple-100 bg-purple-50/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-black text-purple-800">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Nhận xét từ AI Gemini</span>
                  </span>
                  <button
                    type="button"
                    disabled={aiCoachLoading}
                    onClick={async () => {
                      if (activeGeminiKeys.length === 0) {
                        setAiCoachText('Chưa có Gemini API Key. Ba mẹ hãy thêm key trong tab "AI Gemini 3.8" hoặc file .env.');
                        return;
                      }
                      setAiCoachLoading(true);
                      try {
                        const text = await generateDailyParentCoachSummary(
                          today,
                          lifetime,
                          metrics,
                          recentAttempts,
                          activeGeminiKeys,
                          settings.aiModel
                        );
                        setAiCoachText(text);
                      } catch (err) {
                        setAiCoachText(err instanceof Error ? err.message : 'Không gọi được AI.');
                      } finally {
                        setAiCoachLoading(false);
                      }
                    }}
                    className="rounded-xl bg-purple-600 px-3 py-1 text-[11px] font-black text-white hover:bg-purple-700"
                  >
                    {aiCoachLoading ? 'Đang phân tích...' : 'Phân tích hôm nay'}
                  </button>
                </div>
                {aiCoachText && (
                  <p className="mt-2 whitespace-pre-line text-xs font-bold text-slate-700">
                    {aiCoachText}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 30-Day Activity Calendar */}
          <div className="rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black text-slate-800">📅 Lịch 30 Ngày Học &amp; Xem</h2>
              <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded bg-emerald-400" /> Có học
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded bg-pink-400" /> Có xem YT
                </span>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {metrics.last30Days.map((day) => (
                <div
                  key={day.dateKey}
                  title={`${day.dateKey}: Học ${day.learningMin}p (${day.correctAnswers} đúng) • Xem YT ${day.youtubeMin}p • +${day.starsEarned}⭐`}
                  className={`flex flex-col items-center rounded-xl border p-1.5 text-center ${
                    day.studied
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-slate-100 bg-slate-50/70'
                  }`}
                >
                  <span className="text-[10px] font-black text-slate-600">{day.shortLabel}</span>
                  <div className="mt-1 flex gap-1">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        day.studied ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        day.watched ? 'bg-pink-500' : 'bg-slate-200'
                      }`}
                    />
                  </div>
                  <span className="mt-0.5 text-[9px] font-bold text-slate-500">
                    {day.learningMin > 0 ? `${day.learningMin}p` : '-'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WHO/AAP LIMITS & EYE CARE */}
      {tab === 'limits' && (
        <div className="rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-black text-slate-800">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span>Cài Đặt Linh Động (Mặc định chuẩn WHO &amp; AAP cho trẻ 5 tuổi)</span>
              </h2>
              <p className="text-xs font-bold text-slate-500">
                Khuyến nghị cho bé 5 tuổi: tổng màn hình ≤ 45–60 phút/ngày, nghỉ mắt mỗi 15 phút, khóa giờ ngủ trước 20:30.
              </p>
            </div>
            <button
              type="button"
              onClick={resetWhoDefaults}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3.5 py-2 text-xs font-black text-emerald-800 hover:bg-emerald-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Khôi phục chuẩn WHO/AAP</span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Child Name & PIN */}
            <div className="space-y-3 rounded-2xl bg-pink-50/60 p-4">
              <label className="block">
                <span className="text-xs font-black text-slate-700">Tên gọi thân mật của bé</span>
                <input
                  type="text"
                  value={settings.childName}
                  onChange={(e) => updateSettings({ childName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-sm font-bold"
                />
              </label>

              <div className="flex items-end gap-2">
                <label className="flex-1">
                  <span className="text-xs font-black text-slate-700">Đổi mã PIN (4 số)</span>
                  <input
                    type="text"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="mt-1 w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-sm font-bold"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (newPin.length === 4) {
                      updateSettings({ parentPin: newPin });
                      setSyncMessage('Đã cập nhật mã PIN mới!');
                    }
                  }}
                  className="rounded-xl bg-pink-500 px-4 py-2 text-sm font-black text-white"
                >
                  Lưu PIN
                </button>
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-3 rounded-2xl bg-sky-50/60 p-4">
              {[
                {
                  label: `Tổng thời gian màn hình/ngày: ${settings.dailyTotalLimitMin} phút`,
                  val: settings.dailyTotalLimitMin,
                  min: 15,
                  max: 120,
                  step: 5,
                  key: 'dailyTotalLimitMin' as const,
                },
                {
                  label: `Giới hạn học tối đa/ngày: ${settings.dailyLearningLimitMin} phút`,
                  val: settings.dailyLearningLimitMin,
                  min: 10,
                  max: 60,
                  step: 5,
                  key: 'dailyLearningLimitMin' as const,
                },
                {
                  label: `Giới hạn YouTube tối đa/ngày: ${settings.dailyYoutubeLimitMin} phút`,
                  val: settings.dailyYoutubeLimitMin,
                  min: 5,
                  max: 90,
                  step: 5,
                  key: 'dailyYoutubeLimitMin' as const,
                },
                {
                  label: `Số sao để mở 1 lần xem YouTube: ${settings.starsPerYoutubeSession} ⭐ (~${Math.max(
                    1,
                    Math.round(settings.starsPerYoutubeSession / 6)
                  )} phút học)`,
                  val: settings.starsPerYoutubeSession,
                  min: 6,
                  max: 60,
                  step: 2,
                  key: 'starsPerYoutubeSession' as const,
                },
                {
                  label: `Thời lượng mỗi lần xem YouTube: ${settings.youtubeSessionMin} phút`,
                  val: settings.youtubeSessionMin,
                  min: 3,
                  max: 25,
                  step: 1,
                  key: 'youtubeSessionMin' as const,
                },
              ].map((s) => (
                <label key={s.key} className="block">
                  <div className="text-xs font-black text-slate-700">{s.label}</div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={s.val}
                    onChange={(e) => updateSettings({ [s.key]: Number(e.target.value) })}
                    className="mt-1 w-full accent-purple-500"
                  />
                </label>
              ))}
            </div>

            {/* Eye Care & Bedtime */}
            <div className="space-y-3 rounded-2xl bg-purple-50/60 p-4">
              <div className="text-sm font-black text-purple-900">👀 Bảo Vệ Mắt &amp; Giờ Đi Ngủ</div>
              <label className="flex items-center justify-between text-sm font-bold text-slate-700">
                <span>Lọc ánh sáng xanh dịu mắt</span>
                <input
                  type="checkbox"
                  checked={settings.warmEyeCareFilter}
                  onChange={(e) => updateSettings({ warmEyeCareFilter: e.target.checked })}
                  className="h-5 w-5 accent-purple-600"
                />
              </label>
              <label className="flex items-center justify-between text-sm font-bold text-slate-700">
                <span>Nhắc nghỉ mắt 20 giây mỗi {settings.eyeRestIntervalMin} phút</span>
                <input
                  type="checkbox"
                  checked={settings.eyeRestEnabled}
                  onChange={(e) => updateSettings({ eyeRestEnabled: e.target.checked })}
                  className="h-5 w-5 accent-purple-600"
                />
              </label>
              <div className="space-y-2.5 rounded-xl border border-purple-100 bg-white/80 p-3">
                <div className="text-xs font-black text-purple-800">🌙 Chế độ giới hạn giờ đi ngủ</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        bedtimeEnabled: true,
                        bedtimeStart: '20:30',
                        bedtimeEnd: '07:00',
                      })
                    }
                    className={`rounded-xl px-2 py-2 text-xs font-black transition ${
                      settings.bedtimeEnabled &&
                      settings.bedtimeStart === '20:30' &&
                      settings.bedtimeEnd === '07:00'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
                    }`}
                  >
                    Mặc định (20:30)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        bedtimeEnabled: true,
                        bedtimeStart:
                          settings.bedtimeStart === '20:30' ? '21:30' : settings.bedtimeStart,
                      })
                    }
                    className={`rounded-xl px-2 py-2 text-xs font-black transition ${
                      settings.bedtimeEnabled &&
                      !(settings.bedtimeStart === '20:30' && settings.bedtimeEnd === '07:00')
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
                    }`}
                  >
                    Tự đặt giờ
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSettings({ bedtimeEnabled: false })}
                    className={`rounded-xl px-2 py-2 text-xs font-black transition ${
                      !settings.bedtimeEnabled
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Tắt giới hạn
                  </button>
                </div>

                {settings.bedtimeEnabled ? (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500">Chọn nhanh giờ ngủ:</span>
                      {['20:30', '21:00', '21:30', '22:00', '22:30'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => updateSettings({ bedtimeEnabled: true, bedtimeStart: t })}
                          className={`rounded-lg px-2 py-1 text-[11px] font-black ${
                            settings.bedtimeStart === t
                              ? 'bg-pink-500 text-white'
                              : 'bg-pink-50 text-pink-700 hover:bg-pink-100'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs font-black text-slate-600">
                        Bắt đầu ngủ từ
                        <input
                          type="time"
                          value={settings.bedtimeStart}
                          onChange={(e) =>
                            updateSettings({ bedtimeEnabled: true, bedtimeStart: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-purple-200 bg-white px-2.5 py-1.5 text-sm font-bold"
                        />
                      </label>
                      <label className="text-xs font-black text-slate-600">
                        Mở lại lúc sáng
                        <input
                          type="time"
                          value={settings.bedtimeEnd}
                          onChange={(e) =>
                            updateSettings({ bedtimeEnabled: true, bedtimeEnd: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-purple-200 bg-white px-2.5 py-1.5 text-sm font-bold"
                        />
                      </label>
                    </div>
                  </>
                ) : (
                  <p className="text-xs font-bold text-emerald-700">
                    ✓ Đang tắt giới hạn giờ đi ngủ — bé có thể học bất cứ lúc nào.
                  </p>
                )}
              </div>
            </div>

            {/* Difficulty levels */}
            <div className="space-y-3 rounded-2xl bg-amber-50/60 p-4">
              <div className="text-sm font-black text-amber-900">🎯 Độ Khó Các Môn Học</div>
              {(
                [
                  { key: 'vietnamese' as const, label: 'Tiếng Việt (Chữ cái & Ghép từ)' },
                  { key: 'math' as const, label: 'Toán (Đếm & Cộng trừ)' },
                  { key: 'english' as const, label: 'Tiếng Anh (Nghe & Nói tự nhiên)' },
                ]
              ).map((subj) => (
                <div key={subj.key} className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">{subj.label}</span>
                  <select
                    value={settings.difficulty[subj.key]}
                    onChange={(e) =>
                      updateSettings({
                        difficulty: {
                          ...settings.difficulty,
                          [subj.key]: e.target.value as 'basic' | 'plus',
                        },
                      })
                    }
                    className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-black"
                  >
                    <option value="basic">Cơ bản (5 tuổi mới bắt đầu)</option>
                    <option value="plus">Nâng cao (Nhiều chữ &amp; câu dài hơn)</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VIDEO MANAGER */}
      {tab === 'videos' && (
        <div className="space-y-4 rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm md:p-6">
          <h2 className="text-lg font-black text-slate-800">
            🎬 Quản Lý Kênh &amp; Video Like Nastya (Tiếng Anh)
          </h2>
          <p className="text-xs font-bold text-slate-500">
            Ba mẹ có thể bật/tắt các kênh Nastya có sẵn hoặc dán thêm bất kỳ link Video, Shorts, Playlist hoặc Channel ID YouTube nào bên dưới.
          </p>

          <form onSubmit={handleAddVideo} className="grid grid-cols-1 gap-3 rounded-2xl bg-pink-50/70 p-4 md:grid-cols-12">
            <input
              type="text"
              value={ytInput}
              onChange={(e) => setYtInput(e.target.value)}
              placeholder="Dán link video/playlist YouTube (vd: https://www.youtube.com/watch?v=...)"
              className="rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm font-bold md:col-span-6"
            />
            <input
              type="text"
              value={ytTitle}
              onChange={(e) => setYtTitle(e.target.value)}
              placeholder="Tên hiển thị (để trống sẽ tự lấy tên)"
              className="rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm font-bold md:col-span-4"
            />
            <button
              type="submit"
              disabled={addingVideo}
              className="toy-btn flex items-center justify-center gap-1.5 rounded-xl bg-pink-500 px-4 py-2.5 text-sm font-black text-white md:col-span-2"
            >
              <Plus className="h-4 w-4" />
              <span>{addingVideo ? 'Đang thêm...' : 'Thêm Video'}</span>
            </button>
          </form>

          {ytStatus && (
            <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-black text-emerald-700">
              {ytStatus}
            </div>
          )}

          <div className="space-y-2.5">
            {videos.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{v.emoji}</span>
                  <div>
                    <div className="text-sm font-black text-slate-800">{v.title}</div>
                    <div className="text-xs font-bold text-slate-500">
                      {v.type === 'playlist' ? 'Playlist' : 'Video'} • ID: {v.youtubeId}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleVideo(v.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-black ${
                      v.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {v.enabled ? 'Đang hiện cho bé' : 'Đang ẩn'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeVideo(v.id)}
                    className="rounded-xl bg-rose-100 p-2 text-rose-600 hover:bg-rose-200"
                    title="Xóa nguồn này"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: AI GEMINI 3.8 */}
      {tab === 'ai' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-4 rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm">
            <h2 className="flex items-center gap-2 text-lg font-black text-slate-800">
              <Bot className="h-5 w-5 text-purple-600" />
              <span>AI Gemini Tạo Đề Thích Ứng</span>
            </h2>

            <div className="rounded-2xl bg-purple-50 px-4 py-3 text-xs font-bold text-purple-900">
              Trạng thái xoay tour:{' '}
              {activeGeminiKeys.length > 0 ? (
                <span className="text-emerald-700">
                  ✅ Đang xoay tour &amp; dự phòng {activeGeminiKeys.length} / 3 key
                </span>
              ) : (
                <span className="text-amber-700">
                  ⚠️ Chưa có API Key nào (hiện dùng 170+ bài có sẵn offline)
                </span>
              )}
            </div>

            <label className="flex items-center justify-between rounded-2xl bg-pink-50 px-4 py-3 text-sm font-black text-pink-900">
              <span>Bật AI tạo đề theo kết quả làm bài</span>
              <input
                type="checkbox"
                checked={settings.aiEnabled}
                onChange={(e) => updateSettings({ aiEnabled: e.target.checked })}
                className="h-5 w-5 accent-pink-500"
              />
            </label>

            <label className="block">
              <span className="text-xs font-black text-slate-700">Phiên bản Gemini Flash ưu tiên</span>
              <select
                value={settings.aiModel}
                onChange={(e) => updateSettings({ aiModel: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold"
              >
                {GEMINI_MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m} {m === 'gemini-3.8-flash' ? '(Mới nhất - Khuyên dùng)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-2.5">
              <div className="text-xs font-black text-slate-700">
                3 API Key xoay tour &amp; dự phòng (để trống nếu đã đặt trong file .env):
              </div>
              {([0, 1, 2] as const).map((idx) => {
                const slotInfo = geminiSlots[idx];
                const slotLabel =
                  idx === 0 ? 'Key 1 (Chính)' : idx === 1 ? 'Key 2 (Dự phòng 1)' : 'Key 3 (Dự phòng 2)';
                return (
                  <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-2.5">
                    <div className="mb-1 flex items-center justify-between text-xs font-black">
                      <span className="text-slate-700">{slotLabel}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] ${
                          slotInfo.source === 'env'
                            ? 'bg-emerald-100 text-emerald-700'
                            : slotInfo.source === 'override'
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {slotInfo.source === 'env'
                          ? 'Từ file .env'
                          : slotInfo.source === 'override'
                          ? 'Nhập tay'
                          : 'Chưa điền'}
                      </span>
                    </div>
                    <input
                      type="password"
                      value={safeOverrideKeys[idx] || ''}
                      onChange={(e) => {
                        const next: [string, string, string] = [...safeOverrideKeys] as [
                          string,
                          string,
                          string,
                        ];
                        next[idx] = e.target.value;
                        updateSettings({
                          aiApiKeysOverride: next,
                          aiApiKeyOverride: next[0],
                        });
                      }}
                      placeholder={
                        slotInfo.source === 'env'
                          ? 'Đang dùng sẵn từ .env (dán mới để ghi đè)'
                          : 'AIzaSy...'
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold"
                    />
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={aiTesting}
              onClick={async () => {
                setAiTesting(true);
                const results = await testAllGeminiKeys(geminiSlots, settings.aiModel);
                setAiTestResults(results);
                setAiTesting(false);
              }}
              className="toy-btn flex items-center justify-center gap-2 rounded-2xl bg-purple-600 px-5 py-2.5 text-sm font-black text-white shadow-toy-sm"
            >
              <Sparkles className="h-4 w-4" />
              <span>{aiTesting ? 'Đang kiểm tra 3 key...' : 'Kiểm Tra Tất Cả 3 Key'}</span>
            </button>

            {aiTestResults && (
              <div className="space-y-1.5 rounded-xl bg-slate-100 p-3 text-xs font-bold">
                {aiTestResults.map((r) => (
                  <div
                    key={r.slot}
                    className={r.ok ? 'text-emerald-700' : 'text-slate-600'}
                  >
                    {r.ok ? '✅' : '⚪'} Key {r.slot}: {r.message}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm">
            <h2 className="text-lg font-black text-slate-800">🔑 Cách đặt 3 Key xoay tour vào file .env</h2>
            <p className="text-xs font-bold text-slate-600">
              Hệ thống sẽ <strong>tự động xoay vòng Key 1 → Key 2 → Key 3</strong> và khi 1 key hết lượt miễn phí (429), key tiếp theo sẽ tự động thay thế ngay lập tức:
            </p>
            <ol className="list-decimal space-y-2 pl-4 text-xs font-bold text-slate-600">
              <li>
                Lấy 1–3 key miễn phí tại <code>aistudio.google.com/apikey</code>.
              </li>
              <li>
                Mở file <code>d:\APP cho BONG\.env</code> và dán tối đa 3 key vào:
                <pre className="mt-1 overflow-x-auto rounded-xl bg-slate-900 p-2 text-[11px] text-emerald-300">
                  VITE_GEMINI_API_KEY_1=AIzaSy_key_1
                  {'\n'}VITE_GEMINI_API_KEY_2=AIzaSy_key_2
                  {'\n'}VITE_GEMINI_API_KEY_3=AIzaSy_key_3
                  {'\n'}VITE_GEMINI_MODEL=gemini-3.8-flash
                </pre>
              </li>
              <li>
                Chạy lại <code>npm run build</code> rồi <code>firebase deploy --only hosting</code> để cả 3 thiết bị cùng dùng tự động trên <code>be-bong.web.app</code>.
              </li>
            </ol>
            <div className="rounded-2xl bg-amber-50 p-3 text-xs font-bold text-amber-800">
              🛡️ AI chỉ chạy ngầm tạo sẵn từng lô 5 bài học an toàn và luôn có code kiểm tra chính tả/phép tính. Nếu mất mạng, app tự chuyển mượt sang kho 170+ bài có sẵn!
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CLOUD SYNC & BACKUP */}
      {tab === 'sync' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm">
            <h2 className="flex items-center gap-2 text-lg font-black text-slate-800">
              <Cloud className="h-5 w-5 text-sky-500" />
              <span>Đồng Bộ Tự Động Giữa 3 Thiết Bị</span>
            </h2>
            <p className="text-xs font-bold text-slate-600">
              Dùng <strong>Firebase Realtime Database miễn phí</strong> để điện thoại, máy tính bảng Android và laptop tự động đồng bộ sao, váy công chúa và thời gian đã dùng trong ngày!
            </p>

            <label className="flex items-center justify-between rounded-2xl bg-sky-50 px-3.5 py-2.5 text-sm font-black text-sky-900">
              <span>Bật đồng bộ Cloud tự động</span>
              <input
                type="checkbox"
                checked={sync.enabled}
                onChange={(e) => updateSyncConfig({ enabled: e.target.checked })}
                className="h-5 w-5 accent-sky-600"
              />
            </label>

            <label className="block">
              <span className="text-xs font-black text-slate-700">Firebase Database URL</span>
              <input
                type="url"
                value={sync.firebaseUrl}
                onChange={(e) => updateSyncConfig({ firebaseUrl: e.target.value })}
                placeholder="https://ten-du-an-default-rtdb.asia-southeast1.firebasedatabase.app"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
              />
            </label>

            <label className="block">
              <span className="text-xs font-black text-slate-700">Mã Gia Đình (nhập giống nhau trên cả 3 máy)</span>
              <input
                type="text"
                value={sync.familyCode}
                onChange={(e) => updateSyncConfig({ familyCode: e.target.value })}
                placeholder="be-bong-2026"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
              />
            </label>

            <button
              type="button"
              onClick={async () => {
                const res = await syncNow();
                setSyncMessage(
                  res.ok ? 'Đồng bộ thành công với Cloud!' : res.error || 'Chưa đồng bộ được.'
                );
              }}
              className="toy-btn flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-5 py-2.5 text-sm font-black text-white shadow-toy-sm"
            >
              <RefreshCw className={`h-4 w-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              <span>Đồng Bộ Ngay Bây Giờ</span>
            </button>

            {(syncMessage || syncError) && (
              <div className="rounded-xl bg-slate-100 p-2.5 text-xs font-bold text-slate-700">
                {syncMessage || syncError}
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-3xl border-4 border-white bg-white/95 p-5 shadow-toy-sm">
            <h2 className="text-lg font-black text-slate-800">📱 Hướng Dẫn Nhanh Cho Ba Mẹ</h2>
            <ol className="list-decimal space-y-1.5 pl-4 text-xs font-bold text-slate-600">
              <li>
                <strong>Cài thành app trên Tablet Android:</strong> Mở link web bằng Chrome trên máy tính bảng → bấm dấu 3 chấm góc phải → chọn <em>&ldquo;Thêm vào Màn hình chính / Cài đặt ứng dụng&rdquo;</em> để chạy toàn màn hình như app thật.
              </li>
              <li>
                <strong>Đồng bộ 3 máy miễn phí:</strong> Tạo 1 project miễn phí trên <code>console.firebase.google.com</code> → mở mục <em>Realtime Database</em> → chọn Create Database → dán đường dẫn URL vào ô bên trái trên cả 3 thiết bị.
              </li>
              <li>
                <strong>Sao lưu thủ công nhanh:</strong> Không cần tạo tài khoản vẫn có thể xuất/nhập file dữ liệu ngay bên dưới.
              </li>
            </ol>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="toy-btn flex items-center gap-1.5 rounded-xl bg-purple-100 px-4 py-2.5 text-xs font-black text-purple-800"
              >
                <Download className="h-4 w-4" />
                <span>Tải File Sao Lưu</span>
              </button>

              <label className="toy-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-pink-100 px-4 py-2.5 text-xs font-black text-pink-800">
                <Upload className="h-4 w-4" />
                <span>Khôi Phục Từ File</span>
                <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
