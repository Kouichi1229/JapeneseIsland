/**
 * `jli-progress` 與相關附屬存檔的 LocalStorage 讀寫。
 *
 * 本檔是唯一直接接觸瀏覽器儲存體的進度模組；不匯入 React。
 * 所有函式都接受可注入的 storage，方便測試；未提供時使用瀏覽器 localStorage。
 * 讀寫失敗（無痕模式、quota、壞資料）一律回退安全值，不拋出例外。
 */

import { SECRET_ISLAND_STORAGE_KEY } from '../../../utils/canalIsland';
import type { CharacterAppearance, UserProgress } from '../../../types';
import {
  DAILY_TREASURE_STORAGE_PREFIX,
  DEV_SNAPSHOT_STORAGE_KEY,
  LEGACY_CHARACTER_STORAGE_KEY,
  PROGRESS_STORAGE_KEY,
  YATAI_FOOD_IDS,
  YATAI_TASTING_STORAGE_KEY,
} from '../constants';
import { mergeAppearance, normalizeProgress, parseDevSnapshot, type DevSnapshot } from './progressMigration';

/** localStorage 的最小介面；每日尋寶需要列舉 key 以清理過期日期。 */
export interface ProgressStorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** 瀏覽器環境才回傳 localStorage（SSR 安全）。 */
export function getBrowserStorage(): ProgressStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * 讀取主進度。優先 `jli-progress`；只有該 key 不存在時才回退舊版 `jli-character`
 * 的角色外觀，壞 JSON 或讀取失敗一律回傳 null 讓呼叫端沿用記憶體狀態。
 */
export function readStoredProgress(
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): UserProgress | null {
  if (!storage) return null;
  try {
    const stored = storage.getItem(PROGRESS_STORAGE_KEY);
    const legacyAppearance = storage.getItem(LEGACY_CHARACTER_STORAGE_KEY);
    if (stored) return normalizeProgress(JSON.parse(stored) as Partial<UserProgress>);
    if (legacyAppearance) {
      return normalizeProgress({ appearance: mergeAppearance(JSON.parse(legacyAppearance) as Partial<CharacterAppearance>) });
    }
  } catch {
    /* fallback to clean local progress state */
  }
  return null;
}

/** 寫入主進度，並同步舊版 `jli-character` 外觀 key；失敗回傳 false。 */
export function writeStoredProgress(
  progress: UserProgress,
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    storage.setItem(LEGACY_CHARACTER_STORAGE_KEY, JSON.stringify(progress.appearance));
    return true;
  } catch {
    return false;
  }
}

/** 讀取站長測試模式的存檔快照；不存在或格式錯誤回傳 null。 */
export function readDevSnapshot(
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): DevSnapshot | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(DEV_SNAPSHOT_STORAGE_KEY);
    if (!raw) return null;
    return parseDevSnapshot(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function hasDevSnapshot(
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): boolean {
  if (!storage) return false;
  try {
    return Boolean(storage.getItem(DEV_SNAPSHOT_STORAGE_KEY));
  } catch {
    return false;
  }
}

/** 只在尚無快照時寫入，重複輸入密技不會把測試存檔蓋成還原點。 */
export function writeDevSnapshotIfAbsent(
  snapshot: DevSnapshot,
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): boolean {
  if (!storage) return false;
  try {
    if (storage.getItem(DEV_SNAPSHOT_STORAGE_KEY)) return false;
    storage.setItem(DEV_SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearDevSnapshot(
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(DEV_SNAPSHOT_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/** 讀取祕境通行證狀態；沒有值時回傳 null。 */
export function readSecretIslandState(
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(SECRET_ISLAND_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** 還原祕境通行證狀態；傳 null 代表移除。 */
export function writeSecretIslandState(
  value: string | null,
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): void {
  if (!storage) return;
  try {
    if (value === null) storage.removeItem(SECRET_ISLAND_STORAGE_KEY);
    else storage.setItem(SECRET_ISLAND_STORAGE_KEY, value);
  } catch {
    /* ignore quota errors */
  }
}

/**
 * 讀取指定日期的每日尋寶紀錄，並順手清掉更早日期的 key。
 * 同一天重新整理不會重複刷取，隔日光點自動重新生成。
 */
export function readTreasureIds(
  date: string,
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): string[] {
  if (!storage || !date) return [];
  try {
    for (let index = storage.length - 1; index >= 0; index -= 1) {
      const key = storage.key(index);
      if (!key || !key.startsWith(DAILY_TREASURE_STORAGE_PREFIX)) continue;
      const storedDate = key.slice(DAILY_TREASURE_STORAGE_PREFIX.length);
      if (storedDate !== date && storedDate < date) storage.removeItem(key);
    }
    const raw = storage.getItem(`${DAILY_TREASURE_STORAGE_PREFIX}${date}`);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function writeTreasureIds(
  date: string,
  ids: string[],
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): void {
  if (!storage || !date) return;
  try {
    storage.setItem(`${DAILY_TREASURE_STORAGE_PREFIX}${date}`, JSON.stringify(ids));
  } catch {
    /* ignore quota errors */
  }
}

/** 讀取屋台試吃清單；未知食物 ID 會被丟棄，重複項目會去重。 */
export function readYataiTastings(
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(YATAI_TASTING_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && (YATAI_FOOD_IDS as readonly string[]).includes(id)))];
  } catch {
    return [];
  }
}

export function writeYataiTastings(
  ids: string[],
  storage: ProgressStorageLike | null | undefined = getBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(YATAI_TASTING_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* ignore quota errors */
  }
}
