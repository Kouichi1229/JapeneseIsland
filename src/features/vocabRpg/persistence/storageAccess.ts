/**
 * 單字冒險島的儲存體存取（可注入記憶體儲存體供測試使用）。
 *
 * 瀏覽器端預設 `window.localStorage`；無痕模式或嚴格 CSP 取不到時回傳 null，
 * 由各讀寫函式自行回退安全預設值。
 */

export interface VocabRpgStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function getVocabRpgStorage(): VocabRpgStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
