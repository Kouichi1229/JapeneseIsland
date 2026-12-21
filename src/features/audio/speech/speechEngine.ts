/**
 * 語音合成（speechSynthesis）共用存取。
 *
 * `japaneseSpeech.ts` 與 `kanaAudio.ts` 都需要「取得引擎」與「喚醒引擎」，
 * 但兩者的語音挑選規則不同（一個偏好自然語音、一個只認 ja-JP），
 * 因此只抽出完全相同的部分，避免改變任何朗讀行為。
 */

/** 瀏覽器不支援或非瀏覽器環境時回傳 null。 */
export function getSpeechSynthesis(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  return window.speechSynthesis;
}

/** 手機語音引擎偶爾會停在 paused／pending；resume() 是把它喚醒的最小手段。 */
export function wakeSpeechSynthesis(synth: SpeechSynthesis): void {
  try {
    synth.resume();
  } catch {
    // 舊版瀏覽器不支援 resume 時忽略，下一次朗讀會再嘗試。
  }
}
