/**
 * 沖繩村民範例句播放。
 *
 * 優先播放 public/audio/okinawa/ 內由 VOICEVOX（雀松朱司）預先合成的音檔；
 * 音檔尚未產生或播放失敗時，退回瀏覽器內建日文語音合成，確保跟讀流程不中斷。
 * 這裡不建立新的語音辨識引擎，只負責「唸一次」。
 */

import { releaseAudioDuck, requestAudioDuck } from '../context/audioDucking';
import { unlockAudioContext } from '../context/audioSession';
import { getSpeechSynthesis, wakeSpeechSynthesis } from '../speech/speechEngine';

let currentAudio: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;

const EXAMPLE_DUCK_REASON = 'example-voice';
let duckHeld = false;

/** 範例音檔或 TTS 播放期間把 BGM 降到 15%，避免蓋過示範發音與麥克風收音。 */
function holdDuck() {
  if (duckHeld) return;
  duckHeld = true;
  requestAudioDuck(EXAMPLE_DUCK_REASON);
}

function releaseDuck() {
  if (!duckHeld) return;
  duckHeld = false;
  releaseAudioDuck(EXAMPLE_DUCK_REASON);
}

export function stopExampleVoice() {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      /* ignore */
    }
    currentAudio = null;
  }
  const synth = getSpeechSynthesis();
  if (synth) {
    try {
      synth.cancel();
    } catch {
      /* ignore */
    }
  }
  currentUtterance = null;
  releaseDuck();
}

function speakJapanese(text: string, rate: number, done: () => void) {
  const synth = getSpeechSynthesis();
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    done();
    return;
  }
  wakeSpeechSynthesis(synth);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = rate;
  utterance.volume = 1;
  const voice = synth.getVoices().find((entry) => entry.lang?.toLowerCase().startsWith('ja'));
  if (voice) utterance.voice = voice;
  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    done();
  };
  utterance.onend = finish;
  utterance.onerror = finish;
  currentUtterance = utterance;
  synth.speak(utterance);
}

export interface PlayExampleVoiceOptions {
  /** VOICEVOX 預先合成音檔；不存在時自動退回語音合成。 */
  src: string;
  /** 音檔缺失時要朗讀的日文。 */
  text: string;
  /** 1 = 原速；0.7 = 慢速備援。 */
  rate?: number;
  onEnd?: () => void;
}

/** 播放一次範例句；必須由使用者點擊觸發，才能通過手機自動播放限制。 */
export function playExampleVoice({ src, text, rate = 1, onEnd }: PlayExampleVoiceOptions) {
  stopExampleVoice();
  unlockAudioContext();
  holdDuck();

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    releaseDuck();
    onEnd?.();
  };

  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    finish();
    return;
  }

  const audio = new Audio(src);
  audio.preload = 'auto';
  audio.volume = 1;
  audio.playbackRate = rate;
  audio.preservesPitch = true;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');
  audio.onended = finish;
  audio.onerror = () => speakJapanese(text, rate, finish);
  currentAudio = audio;
  const played = audio.play();
  if (played && typeof played.catch === 'function') {
    played.catch(() => speakJapanese(text, rate, finish));
  }
}

/** 目前是否有朗讀中的語音（給 UI 顯示「播放中」）。 */
export function isExampleVoiceActive(): boolean {
  return Boolean(currentAudio) || Boolean(currentUtterance);
}
