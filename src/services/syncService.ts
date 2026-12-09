import { AppState, DailyProgress, getLocalDateKey } from '../types/app';

function normalizeFirebaseUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, '');
}

function sanitizeFamilyCode(code: string): string {
  const cleaned = code.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
  return cleaned || 'be-bong-family';
}

function buildEndpoint(firebaseUrl: string, familyCode: string): string {
  const base = normalizeFirebaseUrl(firebaseUrl);
  const code = sanitizeFamilyCode(familyCode);
  return `${base}/families/${encodeURIComponent(code)}.json`;
}

function mergeDailyProgress(a: DailyProgress, b: DailyProgress): DailyProgress {
  if (a.dateKey !== b.dateKey) {
    return a.dateKey > b.dateKey ? a : b;
  }
  return {
    dateKey: a.dateKey,
    learningSec: Math.max(a.learningSec, b.learningSec),
    youtubeSec: Math.max(a.youtubeSec, b.youtubeSec),
    correctAnswers: Math.max(a.correctAnswers, b.correctAnswers),
    totalAnswers: Math.max(a.totalAnswers, b.totalAnswers),
    bySubject: {
      vietnamese: Math.max(a.bySubject.vietnamese, b.bySubject.vietnamese),
      math: Math.max(a.bySubject.math, b.bySubject.math),
      english: Math.max(a.bySubject.english, b.bySubject.english),
    },
    starsEarnedToday: Math.max(a.starsEarnedToday, b.starsEarnedToday),
  };
}

export function mergeAppStates(local: AppState, remote: Partial<AppState> | null): AppState {
  if (!remote || typeof remote !== 'object') return local;

  const remoteUpdated = typeof remote.updatedAt === 'number' ? remote.updatedAt : 0;
  const preferRemote = remoteUpdated > local.updatedAt;
  const primary = preferRemote ? { ...local, ...remote } : local;

  const todayKey = getLocalDateKey();
  const localToday = local.today.dateKey === todayKey ? local.today : null;
  const remoteToday = remote.today && remote.today.dateKey === todayKey ? remote.today : null;

  let mergedToday = local.today;
  if (localToday && remoteToday) {
    mergedToday = mergeDailyProgress(localToday, remoteToday);
  } else if (remoteToday && !localToday) {
    mergedToday = remoteToday;
  }

  const unlockedSet = new Set<string>([
    ...local.unlockedIds,
    ...(Array.isArray(remote.unlockedIds) ? remote.unlockedIds : []),
  ]);

  // Merge history by dateKey, keeping up to 60 most recent days
  const historyMap = new Map<string, DailyProgress>();
  for (const item of local.history) {
    historyMap.set(item.dateKey, item);
  }
  if (Array.isArray(remote.history)) {
    for (const item of remote.history) {
      const existing = historyMap.get(item.dateKey);
      historyMap.set(item.dateKey, existing ? mergeDailyProgress(existing, item) : item);
    }
  }
  const mergedHistory = Array.from(historyMap.values())
    .filter((d) => d.dateKey !== todayKey)
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
    .slice(0, 60);

  const mergedLifetime = {
    lifetimeStars: Math.max(local.lifetime.lifetimeStars, remote.lifetime?.lifetimeStars ?? 0),
    lifetimeLearningSec: Math.max(
      local.lifetime.lifetimeLearningSec,
      remote.lifetime?.lifetimeLearningSec ?? 0
    ),
    lifetimeYoutubeSec: Math.max(
      local.lifetime.lifetimeYoutubeSec,
      remote.lifetime?.lifetimeYoutubeSec ?? 0
    ),
    totalCorrect: Math.max(local.lifetime.totalCorrect, remote.lifetime?.totalCorrect ?? 0),
    totalAttempts: Math.max(local.lifetime.totalAttempts, remote.lifetime?.totalAttempts ?? 0),
  };

  const attemptMap = new Map<string, AppState['recentAttempts'][number]>();
  for (const a of local.recentAttempts || []) {
    attemptMap.set(`${a.timestamp}-${a.subject}-${a.prompt}`, a);
  }
  if (Array.isArray(remote.recentAttempts)) {
    for (const a of remote.recentAttempts) {
      attemptMap.set(`${a.timestamp}-${a.subject}-${a.prompt}`, a);
    }
  }
  const mergedAttempts = Array.from(attemptMap.values())
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-40);

  return {
    ...primary,
    unlockedIds: Array.from(unlockedSet),
    today: mergedToday,
    history: mergedHistory,
    lifetime: mergedLifetime,
    recentAttempts: mergedAttempts,
    settings: {
      ...local.settings,
      ...(preferRemote && remote.settings ? remote.settings : {}),
      aiApiKeysOverride: Array.isArray(
        preferRemote ? remote.settings?.aiApiKeysOverride : local.settings.aiApiKeysOverride
      )
        ? ((preferRemote
            ? remote.settings?.aiApiKeysOverride
            : local.settings.aiApiKeysOverride) as [string, string, string])
        : local.settings.aiApiKeysOverride || ['', '', ''],
      difficulty: {
        ...local.settings.difficulty,
        ...(preferRemote && remote.settings?.difficulty ? remote.settings.difficulty : {}),
      },
    },
    sync: {
      ...local.sync,
      lastSyncedAt: Date.now(),
    },
    updatedAt: Math.max(local.updatedAt, remoteUpdated),
  };
}

export async function pullRemoteState(
  firebaseUrl: string,
  familyCode: string
): Promise<{ ok: boolean; data?: Partial<AppState>; error?: string }> {
  if (!firebaseUrl.trim()) {
    return { ok: false, error: 'Chưa nhập địa chỉ Firebase Realtime Database.' };
  }
  try {
    const endpoint = buildEndpoint(firebaseUrl, familyCode);
    const res = await fetch(endpoint, { method: 'GET' });
    if (!res.ok) {
      return { ok: false, error: `Lỗi kết nối (${res.status}). Hãy kiểm tra Rules hoặc URL Firebase.` };
    }
    const data = (await res.json()) as Partial<AppState> | null;
    return { ok: true, data: data ?? undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Không thể kết nối máy chủ đồng bộ.',
    };
  }
}

export async function pushRemoteState(
  firebaseUrl: string,
  familyCode: string,
  state: AppState
): Promise<{ ok: boolean; error?: string }> {
  if (!firebaseUrl.trim()) {
    return { ok: false, error: 'Chưa nhập địa chỉ Firebase Realtime Database.' };
  }
  try {
    const endpoint = buildEndpoint(firebaseUrl, familyCode);
    // Strip local-only sync metadata when pushing so devices keep their own sync status clean
    const payload: AppState = {
      ...state,
      sync: {
        ...state.sync,
        lastSyncedAt: Date.now(),
      },
    };
    const res = await fetch(endpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { ok: false, error: `Lỗi lưu cloud (${res.status}).` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Không thể đẩy dữ liệu lên cloud.',
    };
  }
}

export function exportStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedStateJson(raw: string): AppState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.settings || !parsed.today) {
      return null;
    }
    return parsed as AppState;
  } catch {
    return null;
  }
}
