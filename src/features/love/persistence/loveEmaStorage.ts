/**
 * 結緣神社「素雅白木繪馬」願望的獨立存檔模組。
 *
 * 使用全新的 key `jli_love_shrine_emas_v1`，與既有 `jli-love-island`、
 * `jli-love-player-profile` 等存檔完全分離；壞 JSON、無痕模式與 quota
 * 錯誤一律回退安全值，絕不讓元件的 localStorage 直接暴露在 UI 層。
 */
import { LOVE_EMA_MAX_LENGTH, LOVE_EMA_WALL_CAPACITY } from '../../../data/love/ema';

export const LOVE_EMA_STORAGE_KEY = 'jli_love_shrine_emas_v1';

export type LoveEmaWish = {
  id: string;
  text: string;
  createdAt: number;
};

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function resolveStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage;
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function sanitizeLoveEmaText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, LOVE_EMA_MAX_LENGTH);
}

/** 把任意來源的資料正規化成安全願望清單：忽略壞欄位，只保留最新 N 面。 */
export function normalizeLoveEmaWishes(value: unknown): LoveEmaWish[] {
  if (!Array.isArray(value)) return [];
  const wishes: LoveEmaWish[] = [];
  value.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') return;
    const record = entry as { id?: unknown; text?: unknown; createdAt?: unknown };
    const text = sanitizeLoveEmaText(record.text);
    if (!text) return;
    const createdAt = Number(record.createdAt);
    wishes.push({
      id: typeof record.id === 'string' && record.id ? record.id : `ema-${index}`,
      text,
      createdAt: Number.isFinite(createdAt) ? createdAt : 0,
    });
  });
  return wishes.slice(-LOVE_EMA_WALL_CAPACITY);
}

export function readLoveEmaWishes(storage?: StorageLike): LoveEmaWish[] {
  const target = resolveStorage(storage);
  if (!target) return [];
  try {
    const raw = target.getItem(LOVE_EMA_STORAGE_KEY);
    if (!raw) return [];
    return normalizeLoveEmaWishes(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeLoveEmaWishes(wishes: LoveEmaWish[], storage?: StorageLike): LoveEmaWish[] {
  const safe = normalizeLoveEmaWishes(wishes);
  const target = resolveStorage(storage);
  if (target) {
    try {
      target.setItem(LOVE_EMA_STORAGE_KEY, JSON.stringify(safe));
    } catch {
      // quota 已滿或無痕模式：記憶體中的願望仍會顯示，只是不落地。
    }
  }
  return safe;
}

/** 新增一面繪馬；文字空白或架面已滿時回傳原本的清單。 */
export function addLoveEmaWish(
  text: string,
  storage?: StorageLike,
  now: number = Date.now(),
): LoveEmaWish[] {
  const safeText = sanitizeLoveEmaText(text);
  const current = readLoveEmaWishes(storage);
  if (!safeText || current.length >= LOVE_EMA_WALL_CAPACITY) return current;
  const next = [...current, { id: `ema-${now}-${current.length}`, text: safeText, createdAt: now }];
  return writeLoveEmaWishes(next, storage);
}
