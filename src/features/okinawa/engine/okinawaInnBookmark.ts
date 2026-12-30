/**
 * 冒險者護照「旅宿記念の栞」的解鎖規則（純計算）。
 *
 * 不新增存檔欄位：直接沿用 `jli-okinawa` 既有的 `minshuku` 關卡完成紀錄，
 * 將民宿三幕劇情視為 3 個已完成幕次，關卡完成即代表 3/3。
 */
import { OKINAWA_INN_BOOKMARK } from '../../../data/okinawa/innBookmark';
import type { OkinawaSaveState } from '../types';

export interface OkinawaInnBookmarkState {
  unlocked: boolean;
  /** 已完成的住宿幕次（0 或 3）；用來顯示 3/3 的收藏條件。 */
  actsCompleted: number;
  actsTotal: number;
}

export function okinawaInnBookmarkState(state: OkinawaSaveState): OkinawaInnBookmarkState {
  const innCleared = state.completedLevelIds.includes('minshuku');
  return {
    unlocked: innCleared,
    actsCompleted: innCleared ? OKINAWA_INN_BOOKMARK.actsTotal : 0,
    actsTotal: OKINAWA_INN_BOOKMARK.actsTotal,
  };
}
