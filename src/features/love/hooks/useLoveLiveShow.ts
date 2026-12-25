'use client';

/**
 * 夜海星光舞台「星光 Live 模式」的歌曲播放狀態。
 *
 * 出發點有三個：Reina 對話視窗點歌、玩家在夜間走上舞台、Reina Lv.5 告白事件。
 * 播放期間日常 BGM 由 loveAudioManager 的 `silenceLoveBgmForLive` 淡出，
 * 主題曲播完或按下「結束演唱」後平滑接回；切換分頁比照 loveVisibilityGuard
 * 立刻暫停，回到前景再續播。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LOVE_LIVE_SONG_TOTAL_SECONDS,
  LOVE_LIVE_SONG_SRC,
} from '../../../data/love/reinaSongLyrics';
import { silenceLoveBgmForLive } from '../audio/loveAudioManager';

export type LoveLiveSource = 'dialog' | 'stage' | 'heart-event';

export type LoveLiveShowStore = {
  active: boolean;
  source: LoveLiveSource | null;
  currentTime: number;
  duration: number;
  /** 0～1 的音檔播放比例（僅供外層顯示用；卡拉 OK 歌詞條直接比對秒數）。 */
  progress: number;
  start: (source: LoveLiveSource) => void;
  stop: () => void;
};

const SONG_VOLUME = 0.8;

export function useLoveLiveShow(): LoveLiveShowStore {
  const [active, setActive] = useState(false);
  const [source, setSource] = useState<LoveLiveSource | null>(null);
  const [clock, setClock] = useState({ time: 0, duration: LOVE_LIVE_SONG_TOTAL_SECONDS });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startedAtRef = useRef(0);
  const stopRef = useRef<() => void>(() => {});

  const disposeAudio = useCallback(() => {
    const audio = audioRef.current;
    audioRef.current = null;
    if (!audio) return;
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch {
      // 元素已被瀏覽器回收時忽略。
    }
  }, []);

  const stop = useCallback(() => {
    disposeAudio();
    setActive(false);
    setSource(null);
    setClock({ time: 0, duration: LOVE_LIVE_SONG_TOTAL_SECONDS });
    silenceLoveBgmForLive(false);
  }, [disposeAudio]);
  stopRef.current = stop;

  const start = useCallback((next: LoveLiveSource) => {
    if (audioRef.current) return;
    const audio = new Audio(LOVE_LIVE_SONG_SRC);
    audio.preload = 'auto';
    audio.loop = false;
    audio.volume = SONG_VOLUME;
    audio.setAttribute('playsinline', '');
    audioRef.current = audio;
    // 主題曲播完就收掉歌詞條並把日常 BGM 淡回來。
    audio.addEventListener('ended', () => stopRef.current());
    startedAtRef.current = performance.now();
    setActive(true);
    setSource(next);
    setClock({ time: 0, duration: LOVE_LIVE_SONG_TOTAL_SECONDS });
    silenceLoveBgmForLive(true);
    const played = audio.play();
    // 自動播放被瀏覽器攔下或音檔缺席時，歌詞條仍依實際時間推進，不讓演出卡住。
    if (played) played.catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      // 音檔長度尚未載入時，用打軸全曲長度當作播放終點。
      const duration = audio && Number.isFinite(audio.duration) && audio.duration > 1
        ? audio.duration
        : LOVE_LIVE_SONG_TOTAL_SECONDS;
      const played = audio && !audio.error && audio.currentTime > 0
        ? audio.currentTime
        : (performance.now() - startedAtRef.current) / 1000;
      if (played >= duration - 0.15) {
        stopRef.current();
        return;
      }
      setClock({ time: Math.min(duration, played), duration });
    }, 120);
    return () => window.clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const onVisibilityChange = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) audio.pause();
      else void audio.play().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [active]);

  useEffect(() => () => {
    disposeAudio();
    silenceLoveBgmForLive(false);
  }, [disposeAudio]);
  stopRef.current = stop;

  return {
    active,
    source,
    currentTime: clock.time,
    duration: clock.duration,
    progress: clock.duration > 0 ? Math.min(1, clock.time / clock.duration) : 0,
    start,
    stop,
  };
}
