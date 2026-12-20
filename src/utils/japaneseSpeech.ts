import { playDangoChime, resumeAudioAfterSpeech } from './soundEffects';

export interface JapaneseSpeechHandlers {
  onStart?: () => void;
  onEnd?: () => void;
  /** 瀏覽器沒有日語語音時，已改用提示音代替。 */
  onFallback?: () => void;
}

export interface JapaneseSpeechOptions {
  /** 預設 true。呼叫端若已在 debounce 前取消殘留佇列，可設 false 避免同一輪重複 cancel。 */
  cancel?: boolean;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;
let safetyTimer: number | null = null;

function clearSafetyTimer() {
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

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

export function stopJapaneseSpeech(recover = true) {
  clearSafetyTimer();
  const synth = getSynth();
  if (!synth) return;
  const hadActive = activeUtterance !== null;
  try {
    synth.cancel();
  } catch {
    // 部分瀏覽器在尚未啟動時 cancel 會丟錯，忽略即可。
  }
  activeUtterance = null;
  if (hadActive && recover) resumeAudioAfterSpeech();
}

/**
 * 朗讀一句日文。必須在使用者點擊事件中同步呼叫，iOS Safari 才會放行。
 * 沒有日語語音時退回清脆提示音，避免按鈕看起來沒有反應。
 *
 * 歌牌道場等會連續換句的場景，可先呼叫 cancelJapaneseSpeech()，待 debounce
 * 結束後再以 { cancel: false } 呼叫本函式，避免 iOS 因 cancel()/speak() 同 tick
 * 連續觸發而吞掉新句子。
 */
export function speakJapanese(
  text: string,
  handlers: JapaneseSpeechHandlers = {},
  options: JapaneseSpeechOptions = {},
) {
  if (typeof window === 'undefined' || !text.trim()) return;
  const synth = getSynth();
  if (!synth) {
    playDangoChime();
    handlers.onFallback?.();
    return;
  }

  clearSafetyTimer();
  if (options.cancel !== false) stopJapaneseSpeech(false);
  const voice = pickJapaneseVoice(synth.getVoices());
  if (!voice) {
    playDangoChime();
    resumeAudioAfterSpeech();
    handlers.onFallback?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text.replace(/[（(]\s*[　\s]*[）)]/g, '').replace(/　/g, ' '));
  utterance.lang = 'ja-JP';
  utterance.voice = voice;
  utterance.rate = 0.86;
  utterance.pitch = 1;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearSafetyTimer();
    if (activeUtterance === utterance) activeUtterance = null;
    // iOS Safari 會把 speechSynthesis 結束後仍佔用的音訊 session 交還得很慢，
    // 立即復原一次，再於下一輪事件迴圈補一次，確保 BGM 與點擊音效都回來。
    resumeAudioAfterSpeech();
    window.setTimeout(resumeAudioAfterSpeech, 120);
    handlers.onEnd?.();
  };

  utterance.onstart = () => handlers.onStart?.();
  utterance.onend = () => {
    // 舊句在 cancel 後仍可能補發 onend，不可讓它清掉新句的安全計時器。
    if (activeUtterance !== utterance) return;
    finish();
  };
  utterance.onerror = (event) => {
    // 已被下一句取代時不再處理，避免舊句的 cancel 事件中斷新句的回復流程。
    if (activeUtterance !== utterance) return;
    const code = (event as SpeechSynthesisErrorEvent).error;
    if (code !== 'interrupted' && code !== 'canceled') {
      playDangoChime();
      handlers.onFallback?.();
    }
    finish();
  };
  activeUtterance = utterance;

  // iOS Safari 偶爾漏觸發 onend；安全檢查固定落在 2500ms～4000ms，
  // 語音真的結束就主動復原 AudioContext 與原本開啟的 BGM。
  const estimatedMs = Math.min(4000, Math.max(2500, text.length * 170));
  const check = (delay: number) => {
    safetyTimer = window.setTimeout(() => {
      safetyTimer = null;
      if (typeof window === 'undefined') return;
      if (window.speechSynthesis?.speaking) {
        check(700);
        return;
      }
      finish();
    }, delay);
  };
  check(estimatedMs);

  synth.speak(utterance);
}
