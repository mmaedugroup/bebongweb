export const ENABLE_CASTLE_WORLD = false;

export type ScreenId =
  | 'home'
  | 'vietnamese'
  | 'math'
  | 'english'
  | 'castle'
  | 'cinema'
  | 'parent';

export type SubjectId = 'vietnamese' | 'math' | 'english';
export type DifficultyLevel = 'basic' | 'plus';

export interface ParentSettings {
  childName: string;
  dailyTotalLimitMin: number;
  dailyLearningLimitMin: number;
  dailyYoutubeLimitMin: number;
  starsPerYoutubeSession: number;
  youtubeSessionMin: number;
  eyeRestEnabled: boolean;
  eyeRestIntervalMin: number;
  bedtimeEnabled: boolean;
  bedtimeStart: string;
  bedtimeEnd: string;
  warmEyeCareFilter: boolean;
  parentPin: string;
  sfxEnabled: boolean;
  bgMusicEnabled: boolean;
  settingsVersion?: number;
  aiEnabled: boolean;
  aiModel: string;
  aiApiKeyOverride: string;
  aiApiKeysOverride: [string, string, string];
  difficulty: {
    vietnamese: DifficultyLevel;
    math: DifficultyLevel;
    english: DifficultyLevel;
  };
}

export interface VideoSource {
  id: string;
  title: string;
  subtitle?: string;
  type: 'playlist' | 'video';
  youtubeId: string;
  category: 'nastya' | 'songs' | 'custom';
  emoji: string;
  color: string;
  enabled: boolean;
}

export interface EquippedOutfit {
  crown: string;
  dress: string;
  wings: string;
  wand: string;
  pet: string;
}

export interface GardenStickerPlacement {
  instanceId: string;
  itemId: string;
  x: number; // percentage 8..92
  y: number; // percentage 12..88
  scale: number;
}

export interface DailyProgress {
  dateKey: string;
  learningSec: number;
  youtubeSec: number;
  correctAnswers: number;
  totalAnswers: number;
  bySubject: {
    vietnamese: number;
    math: number;
    english: number;
  };
  starsEarnedToday: number;
}

export interface SyncConfig {
  enabled: boolean;
  firebaseUrl: string;
  familyCode: string;
  lastSyncedAt: number | null;
}

export interface ActiveYoutubeSession {
  active: boolean;
  remainingSec: number;
  warnedOneMin: boolean;
}

export interface LearningLevels {
  english: number;
  vietnamese: number;
  math: number;
}

export interface LifetimeStats {
  lifetimeStars: number;
  lifetimeLearningSec: number;
  lifetimeYoutubeSec: number;
  totalCorrect: number;
  totalAttempts: number;
}

export interface RecentAttemptLog {
  subject: SubjectId;
  prompt: string;
  correct: boolean;
  level: number;
  timestamp: number;
}

export interface AppState {
  stars: number;
  gems: number;
  learningLevels: LearningLevels;
  lifetime: LifetimeStats;
  recentAttempts: RecentAttemptLog[];
  unlockedIds: string[];
  equippedOutfit: EquippedOutfit;
  gardenPlacements: GardenStickerPlacement[];
  activeYoutubeSession: ActiveYoutubeSession;
  today: DailyProgress;
  history: DailyProgress[];
  videos: VideoSource[];
  settings: ParentSettings;
  sync: SyncConfig;
  updatedAt: number;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const WHO_AAP_DEFAULT_SETTINGS: ParentSettings = {
  childName: 'Bé Bông',
  dailyTotalLimitMin: 45,
  dailyLearningLimitMin: 20,
  dailyYoutubeLimitMin: 25,
  starsPerYoutubeSession: 30,
  youtubeSessionMin: 5,
  eyeRestEnabled: true,
  eyeRestIntervalMin: 15,
  bedtimeEnabled: true,
  bedtimeStart: '20:30',
  bedtimeEnd: '07:00',
  warmEyeCareFilter: true,
  parentPin: '1234',
  sfxEnabled: true,
  bgMusicEnabled: true,
  settingsVersion: 2,
  aiEnabled: true,
  aiModel: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_MODEL) || 'gemini-3.8-flash',
  aiApiKeyOverride: '',
  aiApiKeysOverride: ['', '', ''],
  difficulty: {
    vietnamese: 'basic',
    math: 'basic',
    english: 'basic',
  },
};

export const DEFAULT_VIDEO_SOURCES: VideoSource[] = [
  {
    id: 'nastya-official',
    title: 'Like Nastya Official (Tiếng Anh)',
    subtitle: 'Kênh chính thức • Nhiều tập công chúa & vui chơi',
    type: 'playlist',
    youtubeId: 'UUJplp5SjeGSdVdwsfb9Q7lQ',
    category: 'nastya',
    emoji: '👑',
    color: 'from-pink-200 to-rose-200',
    enabled: true,
  },
  {
    id: 'nastya-show',
    title: 'Like Nastya Show (Tiếng Anh)',
    subtitle: 'Các câu chuyện phiêu lưu & đồ chơi thú vị',
    type: 'playlist',
    youtubeId: 'UUS94J1s6-qc8v7btCdS2pNg',
    category: 'nastya',
    emoji: '🎀',
    color: 'from-purple-200 to-pink-200',
    enabled: true,
  },
  {
    id: 'nastya-stories',
    title: 'Like Nastya Stories (Tiếng Anh)',
    subtitle: 'Truyện ngắn & tình huống giao tiếp tự nhiên',
    type: 'playlist',
    youtubeId: 'UU65k85L-snOe2AaDxhLHVtQ',
    category: 'nastya',
    emoji: '🦄',
    color: 'from-fuchsia-200 to-purple-200',
    enabled: true,
  },
  {
    id: 'super-simple-songs',
    title: 'Super Simple Songs (Nhạc Tiếng Anh)',
    subtitle: 'Nhạc thiếu nhi chậm rãi, dễ nghe và bắt chước',
    type: 'playlist',
    youtubeId: 'UULsooMJoIpl_7ux2jvdPB-Q',
    category: 'songs',
    emoji: '🎵',
    color: 'from-sky-200 to-cyan-200',
    enabled: true,
  },
];

export const INITIAL_UNLOCKED_IDS = [
  'crown_none',
  'crown_flower',
  'dress_pink',
  'wings_none',
  'wand_star',
  'pet_bunny',
  'sticker_castle',
  'sticker_bunny',
  'sticker_rainbow',
  'sticker_flower',
];

export function createEmptyDailyProgress(dateKey = getLocalDateKey()): DailyProgress {
  return {
    dateKey,
    learningSec: 0,
    youtubeSec: 0,
    correctAnswers: 0,
    totalAnswers: 0,
    bySubject: {
      vietnamese: 0,
      math: 0,
      english: 0,
    },
    starsEarnedToday: 0,
  };
}

export function createInitialAppState(): AppState {
  return {
    stars: 0,
    gems: 8,
    learningLevels: {
      english: 1,
      vietnamese: 1,
      math: 1,
    },
    lifetime: {
      lifetimeStars: 0,
      lifetimeLearningSec: 0,
      lifetimeYoutubeSec: 0,
      totalCorrect: 0,
      totalAttempts: 0,
    },
    recentAttempts: [],
    unlockedIds: [...INITIAL_UNLOCKED_IDS],
    equippedOutfit: {
      crown: 'crown_flower',
      dress: 'dress_pink',
      wings: 'wings_none',
      wand: 'wand_star',
      pet: 'pet_bunny',
    },
    gardenPlacements: [
      { instanceId: 'g-init-1', itemId: 'sticker_castle', x: 50, y: 40, scale: 1.15 },
      { instanceId: 'g-init-2', itemId: 'sticker_bunny', x: 26, y: 68, scale: 1 },
      { instanceId: 'g-init-3', itemId: 'sticker_rainbow', x: 78, y: 26, scale: 1.05 },
    ],
    activeYoutubeSession: {
      active: false,
      remainingSec: 0,
      warnedOneMin: false,
    },
    today: createEmptyDailyProgress(),
    history: [],
    videos: [...DEFAULT_VIDEO_SOURCES],
    settings: { ...WHO_AAP_DEFAULT_SETTINGS },
    sync: {
      enabled: false,
      firebaseUrl: '',
      familyCode: 'be-bong-2026',
      lastSyncedAt: null,
    },
    updatedAt: Date.now(),
  };
}
