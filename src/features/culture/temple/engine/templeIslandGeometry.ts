/**
 * 古寺區的純幾何工具：矩形交集、圓與矩形推出、圓角矩形內外判定。
 *
 * 這些函式同時被步行碰撞與排除區稽核使用，兩邊必須用同一套判定，
 * 才不會出現「走得進去但稽核說重疊」的矛盾。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { TempleRect } from '../../../../data/culture/templeIsland';

export interface TemplePoint {
  x: number;
  z: number;
}

export function rectsOverlap(a: TempleRect, b: TempleRect): boolean {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;
}

export function pointInRect(x: number, z: number, rect: TempleRect): boolean {
  return x >= rect.x0 && x <= rect.x1 && z >= rect.z0 && z <= rect.z1;
}

/** 以中心點與半徑組出的軸對齊外框（植物／石燈籠／木牌的碰撞盒）。 */
export function circleRect(x: number, z: number, radius: number): TempleRect {
  return { x0: x - radius, x1: x + radius, z0: z - radius, z1: z + radius };
}

export function circleRectOverlap(x: number, z: number, radius: number, rect: TempleRect): boolean {
  return rectsOverlap(circleRect(x, z, radius), rect);
}

/** 點到矩形的最近距離（點在矩形內為 0）。 */
export function rectDistance(x: number, z: number, rect: TempleRect): number {
  const dx = Math.max(rect.x0 - x, 0, x - rect.x1);
  const dz = Math.max(rect.z0 - z, 0, z - rect.z1);
  return Math.hypot(dx, dz);
}

/**
 * 圓角矩形內外判定：等價於「內縮矩形（四角各退 cornerRadius）與半徑 cornerRadius 圓盤的 Minkowski 和」。
 * margin 先把整個外形內縮，用來留角色半徑與島緣淨距。
 */
export function insideRoundedRect(
  x: number,
  z: number,
  rect: TempleRect,
  cornerRadius: number,
  margin = 0,
): boolean {
  const x0 = rect.x0 + margin;
  const x1 = rect.x1 - margin;
  const z0 = rect.z0 + margin;
  const z1 = rect.z1 - margin;
  if (x0 >= x1 || z0 >= z1) return false;
  const radius = Math.max(0, cornerRadius - margin);
  return rectDistance(x, z, { x0: x0 + radius, x1: x1 - radius, z0: z0 + radius, z1: z1 - radius }) <= radius;
}

/**
 * 把圓心推出矩形：回傳最靠近的合法位置，沒有重疊時回傳 null。
 * 只沿最短軸推出，玩家沿牆平行走不會被黏住。
 */
export function pushCircleOutOfRect(
  x: number,
  z: number,
  rect: TempleRect,
  radius: number,
): TemplePoint | null {
  const box = circleRect(x, z, radius);
  if (!rectsOverlap(box, rect)) return null;
  const left = rect.x0 - radius - x;
  const right = rect.x1 + radius - x;
  const back = rect.z0 - radius - z;
  const front = rect.z1 + radius - z;
  const dx = Math.abs(left) < Math.abs(right) ? left : right;
  const dz = Math.abs(back) < Math.abs(front) ? back : front;
  return Math.abs(dx) <= Math.abs(dz) ? { x: x + dx, z } : { x, z: z + dz };
}

/** 線性斜坡：t 由 0 到 1 對應 a 到 b。 */
export function ramp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}
