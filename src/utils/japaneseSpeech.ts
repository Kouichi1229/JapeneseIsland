import { playDangoChime, resumeAudioAfterSpeech } from './soundEffects';
import { getSpeechSynthesis, wakeSpeechSynthesis } from '../features/audio/speech/speechEngine';
import { releaseSpeechFocus, requestSpeechFocus } from '../features/audio/context/audioSession';

export interface JapaneseSpeechHandlers {
  onStart?: () => void;
  onEnd?: () => void;
  /** 語音合成完全無法播放時，已改用提示音代替。 */
  onFallback?: () => void;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;
let safetyTimer: number | null = null;
let speechFocusHeld = false;

function releaseFocus() {
  if (!speechFocusHeld) return;
  speechFocusHeld = false;
  releaseSpeechFocus();
}

function clearSafetyTimer() {
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer);
    safetyTimer = null;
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
  const synth = getSpeechSynthesis();
  if (!synth) {
    activeUtterance = null;
    releaseFocus();
    return;
  }
  const hadActive = activeUtterance !== null;
  try {
    synth.cancel();
  } catch {
    // 部分瀏覽器在尚未啟動時 cancel 會丟錯，忽略即可。
  }
  activeUtterance = null;
  releaseFocus();
  if (hadActive && recover) resumeAudioAfterSpeech();
}

/**
 * 朗讀一句日文。必須在使用者點擊事件中同步呼叫，iOS Safari 才會放行。
 * 手機首次載入時 `getVoices()` 常回傳空陣列；此時不指定 voice，仍以 `lang = 'ja-JP'`
 * 直接 `speak()`，絕不可因為找不到語音物件就提前 return。
 */
export function speakJapanese(text: string, handlers: JapaneseSpeechHandlers = {}) {
  if (typeof window === 'undefined') return;
  const spoken = text.trim();
  if (!spoken) return;

  const synth = getSpeechSynthesis();
  if (!synth) {
    playDangoChime();
    handlers.onFallback?.();
    return;
  }

  clearSafetyTimer();

  // 只有真的有上一句時才 cancel()：在空佇列上 cancel() 緊接 speak()，
  // 部分手機瀏覽器（iOS Safari／Android Chrome）會把新句一起吞掉。
  if (activeUtterance) {
    try {
      synth.cancel();
    } catch {
      // 部分瀏覽器在尚未啟動時 cancel 會丟錯，忽略即可。
    }
    activeUtterance = null;
  }

  // 以下全部保持同步：交還 BGM 音訊焦點、喚醒引擎與 speak() 都必須在同一個手勢內完成。
  speechFocusHeld = true;
  requestSpeechFocus();
  wakeSpeechSynthesis(synth);

  const utterance = new SpeechSynthesisUtterance(spoken.replace(/[（(]\s*[　\s]*[）)]/g, '').replace(/　/g, ' '));
  utterance.lang = 'ja-JP';
  const voice = pickJapaneseVoice(synth.getVoices());
  if (voice) utterance.voice = voice;
  utterance.rate = 0.86;
  utterance.pitch = 1;

  let finished = false;
  let started = false;
  let startTimer: number | null = null;

  const clearStartTimer = () => {
    if (startTimer !== null) {
      window.clearTimeout(startTimer);
      startTimer = null;
    }
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    clearSafetyTimer();
    clearStartTimer();
    if (activeUtterance === utterance) activeUtterance = null;
    releaseFocus();
    // iOS Safari 會把 speechSynthesis 結束後仍佔用的音訊 session 交還得很慢，
    // 立即復原一次，再於下一輪事件迴圈補一次，確保 BGM 與點擊音效都回來。
    resumeAudioAfterSpeech();
    window.setTimeout(resumeAudioAfterSpeech, 120);
    handlers.onEnd?.();
  };

  const fallback = () => {
    playDangoChime();
    handlers.onFallback?.();
  };

  utterance.onstart = () => {
    started = true;
    clearStartTimer();
    handlers.onStart?.();
  };
  utterance.onend = () => {
    // 舊句在 cancel 後仍可能補發 onend，不可讓它清掉新句的安全計時器。
    if (activeUtterance !== utterance) return;
    finish();
  };
  utterance.onerror = (event) => {
    // 已被下一句取代時不再處理，避免舊句的 cancel 事件中斷新句的回復流程。
    if (activeUtterance !== utterance) return;
    const code = (event as SpeechSynthesisErrorEvent).error;
    if (code !== 'interrupted' && code !== 'canceled') fallback();
    finish();
  };
  activeUtterance = utterance;

  // 手機語音包尚未載入時 speak() 可能靜默失敗；1.2 秒內沒有 onstart 就改用提示音，
  // 保證四個屋台的「發音」按鈕一定有聲音回饋。
  startTimer = window.setTimeout(() => {
    startTimer = null;
    if (finished || started) return;
    fallback();
    finish();
  }, 1200);

  // iOS Safari 偶爾漏觸發 onend，或把引擎留在 paused；安全檢查會先 resume()
  // 喚醒引擎，確認真的沒有 speaking／pending 才收尾，避免語音卡死後整個音訊系統無聲。
  const estimatedMs = Math.min(4000, Math.max(2500, spoken.length * 170));
  const check = (delay: number) => {
    safetyTimer = window.setTimeout(() => {
      safetyTimer = null;
      if (typeof window === 'undefined') return;
      const liveSynth = getSpeechSynthesis();
      if (!liveSynth) {
        finish();
        return;
      }
      if (liveSynth.speaking) {
        check(700);
        return;
      }
      wakeSpeechSynthesis(liveSynth);
      if (liveSynth.pending) {
        check(700);
        return;
      }
      finish();
    }, delay);
  };
  check(estimatedMs);

  try {
    synth.speak(utterance);
  } catch {
    fallback();
    finish();
    return;
  }
  // 部分 Android Chrome 在 speak() 後才進入 paused，補一次 resume() 可立即出聲。
  wakeSpeechSynthesis(synth);
}
