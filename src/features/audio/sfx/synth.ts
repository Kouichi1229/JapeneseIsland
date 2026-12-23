/**
 * 音效合成原語：單一振盪器音符與白噪音爆破。
 *
 * 只負責把「一個聲音」送進全站共用的 AudioContext；音色組合留在
 * `src/utils/soundEffects.ts` 與 `vocabBattle.ts`，避免任一檔案超過 400 行。
 */
import { getSharedAudioContext } from '../context/audioSession';

let soundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}

export interface ToneOptions {
  frequency: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  endFrequency?: number;
}

export function tone({ frequency, duration, type = 'sine', gain = 0.12, delay = 0, endFrequency }: ToneOptions) {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), start + duration);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

/** 白噪音緩衝以取樣率＋長度為鍵快取，避免每次互動都重新產生數千個隨機樣本。 */
const noiseCache = new Map<string, AudioBuffer>();

function getNoiseBuffer(ctx: AudioContext, duration: number) {
  const key = `${ctx.sampleRate}:${duration}`;
  const cached = noiseCache.get(key);
  if (cached) return cached;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < sampleCount; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
  }
  if (noiseCache.size > 8) noiseCache.clear();
  noiseCache.set(key, buffer);
  return buffer;
}

export function noiseBurst(duration: number, gain: number, delay = 0, filterFrequency = 900) {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const volume = ctx.createGain();
  const start = ctx.currentTime + delay;
  source.buffer = getNoiseBuffer(ctx, duration);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFrequency, start);
  volume.gain.setValueAtTime(gain, start);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(volume).connect(ctx.destination);
  source.start(start);
}
