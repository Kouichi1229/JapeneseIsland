/**
 * BGM 缺席時的 Web Audio 和弦合成軌。
 *
 * 日常 Fmaj7 → Em7 → Dm7 → G13；劇場 Cmaj7 → Am7 → Fmaj7 → G7 鋼琴。
 * 每 2.9 秒排一次和弦（含鐘聲點綴），提前 3 秒排程避免手機計時器抖動造成斷音。
 */
import { getSharedAudioContext } from '../../../audio/context/audioSession';

export const CHORD_SECONDS = 2.9;
const CHORD_LOOKAHEAD = 3;
const SYNTH_TICK_MS = 900;

export const ISLAND_CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 174.61, 220.0, 261.63], // Dm7
  [196.0, 246.94, 293.66, 349.23, 329.63], // G13
];
export const EVENT_CHORDS: number[][] = [
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
  [110.0, 130.81, 164.81, 196.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 349.23], // G7
];

export type LoveBgmSynthState = {
  ctx: AudioContext;
  master: GainNode;
  timer: number | null;
  nextTime: number;
  chordIndex: number;
};

/** 合成軌只需要和弦表與目前的合成器狀態。 */
export type LoveBgmSynthHost = {
  chords: number[][];
  synth: LoveBgmSynthState | null;
};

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

export function startSynth(host: LoveBgmSynthHost, targetVolume: number) {
  if (host.synth) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.connect(ctx.destination);
  const state: LoveBgmSynthState = {
    ctx,
    master,
    timer: null,
    nextTime: ctx.currentTime + 0.12,
    chordIndex: 0,
  };
  host.synth = state;
  const tick = () => {
    if (host.synth !== state) return;
    while (state.nextTime < ctx.currentTime + CHORD_LOOKAHEAD) {
      scheduleChord(ctx, master, host.chords[state.chordIndex % host.chords.length], state.nextTime);
      state.nextTime += CHORD_SECONDS;
      state.chordIndex += 1;
    }
  };
  tick();
  state.timer = window.setInterval(tick, SYNTH_TICK_MS);
  master.gain.linearRampToValueAtTime(Math.max(0.0001, targetVolume), ctx.currentTime + 1.2);
}

export function stopSynth(host: LoveBgmSynthHost, fadeMs: number) {
  const state = host.synth;
  host.synth = null;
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

export function fadeSynthTo(host: LoveBgmSynthHost, target: number, seconds: number) {
  if (!host.synth) return;
  const now = host.synth.ctx.currentTime;
  host.synth.master.gain.cancelScheduledValues(now);
  host.synth.master.gain.setValueAtTime(Math.max(0.0001, host.synth.master.gain.value), now);
  host.synth.master.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + Math.max(0.05, seconds));
}
