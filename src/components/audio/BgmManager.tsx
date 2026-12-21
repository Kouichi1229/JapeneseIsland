'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { playUiClick, registerBgmResumeHandler, setSoundEnabled, unlockAudioContext } from '../../utils/soundEffects';
import { registerSpeechFocusHandler } from '../../features/audio/context/audioSession';
import { GameIcon } from '../ui/GameIcons';

/** 分區背景音樂場景：一般群島／運河島／歌姬島舞廳／歌牌道場 */
export type BgmScene = 'islands' | 'canal' | 'karaoke' | 'dojo';

const TRACKS: Record<BgmScene, string> = {
  islands: '/audio/bgm/island-country.mp3',
  canal: '/audio/bgm/canal-breeze.mp3',
  karaoke: '/audio/bgm/karaoke-lounge.mp3',
  dojo: '/audio/bgm/dojo-bgm.mp3',
};

const FALLBACK_TRACK = TRACKS.islands;
const BGM_STORAGE_KEY = 'jli-bgm-on';
const SFX_STORAGE_KEY = 'jli-sfx-on';
const BASE_VOLUME = 0.32;
const FADE_IN = 800;
const FADE_OUT = 620;
/**
 * 50ms 無聲 WAV（8kHz、8-bit mono）。iOS 必須持續播放一條媒體音訊，
 * 鎖屏、切換 App 或系統搶佔音訊 session 後才不會把 BGM 永久靜音。
 */
const SILENT_KEEPALIVE_SRC =
  'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
const KEEPALIVE_VOLUME = 0.0001;

type BgmContextValue = {
  scene: BgmScene;
  setScene: (scene: BgmScene) => void;
  ducked: boolean;
  setDucked: (value: boolean) => void;
  bgmOn: boolean;
  sfxOn: boolean;
  toggleBgm: () => void;
  toggleSfx: () => void;
  started: boolean;
};

const fallbackValue: BgmContextValue = {
  scene: 'islands',
  setScene: () => undefined,
  ducked: false,
  setDucked: () => undefined,
  bgmOn: true,
  sfxOn: true,
  toggleBgm: () => undefined,
  toggleSfx: () => undefined,
  started: false,
};

const BgmContext = createContext<BgmContextValue>(fallbackValue);

export const useBgm = () => useContext(BgmContext);

function readStoredFlag(key: string, fallback: boolean) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : stored === '1';
  } catch {
    return fallback;
  }
}

export function BgmProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const keepAliveRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrame = useRef<number | null>(null);
  const pauseTimer = useRef<number | null>(null);
  const switchToken = useRef(0);
  const srcRef = useRef<string>('');
  const fallbackUsed = useRef(false);
  const resumeOnVisible = useRef(false);
  // 語音播放期間暫停 BGM／keep-alive，避免手機把音訊焦點留在背景音樂而讓發音無聲。
  const speechFocusRef = useRef(false);
  const [scene, setScene] = useState<BgmScene>('islands');
  const [ducked, setDucked] = useState(false);
  const [bgmOn, setBgmOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [started, setStarted] = useState(false);

  /** 維持 iOS 的媒體音訊通道：只在第一次手勢後啟動，之後由 watchdog 持續接回。 */
  const ensureMediaKeepAlive = useCallback(() => {
    const keepAlive = keepAliveRef.current;
    if (!keepAlive) return;
    keepAlive.volume = KEEPALIVE_VOLUME;
    if (keepAlive.paused) void keepAlive.play().catch(() => undefined);
  }, []);

  useEffect(() => {
    const storedBgm = readStoredFlag(BGM_STORAGE_KEY, true);
    const storedSfx = readStoredFlag(SFX_STORAGE_KEY, true);
    setBgmOn(storedBgm);
    setSfxOn(storedSfx);
    setSoundEnabled(storedSfx);
  }, []);

  useEffect(() => {
    setSoundEnabled(sfxOn);
    try {
      localStorage.setItem(SFX_STORAGE_KEY, sfxOn ? '1' : '0');
    } catch {
      /* ignore quota errors */
    }
  }, [sfxOn]);

  useEffect(() => {
    try {
      localStorage.setItem(BGM_STORAGE_KEY, bgmOn ? '1' : '0');
    } catch {
      /* ignore quota errors */
    }
  }, [bgmOn]);

  useEffect(() => {
    const unlock = () => {
      unlockAudioContext();
      ensureMediaKeepAlive();
      setStarted(true);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    window.addEventListener('touchstart', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, [ensureMediaKeepAlive]);

  useEffect(() => registerSpeechFocusHandler({
    suspend: () => {
      speechFocusRef.current = true;
      const audio = audioRef.current;
      if (audio && !audio.paused) audio.pause();
      const keepAlive = keepAliveRef.current;
      if (keepAlive && !keepAlive.paused) keepAlive.pause();
    },
    resume: () => {
      speechFocusRef.current = false;
      const audio = audioRef.current;
      if (!audio || !started || !bgmOn || ducked) return;
      audio.muted = false;
      void audio.play().catch(() => undefined);
      ensureMediaKeepAlive();
    },
  }), [bgmOn, ducked, ensureMediaKeepAlive, started]);

  // 切到背景或鎖屏時暫停 BGM，回到前景再續播：省電、降溫，也避免 iOS 把音訊踢掉後靜音。
  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      const keepAlive = keepAliveRef.current;
      if (!audio) return;
      if (document.hidden) {
        if (!audio.paused) audio.pause();
        if (keepAlive && !keepAlive.paused) keepAlive.pause();
        // iOS 鎖屏時可能自己先暫停元素，因此以「原本是否該播放」為準。
        resumeOnVisible.current = started && bgmOn && !ducked;
        return;
      }
      unlockAudioContext();
      if (speechFocusRef.current) return;
      ensureMediaKeepAlive();
      if (resumeOnVisible.current) {
        resumeOnVisible.current = false;
        if (started && bgmOn && !ducked) void audio.play().catch(() => undefined);
      }
    };
    const onPageShow = () => {
      const audio = audioRef.current;
      if (!audio || !started || speechFocusRef.current) return;
      unlockAudioContext();
      ensureMediaKeepAlive();
      resumeOnVisible.current = false;
      if (!bgmOn || ducked) return;
      audio.muted = false;
      void audio.play().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    // 行動瀏覽器可能因音訊 session 被搶走而自行暫停元素，前景時定期把它接回。
    const watchdog = window.setInterval(() => {
      if (document.hidden || !started || speechFocusRef.current) return;
      ensureMediaKeepAlive();
      const audio = audioRef.current;
      if (!audio || !bgmOn || ducked) return;
      if (audio.paused) {
        audio.muted = false;
        void audio.play().catch(() => undefined);
      }
    }, 4000);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onPageShow);
      window.clearInterval(watchdog);
    };
  }, [bgmOn, ducked, ensureMediaKeepAlive, started]);

  useEffect(() => {
    const resume = () => {
      const audio = audioRef.current;
      if (!audio || !started || !bgmOn || ducked || speechFocusRef.current) return;
      // iOS 可能只是把元素靜音而不設 paused；直接 play() 才能重新取得音訊 session。
      audio.muted = false;
      if (audio.volume < 0.01) audio.volume = BASE_VOLUME;
      void audio.play().catch(() => undefined);
    };
    return registerBgmResumeHandler(resume);
  }, [bgmOn, ducked, started]);

  const fadeTo = useCallback((target: number, duration: number, onDone?: () => void) => {
    const audio = audioRef.current;
    if (!audio) {
      onDone?.();
      return;
    }
    if (fadeFrame.current !== null) window.cancelAnimationFrame(fadeFrame.current);
    const from = audio.volume;
    const startedAt = performance.now();
    const step = (now: number) => {
      const progress = duration <= 0 ? 1 : Math.min(1, (now - startedAt) / duration);
      audio.volume = Math.min(1, Math.max(0, from + (target - from) * progress));
      if (progress < 1) {
        fadeFrame.current = window.requestAnimationFrame(step);
      } else {
        fadeFrame.current = null;
        onDone?.();
      }
    };
    fadeFrame.current = window.requestAnimationFrame(step);
  }, []);

  // 單一 <audio> 實例：依場景按需換曲，切換時 0.8 秒淡出／淡入
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (pauseTimer.current !== null) {
      window.clearTimeout(pauseTimer.current);
      pauseTimer.current = null;
    }
    const target = TRACKS[scene];
    const shouldPlay = started && bgmOn && !ducked;

    if (!started) {
      if (srcRef.current !== target) {
        audio.src = target;
        srcRef.current = target;
      }
      return;
    }

    if (!shouldPlay) {
      fadeTo(0, FADE_OUT, () => {
        if (pauseTimer.current !== null) window.clearTimeout(pauseTimer.current);
        pauseTimer.current = window.setTimeout(() => {
          const node = audioRef.current;
          if (node && (!bgmOn || ducked)) node.pause();
        }, 40);
      });
      return;
    }

    if (srcRef.current === target) {
      void audio.play().catch(() => undefined);
      fadeTo(BASE_VOLUME, FADE_IN);
      return;
    }

    const token = ++switchToken.current;
    fadeTo(0, FADE_OUT, () => {
      if (token !== switchToken.current) return;
      audio.src = target;
      srcRef.current = target;
      fallbackUsed.current = false;
      audio.load();
      audio.volume = 0;
      void audio.play().catch(() => undefined);
      fadeTo(BASE_VOLUME, FADE_IN);
    });
  }, [bgmOn, ducked, fadeTo, scene, started]);

  useEffect(() => () => {
    if (fadeFrame.current !== null) window.cancelAnimationFrame(fadeFrame.current);
    if (pauseTimer.current !== null) window.clearTimeout(pauseTimer.current);
  }, []);

  const handleError = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || fallbackUsed.current || srcRef.current === FALLBACK_TRACK) return;
    fallbackUsed.current = true;
    audio.src = FALLBACK_TRACK;
    srcRef.current = FALLBACK_TRACK;
    audio.load();
    if (started && bgmOn && !ducked) {
      audio.volume = 0;
      void audio.play().catch(() => undefined);
      fadeTo(BASE_VOLUME, FADE_IN);
    }
  }, [bgmOn, ducked, fadeTo, started]);

  const toggleBgm = useCallback(() => {
    playUiClick();
    setBgmOn((value) => !value);
  }, []);

  const toggleSfx = useCallback(() => {
    setSfxOn((value) => {
      setSoundEnabled(!value);
      if (!value) playUiClick();
      return !value;
    });
  }, []);

  const value = useMemo<BgmContextValue>(() => ({
    scene,
    setScene,
    ducked,
    setDucked,
    bgmOn,
    sfxOn,
    toggleBgm,
    toggleSfx,
    started,
  }), [bgmOn, ducked, scene, sfxOn, started, toggleBgm, toggleSfx]);

  return <BgmContext.Provider value={value}>
    <audio
      ref={keepAliveRef}
      src={SILENT_KEEPALIVE_SRC}
      loop
      preload="auto"
      playsInline
      aria-hidden="true"
    />
    <audio ref={audioRef} loop preload="none" playsInline onError={handleError} aria-hidden="true" />
    {children}
  </BgmContext.Provider>;
}

/** 首頁右上角的 [ 🎵 BGM | 🔊 音效 ] 控制膠囊；compact 只顯示圖示，供手機迷你狀態列使用。 */
export function BgmControls({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  const { bgmOn, sfxOn, toggleBgm, toggleSfx } = useBgm();
  return <div className={`bgm-capsule ${className}`} role="group" aria-label="背景音樂與音效控制">
    <button
      type="button"
      className={bgmOn ? 'is-on' : ''}
      aria-pressed={bgmOn}
      aria-label={bgmOn ? '關閉背景音樂' : '開啟背景音樂'}
      onClick={toggleBgm}
      title={bgmOn ? '關閉背景音樂' : '開啟背景音樂'}
    >{compact ? <GameIcon name="music" size={16} /> : <><GameIcon name="music" size={14} /> BGM {bgmOn ? '開' : '關'}</>}</button>
    <span className="bgm-capsule-divider" aria-hidden="true" />
    <button
      type="button"
      className={sfxOn ? 'is-on' : ''}
      aria-pressed={sfxOn}
      aria-label={sfxOn ? '關閉互動音效' : '開啟互動音效'}
      onClick={toggleSfx}
      title={sfxOn ? '關閉互動音效' : '開啟互動音效'}
    >{compact ? <GameIcon name={sfxOn ? 'sound' : 'mute'} size={16} /> : <><GameIcon name={sfxOn ? 'sound' : 'mute'} size={14} /> 音效 {sfxOn ? '開' : '關'}</>}</button>
  </div>;
}
