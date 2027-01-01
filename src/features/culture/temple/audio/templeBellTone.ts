/**
 * 弁天山鐘樓的鐘聲：優先播放真實青銅梵鐘錄音 `/audio/temple/joya-bell.mp3`，
 * 音檔缺檔、尚未解碼或被瀏覽器拒絕播放時，才退回 Web Audio 即時合成的鐘聲。
 *
 * 連續敲鐘（百八煩惱淨化快答、親手連敲 108 下）會短時間內重疊多層鐘聲，
 * 因此以三顆聲音元素輪流播放（最舊的一顆重新起播），並依「同時響著的層數」
 * 即時調降每一層音量，避免多層疊加破音。
 * 玩家關閉音效時整段靜音（畫面仍有聲波光環）。
 */
import { unlockAudioContext } from '../../../audio/context/audioSession';
import { isSoundEnabled, noiseBurst, tone } from '../../../audio/sfx/synth';

/** 創作者上傳的真實青銅鐘錄音（網站根目錄 `/audio/temple/`）。 */
export const TEMPLE_BELL_RECORDING_SRC = '/audio/temple/joya-bell.mp3';

/** 疊音與防破音參數：三層輪替、每多一層就衰減，最低仍保留可聽音量。 */
export const TEMPLE_BELL_MIX = {
  voices: 3,
  /** 單層的基準音量（0～1）。 */
  baseVolume: 0.82,
  /** 每多一層同時響著的鐘聲，音量乘以這個係數。 */
  overlapFalloff: 0.62,
  /** 任何情況下都不低於這個音量，避免連敲時整段聽不見。 */
  minVolume: 0.3,
} as const;

/** 依同時響著的層數計算單層音量：層數愈多、每一層愈小，總和不超過基準。 */
export function templeBellVoiceVolume(activeVoices: number, strength = 0.85): number {
  const safeStrength = Math.min(1, Math.max(0, strength));
  const layers = Math.max(1, Math.trunc(activeVoices));
  const mixed = TEMPLE_BELL_MIX.baseVolume * safeStrength * Math.pow(TEMPLE_BELL_MIX.overlapFalloff, layers - 1);
  return Math.min(1, Math.max(TEMPLE_BELL_MIX.minVolume, mixed));
}

/** 從三顆聲音元素的狀態挑一顆：先找閒置的，全部在響就挑最舊的那一顆重新起播。 */
export function templeBellVoiceIndex(states: ReadonlyArray<{ busy: boolean; startedAt: number }>): number {
  const idle = states.findIndex((state) => !state.busy);
  if (idle >= 0) return idle;
  let oldest = 0;
  for (let index = 1; index < states.length; index += 1) {
    if (states[index].startedAt < states[oldest].startedAt) oldest = index;
  }
  return oldest;
}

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

interface BellVoice {
  audio: HTMLAudioElement;
  /** 目前是否還在響（用來算疊音層數）。 */
  busy: boolean;
  startedAt: number;
}

let voices: BellVoice[] = [];
/** 音檔確定不存在（404／解碼失敗）後不再重試，直接走合成鐘聲。 */
let recordingUnavailable = false;

function createVoices(): BellVoice[] {
  return Array.from({ length: TEMPLE_BELL_MIX.voices }, () => {
    const audio = new Audio(TEMPLE_BELL_RECORDING_SRC);
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    const voice: BellVoice = { audio, busy: false, startedAt: 0 };
    audio.addEventListener('ended', () => { voice.busy = false; });
    audio.addEventListener('error', () => {
      recordingUnavailable = true;
      voice.busy = false;
    });
    audio.load();
    return voice;
  });
}

function ensureVoices(): BellVoice[] {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return [];
  if (voices.length === 0) voices = createVoices();
  return voices;
}

/** 在鐘樓頁面掛載時預載真實鐘聲；不阻塞首次互動。 */
export function primeTempleBellRecording(): void {
  if (recordingUnavailable) return;
  ensureVoices();
}

/**
 * 播放一次真實鐘聲。回傳 false 代表這一聲沒有播出去（呼叫端應改用合成鐘聲）。
 */
function playRecordedBell(strength: number): boolean {
  if (recordingUnavailable) return false;
  const pool = ensureVoices();
  if (pool.length === 0) return false;

  const now = Date.now();
  const activeVoices = pool.filter((voice) => voice.busy).length;
  const index = templeBellVoiceIndex(pool.map((voice) => ({ busy: voice.busy, startedAt: voice.startedAt })));
  const voice = pool[index];
  if (!voice) return false;

  try {
    voice.audio.volume = templeBellVoiceVolume(activeVoices + 1, strength);
    voice.audio.currentTime = 0;
  } catch {
    // 尚未可 seek 時 play() 仍會從頭播放。
  }

  const played = voice.audio.play();
  if (!played) return false;
  voice.busy = true;
  voice.startedAt = now;
  played.then(() => { voice.startedAt = Date.now(); }).catch(() => {
    recordingUnavailable = true;
    voice.busy = false;
  });
  return true;
}

/**
 * 合成鐘聲（載入失敗時的靜默備援）：基音＋四組泛音＋撞擊金屬噪音。
 * 音效關閉或瀏覽器還沒解鎖 AudioContext 時靜靜回傳，不會拋錯。
 */
export function playTempleBellSynthTone(strength = 0.85): void {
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

/**
 * 敲一次鐘。`strength` 0～1 讓第 108 下（新年祝福）比平常更飽滿。
 * 先試真實錄音，播不出去才退回合成鐘聲；音效關閉時整段靜音。
 */
export function playTempleBellTone(strength = 0.85): void {
  if (!isSoundEnabled()) return;
  unlockAudioContext();
  if (playRecordedBell(strength)) return;
  playTempleBellSynthTone(strength);
}

/** 測試用：重設聲音元素池與「音檔不可用」標記。 */
export function resetTempleBellRecording(): void {
  voices.forEach((voice) => {
    try {
      voice.audio.pause();
    } catch {
      // 已卸載的元素 pause 失敗不影響重設。
    }
  });
  voices = [];
  recordingUnavailable = false;
}
