import { DailyProgress, LifetimeStats, getLocalDateKey } from '../types/app';

export interface DayCalendarPoint {
  dateKey: string;
  shortLabel: string;
  learningMin: number;
  youtubeMin: number;
  starsEarned: number;
  correctAnswers: number;
  studied: boolean;
  watched: boolean;
}

export interface RankBadge {
  title: string;
  emoji: string;
  nextThreshold: number | null;
}

export interface ActivityMetrics {
  totalStudyDays: number;
  currentStudyStreak: number;
  longestStudyStreak: number;
  totalYoutubeDays: number;
  currentYoutubeStreak: number;
  last30Days: DayCalendarPoint[];
  rankBadge: RankBadge;
}

function addDays(date: Date, delta: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + delta);
  return copy;
}

function hasStudiedDay(day: DailyProgress | undefined): boolean {
  if (!day) return false;
  return day.learningSec >= 30 || day.correctAnswers >= 1;
}

function hasWatchedDay(day: DailyProgress | undefined): boolean {
  if (!day) return false;
  return day.youtubeSec >= 30;
}

export function getRankBadge(lifetimeStars: number): RankBadge {
  if (lifetimeStars >= 300) {
    return { title: 'Siêu Sao Thiên Tài', emoji: '🏆', nextThreshold: null };
  }
  if (lifetimeStars >= 150) {
    return { title: 'Công Chúa Thông Minh', emoji: '👑', nextThreshold: 300 };
  }
  if (lifetimeStars >= 50) {
    return { title: 'Sao Nhỏ Chăm Chỉ', emoji: '🌟', nextThreshold: 150 };
  }
  return { title: 'Mầm Non Ham Học', emoji: '🌱', nextThreshold: 50 };
}

export function computeActivityMetrics(
  today: DailyProgress,
  history: DailyProgress[],
  lifetime: LifetimeStats
): ActivityMetrics {
  const byDate = new Map<string, DailyProgress>();
  for (const h of history) {
    byDate.set(h.dateKey, h);
  }
  byDate.set(today.dateKey, today);

  const allDays = Array.from(byDate.values()).sort((a, b) =>
    a.dateKey < b.dateKey ? -1 : a.dateKey > b.dateKey ? 1 : 0
  );

  const totalStudyDays = allDays.filter((d) => hasStudiedDay(d)).length;
  const totalYoutubeDays = allDays.filter((d) => hasWatchedDay(d)).length;

  // Current study streak (counting backwards from today, or yesterday if today hasn't studied yet)
  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getLocalDateKey(addDays(now, -1));

  let currentStudyStreak = 0;
  let startOffset = hasStudiedDay(byDate.get(todayKey))
    ? 0
    : hasStudiedDay(byDate.get(yesterdayKey))
    ? -1
    : 1;

  if (startOffset <= 0) {
    for (let i = startOffset; i >= -365; i -= 1) {
      const k = getLocalDateKey(addDays(now, i));
      if (hasStudiedDay(byDate.get(k))) {
        currentStudyStreak += 1;
      } else {
        break;
      }
    }
  }

  // Current YouTube streak
  let currentYoutubeStreak = 0;
  const ytStartOffset = hasWatchedDay(byDate.get(todayKey))
    ? 0
    : hasWatchedDay(byDate.get(yesterdayKey))
    ? -1
    : 1;

  if (ytStartOffset <= 0) {
    for (let i = ytStartOffset; i >= -365; i -= 1) {
      const k = getLocalDateKey(addDays(now, i));
      if (hasWatchedDay(byDate.get(k))) {
        currentYoutubeStreak += 1;
      } else {
        break;
      }
    }
  }

  // Longest consecutive study streak across known calendar range
  let longestStudyStreak = currentStudyStreak;
  let running = 0;
  for (let i = -90; i <= 0; i += 1) {
    const k = getLocalDateKey(addDays(now, i));
    if (hasStudiedDay(byDate.get(k))) {
      running += 1;
      if (running > longestStudyStreak) longestStudyStreak = running;
    } else {
      running = 0;
    }
  }

  // Last 30 calendar days
  const last30Days: DayCalendarPoint[] = [];
  for (let i = -29; i <= 0; i += 1) {
    const d = addDays(now, i);
    const k = getLocalDateKey(d);
    const entry = byDate.get(k);
    last30Days.push({
      dateKey: k,
      shortLabel: `${d.getDate()}/${d.getMonth() + 1}`,
      learningMin: entry ? Math.round(entry.learningSec / 60) : 0,
      youtubeMin: entry ? Math.round(entry.youtubeSec / 60) : 0,
      starsEarned: entry ? entry.starsEarnedToday : 0,
      correctAnswers: entry ? entry.correctAnswers : 0,
      studied: hasStudiedDay(entry),
      watched: hasWatchedDay(entry),
    });
  }

  return {
    totalStudyDays,
    currentStudyStreak,
    longestStudyStreak,
    totalYoutubeDays,
    currentYoutubeStreak,
    last30Days,
    rankBadge: getRankBadge(lifetime.lifetimeStars),
  };
}
