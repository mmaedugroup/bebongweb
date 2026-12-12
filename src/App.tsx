import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppProvider, useAppStore } from './store/useAppStore';
import { ENABLE_CASTLE_WORLD, ScreenId } from './types/app';
import { CastleBackdrop } from './components/art/CastleBackdrop';
import { TopBar } from './components/TopBar';
import { HomeHub } from './components/HomeHub';
import { VietnameseGame } from './components/games/VietnameseGame';
import { MathGame } from './components/games/MathGame';
import { EnglishGame } from './components/games/EnglishGame';
import { CastleWorld } from './components/CastleWorld';
import { YouTubeCinema } from './components/YouTubeCinema';
import { ParentDashboard } from './components/ParentDashboard';
import { HealthOverlays } from './components/HealthOverlays';
import { ViewportFit } from './components/ViewportFit';
import { soundEngine } from './services/soundEngine';
import { stopSpeaking } from './services/voiceEngine';

function isWithinBedtime(enabled: boolean, startHHMM: string, endHHMM: string): boolean {
  if (!enabled) return false;
  const now = new Date();
  const curMin = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = startHHMM.split(':').map(Number);
  const [eh, em] = endHHMM.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(sm) || Number.isNaN(eh) || Number.isNaN(em)) return false;

  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  if (startMin === endMin) return false;
  if (startMin < endMin) {
    return curMin >= startMin && curMin < endMin;
  }
  // Overnight wrap (e.g., 20:30 to 07:00)
  return curMin >= startMin || curMin < endMin;
}

const MainShell: React.FC = () => {
  const { state, tickSecond } = useAppStore();
  const [screen, setScreen] = useState<ScreenId>('home');
  const [parentInitialTab, setParentInitialTab] = useState<'stats' | 'limits'>('stats');
  const [nowTick, setNowTick] = useState(0);
  const [eyeRestRemainingSec, setEyeRestRemainingSec] = useState<number | null>(null);
  const activeSecondsSinceRestRef = useRef(0);

  const { settings, today, activeYoutubeSession } = state;

  const isBedtime = useMemo(
    () => isWithinBedtime(settings.bedtimeEnabled, settings.bedtimeStart, settings.bedtimeEnd),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.bedtimeEnabled, settings.bedtimeStart, settings.bedtimeEnd, nowTick]
  );

  const isDailyLimitReached =
    today.learningSec + today.youtubeSec >= settings.dailyTotalLimitMin * 60;

  const handleNavigate = (next: ScreenId) => {
    stopSpeaking();
    if (next === 'parent') {
      setParentInitialTab('stats');
    }
    setScreen(next);
  };

  // Sync soundEngine SFX setting
  useEffect(() => {
    soundEngine.setSfxEnabled(settings.sfxEnabled);
  }, [settings.sfxEnabled]);

  // Background gentle music control (paused during YouTube Cinema & overlays)
  useEffect(() => {
    const shouldPlayMusic =
      settings.bgMusicEnabled &&
      screen !== 'cinema' &&
      screen !== 'parent' &&
      !isBedtime &&
      !isDailyLimitReached &&
      eyeRestRemainingSec === null;

    if (shouldPlayMusic) {
      soundEngine.startBgMusic();
    } else {
      soundEngine.stopBgMusic();
    }
    return () => {
      soundEngine.stopBgMusic();
    };
  }, [
    settings.bgMusicEnabled,
    screen,
    isBedtime,
    isDailyLimitReached,
    eyeRestRemainingSec,
  ]);

  // Unlock Web Audio on first user pointer interaction
  useEffect(() => {
    const onFirstPointer = () => soundEngine.unlockAudio();
    window.addEventListener('pointerdown', onFirstPointer, { once: true });
    return () => window.removeEventListener('pointerdown', onFirstPointer);
  }, []);

  // Main 1-second timer for Learning, YouTube Countdown, Eye-Rest, and Bedtime check
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowTick((t) => (t + 1) % 60);

      if (screen === 'parent' || isBedtime || isDailyLimitReached) {
        return;
      }

      if (eyeRestRemainingSec !== null) {
        setEyeRestRemainingSec((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            soundEngine.playMagic();
            return null;
          }
          return prev - 1;
        });
        return;
      }

      const mode: 'learning' | 'youtube' | 'idle' =
        screen === 'cinema' && activeYoutubeSession.active
          ? 'youtube'
          : screen === 'vietnamese' || screen === 'math' || screen === 'english' || screen === 'castle'
          ? 'learning'
          : 'idle';

      tickSecond(mode);

      if (settings.eyeRestEnabled && mode !== 'idle') {
        activeSecondsSinceRestRef.current += 1;
        if (activeSecondsSinceRestRef.current >= settings.eyeRestIntervalMin * 60) {
          activeSecondsSinceRestRef.current = 0;
          soundEngine.playLullaby();
          setEyeRestRemainingSec(20);
        }
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    screen,
    isBedtime,
    isDailyLimitReached,
    eyeRestRemainingSec,
    activeYoutubeSession.active,
    settings.eyeRestEnabled,
    settings.eyeRestIntervalMin,
    tickSecond,
  ]);

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden">
      <CastleBackdrop />
      <TopBar currentScreen={screen} onNavigate={handleNavigate} />

      <main className="relative min-h-0 flex-1">
        <ViewportFit enabled={screen !== 'parent'}>
          {screen === 'home' && <HomeHub onNavigate={handleNavigate} />}
          {screen === 'vietnamese' && <VietnameseGame onNavigate={handleNavigate} />}
          {screen === 'math' && <MathGame onNavigate={handleNavigate} />}
          {screen === 'english' && <EnglishGame onNavigate={handleNavigate} />}
          {screen === 'castle' &&
            (ENABLE_CASTLE_WORLD ? (
              <CastleWorld onNavigate={handleNavigate} />
            ) : (
              <HomeHub onNavigate={handleNavigate} />
            ))}
          {screen === 'cinema' && <YouTubeCinema onNavigate={handleNavigate} />}
          {screen === 'parent' && (
            <ParentDashboard onNavigate={handleNavigate} initialTab={parentInitialTab} />
          )}
        </ViewportFit>
      </main>

      <HealthOverlays
        warmEyeCareFilter={settings.warmEyeCareFilter}
        isBedtime={isBedtime}
        bedtimeStart={settings.bedtimeStart}
        bedtimeEnd={settings.bedtimeEnd}
        isDailyLimitReached={isDailyLimitReached}
        eyeRestRemainingSec={eyeRestRemainingSec}
        childName={settings.childName}
        onSkipEyeRest={() => setEyeRestRemainingSec(null)}
        onOpenParent={() => {
          stopSpeaking();
          setParentInitialTab('limits');
          setScreen('parent');
        }}
        isOnParentScreen={screen === 'parent'}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
};

export default App;
