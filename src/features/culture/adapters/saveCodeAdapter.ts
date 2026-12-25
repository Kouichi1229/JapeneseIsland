/**
 * 讓 `JLI1-` 存檔碼也能帶上文化探索進度（章節與測驗）。
 *
 * 文化進度仍以獨立 key `jli-culture-progress` 為準；匯出時暫時附在進度物件上，
 * 匯入時再拆回獨立 key，因此 `jli-progress` 的結構完全不變。
 * 舊存檔碼沒有 `culture` 欄位時回傳 `null`，代表維持本機既有資料不覆蓋。
 */

import {
  getBrowserStorage,
  loadCultureProgress,
  saveCultureProgress,
  type CultureStorageLike,
} from '../persistence/cultureStorage';
import { migrateCultureProgress } from '../persistence/cultureMigration';
import type { CultureProgress } from '../types';

export const CULTURE_UPDATED_EVENT = 'jli-culture-progress-updated';

export interface CultureSavePayload {
  culture?: CultureProgress;
}

/** 匯出用：把目前文化進度附加到任意進度物件上。 */
export function attachCultureState<T extends object>(
  payload: T,
  storage: CultureStorageLike | null | undefined = getBrowserStorage(),
): T & { culture: CultureProgress } {
  return { ...payload, culture: loadCultureProgress(storage).progress };
}

/**
 * 匯入用：把 `culture` 欄位從進度資料中拆出來；其餘欄位原封不動。
 * 欄位存在但格式異常時，一律經 `cultureMigration` 回到安全預設值。
 */
export function splitCultureState(
  parsed: unknown,
): { rest: Record<string, unknown>; culture: CultureProgress | null } {
  if (!parsed || typeof parsed !== 'object') return { rest: {}, culture: null };
  const { culture, ...rest } = parsed as Record<string, unknown>;
  return {
    rest,
    culture: culture === undefined ? null : migrateCultureProgress(culture).progress,
  };
}

/** 匯入後寫回獨立 key，並通知已掛載的文化島畫面重新載入。 */
export function writeCultureState(
  progress: CultureProgress,
  storage: CultureStorageLike | null | undefined = getBrowserStorage(),
): boolean {
  if (!saveCultureProgress(storage, progress)) return false;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CULTURE_UPDATED_EVENT));
  }
  return true;
}
