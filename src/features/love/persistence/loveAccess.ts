/**
 * 戀愛心動島站長碼解鎖。
 *
 * 這是獨立於主存檔之外的開發者旗標：一般玩家完全看不到這座島，
 * 只有輸入站長碼（或網址帶 ?unlock=LOVE2026）才會寫入 localStorage。
 */

export const LOVE_ISLAND_ID = 'love-island';
export const LOVE_ACCESS_CODE = 'LOVE2026';
export const LOVE_UNLOCK_STORAGE_KEY = 'jli_dev_love_island';

export type LoveStorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function resolveStorage(storage?: LoveStorageLike | null): LoveStorageLike | null {
  if (storage !== undefined) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 站長碼比對：忽略前後空白與大小寫，避免手機自動選字造成誤判。 */
export function isLoveAccessCode(value: string): boolean {
  return value.trim().toUpperCase() === LOVE_ACCESS_CODE;
}

/** 解析 ?unlock=LOVE2026（也接受 #unlock=... 與小寫）。 */
export function parseLoveUnlockParam(search: string): boolean {
  if (!search) return false;
  try {
    const params = new URLSearchParams(search.startsWith('?') || search.startsWith('#') ? search.slice(1) : search);
    return isLoveAccessCode(params.get('unlock') ?? '');
  } catch {
    return false;
  }
}

export function readLoveIslandUnlocked(storage?: LoveStorageLike | null): boolean {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    const value = target.getItem(LOVE_UNLOCK_STORAGE_KEY);
    return value === 'true' || value === '1';
  } catch {
    return false;
  }
}

export function writeLoveIslandUnlocked(storage?: LoveStorageLike | null): boolean {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    target.setItem(LOVE_UNLOCK_STORAGE_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}

export function clearLoveIslandUnlocked(storage?: LoveStorageLike | null): void {
  const target = resolveStorage(storage);
  if (!target) return;
  try {
    target.removeItem(LOVE_UNLOCK_STORAGE_KEY);
  } catch {
    /* ignore quota / private mode errors */
  }
}

/** 驗證站長碼；成功時立刻寫入解鎖旗標。 */
export function tryUnlockLoveIsland(code: string, storage?: LoveStorageLike | null): boolean {
  if (!isLoveAccessCode(code)) return false;
  writeLoveIslandUnlocked(storage);
  return true;
}
