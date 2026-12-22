import { getSharedAudioContext } from './soundEffects';
import type { KaraokeStyle } from '../data/karaokeSongs';

export interface KaraokeBacking {
  stop: () => void;
}

type Pattern = {
  /** 每拍的根音（Hz） */
  roots: number[];
  /** 每拍的和弦音（Hz） */
  chords: number[][];
  /** 旋律音（Hz） */
  melody: number[];
  kick: boolean[];
  snare: boolean[];
  hat: boolean[];
};

const A_MINOR_PENTA = [220, 261.63, 293.66, 329.63, 392];
const F_MAJOR = [174.61, 220, 261.63, 349.23];
const C_MAJOR = [261.63, 329.63, 392, 523.25];
const D_MAJOR = [293.66, 349.23, 440, 587.33];

const PATTERNS: Record<KaraokeStyle, Pattern> = {
  enka: {
    roots: [110, 110, 130.81, 98],
    chords: [[220, 261.63, 329.63], [220, 261.63, 329.63], [261.63, 329.63, 392], [196, 246.94, 293.66]],
    melody: A_MINOR_PENTA,
    kick: [true, false, true, false],
    snare: [false, false, false, true],
    hat: [false, false, false, false],
  },
  citypop: {
    roots: [F_MAJOR[0], D_MAJOR[0], F_MAJOR[0], C_MAJOR[0]],
    chords: [[174.61, 220, 261.63, 329.63], [146.83, 220, 293.66, 349.23], [174.61, 220, 261.63, 329.63], [130.81, 196, 261.63, 329.63]],
    melody: [523.25, 587.33, 659.25, 783.99, 880],
    kick: [true, false, true, false],
    snare: [false, true, false, true],
    hat: [true, true, true, true],
  },
  jpop: {
    roots: [C_MAJOR[0], C_MAJOR[0], F_MAJOR[0], F_MAJOR[0]],
    chords: [[261.63, 329.63, 392], [261.63, 329.63, 392], [174.61, 261.63, 349.23], [196, 261.63, 329.63]],
    melody: [523.25, 659.25, 783.99, 880, 1046.5],
    kick: [true, true, true, true],
    snare: [false, true, false, true],
    hat: [true, true, true, true],
  },
  disco: {
    roots: [C_MAJOR[0], C_MAJOR[0], D_MAJOR[0], F_MAJOR[0]],
    chords: [[261.63, 329.63, 392], [261.63, 329.63, 392], [293.66, 349.23, 440], [174.61, 261.63, 349.23]],
    melody: [523.25, 587.33, 659.25, 783.99, 1046.5],
    kick: [true, true, true, true],
    snare: [false, true, false, true],
    hat: [true, true, true, true],
  },
};

function tone(
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType,
  gain: number,
  endFrequency?: number,
) {
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), start + duration);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume).connect(destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function noise(
  ctx: AudioContext,
  destination: AudioNode,
  start: number,
  duration: number,
  gain: number,
  highpass = 5200,
) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < sampleCount; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
  }
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const volume = ctx.createGain();
  source.buffer = buffer;
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(highpass, start);
  volume.gain.setValueAtTime(gain, start);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(volume).connect(destination);
  source.start(start);
}

/**
 * 以 Web Audio API 即時合成卡拉 OK 伴奏（不載入任何外部音檔）。
 * 預設 master 0.65 以手機喇叭最大聲時旋律清楚可跟唱為基準；
 * 各聲部 gain 疊加後峰值約 1.3，乘上 master 約 0.8，不削波。
 * 回傳 null 表示瀏覽器不支援 AudioContext。
 */
export function startKaraokeBacking(style: KaraokeStyle, tempo: number, volume = 0.65): KaraokeBacking | null {
  const ctx = getSharedAudioContext();
  if (!ctx) return null;
  const pattern = PATTERNS[style];
  const beatDuration = 60 / Math.max(50, tempo);
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), ctx.currentTime + 0.35);
  master.connect(ctx.destination);

  let nextBeatTime = ctx.currentTime + 0.08;
  let beatIndex = 0;
  let stopped = false;

  const scheduleBeat = (index: number, time: number) => {
    const step = index % 4;
    if (pattern.kick[step]) {
      tone(ctx, master, style === 'enka' ? 92 : 120, time, style === 'enka' ? 0.24 : 0.16, 'sine', 0.5, 46);
    }
    if (pattern.snare[step]) {
      noise(ctx, master, time, 0.12, 0.16, 2400);
      tone(ctx, master, 196, time, 0.08, 'triangle', 0.12, 140);
    }
    if (pattern.hat[step]) {
      noise(ctx, master, time + beatDuration / 2, 0.05, 0.05, 7200);
    }
    tone(ctx, master, pattern.roots[step], time, beatDuration * 0.92, style === 'enka' ? 'triangle' : 'sawtooth', 0.16);
    pattern.chords[step].forEach((frequency, chordIndex) => {
      tone(ctx, master, frequency, time, beatDuration * (style === 'enka' ? 1.6 : 1.1), 'triangle', 0.045 - chordIndex * 0.006);
    });
    if (style === 'enka') {
      tone(ctx, master, pattern.melody[index % pattern.melody.length] * 2, time + beatDuration * 0.12, beatDuration * 0.7, 'triangle', 0.16);
    } else {
      const melodyNote = pattern.melody[(index * 3) % pattern.melody.length];
      tone(ctx, master, melodyNote, time + beatDuration * 0.25, beatDuration * 0.35, 'sine', 0.12);
      tone(ctx, master, melodyNote * 2, time + beatDuration * 0.25, beatDuration * 0.2, 'triangle', 0.05);
    }
  };

  const timer = window.setInterval(() => {
    if (stopped) return;
    const horizon = ctx.currentTime + 0.25;
    while (nextBeatTime < horizon) {
      scheduleBeat(beatIndex, nextBeatTime);
      beatIndex += 1;
      nextBeatTime += beatDuration;
    }
  }, 60);

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      window.clearInterval(timer);
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      } catch {
        /* ignore */
      }
      window.setTimeout(() => {
        try {
          master.disconnect();
        } catch {
          /* ignore */
        }
      }, 520);
    },
  };
}
