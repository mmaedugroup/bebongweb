import React from 'react';
import { Lock, Moon, Eye, Trophy } from 'lucide-react';
import { BunnyMascot } from './art/BunnyMascot';
import { soundEngine } from '../services/soundEngine';

interface HealthOverlaysProps {
  warmEyeCareFilter: boolean;
  isBedtime: boolean;
  bedtimeStart?: string;
  bedtimeEnd?: string;
  isDailyLimitReached: boolean;
  eyeRestRemainingSec: number | null;
  childName: string;
  onSkipEyeRest: () => void;
  onOpenParent: () => void;
  isOnParentScreen: boolean;
}

export const HealthOverlays: React.FC<HealthOverlaysProps> = ({
  warmEyeCareFilter,
  isBedtime,
  bedtimeStart = '20:30',
  bedtimeEnd = '07:00',
  isDailyLimitReached,
  eyeRestRemainingSec,
  childName,
  onSkipEyeRest,
  onOpenParent,
  isOnParentScreen,
}) => {
  return (
    <>
      {/* Gentle warm blue-light eye-care filter */}
      {warmEyeCareFilter && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 bg-amber-100/20 mix-blend-multiply"
        />
      )}

      {/* Bedtime Lock */}
      {isBedtime && !isOnParentScreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-indigo-950/95 via-purple-950/95 to-slate-950/95 p-5 backdrop-blur-md">
          <div className="animate-pop-in flex max-w-md flex-col items-center rounded-[2rem] border-4 border-purple-300/30 bg-indigo-900/80 p-7 text-center text-white shadow-2xl">
            <Moon className="mb-2 h-10 w-10 text-amber-300" />
            <BunnyMascot mood="sleepy" size={140} />
            <h2 className="mt-2 text-2xl font-black text-pink-200">
              Chúc {childName} Ngủ Ngon Nha! 🌙
            </h2>
            <p className="mt-2 text-sm font-bold text-indigo-200">
              Đến giờ đi ngủ rồi! Thỏ Bông và lâu đài phép thuật cũng đi ngủ đây. Ngày mai chúng mình chơi tiếp nhé!
            </p>
            <div className="mt-3 rounded-full bg-white/10 px-3.5 py-1 text-xs font-extrabold text-amber-200">
              ⏰ Khung giờ khóa hiện tại: {bedtimeStart} – {bedtimeEnd}
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenParent();
              }}
              className="mt-5 flex items-center gap-1.5 rounded-2xl bg-white/15 px-4 py-2.5 text-xs font-extrabold text-indigo-100 hover:bg-white/25"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Ba mẹ mở khóa / Tự đặt giờ</span>
            </button>
          </div>
        </div>
      )}

      {/* Daily Total Limit Reached */}
      {!isBedtime && isDailyLimitReached && !isOnParentScreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pink-950/55 p-5 backdrop-blur-md">
          <div className="animate-pop-in flex max-w-md flex-col items-center rounded-[2rem] border-4 border-white bg-gradient-to-b from-pink-50 to-purple-50 p-7 text-center shadow-2xl">
            <Trophy className="mb-1 h-10 w-10 text-amber-500" />
            <BunnyMascot mood="happy" size={135} />
            <h2 className="mt-2 text-2xl font-black text-pink-700">
              Hôm Nay {childName} Giỏi Quá! 🎉
            </h2>
            <p className="mt-2 text-sm font-bold text-slate-600">
              Bé đã hoàn thành đủ thời gian dùng màn hình an toàn cho mắt hôm nay rồi! Giờ mình cùng chạy nhảy, vẽ tranh hoặc đọc sách giấy với ba mẹ nhé!
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenParent();
              }}
              className="mt-6 flex items-center gap-1.5 rounded-2xl bg-slate-200 px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-300"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Góc Ba Mẹ (Thưởng thêm giờ)</span>
            </button>
          </div>
        </div>
      )}

      {/* Eye-Rest 20-second Break */}
      {!isBedtime && !isDailyLimitReached && eyeRestRemainingSec !== null && !isOnParentScreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/45 p-5 backdrop-blur-sm">
          <div className="animate-pop-in flex max-w-md flex-col items-center rounded-[2rem] border-4 border-white bg-gradient-to-b from-emerald-50 to-sky-50 p-7 text-center shadow-2xl">
            <Eye className="mb-1 h-10 w-10 text-emerald-500" />
            <BunnyMascot mood="happy" size={125} />
            <h2 className="mt-2 text-2xl font-black text-emerald-800">
              Nghỉ Mắt 20 Giây Cùng Thỏ! 👀✨
            </h2>
            <p className="mt-2 text-sm font-bold text-slate-600">
              Bé Bông hãy nhìn ra cửa sổ hoặc nhìn một vật ở xa và chớp mắt nhẹ nhé!
            </p>
            <div className="mt-4 flex h-20 w-20 items-center justify-center rounded-full border-4 border-emerald-300 bg-white text-3xl font-black text-emerald-600 shadow-inner">
              {eyeRestRemainingSec}s
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onSkipEyeRest();
              }}
              className="mt-4 text-xs font-bold text-slate-400 underline hover:text-slate-600"
            >
              Bỏ qua lần này
            </button>
          </div>
        </div>
      )}
    </>
  );
};
