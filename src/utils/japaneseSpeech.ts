import { playDangoChime } from './soundEffects';

export interface JapaneseSpeechHandlers {
  onStart?: () => void;
  onEnd?: () => void;
  /** 瀏覽器沒有日語語音時，已改用提示音代替。 */
  onFallback?: () => void;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;

function getSynth(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  return window.speechSynthesis;
}

function pickJapaneseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const japanese = voices.filter((voice) => voice.lang.toLowerCase().startsWith('ja'));
  return japanese.find((voice) => /nanami|kyoko|o-ren|google|natural|premium|enhanced/i.test(voice.name))
    ?? japanese[0]
    ?? null;
}

export function stopJapaneseSpeech() {
  const synth = getSynth();
  if (!synth) return;
  try {
    synth.cancel();
  } catch {
    // 部分瀏覽器在尚未啟動時 cancel 會丟錯，忽略即可。
  }
  activeUtterance = null;
}

/**
 * 朗讀一句日文。必須在使用者點擊事件中同步呼叫，iOS Safari 才會放行。
 * 沒有日語語音時退回清脆提示音，避免按鈕看起來沒有反應。
 */
export function speakJapanese(text: string, handlers: JapaneseSpeechHandlers = {}) {
  if (typeof window === 'undefined' || !text.trim()) return;
  const synth = getSynth();
  if (!synth) {
    playDangoChime();
    handlers.onFallback?.();
    return;
  }

  stopJapaneseSpeech();
  const voice = pickJapaneseVoice(synth.getVoices());
  if (!voice) {
    playDangoChime();
    handlers.onFallback?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text.replace(/[（(]\s*[　\s]*[）)]/g, '').replace(/　/g, ' '));
  utterance.lang = 'ja-JP';
  utterance.voice = voice;
  utterance.rate = 0.86;
  utterance.pitch = 1;
  utterance.onstart = () => handlers.onStart?.();
  utterance.onend = () => {
    if (activeUtterance === utterance) activeUtterance = null;
    handlers.onEnd?.();
  };
  utterance.onerror = (event) => {
    if (activeUtterance === utterance) activeUtterance = null;
    const code = (event as SpeechSynthesisErrorEvent).error;
    if (code !== 'interrupted' && code !== 'canceled') {
      playDangoChime();
      handlers.onFallback?.();
    }
    handlers.onEnd?.();
  };
  activeUtterance = utterance;
  synth.speak(utterance);
}
