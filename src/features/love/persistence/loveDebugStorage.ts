/**
 * 除錯面板專用的戀愛存檔操作：好感等級直達與單一角色歸零重測。
 *
 * UI 一律經由 `useLoveIslandState` 呼叫本模組，不得自己碰 `localStorage`；
 * 寫入後會發出 `jli-love-updated`／`jli-love-cg-updated`，讓島上元件立刻刷新。
 * 未知角色或壞資料一律回傳 `null` 且不改動既有存檔。
 */

import { LOVE_UPDATED_EVENT, loveTodayKey, readLoveState, writeLoveState } from './loveStorage';
import { removeLoveNpcUnlockedCgs } from './loveCgStorage';
import { withLoveAffectionLevel, withLoveNpcProgressReset } from '../selectors/loveProgress';
import { withLovePriorHeartEventsViewed } from '../selectors/loveHeartEvents';
import type { LoveIntimacyLevel, LoveNpcId, LoveSaveState } from '../types';

export interface LoveDebugStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function dispatchLoveUpdated(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(LOVE_UPDATED_EVENT));
}

/**
 * 把指定角色好感度直接設為某個等級（Lv.1 0 分／Lv.2 100 分／Lv.3 200 分／
 * Lv.4 300 分／Lv.5 450 分），寫回存檔並回傳新狀態。
 *
 * 跳級時同步把低於該等級的前置心動事件標記為已看過（不預先解鎖前置 CG），
 * 下一次互動才會立刻排入目標等級的劇場，而不是被 Lv.1 事件卡住。
 */
export function setLoveAffectionLevel(
  npcId: LoveNpcId,
  level: LoveIntimacyLevel,
  storage?: LoveDebugStorageLike | null,
  today: string = loveTodayKey(),
): LoveSaveState | null {
  const state = readLoveState(storage, today);
  if (!state.npcs[npcId]) return null;
  const next = withLoveAffectionLevel(withLovePriorHeartEventsViewed(state, npcId, level), npcId, level);
  writeLoveState(next, storage, today);
  dispatchLoveUpdated();
  return next;
}

/**
 * 把單一角色歸零重測：好感度 0、今日對話 3/3、清空心動事件與對應 CG 解鎖。
 * 其他角色、送禮紀錄與「已見過面」狀態完全不受影響。
 */
export function resetLoveNpcProgress(
  npcId: LoveNpcId,
  storage?: LoveDebugStorageLike | null,
  today: string = loveTodayKey(),
): LoveSaveState | null {
  const state = readLoveState(storage, today);
  if (!state.npcs[npcId]) return null;
  const next = withLoveNpcProgressReset(state, npcId);
  writeLoveState(next, storage, today);
  // 必須傳入重置後的存檔，否則舊好感度會讓 CG 解鎖紀錄被自動同步回來。
  removeLoveNpcUnlockedCgs(npcId, storage, next);
  dispatchLoveUpdated();
  return next;
}
