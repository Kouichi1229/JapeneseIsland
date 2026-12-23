/**
 * 《單字冒險島》戰鬥互動音效：全部以 Web Audio API 即時合成，零下載延遲。
 * 受全站「音效 開/關」狀態控制，音量刻意壓低以避免連打時刺耳。
 */
import { isSoundEnabled, noiseBurst, tone } from './synth';

/** 答對施法：清脆風鈴高音＋能量升空滑音。 */
export function playVocabCast() {
  if (!isSoundEnabled()) return;
  [1568, 2093, 2637].forEach((frequency, index) => {
    tone({ frequency, duration: 0.34 - index * 0.05, type: 'sine', gain: 0.055 - index * 0.008, delay: index * 0.045 });
  });
  tone({ frequency: 392, duration: 0.42, type: 'sine', gain: 0.05, delay: 0.05, endFrequency: 1568 });
  noiseBurst(0.3, 0.02, 0.04, 8600);
}

/** 光球命中妖怪：日式太鼓低沉重擊，暴擊時疊加清脆鈴響。 */
export function playVocabHit(isCrit = false) {
  if (!isSoundEnabled()) return;
  noiseBurst(0.1, 0.24, 0, 520);
  tone({ frequency: 104, duration: 0.28, type: 'sine', gain: 0.28, endFrequency: 46 });
  tone({ frequency: 168, duration: 0.16, type: 'triangle', gain: 0.1, delay: 0.01, endFrequency: 84 });
  if (!isCrit) return;
  [2093, 2637].forEach((frequency, index) => {
    tone({ frequency, duration: 0.3, type: 'sine', gain: 0.06, delay: 0.02 + index * 0.04 });
  });
}

/** 言靈奧義：和風大鼓滾奏＋和弦共鳴。 */
export function playVocabUltimate() {
  if (!isSoundEnabled()) return;
  for (let index = 0; index < 6; index += 1) {
    const delay = index * 0.075;
    noiseBurst(0.07, 0.13 + index * 0.012, delay, 640);
    tone({ frequency: 120 - index * 4, duration: 0.18, type: 'sine', gain: 0.14, delay, endFrequency: 52 });
  }
  [261.63, 329.63, 392, 523.25].forEach((frequency, index) => {
    tone({ frequency, duration: 1.05, type: 'triangle', gain: 0.055, delay: 0.5 + index * 0.015, endFrequency: frequency * 0.98 });
  });
  noiseBurst(0.5, 0.09, 0.52, 1800);
}

/** 答錯受傷：柔和的低音木魚提示音（不刺耳的短促下沉）。 */
export function playVocabMiss() {
  if (!isSoundEnabled()) return;
  noiseBurst(0.05, 0.1, 0, 900);
  tone({ frequency: 196, duration: 0.3, type: 'sine', gain: 0.16, endFrequency: 104 });
  tone({ frequency: 294, duration: 0.18, type: 'triangle', gain: 0.05, delay: 0.01, endFrequency: 180 });
}

/** 道具屋購買／穿脫裝備：清脆木琴雙音＋金幣叮噹。 */
export function playShopEquip() {
  if (!isSoundEnabled()) return;
  [783.99, 1046.5].forEach((frequency, index) => {
    tone({ frequency, duration: 0.2, type: 'triangle', gain: 0.1, delay: index * 0.09 });
    tone({ frequency: frequency * 2, duration: 0.12, type: 'sine', gain: 0.03, delay: index * 0.09 + 0.01 });
  });
  tone({ frequency: 2093, duration: 0.24, type: 'sine', gain: 0.06, delay: 0.2 });
  tone({ frequency: 2637, duration: 0.2, type: 'sine', gain: 0.045, delay: 0.26 });
}
