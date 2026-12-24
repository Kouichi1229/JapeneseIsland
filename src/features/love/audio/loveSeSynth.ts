import { noiseBurst, tone } from '../../audio/sfx/synth';

export type LoveSeName =
  | 'dialogue_open'
  | 'dialogue_next'
  | 'heart_up'
  | 'heart_down'
  | 'namecard_stamp'
  | 'wave_greet'
  | 'choice_select';

/** 預錄 MP3 尚未放置時，用 Web Audio 合成五種心動互動音效。 */
export function synthLoveSe(name: LoveSeName) {
  switch (name) {
    case 'dialogue_open':
      noiseBurst(0.045, 0.07, 0, 2400);
      tone({ frequency: 520, duration: 0.14, type: 'sine', gain: 0.09, endFrequency: 760 });
      tone({ frequency: 1040, duration: 0.2, type: 'triangle', gain: 0.04, delay: 0.02 });
      break;
    case 'dialogue_next':
      noiseBurst(0.08, 0.055, 0, 3600);
      tone({ frequency: 880, duration: 0.08, type: 'triangle', gain: 0.05, endFrequency: 1180 });
      tone({ frequency: 1320, duration: 0.12, type: 'sine', gain: 0.03, delay: 0.03 });
      break;
    case 'heart_up':
      [1174.66, 1567.98, 2349.32].forEach((frequency, index) => {
        tone({ frequency, duration: 0.5 - index * 0.08, type: 'sine', gain: 0.085 - index * 0.018, delay: index * 0.09 });
        tone({ frequency: frequency * 2, duration: 0.3, type: 'triangle', gain: 0.025, delay: index * 0.09 + 0.01 });
      });
      break;
    case 'heart_down':
      // 三個下行音：模擬心動值掉下來的失落感。
      [880, 659.25, 440].forEach((frequency, index) => {
        tone({ frequency, duration: 0.34 - index * 0.05, type: 'triangle', gain: 0.07 - index * 0.012, delay: index * 0.11, endFrequency: frequency * 0.82 });
      });
      noiseBurst(0.12, 0.035, 0.02, 1600);
      break;
    case 'namecard_stamp':
      noiseBurst(0.04, 0.22, 0, 3400);
      tone({ frequency: 152, duration: 0.16, type: 'sine', gain: 0.2, endFrequency: 62 });
      tone({ frequency: 1240, duration: 0.05, type: 'triangle', gain: 0.11 });
      tone({ frequency: 1860, duration: 0.1, type: 'sine', gain: 0.05, delay: 0.012 });
      break;
    case 'wave_greet':
      [2093, 2637, 3136].forEach((frequency, index) => {
        tone({ frequency, duration: 0.6 - index * 0.08, type: 'sine', gain: 0.045 - index * 0.008, delay: index * 0.06 });
      });
      noiseBurst(0.3, 0.018, 0.02, 9000);
      break;
    case 'choice_select':
      noiseBurst(0.025, 0.06, 0, 2600);
      tone({ frequency: 720, duration: 0.07, type: 'triangle', gain: 0.06, endFrequency: 980 });
      break;
  }
}
