/**
 * 戀愛心動島雙軌日文語音播放器。
 *
 * 第一軌：預錄 `/audio/love/{characterId}/{lineId}.mp3`（VOICEVOX）。
 * 第二軌：MP3 尚未生成或播放失敗時，立刻改用 Web Speech API（ja-JP），
 * 並依各角色 VOICEVOX 聲線氣質套用專屬 pitch / rate。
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
import { getSpeechSynthesis, wakeSpeechSynthesis } from '../../audio/speech/speechEngine';
import { loveVoiceLinePath, ttsText } from '../../../data/love/voiceLines';
import { loveVoiceProfile, type LoveVoiceProfile } from '../../../data/love/voiceCredits';
import type { LoveNpcId } from '../types';

let currentAudio: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let fallbackTimer: number | null = null;
let safetyTimer: number | null = null;
let voiceActive = false;
/** 切到背景時暫停語音，回到前景再從同一句接續。 */
let suspendedByVisibility = false;
const unavailableSources = new Set<string>();

function clearTimers() {
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

/** 暫停、歸零並清空 src，讓瀏覽器立刻收回這句語音的解碼緩衝。 */
function releaseVoiceElement(element: HTMLAudioElement) {
  try {
    element.pause();
    element.currentTime = 0;
    element.removeAttribute('src');
    element.load();
  } catch {
    /* ignore */
  }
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

function pickJapaneseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const japanese = voices.filter((voice) => voice.lang.toLowerCase().startsWith('ja'));
  return japanese.find((voice) => /nanami|kyoko|o-ren|google|natural|premium|enhanced/i.test(voice.name))
    ?? japanese[0]
    ?? null;
}

function speakJapaneseLine(text: string, profile: LoveVoiceProfile) {
  const synth = getSpeechSynthesis();
  if (!synth) {
    endVoiceAudio();
    return;
  }
  try {
    synth.cancel();
  } catch {
    // 尚未啟動時 cancel() 可能丟錯，忽略即可。
  }
  beginVoiceAudio();
  wakeSpeechSynthesis(synth);

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.pitch = profile.pitch;
  utterance.rate = profile.rate;
  const voice = pickJapaneseVoice(synth.getVoices());
  if (voice) utterance.voice = voice;
  currentUtterance = utterance;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimers();
    if (currentUtterance === utterance) currentUtterance = null;
    endVoiceAudio();
  };

  utterance.onend = () => finish();
  utterance.onerror = (event) => {
    if (event.error !== 'interrupted' && event.error !== 'canceled') finish();
    else finish();
  };

  const estimatedMs = Math.min(8000, Math.max(2600, text.length * 180));
  const check = (delay: number) => {
    safetyTimer = window.setTimeout(() => {
      safetyTimer = null;
      const live = getSpeechSynthesis();
      if (!live) {
        finish();
        return;
      }
      if (live.speaking) {
        check(650);
        return;
      }
      wakeSpeechSynthesis(live);
      if (live.pending) {
        check(650);
        return;
      }
      finish();
    }, delay);
  };
  check(estimatedMs);

  try {
    synth.speak(utterance);
  } catch {
    finish();
    return;
  }
  wakeSpeechSynthesis(synth);
}

function tryMp3(src: string, text: string, profile: LoveVoiceProfile) {
  if (typeof Audio === 'undefined') {
    speakJapaneseLine(text, profile);
    return;
  }
  const audio = new Audio(src);
  audio.preload = 'auto';
  audio.volume = 0.92;
  audio.setAttribute('playsinline', '');
  currentAudio = audio;
  let settled = false;

  const cleanup = () => {
    clearTimers();
    audio.onplaying = null;
    audio.onended = null;
    audio.onerror = null;
    if (currentAudio === audio) currentAudio = null;
  };

  const fallback = () => {
    if (settled) return;
    settled = true;
    cleanup();
    releaseVoiceElement(audio);
    unavailableSources.add(src);
    speakJapaneseLine(text, profile);
  };

  audio.onplaying = () => {
    settled = true;
    clearTimers();
    beginVoiceAudio();
  };
  audio.onended = () => {
    cleanup();
    releaseVoiceElement(audio);
    endVoiceAudio();
  };
  audio.onerror = fallback;
  fallbackTimer = window.setTimeout(fallback, 1500);

  const played = audio.play();
  if (played) played.catch(fallback);
}

/** 播放一句角色日文台詞；同一時間只保留一句。 */
export function playLoveVoice(characterId: LoveNpcId, lineId: string, japaneseText: string) {
  if (typeof window === 'undefined') return;
  stopLoveVoice();
  const text = ttsText(japaneseText);
  if (!text) return;
  const profile = loveVoiceProfile(characterId);
  const src = loveVoiceLinePath(characterId, lineId);
  if (unavailableSources.has(src)) {
    speakJapaneseLine(text, profile);
    return;
  }
  tryMp3(src, text, profile);
}

/** 切換下一句或關閉對話框時立刻中斷音訊。 */
export function stopLoveVoice() {
  clearTimers();
  suspendedByVisibility = false;
  if (currentAudio) {
    const element = currentAudio;
    currentAudio = null;
    releaseVoiceElement(element);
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
  endVoiceAudio();
}

/** 切換分頁或縮到背景：暫停目前這句語音，不丟失播放位置。 */
export function suspendLoveVoice() {
  let paused = false;
  if (currentAudio && !currentAudio.paused) {
    try {
      currentAudio.pause();
      paused = true;
    } catch {
      /* ignore */
    }
  }
  const synth = getSpeechSynthesis();
  if (synth?.speaking) {
    try {
      synth.pause();
      paused = true;
    } catch {
      /* ignore */
    }
  }
  if (paused) suspendedByVisibility = true;
}

/** 回到前景時接續剛才被暫停的那一句。 */
export function resumeLoveVoice() {
  if (!suspendedByVisibility) return;
  suspendedByVisibility = false;
  if (currentAudio) {
    void currentAudio.play().catch(() => undefined);
    return;
  }
  const synth = getSpeechSynthesis();
  if (synth?.paused) {
    try {
      synth.resume();
    } catch {
      /* ignore */
    }
  }
}

export function isLoveVoicePlaying() {
  return voiceActive;
}
