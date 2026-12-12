import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AppState,
  EquippedOutfit,
  ParentSettings,
  SubjectId,
  VideoSource,
  WHO_AAP_DEFAULT_SETTINGS,
  createEmptyDailyProgress,
  createInitialAppState,
  getLocalDateKey,
} from '../types/app';
import { mergeAppStates, pullRemoteState, pushRemoteState } from '../services/syncService';

const STORAGE_KEY = 'bebong_castle_state_v1';

function normalizeStateForToday(raw: AppState): AppState {
  const initial = createInitialAppState();
  const rawKeys = raw.settings?.aiApiKeysOverride;
  const normalizedKeys: [string, string, string] = [
    (Array.isArray(rawKeys) ? rawKeys[0] : '') || raw.settings?.aiApiKeyOverride || '',
    (Array.isArray(rawKeys) ? rawKeys[1] : '') || '',
    (Array.isArray(rawKeys) ? rawKeys[2] : '') || '',
  ];

  const mergedSettings = {
    ...initial.settings,
    ...(raw.settings || {}),
    aiApiKeysOverride: normalizedKeys,
    difficulty: {
      ...initial.settings.difficulty,
      ...(raw.settings?.difficulty || {}),
    },
  };

  if ((raw.settings?.settingsVersion ?? 1) < 2) {
    if (mergedSettings.starsPerYoutubeSession === 10) {
      mergedSettings.starsPerYoutubeSession = 30;
    }
    if (mergedSettings.youtubeSessionMin === 10) {
      mergedSettings.youtubeSessionMin = 5;
    }
    mergedSettings.settingsVersion = 2;
  }

  const rawHistory = Array.isArray(raw.history) ? raw.history : [];
  const rawToday = raw.today || initial.today;

  // Backfill lifetime stats seamlessly from existing stars/today/history if missing
  const fallbackStars = Math.max(
    raw.stars ?? 0,
    (rawToday.starsEarnedToday ?? 0) +
      rawHistory.reduce((acc, h) => acc + (h.starsEarnedToday || 0), 0)
  );
  const fallbackLearningSec =
    (rawToday.learningSec ?? 0) +
    rawHistory.reduce((acc, h) => acc + (h.learningSec || 0), 0);
  const fallbackYoutubeSec =
    (rawToday.youtubeSec ?? 0) +
    rawHistory.reduce((acc, h) => acc + (h.youtubeSec || 0), 0);
  const fallbackCorrect =
    (rawToday.correctAnswers ?? 0) +
    rawHistory.reduce((acc, h) => acc + (h.correctAnswers || 0), 0);
  const fallbackAttempts =
    (rawToday.totalAnswers ?? 0) +
    rawHistory.reduce((acc, h) => acc + (h.totalAnswers || 0), 0);

  const merged: AppState = {
    ...initial,
    ...raw,
    learningLevels: {
      ...initial.learningLevels,
      ...(raw.learningLevels || {}),
    },
    lifetime: raw.lifetime
      ? {
          lifetimeStars: Math.max(raw.lifetime.lifetimeStars ?? 0, fallbackStars),
          lifetimeLearningSec: Math.max(
            raw.lifetime.lifetimeLearningSec ?? 0,
            fallbackLearningSec
          ),
          lifetimeYoutubeSec: Math.max(raw.lifetime.lifetimeYoutubeSec ?? 0, fallbackYoutubeSec),
          totalCorrect: Math.max(raw.lifetime.totalCorrect ?? 0, fallbackCorrect),
          totalAttempts: Math.max(raw.lifetime.totalAttempts ?? 0, fallbackAttempts),
        }
      : {
          lifetimeStars: fallbackStars,
          lifetimeLearningSec: fallbackLearningSec,
          lifetimeYoutubeSec: fallbackYoutubeSec,
          totalCorrect: fallbackCorrect,
          totalAttempts: fallbackAttempts,
        },
    recentAttempts: Array.isArray(raw.recentAttempts) ? raw.recentAttempts.slice(-40) : [],
    equippedOutfit: { ...initial.equippedOutfit, ...(raw.equippedOutfit || {}) },
    settings: mergedSettings,
    sync: { ...initial.sync, ...(raw.sync || {}) },
    activeYoutubeSession: {
      ...initial.activeYoutubeSession,
      ...(raw.activeYoutubeSession || {}),
    },
    videos:
      Array.isArray(raw.videos) && raw.videos.length > 0
        ? raw.videos.map((v) =>
            v.youtubeId === 'UU7V_b1e7DkI5YyN7h0z9wgw'
              ? { ...v, youtubeId: 'UUS94J1s6-qc8v7btCdS2pNg' }
              : v
          )
        : initial.videos,
    unlockedIds: Array.isArray(raw.unlockedIds)
      ? Array.from(new Set([...initial.unlockedIds, ...raw.unlockedIds]))
      : initial.unlockedIds,
    gardenPlacements: Array.isArray(raw.gardenPlacements)
      ? raw.gardenPlacements
      : initial.gardenPlacements,
    history: rawHistory,
  };

  const todayKey = getLocalDateKey();
  if (merged.today.dateKey !== todayKey) {
    const updatedHistory = [merged.today, ...merged.history]
      .filter((h) => h.dateKey !== todayKey)
      .slice(0, 60);
    return {
      ...merged,
      today: createEmptyDailyProgress(todayKey),
      history: updatedHistory,
      activeYoutubeSession: { active: false, remainingSec: 0, warnedOneMin: false },
    };
  }
  return merged;
}

function loadSavedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as AppState;
    return normalizeStateForToday(parsed);
  } catch {
    return createInitialAppState();
  }
}

interface AppContextValue {
  state: AppState;
  syncStatus: 'idle' | 'syncing' | 'ok' | 'error';
  syncError: string | null;
  recordAttempt: (
    subject: SubjectId,
    isCorrect: boolean,
    promptLabel?: string,
    level?: number
  ) => void;
  addReward: (stars: number, gems: number, subject?: SubjectId) => void;
  unlockItem: (itemId: string, costGems: number) => boolean;
  equipItem: (slot: keyof EquippedOutfit, itemId: string) => void;
  placeGardenItem: (itemId: string, x?: number, y?: number) => void;
  moveGardenItem: (instanceId: string, x: number, y: number) => void;
  removeGardenItem: (instanceId: string) => void;
  startYoutubeSession: () => boolean;
  endYoutubeSession: () => void;
  markYoutubeWarned: () => void;
  tickSecond: (mode: 'learning' | 'youtube' | 'idle') => void;
  updateSettings: (partial: Partial<ParentSettings>) => void;
  resetWhoDefaults: () => void;
  addVideo: (video: Omit<VideoSource, 'id'>) => void;
  removeVideo: (id: string) => void;
  toggleVideo: (id: string) => void;
  resetTodayTimers: () => void;
  grantBonusMinutes: (minutes: number) => void;
  grantBonusStars: (stars: number) => void;
  updateSyncConfig: (partial: Partial<AppState['sync']>) => void;
  setLearningLevel: (subject: SubjectId, level: number) => void;
  syncNow: () => Promise<{ ok: boolean; error?: string }>;
  importFullState: (newState: AppState) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadSavedState());
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'ok' | 'error'>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const pushTimerRef = useRef<number | null>(null);
  const lastRemotePullRef = useRef<number>(0);

  // Persist to localStorage + schedule debounced Firebase push when enabled
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }

    if (state.sync.enabled && state.sync.firebaseUrl.trim()) {
      // Avoid echo loop right after a pull
      if (Date.now() - lastRemotePullRef.current < 1500) return;

      if (pushTimerRef.current) {
        window.clearTimeout(pushTimerRef.current);
      }
      pushTimerRef.current = window.setTimeout(async () => {
        const current = stateRef.current;
        if (!current.sync.enabled || !current.sync.firebaseUrl.trim()) return;
        const res = await pushRemoteState(current.sync.firebaseUrl, current.sync.familyCode, current);
        if (res.ok) {
          setSyncStatus('ok');
          setSyncError(null);
        } else {
          setSyncStatus('error');
          setSyncError(res.error || 'Lỗi đồng bộ');
        }
      }, 2200);
    }
  }, [state]);

  const syncNow = useCallback(async () => {
    const current = stateRef.current;
    if (!current.sync.firebaseUrl.trim()) {
      return { ok: false, error: 'Vui lòng nhập URL Firebase Realtime Database.' };
    }
    setSyncStatus('syncing');
    const pull = await pullRemoteState(current.sync.firebaseUrl, current.sync.familyCode);
    if (!pull.ok) {
      setSyncStatus('error');
      setSyncError(pull.error || 'Lỗi đồng bộ');
      return { ok: false, error: pull.error };
    }

    const merged = mergeAppStates(stateRef.current, pull.data ?? null);
    lastRemotePullRef.current = Date.now();
    setState(merged);

    const push = await pushRemoteState(merged.sync.firebaseUrl, merged.sync.familyCode, merged);
    if (!push.ok) {
      setSyncStatus('error');
      setSyncError(push.error || 'Lỗi lưu cloud');
      return { ok: false, error: push.error };
    }
    setSyncStatus('ok');
    setSyncError(null);
    return { ok: true };
  }, []);

  // Periodic background cloud sync when enabled (every 25s)
  useEffect(() => {
    if (!state.sync.enabled || !state.sync.firebaseUrl.trim()) return;
    syncNow();
    const timer = window.setInterval(() => {
      syncNow();
    }, 25000);
    return () => window.clearInterval(timer);
  }, [state.sync.enabled, state.sync.firebaseUrl, state.sync.familyCode, syncNow]);

  // Day rollover watcher every 30s
  useEffect(() => {
    const timer = window.setInterval(() => {
      const todayKey = getLocalDateKey();
      if (stateRef.current.today.dateKey !== todayKey) {
        setState((prev) => normalizeStateForToday(prev));
      }
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const recordAttempt = useCallback(
    (subject: SubjectId, isCorrect: boolean, promptLabel?: string, level?: number) => {
      setState((prev) => {
        const normalized = normalizeStateForToday(prev);
        const nextAttempts = [
          ...normalized.recentAttempts,
          {
            subject,
            prompt: promptLabel || subject,
            correct: isCorrect,
            level: level ?? 1,
            timestamp: Date.now(),
          },
        ].slice(-40);

        return {
          ...normalized,
          lifetime: {
            ...normalized.lifetime,
            totalAttempts: normalized.lifetime.totalAttempts + 1,
            totalCorrect: normalized.lifetime.totalCorrect + (isCorrect ? 1 : 0),
          },
          recentAttempts: nextAttempts,
          today: {
            ...normalized.today,
            totalAnswers: normalized.today.totalAnswers + 1,
            correctAnswers: normalized.today.correctAnswers + (isCorrect ? 1 : 0),
            bySubject: {
              ...normalized.today.bySubject,
              [subject]: normalized.today.bySubject[subject] + (isCorrect ? 1 : 0),
            },
          },
          updatedAt: Date.now(),
        };
      });
    },
    []
  );

  const addReward = useCallback((stars: number, gems: number, subject?: SubjectId) => {
    setState((prev) => {
      const normalized = normalizeStateForToday(prev);
      return {
        ...normalized,
        stars: normalized.stars + stars,
        gems: normalized.gems + gems,
        lifetime: {
          ...normalized.lifetime,
          lifetimeStars: normalized.lifetime.lifetimeStars + stars,
        },
        today: {
          ...normalized.today,
          starsEarnedToday: normalized.today.starsEarnedToday + stars,
          bySubject: subject
            ? {
                ...normalized.today.bySubject,
                [subject]: normalized.today.bySubject[subject],
              }
            : normalized.today.bySubject,
        },
        updatedAt: Date.now(),
      };
    });
  }, []);

  const unlockItem = useCallback((itemId: string, costGems: number): boolean => {
    let success = false;
    setState((prev) => {
      if (prev.unlockedIds.includes(itemId)) {
        success = true;
        return prev;
      }
      if (prev.gems < costGems) {
        success = false;
        return prev;
      }
      success = true;
      return {
        ...prev,
        gems: prev.gems - costGems,
        unlockedIds: [...prev.unlockedIds, itemId],
        updatedAt: Date.now(),
      };
    });
    return success;
  }, []);

  const equipItem = useCallback((slot: keyof EquippedOutfit, itemId: string) => {
    setState((prev) => ({
      ...prev,
      equippedOutfit: {
        ...prev.equippedOutfit,
        [slot]: itemId,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const placeGardenItem = useCallback((itemId: string, x?: number, y?: number) => {
    setState((prev) => {
      const px = x ?? Math.round(18 + Math.random() * 64);
      const py = y ?? Math.round(25 + Math.random() * 55);
      return {
        ...prev,
        gardenPlacements: [
          ...prev.gardenPlacements,
          {
            instanceId: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            itemId,
            x: px,
            y: py,
            scale: 1,
          },
        ],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const moveGardenItem = useCallback((instanceId: string, x: number, y: number) => {
    const clampedX = Math.max(8, Math.min(92, x));
    const clampedY = Math.max(12, Math.min(88, y));
    setState((prev) => ({
      ...prev,
      gardenPlacements: prev.gardenPlacements.map((p) =>
        p.instanceId === instanceId ? { ...p, x: clampedX, y: clampedY } : p
      ),
      updatedAt: Date.now(),
    }));
  }, []);

  const removeGardenItem = useCallback((instanceId: string) => {
    setState((prev) => ({
      ...prev,
      gardenPlacements: prev.gardenPlacements.filter((p) => p.instanceId !== instanceId),
      updatedAt: Date.now(),
    }));
  }, []);

  const startYoutubeSession = useCallback((): boolean => {
    const cur = stateRef.current;
    const cost = cur.settings.starsPerYoutubeSession;
    const dailyYoutubeRemainingSec = Math.max(
      0,
      cur.settings.dailyYoutubeLimitMin * 60 - cur.today.youtubeSec
    );
    const dailyTotalRemainingSec = Math.max(
      0,
      cur.settings.dailyTotalLimitMin * 60 - (cur.today.learningSec + cur.today.youtubeSec)
    );
    const maxAllowed = Math.min(
      cur.settings.youtubeSessionMin * 60,
      dailyYoutubeRemainingSec,
      dailyTotalRemainingSec
    );

    if (cur.stars < cost || maxAllowed < 10) {
      return false;
    }

    setState((prev) => ({
      ...prev,
      stars: Math.max(0, prev.stars - prev.settings.starsPerYoutubeSession),
      activeYoutubeSession: {
        active: true,
        remainingSec: maxAllowed,
        warnedOneMin: maxAllowed <= 60,
      },
      updatedAt: Date.now(),
    }));
    return true;
  }, []);

  const endYoutubeSession = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeYoutubeSession: { active: false, remainingSec: 0, warnedOneMin: false },
      updatedAt: Date.now(),
    }));
  }, []);

  const markYoutubeWarned = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeYoutubeSession: { ...prev.activeYoutubeSession, warnedOneMin: true },
    }));
  }, []);

  const tickSecond = useCallback((mode: 'learning' | 'youtube' | 'idle') => {
    if (mode === 'idle') return;
    setState((prev) => {
      const normalized = normalizeStateForToday(prev);
      if (mode === 'learning') {
        return {
          ...normalized,
          lifetime: {
            ...normalized.lifetime,
            lifetimeLearningSec: normalized.lifetime.lifetimeLearningSec + 1,
          },
          today: {
            ...normalized.today,
            learningSec: normalized.today.learningSec + 1,
          },
        };
      }

      // YouTube mode
      const nextRemaining = Math.max(0, normalized.activeYoutubeSession.remainingSec - 1);
      const nextYoutubeSec = normalized.today.youtubeSec + 1;
      const hitDailyYoutube = nextYoutubeSec >= normalized.settings.dailyYoutubeLimitMin * 60;
      const hitDailyTotal =
        normalized.today.learningSec + nextYoutubeSec >=
        normalized.settings.dailyTotalLimitMin * 60;
      const shouldStop = nextRemaining <= 0 || hitDailyYoutube || hitDailyTotal;

      return {
        ...normalized,
        lifetime: {
          ...normalized.lifetime,
          lifetimeYoutubeSec: normalized.lifetime.lifetimeYoutubeSec + 1,
        },
        today: {
          ...normalized.today,
          youtubeSec: nextYoutubeSec,
        },
        activeYoutubeSession: shouldStop
          ? { active: false, remainingSec: 0, warnedOneMin: false }
          : {
              ...normalized.activeYoutubeSession,
              remainingSec: nextRemaining,
            },
      };
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<ParentSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
        difficulty: partial.difficulty
          ? { ...prev.settings.difficulty, ...partial.difficulty }
          : prev.settings.difficulty,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const resetWhoDefaults = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...WHO_AAP_DEFAULT_SETTINGS,
        parentPin: prev.settings.parentPin,
        childName: prev.settings.childName,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const addVideo = useCallback((video: Omit<VideoSource, 'id'>) => {
    setState((prev) => ({
      ...prev,
      videos: [
        {
          ...video,
          id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        },
        ...prev.videos,
      ],
      updatedAt: Date.now(),
    }));
  }, []);

  const removeVideo = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      videos: prev.videos.filter((v) => v.id !== id),
      updatedAt: Date.now(),
    }));
  }, []);

  const toggleVideo = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      videos: prev.videos.map((v) => (v.id === id ? { ...v, enabled: !v.enabled } : v)),
      updatedAt: Date.now(),
    }));
  }, []);

  const resetTodayTimers = useCallback(() => {
    setState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        learningSec: 0,
        youtubeSec: 0,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const grantBonusMinutes = useCallback((minutes: number) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        dailyTotalLimitMin: prev.settings.dailyTotalLimitMin + minutes,
        dailyYoutubeLimitMin: prev.settings.dailyYoutubeLimitMin + minutes,
      },
      activeYoutubeSession: prev.activeYoutubeSession.active
        ? {
            ...prev.activeYoutubeSession,
            remainingSec: prev.activeYoutubeSession.remainingSec + minutes * 60,
          }
        : prev.activeYoutubeSession,
      updatedAt: Date.now(),
    }));
  }, []);

  const grantBonusStars = useCallback((stars: number) => {
    setState((prev) => ({
      ...prev,
      stars: prev.stars + stars,
      updatedAt: Date.now(),
    }));
  }, []);

  const updateSyncConfig = useCallback((partial: Partial<AppState['sync']>) => {
    setState((prev) => ({
      ...prev,
      sync: { ...prev.sync, ...partial },
      updatedAt: Date.now(),
    }));
  }, []);

  const importFullState = useCallback((newState: AppState) => {
    setState(normalizeStateForToday({ ...newState, updatedAt: Date.now() }));
  }, []);

  const setLearningLevel = useCallback((subject: SubjectId, level: number) => {
    setState((prev) => ({
      ...prev,
      learningLevels: {
        ...prev.learningLevels,
        [subject]: level,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  return React.createElement(
    AppContext.Provider,
    {
      value: {
        state,
        syncStatus,
        syncError,
        recordAttempt,
        addReward,
        unlockItem,
        equipItem,
        placeGardenItem,
        moveGardenItem,
        removeGardenItem,
        startYoutubeSession,
        endYoutubeSession,
        markYoutubeWarned,
        tickSecond,
        updateSettings,
        resetWhoDefaults,
        addVideo,
        removeVideo,
        toggleVideo,
        resetTodayTimers,
        grantBonusMinutes,
        grantBonusStars,
        updateSyncConfig,
        setLearningLevel,
        syncNow,
        importFullState,
      },
    },
    children
  );
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
