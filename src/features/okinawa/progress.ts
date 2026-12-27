/**
 * 沖繩旅行島的純狀態轉換。可在 Node 測試，不碰 localStorage 或 React。
 */

import {
  OKINAWA_LEVELS,
  OKINAWA_PASSPORT_CARD_IDS,
  findOkinawaLevel,
  type OkinawaHandPropId,
  type OkinawaLevelId,
  type OkinawaSouvenirId,
} from '../../data/okinawa';
import type { OkinawaShavedIceFlavorId } from '../../data/okinawa/shavedIce';
import { holdShavedIce } from './engine/shavedIcePurchase';
import type { OkinawaSaveState } from './types';

export interface LevelClearResult {
  state: OkinawaSaveState;
  /** 第一次通關才回傳紀念品 ID；重複挑戰回傳 null。 */
  newlyUnlocked: OkinawaSouvenirId | null;
}

export function applyLevelClear(state: OkinawaSaveState, levelId: OkinawaLevelId): LevelClearResult {
  const level = findOkinawaLevel(levelId);
  if (!level) return { state, newlyUnlocked: null };
  const already = state.unlockedSouvenirIds.includes(level.souvenirId);
  const completedLevelIds = [...new Set([...state.completedLevelIds, levelId])];
  const unlocked = new Set<OkinawaSouvenirId>([...state.unlockedSouvenirIds, level.souvenirId]);
  // 八關全破後把瀨長島護照紀念卡一併收進圖鑑。
  if (OKINAWA_LEVELS.every((item) => completedLevelIds.includes(item.id))) {
    for (const id of OKINAWA_PASSPORT_CARD_IDS) unlocked.add(id);
  }
  return {
    state: {
      ...state,
      completedLevelIds,
      unlockedSouvenirIds: [...unlocked],
    },
    newlyUnlocked: already ? null : level.souvenirId,
  };
}

/** 未解鎖的手持物不能裝備；傳入空字串代表卸下。 */
export function applyHandPropEquip(state: OkinawaSaveState, handProp: OkinawaHandPropId | ''): OkinawaSaveState {
  if (handProp !== '' && !state.unlockedSouvenirIds.includes(handProp)) return state;
  return { ...state, equippedHandProp: handProp };
}

/** 拿起／收起刨冰：只改寫手持口味，其他進度與紀念品完全不動。 */
export function applyHeldShavedIce(
  state: OkinawaSaveState,
  flavorId: OkinawaShavedIceFlavorId | null,
): OkinawaSaveState {
  return holdShavedIce(state, flavorId);
}

export function isLevelCompleted(state: OkinawaSaveState, levelId: OkinawaLevelId): boolean {
  return state.completedLevelIds.includes(levelId);
}
