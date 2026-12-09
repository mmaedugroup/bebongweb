export interface YTPlayerInstance {
  destroy: () => void;
  nextVideo: () => void;
  previousVideo: () => void;
  loadPlaylist: (opts: { list: string; listType: 'playlist'; index?: number }) => void;
  loadVideoById: (id: string) => void;
  getPlaylist?: () => string[] | null;
  playVideoAt?: (index: number) => void;
  stopVideo?: () => void;
}

export interface YTGlobal {
  Player: new (
    el: HTMLElement | string,
    opts: {
      width?: string | number;
      height?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onError?: (e: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTGlobal> | null = null;

export function loadYouTubeIframeApi(): Promise<YTGlobal> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTGlobal>((resolve, reject) => {
    const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
    const timeout = window.setTimeout(() => {
      reject(new Error('Không thể tải trình phát YouTube (hãy kiểm tra mạng Wi-Fi).'));
    }, 12000);

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      prevCallback?.();
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('YouTube API không sẵn sàng.'));
      }
    };

    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        window.clearTimeout(timeout);
        apiPromise = null;
        reject(new Error('Không kết nối được YouTube.'));
      };
      document.head.appendChild(tag);
    }
  });

  return apiPromise;
}

export interface ParsedYouTubeSource {
  type: 'playlist' | 'video';
  youtubeId: string;
}

export function parseYouTubeInput(raw: string): ParsedYouTubeSource | null {
  const input = raw.trim();
  if (!input) return null;

  // Raw Channel ID (UC...) -> uploads playlist (UU...)
  if (/^UC[a-zA-Z0-9_-]{22}$/.test(input)) {
    return { type: 'playlist', youtubeId: 'UU' + input.slice(2) };
  }

  // Raw Playlist ID (PL..., UU..., OLAK..., RD...)
  if (/^(PL|UU|FL|LP|RD)[a-zA-Z0-9_-]{10,}$/.test(input)) {
    return { type: 'playlist', youtubeId: input };
  }

  // Raw 11-char video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return { type: 'video', youtubeId: input };
  }

  try {
    const normalized = input.startsWith('http') ? input : `https://${input}`;
    const url = new URL(normalized);
    const listParam = url.searchParams.get('list');
    const vParam = url.searchParams.get('v');

    if (listParam && !vParam) {
      return { type: 'playlist', youtubeId: listParam };
    }
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
      return { type: 'video', youtubeId: vParam };
    }

    if (url.hostname.includes('youtu.be')) {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      if (seg && /^[a-zA-Z0-9_-]{11}$/.test(seg)) {
        return { type: 'video', youtubeId: seg };
      }
    }

    const parts = url.pathname.split('/').filter(Boolean);
    if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
      if (/^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
        return { type: 'video', youtubeId: parts[1] };
      }
    }

    if (parts[0] === 'channel' && parts[1] && /^UC[a-zA-Z0-9_-]{22}$/.test(parts[1])) {
      return { type: 'playlist', youtubeId: 'UU' + parts[1].slice(2) };
    }

    if (listParam) {
      return { type: 'playlist', youtubeId: listParam };
    }
  } catch {
    return null;
  }

  return null;
}

export async function fetchVideoTitleOembed(videoId: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(
        videoId
      )}&format=json`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string };
    return data.title || null;
  } catch {
    return null;
  }
}
