import { CULTURE_SCHEMA_VERSION, CULTURE_STORAGE_KEY } from "../constants";
import type { CultureProgress } from "../types";
import { createDefaultCultureProgress, migrateCultureProgress } from "./cultureMigration";

export interface CultureStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface LoadResult {
  progress: CultureProgress;
  diagnostics: string[];
}

export { createDefaultCultureProgress };

/**
 * 讀取文化進度。無資料、壞 JSON、未知版本都會回退安全預設值並回傳診斷字串，
 * 不得覆寫或刪除既有 passport（`jli-progress`）資料。
 */
export function loadCultureProgress(
  storage: CultureStorageLike | null | undefined,
  key: string = CULTURE_STORAGE_KEY,
): LoadResult {
  if (!storage) return { progress: createDefaultCultureProgress(), diagnostics: ["no-storage"] };
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    return { progress: createDefaultCultureProgress(), diagnostics: ["read-failed"] };
  }
  if (!raw) return { progress: createDefaultCultureProgress(), diagnostics: ["empty"] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { progress: createDefaultCultureProgress(), diagnostics: ["bad-json"] };
  }
  return migrateCultureProgress(parsed);
}

/** 寫入文化進度；失敗（例如 quota）回傳 false，不拋出例外。 */
export function saveCultureProgress(
  storage: CultureStorageLike | null | undefined,
  progress: CultureProgress,
  key: string = CULTURE_STORAGE_KEY,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify({ ...progress, schemaVersion: CULTURE_SCHEMA_VERSION }));
    return true;
  } catch {
    return false;
  }
}

/** 瀏覽器環境才回傳 localStorage，供 hook 在 effect 內使用（SSR 安全）。 */
export function getBrowserStorage(): CultureStorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
