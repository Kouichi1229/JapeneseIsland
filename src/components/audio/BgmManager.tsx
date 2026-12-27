'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { playUiClick, registerBgmResumeHandler, setSoundEnabled, unlockAudioContext } from '../../utils/soundEffects';
import { registerSpeechFocusHandler } from '../../features/audio/context/audioSession';
import {
  releaseAudioDuck,
  requestAudioDuck,
  subscribeAudioDuck,
} from '../../features/audio/context/audioDucking';
import {
  readBgmEnabled,
  readBgmVolume,
  readSfxEnabled,
  writeBgmEnabled,
  writeBgmVolume,
  writeSfxEnabled,
} from '../../features/audio/persistence/audioPreferencesStorage';
import {
  BGM_BASE_VOLUME,
  BgmContext,
  type BgmContextValue,
  type BgmScene,
} from './bgmContext';

export { useBgm } from './bgmContext';
export { BgmControls } from './BgmControls';
export type { BgmScene } from './bgmContext';

const TRACKS: Record<BgmScene, string> = {
  islands: '/audio/bgm/island-country.mp3',
  canal: '/audio/bgm/canal-breeze.mp3',
  okinawa: '/audio/bgm/okinawa_bgm.mp3',
  karaoke: '/audio/bgm/karaoke-lounge.mp3',
  dojo: '/audio/bgm/dojo-bgm.mp3',
  // 單字冒險島：三首 Suno 專屬 BGM 只在進入 /vocab-rpg 後按需載入。
  vocabIsland: '/audio/vocab-rpg/island_shop.mp3',
  vocabBattle: '/audio/vocab-rpg/battle_normal.mp3',
  vocabBoss: '/audio/vocab-rpg/battle_boss.mp3',
};

const FALLBACK_TRACK = TRACKS.islands;
const BASE_VOLUME = BGM_BASE_VOLUME;
const FADE_IN = 800;
const FADE_OUT = 800;
/** 語音跟讀／示範發音期間降到原音量的 15%，保留微弱氛圍但不干擾收音。 */
const DUCK_VOLUME_RATIO = 0.08;
const DUCK_FADE_MS = 300;
const RESTORE_FADE_MS = 600;
/**
 * 50ms 無聲 WAV（8kHz、8-bit mono）。iOS 必須持續播放一條媒體音訊，
 * 鎖屏、切換 App 或系統搶佔音訊 session 後才不會把 BGM 永久靜音。
 */
const SILENT_KEEPALIVE_SRC =
  'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
const KEEPALIVE_VOLUME = 0.0001;

export function BgmProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const gainCtxRef = useRef<AudioContext | null>(null);
  const keepAliveRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrame = useRef<number | null>(null);
  const pauseTimer = useRef<number | null>(null);
  const switchToken = useRef(0);
  const srcRef = useRef<string>('');
  const fallbackUsed = useRef(false);
  const resumeOnVisible = useRef(false);
  const prevAudioDucked = useRef(false);
  // 語音播放期間標記音訊焦點，watchdog 不再重啟 BGM；BGM 只降到 15% 而非暫停。
  const speechFocusRef = useRef(false);
  const [scene, setScene] = useState<BgmScene>('islands');
  const [ducked, setDucked] = useState(false);
  const [audioDucked, setAudioDucked] = useState(false);
  const [bgmOn, setBgmOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [bgmVolume, setBgmVolume] = useState(BASE_VOLUME);
  const [started, setStarted] = useState(false);

  /** 維持 iOS 的媒體音訊通道：只在第一次手勢後啟動，之後由 watchdog 持續接回。 */
  const ensureMediaKeepAlive = useCallback(() => {
    const keepAlive = keepAliveRef.current;
    if (!keepAlive) return;
    keepAlive.volume = KEEPALIVE_VOLUME;
    if (keepAlive.paused) void keepAlive.play().catch(() => undefined);
  }, []);

  /**
   * BGM 經 MediaElementSource → GainNode 輸出，gain 用的 AudioContext 與
   * 全站共用 context 是兩個實例。切換分頁／視窗後瀏覽器可能只暫停其中一個：
   * 元素看起來還在播放，但 gain context suspended 時實際輸出是靜音，
   * 所以每次回到前景、watchdog 巡檢時都要把這個 context 一起喚醒。
   */
  const resumeGainContext = useCallback(() => {
    const ctx = gainCtxRef.current;
    if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => undefined);
  }, []);

  useEffect(() => {
    const storedBgm = readBgmEnabled(true);
    const storedSfx = readSfxEnabled(true);
    setBgmOn(storedBgm);
    setSfxOn(storedSfx);
    setBgmVolume(readBgmVolume(BASE_VOLUME));
    setSoundEnabled(storedSfx);
  }, []);

  useEffect(() => subscribeAudioDuck(setAudioDucked), []);

  useEffect(() => {
    writeBgmVolume(bgmVolume);
  }, [bgmVolume]);

  useEffect(() => {
    setSoundEnabled(sfxOn);
    writeSfxEnabled(sfxOn);
  }, [sfxOn]);

  useEffect(() => {
    writeBgmEnabled(bgmOn);
  }, [bgmOn]);

  useEffect(() => {
    const unlock = () => {
      unlockAudioContext();
      ensureMediaKeepAlive();
      // iOS Safari 忽略 HTMLAudioElement.volume，降音必須走 WebAudio GainNode。
      const audio = audioRef.current;
      if (audio && !gainRef.current) {
        try {
          const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new Ctx();
          const source = ctx.createMediaElementSource(audio);
          const gain = ctx.createGain();
          gain.gain.value = audio.volume || BASE_VOLUME;
          source.connect(gain).connect(ctx.destination);
          gainCtxRef.current = ctx;
          gainRef.current = gain;
          audio.volume = 1;
        } catch { /* 不支援時退回 element.volume */ }
      }
      resumeGainContext();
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
  }, [ensureMediaKeepAlive, resumeGainContext]);

  useEffect(() => registerSpeechFocusHandler({
    suspend: () => {
      speechFocusRef.current = true;
      // 示範發音／TTS 播放期間只降音，不暫停 BGM：保留海風氛圍並讓語音清楚可聞。
      requestAudioDuck('speech');
    },
    resume: () => {
      speechFocusRef.current = false;
      releaseAudioDuck('speech');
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
      resumeGainContext();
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
      resumeGainContext();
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
      resumeGainContext();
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
  }, [bgmOn, ducked, ensureMediaKeepAlive, resumeGainContext, started]);

  useEffect(() => {
    const resume = () => {
      const audio = audioRef.current;
      if (!audio || !started || !bgmOn || ducked || speechFocusRef.current) return;
      // iOS 可能只是把元素靜音而不設 paused；直接 play() 才能重新取得音訊 session。
      audio.muted = false;
      if (gainRef.current) audio.volume = 1;
      else if (audio.volume < 0.01) audio.volume = bgmVolume * (audioDucked ? DUCK_VOLUME_RATIO : 1);
      resumeGainContext();
      void audio.play().catch(() => undefined);
    };
    return registerBgmResumeHandler(resume);
  }, [audioDucked, bgmOn, bgmVolume, ducked, resumeGainContext, started]);

  const fadeTo = useCallback((target: number, duration: number, onDone?: () => void) => {
    const audio = audioRef.current;
    if (!audio) {
      onDone?.();
      return;
    }
    if (fadeFrame.current !== null) window.cancelAnimationFrame(fadeFrame.current);
    const gain = gainRef.current;
    const from = gain ? gain.gain.value : audio.volume;
    const startedAt = performance.now();
    const step = (now: number) => {
      const progress = duration <= 0 ? 1 : Math.min(1, (now - startedAt) / duration);
      const value = Math.min(1, Math.max(0, from + (target - from) * progress));
      if (gain) gain.gain.value = value; else audio.volume = value;
      if (progress < 1) {
        fadeFrame.current = window.requestAnimationFrame(step);
      } else {
        fadeFrame.current = null;
        onDone?.();
      }
    };
    fadeFrame.current = window.requestAnimationFrame(step);
  }, []);

  // 單一 <audio> 實例：依場景按需換曲，切換時 0.8 秒淡出／淡入；
  // 語音跟讀或示範發音期間（audioDucked）只降到 15%，結束後 0.6 秒淡回。
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const wasDucked = prevAudioDucked.current;
    prevAudioDucked.current = audioDucked;
    const duckFadeMs = audioDucked ? DUCK_FADE_MS : wasDucked ? RESTORE_FADE_MS : FADE_IN;
    const targetVolume = bgmVolume * (audioDucked ? DUCK_VOLUME_RATIO : 1);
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
      if (!document.hidden) void audio.play().catch(() => undefined);
      fadeTo(targetVolume, duckFadeMs);
      return;
    }

    const token = ++switchToken.current;
    fadeTo(0, FADE_OUT, () => {
      if (token !== switchToken.current) return;
      audio.src = target;
      srcRef.current = target;
      fallbackUsed.current = false;
      audio.load();
      // 有 GainNode 時音量由 gain 控制，元素 volume 必須維持 1；
      // 若在這裡歸零，fade 只拉 gain、元素仍是 0，切換場景後 BGM 會永久靜音。
      if (!gainRef.current) audio.volume = 0;
      resumeGainContext();
      void audio.play().catch(() => undefined);
      fadeTo(targetVolume, audioDucked ? DUCK_FADE_MS : FADE_IN);
    });
  }, [audioDucked, bgmOn, bgmVolume, ducked, fadeTo, resumeGainContext, scene, started]);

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
      if (!gainRef.current) audio.volume = 0;
      resumeGainContext();
      void audio.play().catch(() => undefined);
      fadeTo(bgmVolume * (audioDucked ? DUCK_VOLUME_RATIO : 1), FADE_IN);
    }
  }, [audioDucked, bgmOn, bgmVolume, ducked, fadeTo, resumeGainContext, started]);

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
    bgmVolume,
    setBgmVolume,
    toggleBgm,
    toggleSfx,
    started,
  }), [bgmOn, bgmVolume, ducked, scene, sfxOn, started, toggleBgm, toggleSfx]);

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
