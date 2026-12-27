/**
 * 《ポカポカGO》隱藏成就的獨立存檔（`jli_okinawa_easter_eggs_v1`）。
 *
 * 刻意與 `jli-okinawa`、`jli-progress` 分開：彩蛋成就壞掉也不會影響
 * 既有八關進度、護照章、紀念品與金幣。本檔是唯一接觸 localStorage 的地方之一，
 * 所有函式都能注入記憶體儲存體供單元測試使用。
 */
import { OKINAWA_GRANDMA_ENCOUNTER } from '../../../data/okinawa/travelCasualChats';
import type { OkinawaStorageLike } from './okinawaStorage';

export const OKINAWA_EASTER_EGG_STORAGE_KEY = 'jli_okinawa_easter_eggs_v1';
/** 同一分頁多個 hook 實例的同步事件。 */
export const OKINAWA_EASTER_EGG_UPDATED_EVENT = 'jli-okinawa-easter-eggs-updated';

export type OkinawaEasterEggId = 'pokago-friend' | 'goya-challenger';

export const OKINAWA_EASTER_EGG_IDS: readonly OkinawaEasterEggId[] = ['pokago-friend', 'goya-challenger'];

export interface OkinawaEasterEggState {
  version: 1;
  unlockedIds: OkinawaEasterEggId[];
}

const KNOWN_IDS = new Set<string>(OKINAWA_EASTER_EGG_IDS);

export function createDefaultOkinawaEasterEggState(): OkinawaEasterEggState {
  return { version: 1, unlockedIds: [] };
}

export function isOkinawaEasterEggId(value: unknown): value is OkinawaEasterEggId {
  return typeof value === 'string' && KNOWN_IDS.has(value);
}

/** 壞資料、未知 ID 與重複項目一律回到安全值。 */
export function normalizeOkinawaEasterEggState(raw: unknown): OkinawaEasterEggState {
  if (!raw || typeof raw !== 'object') return createDefaultOkinawaEasterEggState();
  const source = raw as Partial<OkinawaEasterEggState>;
  const unlockedIds = Array.isArray(source.unlockedIds)
    ? [...new Set(source.unlockedIds.filter(isOkinawaEasterEggId))]
    : [];
  return { version: 1, unlockedIds };
}

export function getOkinawaEasterEggBrowserStorage(): OkinawaStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readOkinawaEasterEggState(
  storage: OkinawaStorageLike | null | undefined = getOkinawaEasterEggBrowserStorage(),
): OkinawaEasterEggState {
  if (!storage) return createDefaultOkinawaEasterEggState();
  try {
    const raw = storage.getItem(OKINAWA_EASTER_EGG_STORAGE_KEY);
    if (!raw) return createDefaultOkinawaEasterEggState();
    return normalizeOkinawaEasterEggState(JSON.parse(raw));
  } catch {
    return createDefaultOkinawaEasterEggState();
  }
}

export function writeOkinawaEasterEggState(
  state: OkinawaEasterEggState,
  storage: OkinawaStorageLike | null | undefined = getOkinawaEasterEggBrowserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(OKINAWA_EASTER_EGG_STORAGE_KEY, JSON.stringify(normalizeOkinawaEasterEggState(state)));
    return true;
  } catch {
    return false;
  }
}

/** 解鎖隱藏成就；`newlyUnlocked` 只有第一次為 true，重複呼叫不會破壞存檔。 */
export function unlockOkinawaEasterEgg(
  id: OkinawaEasterEggId,
  storage: OkinawaStorageLike | null | undefined = getOkinawaEasterEggBrowserStorage(),
): { state: OkinawaEasterEggState; newlyUnlocked: boolean } {
  const current = readOkinawaEasterEggState(storage);
  if (current.unlockedIds.includes(id)) return { state: current, newlyUnlocked: false };
  const state = normalizeOkinawaEasterEggState({
    version: 1,
    unlockedIds: [...current.unlockedIds, id],
  });
  writeOkinawaEasterEggState(state, storage);
  return { state, newlyUnlocked: true };
}

/** 資料層與持久化層的成就 ID 必須一致；單元測試會驗證這個契約。 */
export const OKINAWA_GRANDMA_ACHIEVEMENT_ID: OkinawaEasterEggId = 'pokago-friend';

export const OKINAWA_GRANDMA_ACHIEVEMENT = OKINAWA_GRANDMA_ENCOUNTER.achievement;
