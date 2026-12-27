/**
 * 角色在地形走面上的一步位移（純計算）。
 *
 * 滑鼠點擊地面時，一幀的位移可能跨過 2～3 階樓梯；若一次呼叫 `resolve`
 * 會被 0.3m 的單階高度差擋下。這裡把長距離拆成小段逐步解算，
 * 鍵盤、虛擬搖桿與點擊移動都共用同一條路徑。
 */
import type { WalkSurface } from '../../world/engine/walkSurface';

/** 每個子步的最大長度（公尺），需小於最陡的階梯踏面深度。 */
export const OKINAWA_MOVE_SUBSTEP = 0.14;

export interface OkinawaMoveStep {
  x: number;
  z: number;
  /** 是否被地形或建築擋住。 */
  blocked: boolean;
}

export function moveAlongOkinawaSurface(
  surface: WalkSurface,
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  maxStep = OKINAWA_MOVE_SUBSTEP,
): OkinawaMoveStep {
  const distance = Math.hypot(toX - fromX, toZ - fromZ);
  if (distance < 1e-6) return { x: fromX, z: fromZ, blocked: false };
  const steps = Math.max(1, Math.ceil(distance / maxStep));
  let x = fromX;
  let z = fromZ;
  for (let index = 1; index <= steps; index += 1) {
    const ratio = index / steps;
    const targetX = fromX + (toX - fromX) * ratio;
    const targetZ = fromZ + (toZ - fromZ) * ratio;
    const next = surface.resolve(x, z, targetX, targetZ);
    if (Math.hypot(next.x - x, next.z - z) < 1e-5) {
      return { x, z, blocked: true };
    }
    x = next.x;
    z = next.z;
    if (Math.hypot(targetX - x, targetZ - z) > 1e-4) {
      return { x, z, blocked: true };
    }
  }
  return { x, z, blocked: false };
}
