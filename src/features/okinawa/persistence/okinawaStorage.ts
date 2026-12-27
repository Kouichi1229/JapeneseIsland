/**
 * `jli-okinawa` 的 LocalStorage 讀寫與正規化。
 *
 * 本檔是沖繩旅行島唯一直接接觸瀏覽器儲存體的模組；不匯入 React。
 * 讀寫失敗（無痕模式、quota、壞資料）一律回退安全值，不拋出例外。
 */

import {
  OKINAWA_LEVELS,
  OKINAWA_PASSPORT_CARD_IDS,
  isOkinawaHandPropId,
  isOkinawaSouvenirId,
} from '../../../data/okinawa';
import type { OkinawaHandPropId, OkinawaLevelId, OkinawaSouvenirId } from '../../../data/okinawa';
import { isOkinawaShavedIceFlavorId } from '../../../data/okinawa/shavedIce';
import { OKINAWA_STORAGE_KEY } from '../constants';
import type { OkinawaSaveState } from '../types';

export interface OkinawaStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const LEVEL_IDS = new Set<string>(OKINAWA_LEVELS.map((level) => level.id));

export function createDefaultOkinawaState(): OkinawaSaveState {
  return {
    version: 1,
    adminUnlocked: false,
    completedLevelIds: [],
    unlockedSouvenirIds: [],
    equippedHandProp: '',
    heldShavedIceId: null,
  };
}

/** 瀏覽器環境才回傳 localStorage（SSR 安全）。 */
export function getOkinawaBrowserStorage(): OkinawaStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 把任何版本的資料正規化；未知 ID 一律丟棄，重複項目去重。 */
export function normalizeOkinawaState(raw: unknown): OkinawaSaveState {
  if (!raw || typeof raw !== 'object') return createDefaultOkinawaState();
  const source = raw as Partial<OkinawaSaveState> & Record<string, unknown>;

  const completedLevelIds = Array.isArray(source.completedLevelIds)
    ? [...new Set(source.completedLevelIds.filter((id): id is OkinawaLevelId => typeof id === 'string' && LEVEL_IDS.has(id)))]
    : [];
  const unlocked = Array.isArray(source.unlockedSouvenirIds)
    ? [...new Set(source.unlockedSouvenirIds.filter((id): id is OkinawaSouvenirId => isOkinawaSouvenirId(id)))]
    : [];

  // 通關必然解鎖對應紀念品；即使存檔碼只帶了通關紀錄也能補回獎勵。
  for (const level of OKINAWA_LEVELS) {
    if (completedLevelIds.includes(level.id) && !unlocked.includes(level.souvenirId)) {
      unlocked.push(level.souvenirId);
    }
  }
  // 改版前已全破的舊存檔，也要補發瀨長島護照紀念卡。
  if (OKINAWA_LEVELS.every((level) => completedLevelIds.includes(level.id))) {
    for (const id of OKINAWA_PASSPORT_CARD_IDS) {
      if (!unlocked.includes(id)) unlocked.push(id);
    }
  }

  const rawProp = source.equippedHandProp;
  const equippedHandProp: OkinawaHandPropId | '' = isOkinawaHandPropId(rawProp) && unlocked.includes(rawProp)
    ? rawProp
    : '';
  // 舊存檔沒有 heldShavedIceId 欄位時一律視為空手；未知口味也回安全值。
  const heldShavedIceId = isOkinawaShavedIceFlavorId(source.heldShavedIceId)
    ? source.heldShavedIceId
    : null;

  return {
    version: 1,
    adminUnlocked: source.adminUnlocked === true,
    completedLevelIds,
    unlockedSouvenirIds: unlocked,
    equippedHandProp,
    heldShavedIceId,
  };
}

export function readOkinawaState(
  storage: OkinawaStorageLike | null | undefined = getOkinawaBrowserStorage(),
): OkinawaSaveState {
  if (!storage) return createDefaultOkinawaState();
  try {
    const raw = storage.getItem(OKINAWA_STORAGE_KEY);
    if (!raw) return createDefaultOkinawaState();
    return normalizeOkinawaState(JSON.parse(raw));
  } catch {
    return createDefaultOkinawaState();
  }
}

/** 寫入存檔；失敗回傳 false，呼叫端仍可沿用記憶體狀態。 */
export function writeOkinawaState(
  state: OkinawaSaveState,
  storage: OkinawaStorageLike | null | undefined = getOkinawaBrowserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(OKINAWA_STORAGE_KEY, JSON.stringify(normalizeOkinawaState(state)));
    return true;
  } catch {
    return false;
  }
}
