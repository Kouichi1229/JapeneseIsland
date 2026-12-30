/**
 * 金澤茶街・敬語對話的預錄語音播放器（單軌互斥）。
 *
 * 只播放 `public/audio/kanazawa/{id}.mp3`；切換句子或關閉對話框時立刻中斷上一句。
 * 找不到音檔或被瀏覽器拒絕時安靜略過，不退回即時合成人聲。
 */
import {
  releaseSpeechFocus,
  requestSpeechFocus,
  resumeAudioAfterSpeech,
} from '../../audio/context/audioSession';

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
    /* ignore */
  }
}

export function stopKeigoVoice() {
  if (!currentAudio) return;
  const element = currentAudio;
  currentAudio = null;
  releaseElement(element);
  endVoice();
}

export function playKeigoVoice(id: string | undefined, volume = 0.95): boolean {
  if (!id || typeof window === 'undefined' || typeof Audio === 'undefined') return false;
  stopKeigoVoice();
  const audio = new Audio(`/audio/kanazawa/${id}.mp3`);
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
  audio.onerror = () => {
    if (currentAudio === audio) currentAudio = null;
    endVoice();
  };
  const played = audio.play();
  if (played) played.catch(() => { if (currentAudio === audio) currentAudio = null; endVoice(); });
  return Boolean(played);
}
