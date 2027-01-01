/**
 * 青銅梵鐘鐘聲：以 Web Audio API 即時合成的低沉厚實鐘聲（不使用任何音檔）。
 *
 * 梵鐘不是單一正弦波，而是「基音＋上方泛音」疊起來的長餘韻；撞擊瞬間再加
 * 一小段金屬噪音。所有音都由 `features/audio/sfx/synth` 的共用 AudioContext 發出，
 * 玩家關閉音效時整段靜音（畫面仍有聲波光環）。
 */
import { isSoundEnabled, noiseBurst, tone } from '../../../audio/sfx/synth';

/** 梵鐘的音色參數：基音 108Hz，配上四組泛音做出青銅的厚度。 */
export const TEMPLE_BELL_TONE = {
  fundamentalHz: 108,
  /** 泛音比例、音量與餘韻長度：愈高的泛音衰減愈快。 */
  partials: [
    { ratio: 1, gain: 0.16, seconds: 4.2 },
    { ratio: 2.01, gain: 0.09, seconds: 3.1 },
    { ratio: 2.74, gain: 0.055, seconds: 2.3 },
    { ratio: 3.98, gain: 0.035, seconds: 1.6 },
    { ratio: 5.36, gain: 0.022, seconds: 1.1 },
  ],
  /** 撞擊瞬間的金屬噪音。 */
  strikeNoiseSeconds: 0.22,
  strikeNoiseGain: 0.09,
  strikeNoiseHz: 1500,
} as const;

/**
 * 敲一次鐘。`strength` 0～1 讓第 108 下（新年祝福）比平常更飽滿。
 * 音效關閉或瀏覽器還沒解鎖 AudioContext 時靜靜回傳，不會拋錯。
 */
export function playTempleBellTone(strength = 0.85): void {
  if (!isSoundEnabled()) return;
  const boost = 0.6 + Math.min(1, Math.max(0, strength)) * 0.4;
  noiseBurst(
    TEMPLE_BELL_TONE.strikeNoiseSeconds,
    TEMPLE_BELL_TONE.strikeNoiseGain * boost,
    0,
    TEMPLE_BELL_TONE.strikeNoiseHz,
  );
  for (const partial of TEMPLE_BELL_TONE.partials) {
    const frequency = TEMPLE_BELL_TONE.fundamentalHz * partial.ratio;
    tone({
      frequency,
      duration: partial.seconds,
      type: 'sine',
      gain: partial.gain * boost,
      endFrequency: frequency * 0.94,
    });
  }
}
