/**
 * 玩家在雪地上的移動意圖與一步位移（純計算）。
 *
 * 鍵盤 WASD／方向鍵、手機虛擬搖桿與點擊雪地三種輸入都先換成同一種
 * `ShirakawaMoveIntent`，再由 `shirakawaStepToward` 算出這一步的座標，
 * 3D 元件只負責把結果寫進角色位置，碰撞一律交給 `shirakawaResolveWalkPosition`。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_PLAYER } from '../../../data/shirakawa/player';

export interface ShirakawaStick {
  /** 右為正。 */
  x: number;
  /** 下為正。 */
  y: number;
}

export interface ShirakawaMoveIntent {
  /** 世界座標的移動方向（已正規化）。 */
  x: number;
  z: number;
  /** 類比推力 0～1。 */
  thrust: number;
}

export interface ShirakawaStep {
  x: number;
  z: number;
  moving: boolean;
  arrived: boolean;
  /** 面向（弧度，0 面向 +z）。 */
  direction: number;
}

/** 搖桿往上（y 小於 0）＝往鏡頭正前方走；左右往鏡頭的右手邊走。 */
export function shirakawaMoveIntent(stick: ShirakawaStick, forward: { x: number; z: number }): ShirakawaMoveIntent {
  const magnitude = Math.hypot(stick.x, stick.y);
  if (magnitude < 0.01) return { x: 0, z: 0, thrust: 0 };
  const length = Math.hypot(forward.x, forward.z) || 1;
  const fx = forward.x / length;
  const fz = forward.z / length;
  const dirX = fx * -stick.y + -fz * stick.x;
  const dirZ = fz * -stick.y + fx * stick.x;
  const dirLength = Math.hypot(dirX, dirZ) || 1;
  return { x: dirX / dirLength, z: dirZ / dirLength, thrust: Math.min(1, magnitude) };
}

/** 往目標走一步：抵達判定、單幀位移上限與面向都在這裡算。 */
export function shirakawaStepToward(
  from: { x: number; z: number },
  target: { x: number; z: number },
  speed: number,
  delta: number,
  arriveRadius: number = SHIRAKAWA_PLAYER.arriveRadius,
): ShirakawaStep {
  const dx = target.x - from.x;
  const dz = target.z - from.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= arriveRadius) {
    return { x: from.x, z: from.z, moving: false, arrived: true, direction: 0 };
  }
  const stride = Math.min(distance, speed * delta, SHIRAKAWA_PLAYER.maxStep);
  return {
    x: from.x + (dx / distance) * stride,
    z: from.z + (dz / distance) * stride,
    moving: stride > 1e-4,
    arrived: distance - stride <= arriveRadius,
    direction: Math.atan2(dx, dz),
  };
}
