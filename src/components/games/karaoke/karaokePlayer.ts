/**
 * 卡拉 OK 播放來源的瀏覽器整合：YouTube IFrame Player API 載入、
 * 語音辨識建構子、前奏緩衝與播放時鐘插值常數。
 *
 * 這裡只處理「取得外部播放能力」，不保存任何播放狀態。
 */

import type { PlayMode } from './karaokeTypes';

export type SpeechResultLike = { isFinal: boolean; length: number; [index: number]: { transcript: string } };
export type SpeechEventLike = { resultIndex: number; results: { length: number; [index: number]: SpeechResultLike } };
export type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export type YouTubePlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  setVolume: (volume: number) => void;
  destroy: () => void;
};

type YouTubePlayerEvent = { data: number; target: YouTubePlayer };

type YouTubePlayerOptions = {
  videoId: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: () => void;
    onStateChange?: (event: YouTubePlayerEvent) => void;
    onError?: (event: YouTubePlayerEvent) => void;
  };
};

type YouTubeApi = {
  Player: new (element: HTMLElement, options: YouTubePlayerOptions) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const YOUTUBE_API_SRC = 'https://www.youtube.com/iframe_api';
/** 進場後先播前奏，第一句歌詞前 2 秒開始，讓玩家有準備時間 */
export const LEAD_IN_SECONDS = 2;
/** 朗讀模式要從句首精準示範，不套用音遊的前奏緩衝；歌曲可用 leadInSeconds 覆寫 */
export const leadInFor = (playMode: PlayMode, songLeadIn?: number) => (playMode === 'voice' ? 0 : songLeadIn ?? LEAD_IN_SECONDS);
let youTubeApiPromise: Promise<YouTubeApi> | null = null;

/** 載入（或重用）YouTube IFrame Player API */
export function loadYouTubeApi(): Promise<YouTubeApi> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youTubeApiPromise) return youTubeApiPromise;
  youTubeApiPromise = new Promise<YouTubeApi>((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('YouTube API timeout')), 8000);
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      window.clearTimeout(timeout);
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('YouTube API unavailable'));
    };
    if (!document.querySelector(`script[src="${YOUTUBE_API_SRC}"]`)) {
      const script = document.createElement('script');
      script.src = YOUTUBE_API_SRC;
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error('YouTube script blocked'));
      };
      document.head.appendChild(script);
    }
  });
  youTubeApiPromise.catch(() => {
    youTubeApiPromise = null;
  });
  return youTubeApiPromise;
}

export function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

/** getCurrentTime() 與插值預測值的容許誤差；超過即重新校準基準點（seek／緩衝／掉幀） */
export const SMOOTH_RECALIBRATE_SECONDS = 0.15;
/** 原始秒數取樣間隔：兩次取樣之間純靠插值，避免每幀都呼叫 iframe API */
export const SMOOTH_RAW_POLL_MS = 120;
