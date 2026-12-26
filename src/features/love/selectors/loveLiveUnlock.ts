/**
 * Reina 主題曲《夜海のスターライト》的點歌解鎖條件（純函式）。
 *
 * 親密度達到 Lv.5（好感度 ≥ 400）就開放點歌，不必先跑完告白事件；
 * 反之跑完 Reina 的 Lv.5 滿溢紅心告白事件（`reina-heart-lv5`）或已取得
 * `reina` 定情信物時，即使存檔好感度尚未補滿也視為解鎖，
 * 讓舊存檔（只有 viewedHeartEventIds、尚未寫入信物）不會被誤鎖。
 */
import { loveViewedHeartEventIds } from './loveHeartEvents';
import { isLoveKeepsakeUnlocked } from './keepsakes';
import { loveAffectionLevel } from './loveProgress';
import type { LoveIntimacyLevel, LoveSaveState } from '../types';

export const REINA_LIVE_UNLOCK_EVENT_ID = 'reina-heart-lv5';

/** Reina 專屬演唱會開放的親密度等級門檻。 */
export const REINA_LIVE_MIN_LEVEL: LoveIntimacyLevel = 5;

/** Lv.5 對應的好感度門檻（Lv.1～Lv.5 分別為 0／100／200／300／400）。 */
export const REINA_LIVE_MIN_AFFECTION = 400;

/** 未達 Lv.5 時鎖定按鈕顯示的灰階標籤。 */
export const LOVE_LIVE_LOCK_LABEL = '🔒 親密度 Lv.5 開放點歌 Live';

/** 未解鎖時點擊按鈕或走上舞台顯示的說明。 */
export const LOVE_LIVE_LOCK_NOTICE = '需與レイナ達到 Lv.5 親密度才會為你舉辦專屬演唱會';

/** Reina 親密度是否已達 Lv.5（好感度 ≥ 400）。 */
export function isReinaLiveLevelUnlocked(state: LoveSaveState): boolean {
  const reina = state.npcs.reina;
  if (!reina) return false;
  return reina.affection >= REINA_LIVE_MIN_AFFECTION || reina.level >= REINA_LIVE_MIN_LEVEL
    || loveAffectionLevel(reina.affection) >= REINA_LIVE_MIN_LEVEL;
}

/** 親密度 Lv.5、告白事件或定情信物任一成立，即可無限次重複點歌。 */
export function isReinaLiveUnlocked(state: LoveSaveState): boolean {
  if (isReinaLiveLevelUnlocked(state)) return true;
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
