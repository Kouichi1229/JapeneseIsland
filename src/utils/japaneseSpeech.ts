import { playDangoChime, resumeAudioAfterSpeech } from './soundEffects';

export interface JapaneseSpeechHandlers {
  onStart?: () => void;
  onEnd?: () => void;
  /** 瀏覽器沒有日語語音時，已改用提示音代替。 */
  onFallback?: () => void;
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

/** 手機語音引擎偶爾會停在 paused／pending；resume() 是把它喚醒的最小手段。 */
function wakeSynth(synth: SpeechSynthesis) {
  try {
    synth.resume();
  } catch {
    // 舊版瀏覽器不支援 resume 時忽略，下一次朗讀會再嘗試。
  }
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
 * 手機端語音引擎一旦被上一句卡住，新句會永遠排在 pending 而不出聲；
 * 因此每次 speak() 前都強制 cancel() 清空佇列，並以 resume() 喚醒引擎。
 */
export function speakJapanese(text: string, handlers: JapaneseSpeechHandlers = {}) {
  if (typeof window === 'undefined' || !text.trim()) return;
  const synth = getSynth();
  if (!synth) {
    playDangoChime();
    handlers.onFallback?.();
    return;
  }

  clearSafetyTimer();
  try {
    synth.cancel();
  } catch {
    // 部分瀏覽器在尚未啟動時 cancel 會丟錯，忽略即可。
  }
  activeUtterance = null;
  wakeSynth(synth);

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

  // iOS Safari 偶爾漏觸發 onend，或把引擎留在 paused；安全檢查會先 resume()
  // 喚醒引擎，確認真的沒有 speaking／pending 才收尾，避免語音卡死後整個音訊系統無聲。
  const estimatedMs = Math.min(4000, Math.max(2500, text.length * 170));
  const check = (delay: number) => {
    safetyTimer = window.setTimeout(() => {
      safetyTimer = null;
      if (typeof window === 'undefined') return;
      const liveSynth = getSynth();
      if (!liveSynth) {
        finish();
        return;
      }
      if (liveSynth.speaking) {
        check(700);
        return;
      }
      wakeSynth(liveSynth);
      if (liveSynth.pending) {
        check(700);
        return;
      }
      finish();
    }, delay);
  };
  check(estimatedMs);

  synth.speak(utterance);
  // 部分 Android Chrome 在 speak() 後才進入 paused，補一次 resume() 可立即出聲。
  wakeSynth(synth);
}
