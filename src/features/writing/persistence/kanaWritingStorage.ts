/**
 * 假名字帖練習紀錄（`jli-kana-writing-done`）的讀寫。
 *
 * 只保存「已蓋章」的 `script:kana` 字串陣列，格式與既有存檔相同；
 * 壞資料一律視為空清單，不影響練習功能。
 */

export const KANA_WRITING_STORAGE_KEY = 'jli-kana-writing-done';

export interface KanaWritingStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function getKanaWritingBrowserStorage(): KanaWritingStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readKanaWritingDone(
  storage: KanaWritingStorageLike | null | undefined = getKanaWritingBrowserStorage(),
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(KANA_WRITING_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

/** 新增一筆蓋章紀錄（冪等）；回傳寫入後的最新清單。 */
export function addKanaWritingDone(
  doneKey: string,
  storage: KanaWritingStorageLike | null | undefined = getKanaWritingBrowserStorage(),
): string[] {
  const current = readKanaWritingDone(storage);
  if (!doneKey || current.includes(doneKey)) return current;
  const next = [...current, doneKey];
  if (storage) {
    try {
      storage.setItem(KANA_WRITING_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* 無痕模式可能無法寫入，忽略即可。 */
    }
  }
  return next;
}
