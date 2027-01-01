/**
 * 白川鄉分區的平面幾何工具（純計算）。
 *
 * 碰撞盒一律是「帶 Y 軸旋轉的矩形」，用分離軸定理（SAT）判斷是否相交；
 * 雪道走廊則以道路中心、寬度與兩側緩衝帶展開成另一個矩形。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { ShirakawaRoad } from '../../../data/shirakawa/worldProps';

export interface Rect2D {
  x: number;
  z: number;
  width: number;
  depth: number;
  /** 繞 Y 軸旋轉（弧度）。 */
  rotation?: number;
}

export type Point2D = readonly [number, number];

/** 矩形的兩條 local 軸（世界座標單位向量）。 */
export function rectAxes(rect: Rect2D): { ux: Point2D; uz: Point2D } {
  const angle = rect.rotation ?? 0;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { ux: [cos, sin], uz: [-sin, cos] };
}

/** 矩形四角的世界座標（順時針）。 */
export function rectCorners(rect: Rect2D): Point2D[] {
  const { ux, uz } = rectAxes(rect);
  const halfW = rect.width / 2;
  const halfD = rect.depth / 2;
  return [
    [rect.x - ux[0] * halfW - uz[0] * halfD, rect.z - ux[1] * halfW - uz[1] * halfD],
    [rect.x + ux[0] * halfW - uz[0] * halfD, rect.z + ux[1] * halfW - uz[1] * halfD],
    [rect.x + ux[0] * halfW + uz[0] * halfD, rect.z + ux[1] * halfW + uz[1] * halfD],
    [rect.x - ux[0] * halfW + uz[0] * halfD, rect.z - ux[1] * halfW + uz[1] * halfD],
  ];
}

function project(corners: Point2D[], axis: Point2D): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const [x, z] of corners) {
    const value = x * axis[0] + z * axis[1];
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return { min, max };
}

/**
 * 兩個旋轉矩形是否相交（`gap` > 0 代表各自向外擴張的淨距）。
 * 回傳 `true` 表示交集面積大於 0（或小於淨距）。
 */
export function rectsOverlap(a: Rect2D, b: Rect2D, gap = 0): boolean {
  const axesA = rectAxes(a);
  const axesB = rectAxes(b);
  const cornersA = rectCorners(a);
  const cornersB = rectCorners(b);
  const axes: Point2D[] = [axesA.ux, axesA.uz, axesB.ux, axesB.uz];
  for (const axis of axes) {
    const pa = project(cornersA, axis);
    const pb = project(cornersB, axis);
    if (pa.max + gap <= pb.min || pb.max + gap <= pa.min) return false;
  }
  return true;
}

/** 點是否落在旋轉矩形內（`padding` 可往外擴張）。 */
export function pointInRect(x: number, z: number, rect: Rect2D, padding = 0): boolean {
  const { ux, uz } = rectAxes(rect);
  const dx = x - rect.x;
  const dz = z - rect.z;
  const localX = dx * ux[0] + dz * ux[1];
  const localZ = dx * uz[0] + dz * uz[1];
  return Math.abs(localX) <= rect.width / 2 + padding && Math.abs(localZ) <= rect.depth / 2 + padding;
}

/** 雪道走廊：道路本體 + 兩側緩衝帶（長度方向不外加緩衝，避免堵住路口）。 */
export function roadCorridor(road: ShirakawaRoad): Rect2D {
  const alongZ = road.axis === 'z';
  return {
    x: road.x,
    z: road.z,
    width: alongZ ? road.width + road.buffer * 2 : road.length,
    depth: alongZ ? road.length : road.width + road.buffer * 2,
    rotation: 0,
  };
}

/** 物件碰撞盒（道具資料已含 rotation）。 */
export function propRect(prop: { x: number; z: number; width: number; depth: number; rotation?: number }): Rect2D {
  return { x: prop.x, z: prop.z, width: prop.width, depth: prop.depth, rotation: prop.rotation ?? 0 };
}

/**
 * 把半徑 `radius` 的圓推出旋轉矩形（沿穿透最淺的一軸推開）。
 * 圓完全落在矩形外時回傳 `null`，呼叫端可據此判斷有沒有撞到東西。
 */
export function pushCircleOutOfRect(
  x: number,
  z: number,
  rect: Rect2D,
  radius: number,
): { x: number; z: number } | null {
  const { ux, uz } = rectAxes(rect);
  const dx = x - rect.x;
  const dz = z - rect.z;
  const localX = dx * ux[0] + dz * ux[1];
  const localZ = dx * uz[0] + dz * uz[1];
  const halfW = rect.width / 2 + radius;
  const halfD = rect.depth / 2 + radius;
  const overlapX = halfW - Math.abs(localX);
  const overlapZ = halfD - Math.abs(localZ);
  if (overlapX <= 0 || overlapZ <= 0) return null;
  let nextX = localX;
  let nextZ = localZ;
  if (overlapX < overlapZ) {
    nextX = (localX < 0 ? -1 : 1) * halfW;
  } else {
    nextZ = (localZ < 0 ? -1 : 1) * halfD;
  }
  return {
    x: rect.x + nextX * ux[0] + nextZ * uz[0],
    z: rect.z + nextX * ux[1] + nextZ * uz[1],
  };
}

/**
 * 把半徑 `radius` 的圓推出另一個圓（樹幹、柱子這類圓形量體）。
 * 圓心重合時沿 +X 推開，避免除以零；完全沒碰到時回傳 `null`。
 */
export function pushCircleOutOfCircle(
  x: number,
  z: number,
  centerX: number,
  centerZ: number,
  obstacleRadius: number,
  radius: number,
): { x: number; z: number } | null {
  const dx = x - centerX;
  const dz = z - centerZ;
  const limit = obstacleRadius + radius;
  const distance = Math.hypot(dx, dz);
  if (distance >= limit) return null;
  if (distance < 1e-6) return { x: centerX + limit, z: centerZ };
  const ratio = limit / distance;
  return { x: centerX + dx * ratio, z: centerZ + dz * ratio };
}

/** 把圓夾回矩形內側（保留 `radius` 的牆面淨距）。 */
export function clampCircleInRect(
  x: number,
  z: number,
  rect: Rect2D,
  radius: number,
): { x: number; z: number } {
  const limitX = Math.max(0, rect.width / 2 - radius);
  const limitZ = Math.max(0, rect.depth / 2 - radius);
  return {
    x: Math.min(limitX, Math.max(-limitX, x)),
    z: Math.min(limitZ, Math.max(-limitZ, z)),
  };
}
