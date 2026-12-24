/**
 * 戀愛心動島專屬 BGM 與心動 SE。
 *
 * BGM 第一軌優先播放 `/audio/love/bgm/love_island_theme.mp3`；
 * 檔案缺席或播放失敗時，改用 Web Audio 合成 Fmaj7 → Em7 → Dm7 → G13
 * 的日系八音盒＋電鋼琴循環。語音播放期間由 loveVoicePlayer 呼叫
 * duckLoveBgm(true)，BGM 平滑降到 30%。
 */
import { getSharedAudioContext, unlockAudioContext } from '../../audio/context/audioSession';
import { isSoundEnabled } from '../../audio/sfx/synth';
import { playRecordedSound } from '../../audio/recorded/recordedSound';
import { synthLoveSe, type LoveSeName } from './loveSeSynth';

export type LoveBgmSettings = { enabled: boolean; volume: number };
export type { LoveSeName };

const BGM_SRC = '/audio/love/bgm/love_island_theme.mp3';
const DUCK_RATIO = 0.3;
const CHORD_SECONDS = 2.9;
const CHORD_LOOKAHEAD = 3;
const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 174.61, 220.0, 261.63], // Dm7
  [196.0, 246.94, 293.66, 349.23, 329.63], // G13
];

type SynthState = {
  ctx: AudioContext;
  master: GainNode;
  timer: number | null;
  nextTime: number;
  chordIndex: number;
};

let audio: HTMLAudioElement | null = null;
let audioFailed = false;
let synth: SynthState | null = null;
let settings: LoveBgmSettings = { enabled: true, volume: 0.18 };
let ducked = false;
let started = false;
let fadeFrame: number | null = null;
let playbackRetryArmed = false;
/** 切到背景時由 loveVisibilityGuard 設為 true；回到前景才允許續播。 */
let suspendedByVisibility = false;

function effectiveVolume() {
  const volume = Math.max(0, Math.min(1, settings.volume));
  return volume * (ducked ? DUCK_RATIO : 1);
}

function cancelFade() {
  if (fadeFrame !== null) {
    window.cancelAnimationFrame(fadeFrame);
    fadeFrame = null;
  }
}

function fadeElementTo(
  element: HTMLAudioElement,
  target: number,
  durationMs: number,
  onDone?: () => void,
) {
  cancelFade();
  const from = element.volume;
  const start = performance.now();
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / Math.max(1, durationMs));
    element.volume = Math.max(0, Math.min(1, from + (target - from) * progress));
    if (progress < 1) {
      fadeFrame = window.requestAnimationFrame(step);
    } else {
      fadeFrame = null;
      onDone?.();
    }
  };
  fadeFrame = window.requestAnimationFrame(step);
}

function fadeAudioTo(target: number, durationMs: number, onDone?: () => void) {
  if (!audio) return;
  fadeElementTo(audio, target, durationMs, onDone);
}

/** 徹底釋放 audio 元素：暫停、歸零並清空 src，讓瀏覽器立刻收回解碼緩衝。 */
function disposeAudioElement(element: HTMLAudioElement) {
  try {
    element.pause();
    element.currentTime = 0;
    element.removeAttribute('src');
    element.load();
  } catch {
    // 元素已被瀏覽器回收時忽略。
  }
}

function scheduleChord(ctx: AudioContext, master: GainNode, frequencies: number[], start: number) {
  frequencies.forEach((frequency, index) => {
    const pad = ctx.createOscillator();
    const padGain = ctx.createGain();
    pad.type = 'triangle';
    pad.frequency.value = frequency;
    padGain.gain.setValueAtTime(0.0001, start);
    padGain.gain.exponentialRampToValueAtTime(0.018, start + 0.1);
    padGain.gain.exponentialRampToValueAtTime(0.0001, start + CHORD_SECONDS * 0.96);
    pad.connect(padGain).connect(master);
    pad.start(start);
    pad.stop(start + CHORD_SECONDS);

    const bellTime = start + index * 0.24;
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.value = frequency * 2;
    bellGain.gain.setValueAtTime(0.0001, bellTime);
    bellGain.gain.exponentialRampToValueAtTime(0.022, bellTime + 0.01);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, bellTime + 0.46);
    bell.connect(bellGain).connect(master);
    bell.start(bellTime);
    bell.stop(bellTime + 0.5);
  });
}

function startSynth() {
  if (synth) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.connect(ctx.destination);
  const state: SynthState = {
    ctx,
    master,
    timer: null,
    nextTime: ctx.currentTime + 0.12,
    chordIndex: 0,
  };
  synth = state;
  const tick = () => {
    if (!synth || synth !== state) return;
    while (state.nextTime < ctx.currentTime + CHORD_LOOKAHEAD) {
      scheduleChord(ctx, master, CHORDS[state.chordIndex % CHORDS.length], state.nextTime);
      state.nextTime += CHORD_SECONDS;
      state.chordIndex += 1;
    }
  };
  tick();
  state.timer = window.setInterval(tick, 900);
  master.gain.linearRampToValueAtTime(effectiveVolume() * 0.72, ctx.currentTime + 1.2);
}

function stopSynth(fadeMs: number) {
  const state = synth;
  if (!state) return;
  synth = null;
  if (state.timer !== null) window.clearInterval(state.timer);
  const now = state.ctx.currentTime;
  state.master.gain.cancelScheduledValues(now);
  state.master.gain.setValueAtTime(Math.max(0.0001, state.master.gain.value), now);
  state.master.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, fadeMs / 1000));
  window.setTimeout(() => {
    try {
      state.master.disconnect();
    } catch {
      /* already disconnected */
    }
  }, fadeMs + 120);
}

function armPlaybackRetry() {
  if (playbackRetryArmed || typeof window === 'undefined') return;
  playbackRetryArmed = true;
  const retry = () => {
    playbackRetryArmed = false;
    window.removeEventListener('pointerdown', retry);
    if (started && settings.enabled && audio && audio.paused) startAudio();
  };
  window.addEventListener('pointerdown', retry, { once: true });
}

function startAudio() {
  if (!audio) {
    audio = new Audio(BGM_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.volume = 0;
    audio.addEventListener('error', () => {
      audioFailed = true;
      audio?.pause();
      startSynth();
    });
  }
  const played = audio.play();
  if (played) {
    played.catch((error: unknown) => {
      // 行動瀏覽器常把「尚未手勢解鎖」回報為 NotAllowedError；此時不能判定音檔損壞，
      // 改在下一次 pointerdown 重試，避免誤切到合成 BGM。
      if ((error as DOMException | undefined)?.name === 'NotAllowedError') {
        armPlaybackRetry();
        return;
      }
      audioFailed = true;
      startSynth();
    });
  }
  fadeAudioTo(effectiveVolume(), 900);
}

export function startLoveBgm(next: LoveBgmSettings) {
  settings = { enabled: next.enabled, volume: Math.max(0, Math.min(1, next.volume)) };
  suspendedByVisibility = false;
  if (!settings.enabled) {
    stopLoveBgm(200);
    return;
  }
  started = true;
  unlockAudioContext();
  if (audio && !audioFailed) {
    if (audio.paused) startAudio();
    else fadeAudioTo(effectiveVolume(), 500);
    return;
  }
  if (audioFailed) startSynth();
  else startAudio();
}

export function updateLoveBgmSettings(next: LoveBgmSettings) {
  const wasEnabled = settings.enabled;
  settings = { enabled: next.enabled, volume: Math.max(0, Math.min(1, next.volume)) };
  if (!settings.enabled) {
    stopLoveBgm(250);
    return;
  }
  if (!started || !wasEnabled) {
    startLoveBgm(settings);
    return;
  }
  if (audio && !audio.paused) fadeAudioTo(effectiveVolume(), 350);
  if (synth) {
    const now = synth.ctx.currentTime;
    synth.master.gain.cancelScheduledValues(now);
    synth.master.gain.linearRampToValueAtTime(effectiveVolume() * 0.72, now + 0.35);
  }
}

export function stopLoveBgm(fadeMs = 700) {
  started = false;
  ducked = false;
  suspendedByVisibility = false;
  cancelFade();
  const target = audio;
  // 先脫離模組狀態，任何進行中的 play／fade 都不會再摸到這個元素。
  audio = null;
  stopSynth(fadeMs);
  if (!target) return;
  // 淡出後立刻 pause() + currentTime = 0 + 清空 src，讓瀏覽器收回解碼資源。
  fadeElementTo(target, 0, Math.max(80, fadeMs), () => disposeAudioElement(target));
}

/** 切換分頁或縮到背景：立刻暫停 BGM（含合成軌），不破壞島嶼的播放狀態。 */
export function suspendLoveBgm() {
  if (!started || suspendedByVisibility) return;
  suspendedByVisibility = true;
  cancelFade();
  if (audio && !audio.paused) audio.pause();
  if (synth) stopSynth(150);
}

/** 回到前景且仍在島上、非靜音時續播 BGM。 */
export function resumeLoveBgm() {
  if (!suspendedByVisibility) return;
  suspendedByVisibility = false;
  if (!started || !settings.enabled) return;
  unlockAudioContext();
  if (audio && !audioFailed) {
    if (audio.paused) startAudio();
    else fadeAudioTo(effectiveVolume(), 400);
    return;
  }
  if (audioFailed) startSynth();
  else startAudio();
}

export function duckLoveBgm(value: boolean) {
  if (ducked === value) return;
  ducked = value;
  if (!started) return;
  if (audio && !audio.paused) fadeAudioTo(effectiveVolume(), value ? 300 : 650);
  if (synth) {
    const now = synth.ctx.currentTime;
    synth.master.gain.cancelScheduledValues(now);
    synth.master.gain.linearRampToValueAtTime(effectiveVolume() * 0.72, now + (value ? 0.3 : 0.65));
  }
}

export function isLoveBgmStarted() {
  return started;
}

/** 優先播放 `/audio/love/se/{name}.mp3`；沒有檔案時同步合成對應音效。 */
export function playLoveSe(name: LoveSeName) {
  if (!isSoundEnabled()) return;
  unlockAudioContext();
  playRecordedSound(`/audio/love/se/${name}.mp3`, () => synthLoveSe(name), 0.8);
}
