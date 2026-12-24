/**
 * 戀愛心動島專屬 BGM 與心動 SE。
 *
 * 島上日常 BGM 為 `/audio/love/bgm/love_island_theme.mp3`；心動小劇場開始時
 * 淡出日常軌並淡入 `/audio/love/bgm/love_event_theme.mp3`，結束後再平滑接回。
 * 任一音檔缺席或播放失敗時，改用 Web Audio 合成和弦循環（日常 Fmaj7 → Em7
 * → Dm7 → G13；劇場 Cmaj7 → Am7 → Fmaj7 → G7 鋼琴）。語音播放期間由
 * loveVoicePlayer 呼叫 duckLoveBgm(true)，BGM 平滑降到 30%；
 * loveVisibilityGuard 切到背景時 suspendLoveBgm() 會同時暫停兩軌。
 */
import { getSharedAudioContext, unlockAudioContext } from '../../audio/context/audioSession';
import { isSoundEnabled } from '../../audio/sfx/synth';
import { playRecordedSound } from '../../audio/recorded/recordedSound';
import { synthLoveSe, type LoveSeName } from './loveSeSynth';

export type LoveBgmSettings = { enabled: boolean; volume: number };
export type { LoveSeName };

const BGM_SRC = '/audio/love/bgm/love_island_theme.mp3';
const EVENT_BGM_SRC = '/audio/love/bgm/love_event_theme.mp3';
const DUCK_RATIO = 0.3;
const CHORD_SECONDS = 2.9;
const CHORD_LOOKAHEAD = 3;
const ISLAND_CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 174.61, 220.0, 261.63], // Dm7
  [196.0, 246.94, 293.66, 349.23, 329.63], // G13
];
const EVENT_CHORDS: number[][] = [
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
  [110.0, 130.81, 164.81, 196.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 349.23], // G7
];

type SynthState = {
  ctx: AudioContext;
  master: GainNode;
  timer: number | null;
  nextTime: number;
  chordIndex: number;
};

type BgmChannel = {
  src: string;
  chords: number[][];
  audio: HTMLAudioElement | null;
  failed: boolean;
  synth: SynthState | null;
  started: boolean;
};

function makeChannel(src: string, chords: number[][]): BgmChannel {
  return { src, chords, audio: null, failed: false, synth: null, started: false };
}

const island = makeChannel(BGM_SRC, ISLAND_CHORDS);
const event = makeChannel(EVENT_BGM_SRC, EVENT_CHORDS);
const channels = [island, event];

let settings: LoveBgmSettings = { enabled: true, volume: 0.18 };
let ducked = false;
/** 星光 Live 演唱期間：兩軌日常／劇場 BGM 完全靜音，讓主題曲獨佔。 */
let liveSilenced = false;
let started = false;
let suspendedByVisibility = false;
let playbackRetryArmed = false;
const fadeFrames = new Map<HTMLAudioElement, number>();

function effectiveVolume() {
  const volume = Math.max(0, Math.min(1, settings.volume));
  return volume * (ducked ? DUCK_RATIO : 1);
}

/** 劇場播放期間日常軌保持靜音，避免解除語音閃避時把日常 BGM 拉回來。 */
function channelVolume(channel: BgmChannel) {
  if (liveSilenced) return 0;
  return channel === island && event.started ? 0 : effectiveVolume();
}

function synthVolume(channel: BgmChannel) {
  if (liveSilenced) return 0.0001;
  return channel === island && event.started ? 0.0001 : effectiveVolume() * 0.72;
}

function cancelFade(element: HTMLAudioElement) {
  const frame = fadeFrames.get(element);
  if (frame !== undefined) {
    window.cancelAnimationFrame(frame);
    fadeFrames.delete(element);
  }
}

function cancelAllFades() {
  for (const frame of fadeFrames.values()) window.cancelAnimationFrame(frame);
  fadeFrames.clear();
}

function fadeElementTo(element: HTMLAudioElement, target: number, durationMs: number, onDone?: () => void) {
  cancelFade(element);
  const from = element.volume;
  const start = performance.now();
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / Math.max(1, durationMs));
    element.volume = Math.max(0, Math.min(1, from + (target - from) * progress));
    if (progress < 1) {
      fadeFrames.set(element, window.requestAnimationFrame(step));
    } else {
      fadeFrames.delete(element);
      onDone?.();
    }
  };
  fadeFrames.set(element, window.requestAnimationFrame(step));
}

function fadeChannelTo(channel: BgmChannel, target: number, durationMs: number, onDone?: () => void) {
  if (!channel.audio) return;
  fadeElementTo(channel.audio, target, durationMs, onDone);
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

function startSynth(channel: BgmChannel, volumeRatio = 1) {
  if (channel.synth) return;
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
  channel.synth = state;
  const tick = () => {
    if (channel.synth !== state) return;
    while (state.nextTime < ctx.currentTime + CHORD_LOOKAHEAD) {
      scheduleChord(ctx, master, channel.chords[state.chordIndex % channel.chords.length], state.nextTime);
      state.nextTime += CHORD_SECONDS;
      state.chordIndex += 1;
    }
  };
  tick();
  state.timer = window.setInterval(tick, 900);
  master.gain.linearRampToValueAtTime(effectiveVolume() * 0.72 * volumeRatio, ctx.currentTime + 1.2);
}

function stopSynth(channel: BgmChannel, fadeMs: number) {
  const state = channel.synth;
  channel.synth = null;
  if (!state) return;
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

function fadeSynthTo(channel: BgmChannel, target: number, seconds: number) {
  if (!channel.synth) return;
  const now = channel.synth.ctx.currentTime;
  channel.synth.master.gain.cancelScheduledValues(now);
  channel.synth.master.gain.setValueAtTime(Math.max(0.0001, channel.synth.master.gain.value), now);
  channel.synth.master.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + Math.max(0.05, seconds));
}

function armPlaybackRetry(channel: BgmChannel) {
  if (playbackRetryArmed || typeof window === 'undefined') return;
  playbackRetryArmed = true;
  const retry = () => {
    playbackRetryArmed = false;
    window.removeEventListener('pointerdown', retry);
    const audio = channel.audio;
    if (channel.started && settings.enabled && audio && audio.paused) startAudio(channel);
  };
  window.addEventListener('pointerdown', retry, { once: true });
}

function startAudio(channel: BgmChannel) {
  if (!channel.audio) {
    channel.audio = new Audio(channel.src);
    channel.audio.loop = true;
    channel.audio.preload = 'auto';
    channel.audio.setAttribute('playsinline', '');
    channel.audio.volume = 0;
    channel.audio.addEventListener('error', () => {
      channel.failed = true;
      channel.audio?.pause();
      startSynth(channel);
    });
  }
  const played = channel.audio.play();
  if (played) {
    played.catch((error: unknown) => {
      // 行動瀏覽器常把「尚未手勢解鎖」回報為 NotAllowedError；此時不能判定音檔損壞，
      // 改在下一次 pointerdown 重試，避免誤切到合成 BGM。
      if ((error as DOMException | undefined)?.name === 'NotAllowedError') {
        armPlaybackRetry(channel);
        return;
      }
      channel.failed = true;
      startSynth(channel);
    });
  }
  fadeChannelTo(channel, channelVolume(channel), 900);
}

function switchToChannel(channel: BgmChannel, fadeMs: number) {
  if (channel.audio && !channel.failed) {
    if (channel.audio.paused) startAudio(channel);
    else fadeChannelTo(channel, channelVolume(channel), Math.min(fadeMs, 500));
    return;
  }
  if (channel.failed) {
    startSynth(channel);
    fadeSynthTo(channel, synthVolume(channel), Math.min(0.6, fadeMs / 1000));
    return;
  }
  startAudio(channel);
}

export function startLoveBgm(next: LoveBgmSettings) {
  settings = { enabled: next.enabled, volume: Math.max(0, Math.min(1, next.volume)) };
  suspendedByVisibility = false;
  if (!settings.enabled) {
    stopLoveBgm(200);
    return;
  }
  started = true;
  island.started = true;
  unlockAudioContext();
  switchToChannel(island, 900);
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
  for (const channel of channels) {
    if (channel.audio && !channel.audio.paused) fadeChannelTo(channel, channelVolume(channel), 350);
    fadeSynthTo(channel, synthVolume(channel), 0.35);
  }
}

export function stopLoveBgm(fadeMs = 700) {
  started = false;
  ducked = false;
  liveSilenced = false;
  suspendedByVisibility = false;
  cancelAllFades();
  // 先把兩軌的元素都脫離模組狀態，任何進行中的 play／fade 都不會再摸到它們。
  const targets = channels.map((channel) => {
    const audio = channel.audio;
    channel.audio = null;
    channel.started = false;
    stopSynth(channel, fadeMs);
    return audio;
  });
  // 淡出後立刻 pause() + currentTime = 0 + 清空 src，讓瀏覽器收回解碼資源。
  for (const target of targets) {
    if (target) fadeElementTo(target, 0, Math.max(80, fadeMs), () => disposeAudioElement(target));
  }
}

/** 進入心動劇場：日常 BGM 淡出讓位，劇場專屬鋼琴曲淡入循環。 */
export function startLoveEventBgm(fadeMs = 700) {
  if (!settings.enabled) return;
  suspendedByVisibility = false;
  event.started = true;
  unlockAudioContext();
  switchToChannel(event, fadeMs);
  if (island.audio && !island.audio.paused) fadeChannelTo(island, 0, fadeMs);
  fadeSynthTo(island, 0.0001, fadeMs / 1000);
}

/** 劇場結束：劇場曲淡出，日常 BGM 依原本音量平滑接回。 */
export function stopLoveEventBgm(fadeMs = 800) {
  const wasStarted = event.started;
  event.started = false;
  if (event.audio) cancelFade(event.audio);
  const target = event.audio;
  event.audio = null;
  stopSynth(event, fadeMs);
  if (target) fadeElementTo(target, 0, Math.max(80, fadeMs), () => disposeAudioElement(target));
  if (!wasStarted || !started || !settings.enabled || suspendedByVisibility) return;
  switchToChannel(island, fadeMs);
  fadeSynthTo(island, synthVolume(island), fadeMs / 1000);
}

/** 切換分頁或縮到背景：立刻暫停兩軌 BGM（含合成軌），不破壞播放狀態。 */
export function suspendLoveBgm() {
  if (!started || suspendedByVisibility) return;
  suspendedByVisibility = true;
  cancelAllFades();
  for (const channel of channels) {
    const audio = channel.audio;
    if (audio && !audio.paused) audio.pause();
    stopSynth(channel, 150);
  }
}

/** 回到前景且仍在島上、非靜音時續播 BGM；劇場開啟時只續播劇場曲。 */
export function resumeLoveBgm() {
  if (!suspendedByVisibility) return;
  suspendedByVisibility = false;
  if (!started || !settings.enabled) return;
  if (event.started) switchToChannel(event, 400);
  else switchToChannel(island, 400);
}

/**
 * 星光 Live 演唱開始／結束：把日常與劇場兩軌 BGM 淡出到 0，讓 reina_theme.mp3 獨佔，
 * 結束後依原本的音量與劇場狀態平滑接回。分頁暫停仍由 loveVisibilityGuard 負責。
 */
export function silenceLoveBgmForLive(active: boolean, fadeMs = 700) {
  if (liveSilenced === active) return;
  liveSilenced = active;
  if (!started) return;
  for (const channel of channels) {
    if (channel.audio && !channel.audio.paused) fadeChannelTo(channel, channelVolume(channel), fadeMs);
    fadeSynthTo(channel, synthVolume(channel), fadeMs / 1000);
  }
}

export function isLoveBgmLiveSilenced() {
  return liveSilenced;
}

export function duckLoveBgm(value: boolean) {
  if (ducked === value) return;
  ducked = value;
  if (!started) return;
  for (const channel of channels) {
    const audio = channel.audio;
    if (audio && !audio.paused) fadeChannelTo(channel, channelVolume(channel), value ? 300 : 650);
    fadeSynthTo(channel, synthVolume(channel), value ? 0.3 : 0.65);
  }
}

export function isLoveBgmStarted() {
  return started;
}

export function isLoveEventBgmStarted() {
  return event.started;
}

/** 優先播放 `/audio/love/se/{name}.mp3`；沒有檔案時同步合成對應音效。 */
export function playLoveSe(name: LoveSeName) {
  if (!isSoundEnabled()) return;
  unlockAudioContext();
  playRecordedSound(`/audio/love/se/${name}.mp3`, () => synthLoveSe(name), 0.8);
}
