/**
 * 沖繩旅行島的純狀態轉換。可在 Node 測試，不碰 localStorage 或 React。
 */

import { findOkinawaLevel, type OkinawaHandPropId, type OkinawaLevelId, type OkinawaSouvenirId } from '../../data/okinawa';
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
  return {
    state: {
      ...state,
      completedLevelIds: [...new Set([...state.completedLevelIds, levelId])],
      unlockedSouvenirIds: [...new Set([...state.unlockedSouvenirIds, level.souvenirId])],
    },
    newlyUnlocked: already ? null : level.souvenirId,
  };
}

/** 未解鎖的手持物不能裝備；傳入空字串代表卸下。 */
export function applyHandPropEquip(state: OkinawaSaveState, handProp: OkinawaHandPropId | ''): OkinawaSaveState {
  if (handProp !== '' && !state.unlockedSouvenirIds.includes(handProp)) return state;
  return { ...state, equippedHandProp: handProp };
}

export function isLevelCompleted(state: OkinawaSaveState, levelId: OkinawaLevelId): boolean {
  return state.completedLevelIds.includes(levelId);
}
