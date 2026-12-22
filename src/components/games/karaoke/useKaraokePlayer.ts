'use client';

/**
 * 卡拉 OK 播放引擎：YouTube IFrame Player 的建立／換歌重建／錯誤降級，
 * 內建旋律導唱的備援時鐘，以及 60FPS 插值播放時間。
 *
 * 只回傳播放時間與播放器參照；歌詞判定、計分與畫面流程仍留在 KaraokeGame。
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import type { KaraokeSong } from '../../../data/karaokeSongs';
import { startKaraokeBacking, type KaraokeBacking } from '../../../utils/karaokeAudio';
import {
  SMOOTH_RAW_POLL_MS,
  SMOOTH_RECALIBRATE_SECONDS,
  leadInFor,
  loadYouTubeApi,
  type YouTubePlayer,
} from './karaokePlayer';
import type { PlayMode, PlayerStatus, Screen, VoiceSeekLock } from './karaokeTypes';

export function useKaraokePlayer({
  screen,
  song,
  videoId,
  isMobile,
  songRef,
  modeRef,
  offsetRef,
  voiceLineIndexRef,
  voiceSeekRef,
  finishRef,
}: {
  screen: Screen;
  song: KaraokeSong | null;
  videoId: string;
  isMobile: boolean;
  songRef: MutableRefObject<KaraokeSong | null>;
  modeRef: MutableRefObject<PlayMode>;
  offsetRef: MutableRefObject<number>;
  voiceLineIndexRef: MutableRefObject<number>;
  voiceSeekRef: MutableRefObject<VoiceSeekLock | null>;
  finishRef: MutableRefObject<() => void>;
}) {
  const [playerStatus, setPlayerStatus] = useState<PlayerStatus>('idle');
  const [playerState, setPlayerState] = useState(-1);
  const [videoFailed, setVideoFailed] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [backingPaused, setBackingPaused] = useState(false);

  const playerRef = useRef<YouTubePlayer | null>(null);
  /** YouTube 播放器回報的最新狀態；節奏／歌詞判定一律以此為準 */
  const playerStateRef = useRef(-1);
  const backingPausedRef = useRef(false);
  /** 最近一次「音樂真的在播」的歌曲秒數，換版面重建播放器時用來續播 */
  const lastTimeRef = useRef(0);
  /** 這首歌是否曾經真的播放過（用來判斷自動播放是否被擋） */
  const hasPlayedRef = useRef(false);
  /** seek 後補送的播放指令只送一次，避免在 cued 狀態無限重試 */
  const autoPlayRetriedRef = useRef(false);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef(false);
  const clockRef = useRef({ base: 0, startedAt: 0, running: false });
  /** 60FPS 本地插值時鐘：以最後一次 getCurrentTime() 為基準點，用 performance.now() 逐幀外推 */
  const smoothClockRef = useRef({ baseVideoTime: 0, basePerfNow: 0, lastRawAt: 0, calibrated: false });
  const backingRef = useRef<KaraokeBacking | null>(null);

  useEffect(() => {
    fallbackRef.current = fallback;
  }, [fallback]);

  useEffect(() => {
    playerStateRef.current = playerState;
  }, [playerState]);

  useEffect(() => {
    backingPausedRef.current = backingPaused;
  }, [backingPaused]);

  // 讀取目前播放秒數：YouTube 播放器優先，內建導唱時改用內部時鐘
  const readTime = useCallback(() => {
    if (!fallbackRef.current) {
      const player = playerRef.current;
      if (player) {
        try {
          const value = player.getCurrentTime();
          if (typeof value === 'number' && Number.isFinite(value)) return value;
        } catch {
          /* player not ready yet */
        }
      }
    }
    const clock = clockRef.current;
    return clock.running ? clock.base + (performance.now() - clock.startedAt) / 1000 : clock.base;
  }, []);

  /**
   * 60FPS 高頻本地時間插值：只有「音樂真的在播」時才回傳歌曲秒數。
   * YouTube IFrame 的 getCurrentTime() 每 250～500ms 才更新一次，直接依賴它會讓
   * 暫停煞車慢半拍、下落卡片遲緩。因此播放中以最後一次原始秒數為基準點
   * （baseVideoTime／basePerfNow），用 performance.now() 逐幀外推：
   * smoothTime = baseVideoTime + (performance.now() - basePerfNow) / 1000，
   * 原始值每 120ms 取樣一次，誤差 > 0.15s（seek／緩衝／掉幀）才重新校準基準點。
   * 未播放（UNSTARTED／PAUSED／BUFFERING／未就緒）一律回傳 null，
   * 讓節奏、歌詞推進與 MISS 判定完全停擺。
   */
  const readLiveTime = useCallback((): number | null => {
    if (fallbackRef.current) {
      if (backingPausedRef.current) return null;
      const clock = clockRef.current;
      if (!clock.running) return null;
      return clock.base + (performance.now() - clock.startedAt) / 1000;
    }
    const player = playerRef.current;
    if (!player || playerStateRef.current !== 1) {
      smoothClockRef.current.calibrated = false;
      return null;
    }
    const now = performance.now();
    const smooth = smoothClockRef.current;
    if (smooth.calibrated && now - smooth.lastRawAt < SMOOTH_RAW_POLL_MS) {
      return smooth.baseVideoTime + (now - smooth.basePerfNow) / 1000;
    }
    let raw: number;
    try {
      raw = player.getCurrentTime();
    } catch {
      smooth.calibrated = false;
      return null;
    }
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return null;
    smooth.lastRawAt = now;
    if (!smooth.calibrated) {
      smooth.baseVideoTime = raw;
      smooth.basePerfNow = now;
      smooth.calibrated = true;
      return raw;
    }
    const predicted = smooth.baseVideoTime + (now - smooth.basePerfNow) / 1000;
    if (Math.abs(raw - predicted) > SMOOTH_RECALIBRATE_SECONDS) {
      smooth.baseVideoTime = raw;
      smooth.basePerfNow = now;
      return raw;
    }
    return predicted;
  }, []);

  // 內建旋律導唱（YouTube 無法播放時的備援）
  useEffect(() => {
    if (screen !== 'play' || !song || !fallback) return;
    try { playerRef.current?.pauseVideo(); } catch { /* ignore */ }
    if (backingPaused) {
      const clock = clockRef.current;
      if (clock.running) clockRef.current = { base: clock.base + (performance.now() - clock.startedAt) / 1000, startedAt: 0, running: false };
      return;
    }
    if (!clockRef.current.running) {
      clockRef.current = { base: clockRef.current.base, startedAt: performance.now(), running: true };
    }
    backingRef.current = startKaraokeBacking(song.style, song.tempo);
    return () => {
      backingRef.current?.stop();
      backingRef.current = null;
    };
  }, [backingPaused, fallback, screen, song]);

  // YouTube IFrame Player：建立、換歌重建、錯誤時自動切換內建導唱
  useEffect(() => {
    if (screen !== 'play' || !videoId) return;
    const host = playerHostRef.current;
    if (!host) return;
    // 手機／桌機版面切換會重建播放器：沿用上一次的播放秒數，避免整首重來
    const resumeAt = lastTimeRef.current;
    const resumePlaying = playerStateRef.current === 1;
    let cancelled = false;
    let created: YouTubePlayer | null = null;
    host.innerHTML = '';
    const mount = document.createElement('div');
    mount.className = 'karaoke-yt-target';
    host.appendChild(mount);
    setPlayerStatus('loading');
    setVideoFailed(false);
    setPlayerState(-1);
    playerStateRef.current = -1;
    autoPlayRetriedRef.current = false;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        created = new YT.Player(mount, {
          videoId,
          playerVars: {
            autoplay: 1,
            controls: 1,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (cancelled) return;
              playerRef.current = created;
              setPlayerStatus('ready');
              try {
                created?.setVolume(100);
                if (resumeAt > 0.2) {
                  created?.seekTo(resumeAt, true);
                  if (resumePlaying) created?.playVideo();
                  return;
                }
              } catch {
                /* ignore */
              }
              const current = songRef.current;
              const lineIndex = modeRef.current === 'voice' ? voiceLineIndexRef.current : 0;
              const first = current?.lines[lineIndex] ?? current?.lines[0];
              try {
                if (first) {
                  const target = Math.max(0, first.startTime - offsetRef.current - leadInFor(modeRef.current, current?.leadInSeconds));
                  created?.seekTo(target, true);
                  if (modeRef.current === 'voice') {
                    voiceSeekRef.current = { index: lineIndex, target, requestedAt: performance.now(), attempts: 0 };
                  }
                }
                created?.playVideo();
              } catch {
                /* autoplay might be blocked, player stays cued */
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              playerStateRef.current = event.data;
              if (event.data === 1) hasPlayedRef.current = true;
              setPlayerState(event.data);
              // onReady 的 seek 會把播放器打回 cued（5），剛送出的 playVideo 常被吃掉；
              // 這裡只補一次，仍被瀏覽器擋住就交給覆蓋播放鈕，讓玩家用手勢啟動。
              if (event.data === 5 && !hasPlayedRef.current && !autoPlayRetriedRef.current) {
                autoPlayRetriedRef.current = true;
                try { created?.playVideo(); } catch { /* 留在 cued，等覆蓋播放鈕 */ }
              }
              if (event.data === 0) finishRef.current();
            },
            onError: () => {
              if (cancelled) return;
              setPlayerStatus('error');
              setVideoFailed(true);
              setFallback(true);
              setBackingPaused(false);
              const first = songRef.current?.lines[0];
              clockRef.current = { base: first ? Math.max(0, first.startTime - offsetRef.current - leadInFor(modeRef.current, songRef.current?.leadInSeconds)) : 0, startedAt: 0, running: false };
            },
          },
        });
      })
      .catch(() => {
        if (cancelled) return;
        setPlayerStatus('error');
        setVideoFailed(true);
        setFallback(true);
        const first = songRef.current?.lines[0];
        clockRef.current = { base: first ? Math.max(0, first.startTime - offsetRef.current - leadInFor(modeRef.current, songRef.current?.leadInSeconds)) : 0, startedAt: 0, running: false };
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      try { created?.destroy(); } catch { /* ignore */ }
      host.innerHTML = '';
    };
  }, [isMobile, screen, videoId, finishRef, modeRef, offsetRef, songRef, voiceLineIndexRef, voiceSeekRef]);

  return {
    playerStatus,
    playerState,
    videoFailed,
    setVideoFailed,
    fallback,
    setFallback,
    backingPaused,
    setBackingPaused,
    playerRef,
    playerHostRef,
    playerStateRef,
    fallbackRef,
    backingRef,
    clockRef,
    lastTimeRef,
    hasPlayedRef,
    readTime,
    readLiveTime,
  };
}
