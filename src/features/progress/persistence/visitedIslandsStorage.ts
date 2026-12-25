/**
 * 島嶼造訪紀錄 `jli-visited-islands` 的讀寫。
 *
 * 首頁、島嶼內頁與進度頁原本各自解析同一份 key，現在統一由這裡處理；
 * 只保存島嶼 ID 字串陣列，格式與既有存檔完全相同。
 */

export const VISITED_ISLANDS_STORAGE_KEY = 'jli-visited-islands';

export interface VisitedIslandsStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function getVisitedIslandsBrowserStorage(): VisitedIslandsStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 把任意解析結果收斂成合法 ID 陣列（去重、只留字串）。 */
export function normalizeVisitedIslandIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === 'string'))];
}

export function readVisitedIslandIds(
  storage: VisitedIslandsStorageLike | null | undefined = getVisitedIslandsBrowserStorage(),
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(VISITED_ISLANDS_STORAGE_KEY);
    return raw ? normalizeVisitedIslandIds(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

/** 記錄一次造訪；已造訪過時不重寫存檔，回傳最新清單。 */
export function markIslandVisited(
  islandId: string,
  storage: VisitedIslandsStorageLike | null | undefined = getVisitedIslandsBrowserStorage(),
): string[] {
  const current = readVisitedIslandIds(storage);
  if (!islandId || current.includes(islandId)) return current;
  const next = [...current, islandId];
  if (storage) {
    try {
      storage.setItem(VISITED_ISLANDS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* 私密瀏覽模式可能無法寫入，造訪紀錄僅在本次瀏覽有效 */
    }
  }
  return next;
}
