import { getSharedAudioContext, isSoundEnabled } from './soundEffects';
import { releaseAudioDuck, requestAudioDuck } from '../features/audio/context/audioDucking';
import { getSpeechSynthesis } from '../features/audio/speech/speechEngine';

const AUDIO_BASE = '/audio/kana';
const KANA_DUCK_REASON = 'kana-voice';
let duckHeld = false;

/** 假名示範發音（音檔或 TTS）期間把 BGM 降到 15%。 */
function holdDuck() {
  if (duckHeld) return;
  duckHeld = true;
  requestAudioDuck(KANA_DUCK_REASON);
}

function releaseDuck() {
  if (!duckHeld) return;
  duckHeld = false;
  releaseAudioDuck(KANA_DUCK_REASON);
}

// は／へ／を 當助詞時唸 wa／e／o，直接朗讀單字會被念成本音，故改用假名拼讀。
const SPOKEN_TEXT: Record<string, string> = { は: 'はあ', へ: 'へえ', を: 'おー' };

const VOWEL_FREQUENCY: Record<string, number> = { a: 523.25, i: 587.33, u: 659.25, e: 783.99, o: 880 };

/** 觸控裝置常同時發出 touchstart 與 click，150ms 內對同一張卡的重複觸發視為一次點擊。 */
const DUPLICATE_TRIGGER_MS = 150;
/** 播放器一直沒有真正出聲就判定失敗，避免只亮音波動畫卻靜音。 */
const START_TIMEOUT_MS = 1600;
const MAX_PLAYBACK_MS = 4000;
const CHIME_DURATION_MS = 560;

export type KanaAudioError = 'blocked' | 'no-voice' | 'file-error';

export interface KanaPlaybackHandlers {
  /** 音訊真正開始播放（audio 的 playing 事件／語音的 start 事件）。 */
  onStart?: () => void;
  onEnd?: () => void;
  /** 完全沒有聲音可播，UI 應顯示錯誤提示。 */
  onError?: (reason: KanaAudioError) => void;
  /** 沒有日語語音包，已改用 Web Audio 提示音代替。 */
  onFallback?: () => void;
}

let sharedAudio: HTMLAudioElement | null = null;
let session = 0;
let lastKey = '';
let lastTriggerAt = 0;
let startTimer: number | null = null;
let endTimer: number | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeUtteranceKey = '';

export function kanaAudioSrc(romaji: string) {
  return `${AUDIO_BASE}/${encodeURIComponent(romaji)}.mp3`;
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
    sharedAudio.setAttribute('playsinline', '');
    sharedAudio.setAttribute('webkit-playsinline', '');
  }
  return sharedAudio;
}

function pickJapaneseVoice(voices: SpeechSynthesisVoice[]) {
  const japanese = voices.filter((voice) => voice.lang === 'ja-JP');
  return (
    japanese.find((voice) => /nanami|kyoko|o-ren|google|natural|premium|enhanced/i.test(voice.name)) ??
    japanese[0] ??
    null
  );
}

/**
 * iOS 16.4+ 的 Audio Session API：宣告為 playback 後，發音不會被側邊靜音開關吃掉。
 * 播放結束即還原，避免影響站內其他音訊。
 */
function setAudioSessionType(type: 'playback' | 'auto') {
  if (typeof navigator === 'undefined') return;
  const audioSession = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (!audioSession) return;
  try {
    audioSession.type = type;
  } catch {
    // 舊版 Safari 不支援，忽略即可。
  }
}

function clearStartTimer() {
  if (startTimer !== null) {
    window.clearTimeout(startTimer);
    startTimer = null;
  }
}

function clearEndTimer() {
  if (endTimer !== null) {
    window.clearTimeout(endTimer);
    endTimer = null;
  }
}

function detachAudioHandlers(audio: HTMLAudioElement | null) {
  if (!audio) return;
  audio.onplaying = null;
  audio.onended = null;
  audio.onerror = null;
}

function playFallbackChime(romaji: string) {
  if (!isSoundEnabled()) return false;
  const context = getSharedAudioContext();
  if (!context) return false;
  const vowels = romaji.match(/[aeiou]/g);
  const base = VOWEL_FREQUENCY[vowels?.[vowels.length - 1] ?? 'o'] ?? 659.25;
  const start = context.currentTime + 0.01;
  [
    { frequency: base, gain: 0.18, type: 'triangle' as OscillatorType, duration: 0.5 },
    { frequency: base * 1.5, gain: 0.07, type: 'sine' as OscillatorType, duration: 0.42 },
  ].forEach(({ frequency, gain, type, duration }) => {
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(gain, start + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(volume).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  });
  return true;
}

/** 預熱單一 <audio> 的音檔，讓點擊當下能立即出聲（不會播放）。 */
export function primeKanaAudio(romaji: string) {
  const audio = getSharedAudio();
  if (!audio || !romaji || !audio.paused) return;
  const src = kanaAudioSrc(romaji);
  if (audio.getAttribute('src') === src) return;
  audio.src = src;
  audio.load();
}

export function stopKanaAudio() {
  session += 1;
  clearStartTimer();
  clearEndTimer();
  if (sharedAudio) {
    detachAudioHandlers(sharedAudio);
    sharedAudio.pause();
  }
  const synth = getSpeechSynthesis();
  if (synth && activeUtterance) {
    try {
      synth.cancel();
    } catch {
      // 忽略：部分瀏覽器在未啟動時 cancel 會丟錯。
    }
  }
  activeUtterance = null;
  activeUtteranceKey = '';
  setAudioSessionType('auto');
  releaseDuck();
}

/**
 * 依序嘗試：本地 MP3 → 同步 speechSynthesis → Web Audio 提示音。
 * 第一層必須在 onClick 中同步呼叫，iOS Safari 與 LINE 內建瀏覽器才會放行。
 */
export function playKanaPronunciation(kana: string, romaji: string, handlers: KanaPlaybackHandlers = {}) {
  if (typeof window === 'undefined') return;
  const now = performance.now();
  if (romaji === lastKey && now - lastTriggerAt < DUPLICATE_TRIGGER_MS) return;
  lastKey = romaji;
  lastTriggerAt = now;

  const id = ++session;
  clearStartTimer();
  clearEndTimer();
  setAudioSessionType('playback');
  holdDuck();

  const isCurrent = () => session === id;
  let started = false;
  let advanced = false;
  let chimed = false;

  const markStart = () => {
    if (!isCurrent() || started) return;
    started = true;
    clearStartTimer();
    handlers.onStart?.();
    clearEndTimer();
    endTimer = window.setTimeout(() => {
      if (isCurrent()) handlers.onEnd?.();
    }, MAX_PLAYBACK_MS);
  };

  const finish = () => {
    if (!isCurrent()) return;
    clearStartTimer();
    clearEndTimer();
    detachAudioHandlers(sharedAudio);
    setAudioSessionType('auto');
    releaseDuck();
    handlers.onEnd?.();
  };

  const reportError = (reason: KanaAudioError) => {
    if (!isCurrent()) return;
    clearStartTimer();
    clearEndTimer();
    detachAudioHandlers(sharedAudio);
    setAudioSessionType('auto');
    releaseDuck();
    handlers.onError?.(reason);
  };

  const armStartWatchdog = () => {
    clearStartTimer();
    startTimer = window.setTimeout(() => {
      if (!isCurrent() || started) return;
      stopKanaAudio();
      handlers.onError?.('file-error');
    }, START_TIMEOUT_MS);
  };

  const chime = () => {
    if (!isCurrent() || chimed) return;
    chimed = true;
    if (!playFallbackChime(romaji)) {
      reportError('no-voice');
      return;
    }
    markStart();
    handlers.onFallback?.();
    clearEndTimer();
    endTimer = window.setTimeout(() => {
      if (isCurrent()) finish();
    }, CHIME_DURATION_MS);
  };

  const speak = () => {
    if (!isCurrent()) return;
    const synth = getSpeechSynthesis();
    const voice = synth ? pickJapaneseVoice(synth.getVoices()) : null;
    if (!synth || !voice) {
      // 手機首次載入時語音清單常是空的，等 voiceschanged 會讓手勢過期，直接改用提示音。
      chime();
      return;
    }

    // 只在換假名時取消上一句：cancel() 緊接 speak() 會讓手機吞掉新句子。
    if (activeUtterance && activeUtteranceKey !== romaji) {
      try {
        synth.cancel();
      } catch {
        // 忽略
      }
      activeUtterance = null;
    }

    const text = SPOKEN_TEXT[kana] ?? kana;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.voice = voice;
    utterance.rate = text.length === 1 ? 0.7 : 0.78;
    utterance.onstart = () => markStart();
    utterance.onend = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
        activeUtteranceKey = '';
      }
      finish();
    };
    utterance.onerror = (event) => {
      const code = (event as SpeechSynthesisErrorEvent).error;
      if (code === 'interrupted' || code === 'canceled') {
        finish();
        return;
      }
      chime();
    };
    activeUtterance = utterance;
    activeUtteranceKey = romaji;
    synth.speak(utterance);
    armStartWatchdog();
  };

  const audio = getSharedAudio();
  if (!audio) {
    speak();
    return;
  }

  const advanceToSpeech = () => {
    if (advanced || !isCurrent()) return;
    advanced = true;
    detachAudioHandlers(audio);
    speak();
  };

  audio.onplaying = () => markStart();
  audio.onended = () => finish();
  audio.onerror = () => advanceToSpeech();
  audio.pause();

  const src = kanaAudioSrc(romaji);
  if (audio.getAttribute('src') !== src) {
    audio.src = src;
  } else {
    try {
      audio.currentTime = 0;
    } catch {
      // 尚未可 seek 時忽略，play() 仍會從頭播放。
    }
  }

  const played = audio.play();
  if (played) {
    played.catch((error: unknown) => {
      if (!isCurrent()) return;
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        reportError('blocked');
        return;
      }
      advanceToSpeech();
    });
  }
  armStartWatchdog();
}
