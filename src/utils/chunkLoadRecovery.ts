/**
 * 部署更新的自動重整保護。
 *
 * Next.js 改版後，還開著舊版頁面的玩家會在切換頁面時抓到已不存在的 JS chunk，
 * 瀏覽器丟出 `ChunkLoadError`。本模組判斷錯誤是否屬於這類載入失敗，並用
 * `sessionStorage` 記錄「已自動重整一次」，避免無限重整迴圈。
 */

export const CHUNK_RELOAD_STORAGE_KEY = 'jli-chunk-reload-at';

/** 兩次自動重整的最小間隔：迴圈保護窗（毫秒）。 */
export const CHUNK_RELOAD_COOLDOWN_MS = 30_000;

export type ChunkReloadStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type ErrorLike = { name?: unknown; message?: unknown; stack?: unknown };

function readField(error: unknown, field: keyof ErrorLike): string {
  if (!error || typeof error !== 'object') return '';
  const value = (error as ErrorLike)[field];
  return typeof value === 'string' ? value : '';
}

/**
 * 是否為「新版部署導致舊 chunk 失效」。
 * 涵蓋 webpack 的 `ChunkLoadError`、Vite／Next 的動態 import 失敗，以及
 * 瀏覽器原生的 `Loading chunk ... failed`、`Importing a module script failed`。
 */
export function isChunkLoadError(error: unknown): boolean {
  const name = readField(error, 'name');
  const message = readField(error, 'message');
  const stack = readField(error, 'stack');
  const haystack = `${name} ${message} ${stack}`;
  return /ChunkLoadError/.test(haystack)
    || /Loading chunk [\w.\-/[\]]+ failed/i.test(haystack)
    || /Loading CSS chunk/i.test(haystack)
    || /Failed to fetch dynamically imported module/i.test(haystack)
    || /Importing a module script failed/i.test(haystack)
    || /error loading dynamically imported module/i.test(haystack);
}

/** 冷卻窗內已重整過就回傳 false，避免無限重整。 */
export function shouldAutoReload(storage: ChunkReloadStorage, now: number = Date.now()): boolean {
  try {
    const previous = Number(storage.getItem(CHUNK_RELOAD_STORAGE_KEY));
    if (Number.isFinite(previous) && previous > 0 && now - previous < CHUNK_RELOAD_COOLDOWN_MS) return false;
    storage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
    return true;
  } catch {
    // sessionStorage 被瀏覽器封鎖（無痕或隱私模式）時，至少重整一次也比卡住好。
    return true;
  }
}

/** 頁面穩定載入後清除旗標，讓下一次改版仍能自動重整。 */
export function clearAutoReloadFlag(storage: ChunkReloadStorage): void {
  try {
    storage.removeItem(CHUNK_RELOAD_STORAGE_KEY);
  } catch {
    // 忽略無法存取 storage 的環境。
  }
}
