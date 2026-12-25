/**
 * Reina 主題曲《夜海のスターライト》的點歌解鎖條件（純函式）。
 *
 * 只有跑完 Reina 的 Lv.5 滿溢紅心告白事件（`reina-heart-lv5`）才開放重複點歌；
 * 該事件同時解鎖 `reina` 定情信物，因此兩個欄位任一成立都視為已通關，
 * 也讓舊存檔（只有 viewedHeartEventIds、尚未寫入信物）不會被誤鎖。
 */
import { loveViewedHeartEventIds } from './loveHeartEvents';
import { isLoveKeepsakeUnlocked } from './keepsakes';
import type { LoveSaveState } from '../types';

export const REINA_LIVE_UNLOCK_EVENT_ID = 'reina-heart-lv5';

/** 未解鎖時在對話視窗與星光舞台顯示的優雅提示。 */
export const LOVE_LIVE_LOCK_HINT = '🔒 達成 Reina Lv.5 滿溢紅心告白事件後，即可隨時點播專屬主題曲《夜海のスターライト》';

/** 已通過 Reina Lv.5 告白事件（或已取得她的定情信物）即可無限次重複點歌。 */
export function isReinaLiveUnlocked(state: LoveSaveState): boolean {
  if (isLoveKeepsakeUnlocked(state, 'reina')) return true;
  return loveViewedHeartEventIds(state, 'reina').includes(REINA_LIVE_UNLOCK_EVENT_ID);
}

/**
 * 是否為「劇場完全結束後自動開唱」的解鎖事件。
 * 只有 Reina 的 Lv.5 告白劇場會無縫接上《夜海のスターライト》，
 * 劇場播放期間一律不得開唱。
 */
export function isReinaLiveUnlockEvent(npcId: string, level: number): boolean {
  return npcId === 'reina' && level === 5;
}
