/**
 * 站長專屬預覽鎖（PRD 3.5）。
 *
 * 預設完全封鎖：只有 `jli_vocab_rpg_admin_unlocked === "true"` 時才渲染島嶼。
 * 解鎖來源只有兩個：網址 `?rpg_preview=KOUICHI2026` 或通行碼 `JLI-ADMIN-RPG`。
 * 純函式負責判斷，實際寫入由 `applyAdminUnlock`／`lockAdminState` 處理（可注入 storage）。
 */
import {
  VOCAB_RPG_ADMIN_KEY,
  VOCAB_RPG_ADMIN_SAVE_CODE,
  VOCAB_RPG_PREVIEW_CODE,
  VOCAB_RPG_PREVIEW_PARAM,
} from '../../../data/vocabRpg/constants';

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

export function isAdminUnlocked(storedValue: string | null | undefined): boolean {
  return storedValue === 'true';
}

/** 檢查 query string 是否帶有正確的預覽碼（接受有無 `?` 前綴）。 */
export function matchesPreviewQuery(search: string | null | undefined, expected = VOCAB_RPG_PREVIEW_CODE): boolean {
  if (!search) return false;
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  return params.get(VOCAB_RPG_PREVIEW_PARAM) === expected;
}

/** 通行碼比對：忽略前後空白與大小寫。 */
export function matchesAdminCode(input: string | null | undefined): boolean {
  if (!input) return false;
  return input.trim().toUpperCase() === VOCAB_RPG_ADMIN_SAVE_CODE;
}

export interface AdminUnlockResult {
  unlocked: boolean;
  unlockedByQuery: boolean;
  unlockedByCode: boolean;
}

/** 綜合既有存檔、網址參數與輸入通行碼，算出目前是否該顯示島嶼。 */
export function resolveAdminUnlock(input: {
  stored?: string | null;
  search?: string | null;
  code?: string | null;
}): AdminUnlockResult {
  const unlockedByQuery = matchesPreviewQuery(input.search);
  const unlockedByCode = matchesAdminCode(input.code);
  return {
    unlocked: unlockedByQuery || unlockedByCode || isAdminUnlocked(input.stored),
    unlockedByQuery,
    unlockedByCode,
  };
}

/** 解鎖時寫入 localStorage；回傳是否真的寫入成功。 */
export function applyAdminUnlock(
  result: AdminUnlockResult,
  storage: VocabRpgStorageLike | null = getVocabRpgStorage(),
): boolean {
  if (!result.unlocked || !storage) return false;
  if (!result.unlockedByQuery && !result.unlockedByCode && isAdminUnlocked(storage.getItem(VOCAB_RPG_ADMIN_KEY))) {
    return false;
  }
  try {
    storage.setItem(VOCAB_RPG_ADMIN_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}

/** 重新上鎖（站長退出預覽）。 */
export function lockAdminState(storage: VocabRpgStorageLike | null = getVocabRpgStorage()): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(VOCAB_RPG_ADMIN_KEY);
    return true;
  } catch {
    return false;
  }
}

export function readAdminUnlock(storage: VocabRpgStorageLike | null = getVocabRpgStorage()): boolean {
  if (!storage) return false;
  try {
    return isAdminUnlocked(storage.getItem(VOCAB_RPG_ADMIN_KEY));
  } catch {
    return false;
  }
}
