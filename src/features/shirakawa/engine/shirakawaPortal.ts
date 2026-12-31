/**
 * 假設與條件島「合掌村へ」傳送光圈的踩入判定與箭頭節奏（純計算）。
 *
 * 玩家走進光圈、點擊站牌或箭頭都會進入冬夜合掌村（分區 A：北端巴士總站）。
 * 光圈中心、觸發半徑與箭頭浮動曲線集中在資料層 `SHIRAKAWA_ISLAND_PORTAL`，
 * 3D 元件與走動場景共用同一份數值。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_ISLAND_PORTAL } from '../../../data/shirakawa/portal';

/** 玩家與光圈中心的距離。 */
export function shirakawaPortalDistance(x: number, z: number): number {
  return Math.hypot(x - SHIRAKAWA_ISLAND_PORTAL.x, z - SHIRAKAWA_ISLAND_PORTAL.z);
}

/** 踩進光圈：只有進到 triggerRadius 之內才算傳送。 */
export function shirakawaPortalReached(x: number, z: number): boolean {
  return shirakawaPortalDistance(x, z) <= SHIRAKAWA_ISLAND_PORTAL.triggerRadius;
}

/** 0 → 1 → 0 的平滑上下浮動，週期 bobSeconds，起點在最低點。 */
export function shirakawaPortalArrowOffset(elapsed: number): number {
  const { bobAmplitude, bobSeconds } = SHIRAKAWA_ISLAND_PORTAL;
  const phase = (elapsed / bobSeconds) * Math.PI * 2;
  return (1 - Math.cos(phase)) * 0.5 * bobAmplitude;
}

/** 站牌與光圈的相對位置：站牌立在光圈後方 signOffset 處。 */
export function shirakawaPortalSignPoint(): [number, number] {
  const { x, z, facing, signOffset } = SHIRAKAWA_ISLAND_PORTAL;
  return [x - Math.sin(facing) * signOffset, z - Math.cos(facing) * signOffset];
}
