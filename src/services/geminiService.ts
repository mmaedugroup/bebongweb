import { DailyProgress, LifetimeStats, RecentAttemptLog } from '../types/app';
import { EnglishSpeakItem, EnglishTheme } from '../data/englishData';
import { VietnameseSpellingWord, VietnameseTone } from '../data/vietnameseData';
import { ActivityMetrics } from './metricsService';

export const GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
] as const;

export interface GeminiKeySlot {
  slot: 1 | 2 | 3;
  key: string;
  source: 'override' | 'env' | 'none';
}

export function getEnvGeminiKeys(): [string, string, string] {
  const k1 = (
    import.meta.env?.VITE_GEMINI_API_KEY_1 ||
    import.meta.env?.VITE_GEMINI_API_KEY ||
    ''
  ).trim();
  const k2 = (import.meta.env?.VITE_GEMINI_API_KEY_2 || '').trim();
  const k3 = (import.meta.env?.VITE_GEMINI_API_KEY_3 || '').trim();
  return [k1, k2, k3];
}

export function getGeminiKeySlots(
  overrideKeys?: [string, string, string],
  legacyOverride?: string
): GeminiKeySlot[] {
  const envKeys = getEnvGeminiKeys();
  const overrides: [string, string, string] = [
    (overrideKeys?.[0] || legacyOverride || '').trim(),
    (overrideKeys?.[1] || '').trim(),
    (overrideKeys?.[2] || '').trim(),
  ];

  return ([1, 2, 3] as const).map((slot, idx) => {
    if (overrides[idx]) {
      return { slot, key: overrides[idx], source: 'override' };
    }
    if (envKeys[idx]) {
      return { slot, key: envKeys[idx], source: 'env' };
    }
    return { slot, key: '', source: 'none' };
  });
}

export function getActiveGeminiKeys(
  overrideKeys?: [string, string, string],
  legacyOverride?: string
): string[] {
  const slots = getGeminiKeySlots(overrideKeys, legacyOverride);
  return Array.from(new Set(slots.map((s) => s.key).filter(Boolean)));
}

// Round-robin state + cooldown map so 3 keys rotate smoothly and auto-failover on 429/errors
let rrIndex = 0;
const keyCooldownUntil = new Map<string, number>();

function stripJsonFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
}

async function callGeminiJsonWithSingleKey<T>(
  prompt: string,
  apiKey: string,
  primaryModel: string
): Promise<{ data: T; modelUsed: string; statusCode?: number }> {
  const candidateModels = Array.from(
    new Set([primaryModel, 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'])
  );

  let lastErr: Error & { statusCode?: number } = new Error('Lỗi gọi Gemini API');

  for (const model of candidateModels) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.75,
          },
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        const err = new Error(
          `Gemini API lỗi (${res.status}): ${errBody.slice(0, 140)}`
        ) as Error & { statusCode?: number };
        err.statusCode = res.status;
        lastErr = err;

        // If 429/401/403, immediately surface so caller rotates to next backup key!
        if (res.status === 429 || res.status === 401 || res.status === 403) {
          throw err;
        }
        // If 404/400 (model unavailable), try next fallback model with same key
        if (res.status === 404 || res.status === 400) {
          continue;
        }
        throw err;
      }

      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = stripJsonFences(text);
      const parsed = JSON.parse(cleaned) as T;
      return { data: parsed, modelUsed: model };
    } catch (err) {
      const e = (err instanceof Error ? err : new Error('Lỗi kết nối Gemini')) as Error & {
        statusCode?: number;
      };
      lastErr = e;
      if (e.statusCode === 429 || e.statusCode === 401 || e.statusCode === 403) {
        throw e;
      }
    }
  }

  throw lastErr;
}

async function callGeminiJson<T>(
  prompt: string,
  apiKeysInput: string | string[],
  primaryModel = 'gemini-3.8-flash'
): Promise<{ data: T; modelUsed: string; keyIndexUsed: number }> {
  const keys = (Array.isArray(apiKeysInput) ? apiKeysInput : [apiKeysInput])
    .map((k) => k.trim())
    .filter(Boolean);

  if (keys.length === 0) {
    throw new Error('Chưa cấu hình Gemini API Key.');
  }

  const now = Date.now();
  // Rotate starting key via round-robin
  const startIdx = rrIndex % keys.length;
  rrIndex = (rrIndex + 1) % 100000;

  const orderedIndices: number[] = [];
  for (let offset = 0; offset < keys.length; offset += 1) {
    const idx = (startIdx + offset) % keys.length;
    const coolUntil = keyCooldownUntil.get(keys[idx]) || 0;
    if (coolUntil <= now) orderedIndices.push(idx);
  }
  // If all keys are in cooldown, still attempt them in rotated order as last resort
  if (orderedIndices.length === 0) {
    for (let offset = 0; offset < keys.length; offset += 1) {
      orderedIndices.push((startIdx + offset) % keys.length);
    }
  }

  let lastErr: Error = new Error('Không thể kết nối Gemini API.');

  for (const idx of orderedIndices) {
    const key = keys[idx];
    try {
      const res = await callGeminiJsonWithSingleKey<T>(prompt, key, primaryModel);
      keyCooldownUntil.delete(key);
      return { data: res.data, modelUsed: res.modelUsed, keyIndexUsed: idx };
    } catch (err) {
      const e = (err instanceof Error ? err : new Error('Lỗi gọi Gemini API')) as Error & {
        statusCode?: number;
      };
      lastErr = e;
      // Put failed/rate-limited key into 60s cooldown so next key takes over immediately
      if (e.statusCode === 429 || e.statusCode === 401 || e.statusCode === 403) {
        keyCooldownUntil.set(key, Date.now() + 60_000);
      }
    }
  }

  throw lastErr;
}

function summarizeWeaknesses(
  recent: RecentAttemptLog[],
  subject: RecentAttemptLog['subject']
): string {
  const relevant = recent.filter((r) => r.subject === subject).slice(-15);
  if (relevant.length === 0) return 'Bé mới bắt đầu, chưa có lịch sử lỗi sai.';
  const wrongs = relevant.filter((r) => !r.correct).map((r) => r.prompt);
  const rights = relevant.filter((r) => r.correct).map((r) => r.prompt);
  return `Câu làm đúng gần đây: [${rights.slice(-6).join(', ')}]. Câu cần ôn nhẹ: [${wrongs
    .slice(-6)
    .join(', ')}].`;
}

// ==========================================
// 1. Adaptive English Generator
// ==========================================
export async function generateAdaptiveEnglishBatch(
  level: 1 | 2,
  theme: 'all' | EnglishTheme,
  recentAttempts: RecentAttemptLog[],
  existingTexts: string[],
  apiKeys: string[],
  model: string
): Promise<EnglishSpeakItem[]> {
  const historyNote = summarizeWeaknesses(recentAttempts, 'english');
  const levelSpec =
    level === 1
      ? 'Cấp 1: từ vựng tiếng Anh đơn giản 1-2 từ dành cho bé gái 5 tuổi (ví dụ: Peach, Butterfly, Unicorn...)'
      : 'Cấp 2: câu giao tiếp tiếng Anh ngắn 2-4 từ tự nhiên, vui tươi như bé bản xứ (ví dụ: I love strawberries!, Look at the moon!)';
  const themeNote = theme === 'all' ? 'princess, animals, food, chat' : theme;

  const prompt = `Bạn là giáo viên tiếng Anh mầm non dịu dàng dạy bé gái 5 tuổi tên Bé Bông.
${historyNote}
Hãy tạo đúng 5 bài luyện phát âm tiếng Anh mới theo ${levelSpec}.
Chủ đề ưu tiên: ${themeNote}.
KHÔNG lặp lại các từ/câu sau: ${existingTexts.slice(0, 35).join(', ')}.
Ưu tiên 2 bài giúp ôn nhẹ từ/âm bé hay sai gần đây (nếu có) và 3 bài mới thật hấp dẫn.

Trả về JSON array gồm 5 object với đúng cấu trúc:
[
  {
    "text": "string tiếng Anh ngắn gọn, chỉ chữ cái và !?",
    "viMeaning": "nghĩa tiếng Việt ngắn gọn dễ hiểu cho bé 5 tuổi",
    "emoji": "1 emoji minh họa phù hợp",
    "theme": "princess" | "animals" | "food" | "chat"
  }
]`;

  const { data } = await callGeminiJson<
    Array<{ text?: string; viMeaning?: string; emoji?: string; theme?: string }>
  >(prompt, apiKeys, model);

  if (!Array.isArray(data)) return [];

  const validThemes: EnglishTheme[] = ['princess', 'animals', 'food', 'chat'];
  const gradients = [
    'from-pink-100 to-purple-100',
    'from-sky-100 to-cyan-100',
    'from-amber-100 to-rose-100',
    'from-fuchsia-100 to-pink-100',
  ];

  const existingLower = new Set(existingTexts.map((t) => t.toLowerCase()));
  const validated: EnglishSpeakItem[] = [];

  for (let i = 0; i < data.length; i += 1) {
    const raw = data[i];
    const text = (raw.text || '').trim();
    const viMeaning = (raw.viMeaning || '').trim();
    const emoji = (raw.emoji || '🌟').trim();
    if (!text || !viMeaning || text.length > 36) continue;
    const wordCount = text.split(/\s+/).length;
    if (level === 1 && wordCount > 2) continue;
    if (level === 2 && (wordCount < 2 || wordCount > 5)) continue;
    if (existingLower.has(text.toLowerCase())) continue;

    const chosenTheme: EnglishTheme = validThemes.includes(raw.theme as EnglishTheme)
      ? (raw.theme as EnglishTheme)
      : 'chat';

    validated.push({
      id: `ai-en-${Date.now()}-${i}`,
      text,
      viMeaning,
      emoji,
      level,
      theme: chosenTheme,
      cardGradient: gradients[i % gradients.length],
    });
  }

  return validated;
}

// ==========================================
// 2. Adaptive Vietnamese Đánh Vần Generator
// ==========================================
export async function generateAdaptiveVietnameseBatch(
  level: 1 | 2 | 3,
  recentAttempts: RecentAttemptLog[],
  existingWords: string[],
  apiKeys: string[],
  model: string
): Promise<VietnameseSpellingWord[]> {
  const historyNote = summarizeWeaknesses(recentAttempts, 'vietnamese');
  const levelSpec =
    level === 1
      ? 'Cấp 1: 5 từ tiếng Việt 1 tiếng KHÔNG DẤU THANH (ví dụ: BỜ, CA, GA, DÊ, MƠ), tách đúng 2 phần [âm đầu, vần], tone = null.'
      : level === 2
      ? 'Cấp 2: 5 từ tiếng Việt 1 tiếng CÓ DẤU THANH (sac, huyen, hoi, nga, nang) với vần 1 nguyên âm đơn (ví dụ: BÉ -> ["B","E"] + sac, MẸ -> ["M","E"] + nang).'
      : 'Cấp 3: 5 từ tiếng Việt 1 tiếng ghép vần 2-3 chữ cái (ví dụ: BÔNG -> ["B","ÔNG"], TÁO -> ["T","AO"] + sac, SỮA -> ["S","ƯA"] + nga).';

  const prompt = `Bạn là cô giáo mầm non dạy đánh vần tiếng Việt cho bé gái 5 tuổi (Bé Bông).
${historyNote}
Hãy tạo đúng 5 từ mới theo ${levelSpec}
KHÔNG trùng các từ đã có: ${existingWords.slice(0, 40).join(', ')}.
Đảm bảo từ 100% trong sáng, gần gũi với trẻ 5 tuổi (con vật, hoa quả, đồ vật, gia đình).

Trả về JSON array gồm 5 object đúng format:
[
  {
    "word": "CHỮ IN HOA CÓ DẤU ĐÚNG CHÍNH TẢ",
    "initial": "âm đầu IN HOA (vd: B, TH, NH, CH, TR...)",
    "rhyme": "vần IN HOA KHÔNG DẤU THANH (vd: A, O, AO, ÔNG, ƯA...)",
    "tone": "sac" | "huyen" | "hoi" | "nga" | "nang" | null,
    "spellingAudio": "câu đánh vần tự nhiên (vd: Bờ, a, ba, huyền, bà! Bà nội hiền!)",
    "meaning": "nghĩa ngắn 2-4 từ",
    "emoji": "1 emoji"
  }
]`;

  const { data } = await callGeminiJson<
    Array<{
      word?: string;
      initial?: string;
      rhyme?: string;
      tone?: string | null;
      spellingAudio?: string;
      meaning?: string;
      emoji?: string;
    }>
  >(prompt, apiKeys, model);

  if (!Array.isArray(data)) return [];
  const validTones: VietnameseTone['id'][] = ['sac', 'huyen', 'hoi', 'nga', 'nang'];
  const existingUpper = new Set(existingWords.map((w) => w.toUpperCase()));
  const validated: VietnameseSpellingWord[] = [];

  for (let i = 0; i < data.length; i += 1) {
    const raw = data[i];
    const word = (raw.word || '').trim().toUpperCase();
    const initial = (raw.initial || '').trim().toUpperCase();
    const rhyme = (raw.rhyme || '').trim().toUpperCase();
    const spellingAudio = (raw.spellingAudio || '').trim();
    const meaning = (raw.meaning || '').trim();
    const emoji = (raw.emoji || '🌸').trim();

    if (!word || !initial || !rhyme || !spellingAudio || !meaning) continue;
    if (word.includes(' ') || word.length > 7) continue;
    if (existingUpper.has(word)) continue;

    const tone =
      raw.tone && validTones.includes(raw.tone as VietnameseTone['id'])
        ? (raw.tone as VietnameseTone['id'])
        : undefined;

    if (level === 1 && tone) continue;
    if (level === 2 && !tone) continue;

    validated.push({
      id: `ai-vn-${Date.now()}-${i}`,
      word,
      parts: [initial, rhyme],
      tone,
      spellingAudio,
      meaning,
      emoji,
      level,
    });
  }

  return validated;
}

// ==========================================
// 3. Adaptive Math Arithmetic Generator
// ==========================================
export interface AIMathProblem {
  opA: number;
  opB: number;
  operator: '+' | '-';
  missingPosition: 'result' | 'middle';
  emoji: string;
  itemName: string;
  storyText: string;
}

export async function generateAdaptiveMathBatch(
  level: number,
  recentAttempts: RecentAttemptLog[],
  apiKeys: string[],
  model: string
): Promise<AIMathProblem[]> {
  const historyNote = summarizeWeaknesses(recentAttempts, 'math');
  const rangeNote =
    level === 1
      ? 'Cấp 1: phép cộng tổng <= 5'
      : level === 2
      ? 'Cấp 2: phép cộng tổng <= 10'
      : level === 3
      ? 'Cấp 3: phép trừ số bị trừ <= 10, kết quả >= 0'
      : level === 4
      ? 'Cấp 4: cộng trừ hỗn hợp phạm vi <= 15'
      : 'Cấp 5: cộng trừ phạm vi <= 20 hoặc tìm số ? (missingPosition="middle" với dấu +)';

  const prompt = `Bạn là giáo viên dạy toán tư duy vui cho bé gái 5 tuổi tên Bé Bông.
${historyNote}
Hãy tạo đúng 5 bài toán mới theo ${rangeNote}.
Mỗi bài dùng đồ vật dễ thương (dâu tây, thỏ bông, hoa hồng, bánh kem, kỳ lân, kẹo mút, cá vàng...) và lời kể ngắn 1 câu thật sinh động.

Trả về JSON array gồm 5 object:
[
  {
    "opA": number (số nguyên >= 1),
    "opB": number (số nguyên >= 1),
    "operator": "+" | "-",
    "missingPosition": "result" | "middle",
    "emoji": "1 emoji",
    "itemName": "tên đồ vật tiếng Việt số ít (vd: trái dâu tây)",
    "storyText": "câu đố 1 câu tự nhiên bằng tiếng Việt cho Bé Bông"
  }
]`;

  const { data } = await callGeminiJson<Array<Partial<AIMathProblem>>>(prompt, apiKeys, model);
  if (!Array.isArray(data)) return [];

  const validated: AIMathProblem[] = [];
  for (const raw of data) {
    const opA = Number(raw.opA);
    const opB = Number(raw.opB);
    const operator = raw.operator === '-' ? '-' : '+';
    const missingPosition =
      level === 5 && raw.missingPosition === 'middle' && operator === '+' ? 'middle' : 'result';
    if (!Number.isInteger(opA) || !Number.isInteger(opB) || opA < 1 || opB < 1) continue;
    if (operator === '-' && opA < opB) continue;
    const res = operator === '+' ? opA + opB : opA - opB;
    if (res < 0 || res > 20 || opA > 20 || opB > 20) continue;
    if (level <= 1 && res > 5) continue;
    if (level <= 3 && (res > 10 || opA > 10)) continue;
    if (level === 4 && (res > 15 || opA > 15)) continue;

    const emoji = (raw.emoji || '🍓').trim();
    const itemName = (raw.itemName || 'trái dâu tây').trim();
    const storyText = (raw.storyText || '').trim();
    if (!storyText) continue;

    validated.push({
      opA,
      opB,
      operator,
      missingPosition,
      emoji,
      itemName,
      storyText,
    });
  }

  return validated;
}

// ==========================================
// 4. Parent Daily AI Coach Summary
// ==========================================
export async function generateDailyParentCoachSummary(
  today: DailyProgress,
  lifetime: LifetimeStats,
  metrics: ActivityMetrics,
  recentAttempts: RecentAttemptLog[],
  apiKeys: string[],
  model: string
): Promise<string> {
  const recentSummary = recentAttempts
    .slice(-20)
    .map((r) => `${r.subject}(Cấp ${r.level}): ${r.prompt} -> ${r.correct ? 'Đúng' : 'Sai'}`)
    .join('; ');

  const prompt = `Bạn là chuyên gia giáo dục mầm non (trẻ 5 tuổi). Hãy viết nhận xét ngắn gọn, ấm áp bằng tiếng Việt (trả về JSON { "summary": "..." } gồm 3 gạch đầu dòng ngắn) cho ba mẹ của Bé Bông dựa trên số liệu thật sau:
- Hôm nay: học ${Math.round(today.learningSec / 60)} phút, xem YouTube ${Math.round(
    today.youtubeSec / 60
  )} phút, đúng ${today.correctAnswers}/${today.totalAnswers} câu (Tiếng Việt: ${
    today.bySubject.vietnamese
  }, Toán: ${today.bySubject.math}, Tiếng Anh: ${today.bySubject.english}).
- Lũy kế: ${lifetime.lifetimeStars} sao, chuỗi học liên tục ${metrics.currentStudyStreak} ngày (tổng ${
    metrics.totalStudyDays
  } ngày học).
- Lịch sử làm bài gần nhất: ${recentSummary || 'Chưa có dữ liệu chi tiết.'}

Gồm: 1) Điểm khen ngợi hôm nay, 2) Điểm bé cần ba mẹ/AI ôn thêm nhẹ nhàng, 3) Gợi ý hoạt động ngày mai.`;

  const { data } = await callGeminiJson<{ summary?: string }>(prompt, apiKeys, model);
  return (
    (data.summary || '').trim() ||
    'Bé Bông đang học rất chăm chỉ! Ba mẹ tiếp tục đồng hành cùng bé nhé.'
  );
}

// ==========================================
// 5. Connection Tester (tests all configured slots)
// ==========================================
export async function testAllGeminiKeys(
  slots: GeminiKeySlot[],
  primaryModel: string
): Promise<Array<{ slot: 1 | 2 | 3; ok: boolean; message: string }>> {
  const results: Array<{ slot: 1 | 2 | 3; ok: boolean; message: string }> = [];

  for (const s of slots) {
    if (!s.key) {
      results.push({ slot: s.slot, ok: false, message: 'Chưa điền key' });
      continue;
    }
    try {
      const { modelUsed } = await callGeminiJsonWithSingleKey<{ greeting?: string }>(
        'Trả về JSON {"greeting": "OK"}',
        s.key,
        primaryModel
      );
      results.push({
        slot: s.slot,
        ok: true,
        message: `Hoạt động tốt (${modelUsed})`,
      });
    } catch (err) {
      results.push({
        slot: s.slot,
        ok: false,
        message: err instanceof Error ? err.message : 'Lỗi kết nối',
      });
    }
  }

  return results;
}
