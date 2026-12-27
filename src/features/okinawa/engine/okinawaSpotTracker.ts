/**
 * 目前靠近的景點說明牌（純狀態容器）。
 *
 * 3D 場景只負責把「玩家附近是哪一塊牌子」寫進來；
 * 固定在畫面下方的中文說明卡再訂閱這份狀態渲染，
 * 因此卡片永遠不會跟著 3D 世界浮在畫面中央遮住建築。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

export type OkinawaSpotListener = (spotId: string | null) => void;

let activeSpotId: string | null = null;
const listeners = new Set<OkinawaSpotListener>();

export function getOkinawaSpotCard(): string | null {
  return activeSpotId;
}

export function setOkinawaSpotCard(spotId: string | null): void {
  if (spotId === activeSpotId) return;
  activeSpotId = spotId;
  listeners.forEach((listener) => listener(activeSpotId));
}

/** 離開某塊說明牌時才清除，避免兩塊牌子同時觸發時互相蓋掉。 */
export function clearOkinawaSpotCard(spotId: string): void {
  if (activeSpotId === spotId) setOkinawaSpotCard(null);
}

export function subscribeOkinawaSpotCard(listener: OkinawaSpotListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
