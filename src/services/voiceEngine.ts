import { soundEngine } from './soundEngine';

let cachedVoices: SpeechSynthesisVoice[] = [];
let currentUtterance: SpeechSynthesisUtterance | null = null;

function refreshVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  cachedVoices = window.speechSynthesis.getVoices();
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
}

function pickVoice(langPrefix: string, preferredKeywords: string[]): SpeechSynthesisVoice | null {
  if (cachedVoices.length === 0) refreshVoices();
  const matching = cachedVoices.filter((v) =>
    v.lang.toLowerCase().startsWith(langPrefix.toLowerCase())
  );
  if (matching.length === 0) return null;

  for (const kw of preferredKeywords) {
    const found = matching.find((v) => v.name.toLowerCase().includes(kw.toLowerCase()));
    if (found) return found;
  }
  return matching[0];
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  soundEngine.setBgMusicDuck(false);
}

export function speakVi(text: string, rate = 0.96, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    currentUtterance = utter;
    const voice = pickVoice('vi', ['google', 'hoaimy', 'linh', 'an', 'viet']);
    if (voice) utter.voice = voice;
    utter.lang = 'vi-VN';
    utter.rate = rate;
    utter.pitch = 1.12;
    soundEngine.setBgMusicDuck(true);
    utter.onend = () => {
      if (currentUtterance === utter) currentUtterance = null;
      soundEngine.setBgMusicDuck(false);
      onEnd?.();
    };
    utter.onerror = () => {
      if (currentUtterance === utter) currentUtterance = null;
      soundEngine.setBgMusicDuck(false);
      onEnd?.();
    };
    window.speechSynthesis.speak(utter);
  } catch {
    soundEngine.setBgMusicDuck(false);
    onEnd?.();
  }
}

export function speakEn(text: string, slow = false, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    currentUtterance = utter;
    const voice = pickVoice('en-US', [
      'google us english',
      'samantha',
      'aria',
      'jenny',
      'zira',
      'natural',
    ]);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = 'en-US';
    }
    utter.rate = slow ? 0.68 : 0.9;
    utter.pitch = 1.15;
    soundEngine.setBgMusicDuck(true);
    utter.onend = () => {
      if (currentUtterance === utter) currentUtterance = null;
      soundEngine.setBgMusicDuck(false);
      onEnd?.();
    };
    utter.onerror = () => {
      if (currentUtterance === utter) currentUtterance = null;
      soundEngine.setBgMusicDuck(false);
      onEnd?.();
    };
    window.speechSynthesis.speak(utter);
  } catch {
    soundEngine.setBgMusicDuck(false);
    onEnd?.();
  }
}

const VI_PRAISES = [
  'Giỏi quá Bé Bông ơi!',
  'Xuất sắc quá đi!',
  'Bé Bông thông minh lắm!',
  'Tuyệt vời ông mặt trời!',
  'Hoan hô công chúa Bông!',
];

const EN_PRAISES = [
  'Awesome job, Bong!',
  'Yay! You are a superstar!',
  'So good! High five!',
  'Amazing, princess Bong!',
];

export function praiseBong(lang: 'vi' | 'en' = 'vi') {
  if (lang === 'en') {
    const line = EN_PRAISES[Math.floor(Math.random() * EN_PRAISES.length)];
    speakEn(line, false);
  } else {
    const line = VI_PRAISES[Math.floor(Math.random() * VI_PRAISES.length)];
    speakVi(line);
  }
}

export interface PronunciationWordMatch {
  word: string;
  matched: boolean;
}

export interface PronunciationResult {
  passed: boolean;
  scorePct: number;
  heardTranscript: string;
  wordMatches: PronunciationWordMatch[];
  unsupportedOrDenied: boolean;
  noSpeechDetected: boolean;
}

export interface SpeakAlongSession {
  stop: () => void;
}

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function normalizeWords(raw: string): string[] {
  return raw
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function phoneticSkeleton(word: string): string {
  return word
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/ph/g, 'f')
    .replace(/qu/g, 'kw')
    .replace(/th/g, 't')
    .replace(/sh/g, 's')
    .replace(/ch/g, 'c')
    .replace(/[ckq]/g, 'k')
    .replace(/z/g, 's')
    .replace(/v/g, 'w')
    .replace(/j/g, 'd')
    .replace(/(.)\1+/g, '$1');
}

function isWordMatch(
  targetWord: string,
  spokenWords: string[],
  aliases?: Record<string, string[]>
): boolean {
  const normTarget = targetWord.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!normTarget) return true;
  const accepted = [normTarget, ...(aliases?.[normTarget] || [])];
  const joinedSpoken = spokenWords.join('');

  if (normTarget.length >= 3 && joinedSpoken.includes(normTarget)) {
    return true;
  }

  for (const cand of spokenWords) {
    const candSkel = phoneticSkeleton(cand);
    for (const acc of accepted) {
      if (cand === acc) return true;
      const accSkel = phoneticSkeleton(acc);
      if (candSkel && accSkel && candSkel === accSkel) return true;

      const maxLen = Math.max(cand.length, acc.length);
      if (maxLen >= 3) {
        const sim = 1 - levenshtein(cand, acc) / maxLen;
        if (sim >= 0.58) return true;
        if (candSkel.length >= 3 && accSkel.length >= 3) {
          const skelSim = 1 - levenshtein(candSkel, accSkel) / Math.max(candSkel.length, accSkel.length);
          if (skelSim >= 0.65) return true;
        }
      } else if (cand.length >= 1 && acc.length >= 1) {
        if (cand[0] === acc[0] && levenshtein(cand, acc) <= 1) return true;
      }
    }
  }
  return false;
}

export function evaluatePronunciation(
  targetText: string,
  alternatives: string[],
  aliases?: Record<string, string[]>
): {
  passed: boolean;
  scorePct: number;
  heardTranscript: string;
  wordMatches: PronunciationWordMatch[];
} {
  const displayWords = targetText.trim().split(/\s+/).filter(Boolean);
  if (displayWords.length === 0) {
    return { passed: true, scorePct: 100, heardTranscript: '', wordMatches: [] };
  }

  let bestResult: {
    scorePct: number;
    heardTranscript: string;
    wordMatches: PronunciationWordMatch[];
    matchedCount: number;
  } = {
    scorePct: 0,
    heardTranscript: alternatives[0] || '',
    wordMatches: displayWords.map((w) => ({ word: w, matched: false })),
    matchedCount: 0,
  };

  for (const alt of alternatives) {
    const spokenWords = normalizeWords(alt);
    if (spokenWords.length === 0) continue;

    const wordMatches = displayWords.map((w) => ({
      word: w,
      matched: isWordMatch(w, spokenWords, aliases),
    }));
    const matchedCount = wordMatches.filter((m) => m.matched).length;
    const scorePct = Math.round((matchedCount / displayWords.length) * 100);

    if (
      scorePct > bestResult.scorePct ||
      (scorePct === bestResult.scorePct && !bestResult.heardTranscript && alt)
    ) {
      bestResult = {
        scorePct,
        heardTranscript: alt,
        wordMatches,
        matchedCount,
      };
    }
  }

  const passed =
    displayWords.length === 1
      ? bestResult.matchedCount === 1
      : displayWords.length === 2
      ? bestResult.scorePct >= 50
      : bestResult.scorePct >= 45;

  return {
    passed,
    scorePct: bestResult.scorePct,
    heardTranscript: bestResult.heardTranscript,
    wordMatches: bestResult.wordMatches,
  };
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startPronunciationCheck(
  targetText: string,
  phoneticAliases: Record<string, string[]> | undefined,
  onVolume: (level: number) => void,
  onDone: (result: PronunciationResult) => void
): SpeakAlongSession {
  let stopped = false;
  let finished = false;
  const collectedAlternatives: string[] = [];
  let micStream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let rafId: number | null = null;
  let rec: SpeechRecLike | null = null;
  let timeoutId: number | null = null;
  let silenceDebounceId: number | null = null;

  const cleanup = () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (timeoutId !== null) window.clearTimeout(timeoutId);
    if (silenceDebounceId !== null) window.clearTimeout(silenceDebounceId);
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => undefined);
      audioCtx = null;
    }
    try {
      rec?.stop();
    } catch {
      // ignore
    }
    onVolume(0);
  };

  const finish = (unsupportedOrDenied = false) => {
    if (finished) return;
    finished = true;
    cleanup();

    if (unsupportedOrDenied) {
      onDone({
        passed: false,
        scorePct: 0,
        heardTranscript: '',
        wordMatches: targetText
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((w) => ({ word: w, matched: false })),
        unsupportedOrDenied: true,
        noSpeechDetected: false,
      });
      return;
    }

    const evalRes = evaluatePronunciation(targetText, collectedAlternatives, phoneticAliases);
    onDone({
      passed: evalRes.passed,
      scorePct: evalRes.scorePct,
      heardTranscript: evalRes.heardTranscript,
      wordMatches: evalRes.wordMatches,
      unsupportedOrDenied: false,
      noSpeechDetected: collectedAlternatives.every((a) => !a.trim()),
    });
  };

  const SpeechRecognitionCtor =
    (window as unknown as { SpeechRecognition?: new () => SpeechRecLike }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecLike })
      .webkitSpeechRecognition;

  if (!SpeechRecognitionCtor) {
    window.setTimeout(() => finish(true), 120);
    return { stop: () => finish(true) };
  }

  // Optional microphone volume visualizer for dancing rainbow bars
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        if (stopped || finished) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        micStream = stream;
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          if (stopped || finished) return;
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) sum += data[i];
          const avg = sum / data.length / 255;
          onVolume(Math.min(1, avg * 3.5));
          rafId = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch(() => {
        // SpeechRecognition handles permission errors separately if denied
      });
  }

  try {
    rec = new SpeechRecognitionCtor();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 5;

    rec.onresult = (ev) => {
      let hasFinal = false;
      for (let i = 0; i < ev.results.length; i += 1) {
        const resultItem = ev.results[i] as ArrayLike<{ transcript: string }> & { isFinal?: boolean };
        if (resultItem.isFinal) hasFinal = true;
        for (let j = 0; j < resultItem.length; j += 1) {
          const t = (resultItem[j]?.transcript || '').trim();
          if (t && !collectedAlternatives.includes(t)) {
            collectedAlternatives.push(t);
          }
        }
      }

      const check = evaluatePronunciation(targetText, collectedAlternatives, phoneticAliases);
      if (check.passed) {
        window.setTimeout(() => finish(false), 220);
        return;
      }

      if (hasFinal && collectedAlternatives.length > 0) {
        window.setTimeout(() => finish(false), 260);
        return;
      }

      if (collectedAlternatives.length > 0) {
        if (silenceDebounceId !== null) window.clearTimeout(silenceDebounceId);
        silenceDebounceId = window.setTimeout(() => finish(false), 950);
      }
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        finish(true);
      } else {
        finish(false);
      }
    };

    rec.onend = () => {
      finish(false);
    };

    rec.start();
  } catch {
    finish(true);
  }

  // Max 4 seconds listen window for snappy feedback
  timeoutId = window.setTimeout(() => {
    finish(false);
  }, 4000);

  return {
    stop: () => {
      stopped = true;
      finish(false);
    },
  };
}
