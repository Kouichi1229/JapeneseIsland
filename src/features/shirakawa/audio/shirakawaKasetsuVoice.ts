/**
 * 白川鄉冬夜・假設句型對話的預錄語音播放器（單軌互斥）。
 *
 * 只播放 `public/audio/shirakawa/{id}.mp3`；切換台詞或關閉浮層時立刻中斷上一句。
 * 音檔還沒補齊（或缺檔、被瀏覽器拒絕）時安靜略過，字幕照常顯示，
 * 對話流程絕不會卡住或跳出錯誤視窗。
 */
import {
  releaseSpeechFocus,
  requestSpeechFocus,
  resumeAudioAfterSpeech,
} from '../../audio/context/audioSession';
import { shirakawaVoiceSrc } from '../engine/shirakawaKasetsuCopy';

let currentAudio: HTMLAudioElement | null = null;
let voiceActive = false;

function endVoice() {
  if (!voiceActive) return;
  voiceActive = false;
  releaseSpeechFocus();
  resumeAudioAfterSpeech();
}

function releaseElement(element: HTMLAudioElement) {
  try {
    element.pause();
    element.currentTime = 0;
    element.src = '';
    element.removeAttribute('src');
    element.load();
  } catch {
    /* 音訊元素已釋放或瀏覽器不支援：忽略即可。 */
  }
}

export function stopShirakawaVoice() {
  if (!currentAudio) return;
  const element = currentAudio;
  currentAudio = null;
  releaseElement(element);
  endVoice();
}

/** 播放一句 NPC 語音；回傳是否真的開始播放（缺檔一律回傳 false，不拋錯）。 */
export function playShirakawaVoice(voiceId: string | undefined, volume = 0.95): boolean {
  if (!voiceId || typeof window === 'undefined' || typeof Audio === 'undefined') return false;
  stopShirakawaVoice();
  const audio = new Audio(shirakawaVoiceSrc(voiceId));
  audio.preload = 'auto';
  audio.volume = Math.min(1, Math.max(0, volume));
  audio.setAttribute('playsinline', '');
  currentAudio = audio;
  voiceActive = true;
  requestSpeechFocus();
  const finish = () => {
    if (currentAudio === audio) {
      currentAudio = null;
      endVoice();
    }
  };
  audio.onended = finish;
  audio.onerror = finish;
  const played = audio.play();
  if (played) {
    played.catch(() => {
      if (currentAudio === audio) currentAudio = null;
      endVoice();
    });
  }
  return Boolean(played);
}
