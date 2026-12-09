import React, { useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Gift, Sparkles, Trash2 } from 'lucide-react';
import { EquippedOutfit, ScreenId } from '../types/app';
import { useAppStore } from '../store/useAppStore';
import { DRESS_UP_CATALOG, GARDEN_STICKERS, GardenStickerItem } from '../data/castleCatalog';
import { PrincessDoll } from './art/PrincessDoll';
import { soundEngine } from '../services/soundEngine';
import { speakEn, speakVi } from '../services/voiceEngine';

interface CastleWorldProps {
  onNavigate: (screen: ScreenId) => void;
}

const SLOTS: Array<{ id: keyof EquippedOutfit; label: string; emoji: string }> = [
  { id: 'dress', label: 'Váy & Đuôi Cá', emoji: '👗' },
  { id: 'crown', label: 'Vương Miện', emoji: '👑' },
  { id: 'wings', label: 'Cánh Tiên', emoji: '🦋' },
  { id: 'wand', label: 'Đũa Phép', emoji: '🪄' },
  { id: 'pet', label: 'Thú Cưng', emoji: '🐱' },
];

export const CastleWorld: React.FC<CastleWorldProps> = ({ onNavigate }) => {
  const {
    state,
    unlockItem,
    equipItem,
    placeGardenItem,
    moveGardenItem,
    removeGardenItem,
  } = useAppStore();

  const [tab, setTab] = useState<'dressup' | 'garden'>('dressup');
  const [activeSlot, setActiveSlot] = useState<keyof EquippedOutfit>('dress');
  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const gardenRef = useRef<HTMLDivElement | null>(null);
  const draggingIdRef = useRef<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  };

  const handleDressItemTap = (itemId: string, slot: keyof EquippedOutfit, costGems: number, name: string) => {
    soundEngine.unlockAudio();
    const isUnlocked = state.unlockedIds.includes(itemId);
    if (isUnlocked) {
      soundEngine.playMagic();
      equipItem(slot, itemId);
      speakVi(`Công chúa Bông thật xinh với ${name}!`);
      showToast(`Đã mặc ${name} ✨`);
      return;
    }

    if (state.gems < costGems) {
      soundEngine.playWrong();
      speakVi(`Cần thêm ${costGems - state.gems} đá quý nữa nhé Bé Bông!`);
      showToast(`Cần ${costGems} 💎 để mở khóa ${name}! Chơi học thêm để nhận đá quý nha.`);
      return;
    }

    const ok = unlockItem(itemId, costGems);
    if (ok) {
      equipItem(slot, itemId);
      soundEngine.playVictory();
      confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
      speakVi(`Hoan hô! Bé mở khóa ${name} rồi!`);
      showToast(`Đã mở khóa & mặc ${name}! 🎉`);
    }
  };

  const handleSurpriseBox = () => {
    soundEngine.unlockAudio();
    const lockedItems = DRESS_UP_CATALOG.filter((i) => !state.unlockedIds.includes(i.id));
    if (lockedItems.length === 0) {
      soundEngine.playMagic();
      showToast('Bé Bông đã sưu tầm đủ hết tủ đồ công chúa rồi! 👑');
      return;
    }
    const boxCost = 6;
    if (state.gems < boxCost) {
      soundEngine.playWrong();
      showToast(`Hộp quà bí mật cần ${boxCost} 💎 nhé Bé Bông!`);
      return;
    }
    const picked = lockedItems[Math.floor(Math.random() * lockedItems.length)];
    if (unlockItem(picked.id, boxCost)) {
      equipItem(picked.slot, picked.id);
      soundEngine.playVictory();
      confetti({ particleCount: 80, spread: 75, origin: { y: 0.55 } });
      speakVi(`Bất ngờ chưa! Bé nhận được ${picked.name}!`);
      showToast(`🎁 Trúng ${picked.emoji} ${picked.name}!`);
    }
  };

  const handleStickerTrayTap = (sticker: GardenStickerItem) => {
    soundEngine.unlockAudio();
    const isUnlocked = state.unlockedIds.includes(sticker.id);
    if (isUnlocked) {
      soundEngine.playBubblePop();
      placeGardenItem(sticker.id);
      speakEn(sticker.chatterEn);
      showToast(`Đã thêm ${sticker.emoji} ${sticker.name} vào khu vườn!`);
      return;
    }

    if (state.gems < sticker.costGems) {
      soundEngine.playWrong();
      showToast(`Sticker ${sticker.name} cần ${sticker.costGems} 💎 nhé!`);
      return;
    }

    if (unlockItem(sticker.id, sticker.costGems)) {
      placeGardenItem(sticker.id);
      soundEngine.playVictory();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.65 } });
      speakVi(`Tuyệt vời! Bé có sticker ${sticker.name} mới!`);
      showToast(`Mở khóa ${sticker.emoji} ${sticker.name}!`);
    }
  };

  const handleGardenPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingIdRef.current || !gardenRef.current) return;
    const rect = gardenRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    moveGardenItem(draggingIdRef.current, xPct, yPct);
  };

  const handleGardenPointerUp = () => {
    draggingIdRef.current = null;
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-10 pt-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-4 border-white bg-gradient-to-r from-fuchsia-100 via-pink-100 to-purple-100 p-4 shadow-toy-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('home');
            }}
            className="toy-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-slate-700 shadow-sm"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-purple-950 md:text-2xl">
              🏰 Phòng Công Chúa &amp; Khu Vườn Phép Thuật
            </h1>
            <p className="text-xs font-bold text-purple-700">
              Dùng 💎 đá quý kiếm được khi học để mở váy, thú cưng &amp; sticker!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setTab('dressup');
            }}
            className={`toy-btn rounded-2xl px-4 py-2 text-sm font-black ${
              tab === 'dressup' ? 'bg-pink-500 text-white shadow-toy-sm' : 'bg-white text-pink-700'
            }`}
          >
            👗 Thay Váy Công Chúa
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setTab('garden');
            }}
            className={`toy-btn rounded-2xl px-4 py-2 text-sm font-black ${
              tab === 'garden' ? 'bg-purple-500 text-white shadow-toy-sm' : 'bg-white text-purple-700'
            }`}
          >
            🌸 Trang Trí Khu Vườn
          </button>
        </div>
      </div>

      {toast && (
        <div className="animate-pop-in rounded-2xl border-2 border-purple-200 bg-white/95 px-4 py-2.5 text-center text-sm font-black text-purple-800 shadow-sm">
          {toast}
        </div>
      )}

      {/* TAB 1: Dress Up */}
      {tab === 'dressup' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Princess Stage */}
          <div className="flex flex-col items-center justify-between rounded-[2rem] border-4 border-white bg-gradient-to-b from-pink-100/90 via-purple-50 to-sky-100/80 p-6 shadow-toy lg:col-span-5">
            <div className="flex w-full items-center justify-between">
              <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-black text-pink-600">
                ✨ Sân Khấu Công Chúa
              </span>
              <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-black text-purple-700">
                💎 {state.gems} đá quý
              </span>
            </div>

            <div className="my-2 flex items-center justify-center">
              <PrincessDoll outfit={state.equippedOutfit} size={265} />
            </div>

            <button
              type="button"
              onClick={handleSurpriseBox}
              className="toy-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 px-5 py-3 text-base font-black text-white shadow-toy-sm"
            >
              <Gift className="h-5 w-5" />
              <span>Mở Hộp Quà Bí Mật (6 💎)</span>
            </button>
          </div>

          {/* Wardrobe Picker */}
          <div className="flex flex-col gap-4 rounded-[2rem] border-4 border-white bg-white/92 p-5 shadow-toy lg:col-span-7">
            <div className="flex flex-wrap gap-2">
              {SLOTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setActiveSlot(s.id);
                  }}
                  className={`toy-btn flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-sm font-black ${
                    activeSlot === s.id
                      ? 'bg-pink-500 text-white shadow-toy-sm'
                      : 'bg-pink-50 text-pink-700 hover:bg-pink-100'
                  }`}
                >
                  <span>{s.emoji}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DRESS_UP_CATALOG.filter((item) => item.slot === activeSlot).map((item) => {
                const isUnlocked = state.unlockedIds.includes(item.id);
                const isEquipped = state.equippedOutfit[item.slot] === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      handleDressItemTap(item.id, item.slot, item.costGems, item.name)
                    }
                    className={`toy-btn flex items-center gap-3 rounded-3xl border-4 p-4 text-left shadow-sm transition-all ${
                      isEquipped
                        ? 'border-pink-400 bg-pink-50'
                        : isUnlocked
                        ? 'border-purple-100 bg-white hover:border-pink-200'
                        : 'border-slate-100 bg-slate-50/80 hover:border-purple-200'
                    }`}
                  >
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-inner"
                      style={{ backgroundColor: item.previewColor + '55' }}
                    >
                      {item.emoji}
                    </div>
                    <div className="flex-1">
                      <div className="font-black text-slate-800">{item.name}</div>
                      <div className="text-xs font-bold text-slate-500">{item.description}</div>
                      <div className="mt-1.5">
                        {isEquipped ? (
                          <span className="rounded-full bg-pink-500 px-2.5 py-0.5 text-xs font-black text-white">
                            Đang mặc ✓
                          </span>
                        ) : isUnlocked ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-700">
                            Chạm để mặc
                          </span>
                        ) : (
                          <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-black text-purple-700">
                            Mở khóa: {item.costGems} 💎
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Magic Garden & Castle Sticker Canvas */}
      {tab === 'garden' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive Canvas */}
          <div className="flex flex-col gap-3 lg:col-span-8">
            <div
              ref={gardenRef}
              onPointerMove={handleGardenPointerMove}
              onPointerUp={handleGardenPointerUp}
              onPointerLeave={handleGardenPointerUp}
              className="relative h-[380px] w-full touch-none overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-b from-sky-200/80 via-pink-100/70 to-emerald-200/80 shadow-toy md:h-[440px]"
            >
              {/* Soft sun & hills */}
              <div className="pointer-events-none absolute right-8 top-6 h-16 w-16 rounded-full bg-amber-200/90 shadow-lg" />
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 rounded-t-[50%] bg-gradient-to-t from-emerald-300/60 to-emerald-100/40" />

              {state.gardenPlacements.map((p) => {
                const def = GARDEN_STICKERS.find((s) => s.id === p.itemId);
                if (!def) return null;
                const isSelected = selectedPlacementId === p.instanceId;
                return (
                  <div
                    key={p.instanceId}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      soundEngine.unlockAudio();
                      draggingIdRef.current = p.instanceId;
                      setSelectedPlacementId(p.instanceId);
                      soundEngine.playBubblePop();
                      speakVi(def.chatterVi);
                    }}
                    style={{
                      left: `${p.x}%`,
                      top: `${p.y}%`,
                      transform: `translate(-50%, -50%) scale(${p.scale})`,
                    }}
                    className={`absolute cursor-grab select-none rounded-2xl p-1 text-5xl transition-transform active:cursor-grabbing md:text-6xl ${
                      isSelected ? 'ring-4 ring-pink-400/70 bg-white/40' : ''
                    }`}
                    title={`${def.name} (Kéo để di chuyển)`}
                  >
                    {def.emoji}
                  </div>
                );
              })}

              <div className="pointer-events-none absolute bottom-3 left-4 rounded-full bg-white/80 px-3 py-1 text-xs font-extrabold text-slate-600">
                💡 Kéo thả các hình để sắp xếp khu vườn của Bé Bông!
              </div>

              {selectedPlacementId && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    removeGardenItem(selectedPlacementId);
                    setSelectedPlacementId(null);
                  }}
                  className="absolute bottom-3 right-4 flex items-center gap-1 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-black text-white shadow"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Cất hình đang chọn</span>
                </button>
              )}
            </div>
          </div>

          {/* Sticker Tray */}
          <div className="flex flex-col gap-3 rounded-[2rem] border-4 border-white bg-white/92 p-4 shadow-toy lg:col-span-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-base font-black text-purple-900">
                <Sparkles className="h-4 w-4 text-purple-500" />
                <span>Kho Sticker &amp; Thú Cưng</span>
              </h3>
              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-black text-purple-700">
                💎 {state.gems}
              </span>
            </div>
            <div className="pastel-scroll grid max-h-[370px] grid-cols-2 gap-2.5 overflow-y-auto pr-1">
              {GARDEN_STICKERS.map((st) => {
                const isUnlocked = state.unlockedIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleStickerTrayTap(st)}
                    className={`toy-btn flex flex-col items-center rounded-2xl border-2 p-3 text-center shadow-sm ${
                      isUnlocked
                        ? 'border-pink-100 bg-pink-50/70 hover:bg-pink-100'
                        : 'border-slate-100 bg-slate-50'
                    }`}
                  >
                    <span className="text-4xl">{st.emoji}</span>
                    <span className="mt-1 text-xs font-black text-slate-700">{st.name}</span>
                    <span className="mt-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-purple-700">
                      {isUnlocked ? '+ Đặt vào vườn' : `${st.costGems} 💎`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
