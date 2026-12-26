/**
 * 戀愛心動島日文語音播放器（單軌互斥）。
 *
 * 只播放預錄的 `/audio/love/{characterId}/{lineId}.mp3`（VOICEVOX）。
 * 每次播音都會遞增 `playRequestId` 並立刻釋放上一顆 `<audio>`；非同步的
 * `canplaythrough`／`play()` 解析後若發現序號已過期，必須立刻中止，避免
 * 兩條音軌同時發聲。找不到音檔時安靜略過，不再退回瀏覽器合成人聲。
 * 播放期間 BGM 自動 duck 到 30%，切句或關閉對話框時立即中斷上一句。
 */
import { duckLoveBgm } from './loveAudioManager';
import {
  releaseSpeechFocus,
  requestSpeechFocus,
  resumeAudioAfterSpeech,
} from '../../audio/context/audioSession';
import {
  releaseAudioDuck,
  requestAudioDuck,
} from '../../audio/context/audioDucking';
import { loveVoiceLinePath, ttsText } from '../../../data/love/voiceLines';
import type { LoveNpcId } from '../types';

/** 遞增序號鎖：只有最後一次播音請求有資格發出聲音。 */
let playRequestId = 0;
let currentAudio: HTMLAudioElement | null = null;
let fallbackTimer: number | null = null;
let voiceActive = false;
/** 切到背景時暫停語音，回到前景再從同一句接續。 */
let suspendedByVisibility = false;
const unavailableSources = new Set<string>();

function clearTimers() {
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
}

/** 暫停、歸零並清空 src，讓瀏覽器立刻收回這句語音的解碼緩衝。 */
function releaseVoiceElement(element: HTMLAudioElement) {
  try {
    element.pause();
    element.currentTime = 0;
    element.src = '';
    element.removeAttribute('src');
    element.load();
  } catch {
    /* ignore */
  }
}

/** 同步中斷目前這顆元素；不遞增序號，供 play／stop 共用。 */
function teardownVoice() {
  clearTimers();
  if (!currentAudio) return;
  const element = currentAudio;
  currentAudio = null;
  releaseVoiceElement(element);
}

function beginVoiceAudio() {
  if (voiceActive) return;
  voiceActive = true;
  requestSpeechFocus();
  requestAudioDuck('love-voice');
  duckLoveBgm(true);
}

function endVoiceAudio() {
  if (!voiceActive) return;
  voiceActive = false;
  duckLoveBgm(false);
  releaseAudioDuck('love-voice');
  releaseSpeechFocus();
  resumeAudioAfterSpeech();
}

function tryMp3(src: string, requestId: number) {
  if (typeof Audio === 'undefined') return;
  const audio = new Audio(src);
  audio.preload = 'auto';
  audio.volume = 0.92;
  audio.setAttribute('playsinline', '');
  currentAudio = audio;
  let settled = false;

  const isCurrent = () => requestId === playRequestId;

  const detach = () => {
    audio.onplaying = null;
    audio.oncanplaythrough = null;
    audio.onended = null;
    audio.onerror = null;
  };

  const abort = () => {
    clearTimers();
    detach();
    if (currentAudio === audio) currentAudio = null;
    releaseVoiceElement(audio);
  };

  /** 過期請求一律立刻暫停並釋放，嚴禁讓它出聲。 */
  const abandonIfStale = () => {
    if (isCurrent()) return false;
    abort();
    return true;
  };

  const fail = () => {
    if (settled || !isCurrent()) return;
    settled = true;
    abort();
    unavailableSources.add(src);
  };

  audio.oncanplaythrough = () => {
    abandonIfStale();
  };
  audio.onplaying = () => {
    if (abandonIfStale()) return;
    settled = true;
    clearTimers();
    beginVoiceAudio();
  };
  audio.onended = () => {
    if (!isCurrent()) {
      abort();
      return;
    }
    settled = true;
    abort();
    endVoiceAudio();
  };
  audio.onerror = fail;
  fallbackTimer = window.setTimeout(fail, 1500);

  const played = audio.play();
  if (played) {
    played.then(() => {
      abandonIfStale();
    }).catch(fail);
  }
}

/** 播放一句角色日文台詞；同一時間只保留一句。 */
export function playLoveVoice(characterId: LoveNpcId, lineId: string, japaneseText: string) {
  if (typeof window === 'undefined') return;
  const requestId = ++playRequestId;
  suspendedByVisibility = false;
  teardownVoice();
  const text = ttsText(japaneseText);
  if (!text) {
    endVoiceAudio();
    return;
  }
  const src = loveVoiceLinePath(characterId, lineId);
  if (unavailableSources.has(src)) {
    endVoiceAudio();
    return;
  }
  tryMp3(src, requestId);
}

/** 切換下一句或關閉對話框時立刻中斷音訊。 */
export function stopLoveVoice() {
  playRequestId += 1;
  suspendedByVisibility = false;
  teardownVoice();
  if (typeof window !== 'undefined') {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* ignore */
    }
  }
  endVoiceAudio();
}

/** 切換分頁或縮到背景：暫停目前這句語音，不丟失播放位置。 */
export function suspendLoveVoice() {
  if (currentAudio && !currentAudio.paused) {
    try {
      currentAudio.pause();
      suspendedByVisibility = true;
    } catch {
      /* ignore */
    }
  }
}

/** 回到前景時接續剛才被暫停的那一句。 */
export function resumeLoveVoice() {
  if (!suspendedByVisibility) return;
  suspendedByVisibility = false;
  if (!currentAudio) return;
  const element = currentAudio;
  const requestId = playRequestId;
  void element.play().then(() => {
    if (requestId !== playRequestId) releaseVoiceElement(element);
  }).catch(() => undefined);
}

export function isLoveVoicePlaying() {
  return voiceActive;
}
