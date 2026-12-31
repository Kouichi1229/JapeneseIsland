/**
 * 和田家室內出口光圈與懸浮金色 ▼ 的節奏（純計算）。
 *
 * 座敷後側的土間門口鋪著出口光圈，踩進光圈或點擊光圈／箭頭都能走出和田家；
 * 左上角「走出和田家」主按鈕與光圈共用同一個出口動作，形成雙保險。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_INTERIOR_EXIT } from '../../../data/shirakawa/portal';

export function shirakawaInteriorExitDistance(x: number, z: number): number {
  return Math.hypot(x - SHIRAKAWA_INTERIOR_EXIT.x, z - SHIRAKAWA_INTERIOR_EXIT.z);
}

/** 踩進出口光圈：只有進到 triggerRadius 之內才算走出和田家。 */
export function shirakawaInteriorExitReached(x: number, z: number): boolean {
  return shirakawaInteriorExitDistance(x, z) <= SHIRAKAWA_INTERIOR_EXIT.triggerRadius;
}

/** 0 → 1 → 0 的平滑上下浮動，週期 bobSeconds，起點在最低點。 */
export function shirakawaInteriorExitArrowOffset(elapsed: number): number {
  const { bobAmplitude, bobSeconds } = SHIRAKAWA_INTERIOR_EXIT;
  const phase = (elapsed / bobSeconds) * Math.PI * 2;
  return (1 - Math.cos(phase)) * 0.5 * bobAmplitude;
}
