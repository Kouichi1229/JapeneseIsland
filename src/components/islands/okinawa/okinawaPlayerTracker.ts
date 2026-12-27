'use client';

/**
 * 場景內玩家位置的共用追蹤器（可變物件，不觸發 React 重繪）。
 *
 * `okinawaPlayerRig` 每幀寫入座標，首里城說明牌與屋頂透明效果每幀讀取，
 * 避免為了幾公分內的互動把整棵 3D 場景重新渲染。
 */
export interface OkinawaPlayerTracker {
  x: number;
  z: number;
}

export const OKINAWA_PLAYER_TRACKER: OkinawaPlayerTracker = { x: 0, z: 18.4 };
