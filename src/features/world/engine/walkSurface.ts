/**
 * 島嶼行走的共用空間介面（純 TypeScript，不引入 three／React／瀏覽器 API）。
 *
 * 各島自行實作 `WalkSurface`：地形資料不合併，只共用介面與「最近目標」判定，
 * 因此戀愛島的滑牆（分軸退回）與沖繩的圓形邊界都能原樣保留。
 */

export interface WalkPoint {
  x: number;
  z: number;
}

export interface WalkSurface {
  /** 該座標的可站立地面高度。 */
  heightAt(x: number, z: number): number;
  /** 把一次位移套用到地形與碰撞限制後的位置。 */
  resolve(fromX: number, fromZ: number, toX: number, toZ: number): WalkPoint;
}

/** 感應圈目標；`radius` 為該目標自己的感應半徑。 */
export interface WalkTarget {
  id: string;
  x: number;
  z: number;
  radius: number;
}

export function walkDistance(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(bx - ax, bz - az);
}

/**
 * 找出感應範圍內最近的目標。
 *
 * 邊界維持嚴格小於：距離剛好等於 `radius` 不算進入感應範圍（回傳 null）。
 * 同距離時保留清單中先出現的目標，與各島原本的線性掃描順序一致。
 */
export function findNearest<T extends WalkTarget>(actor: WalkPoint, targets: readonly T[]): T | null {
  let nearest: T | null = null;
  let nearestDistance = Infinity;
  for (const target of targets) {
    const distance = walkDistance(actor.x, actor.z, target.x, target.z);
    if (distance < target.radius && distance < nearestDistance) {
      nearest = target;
      nearestDistance = distance;
    }
  }
  return nearest;
}
