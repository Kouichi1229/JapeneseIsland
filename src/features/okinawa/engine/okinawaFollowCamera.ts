/**
 * 沖繩旅行島第三人稱跟隨相機的純計算（禁止 three／React）。
 *
 * 相機以角色為圓心繞水平角旋轉，`yaw = 0` 時站在角色 +z 後方；
 * 掩蔽處理只做兩件事：被建築擋住時把鏡頭往前收，並永遠不低於地形表面。
 */
import { isOkinawaBlocked, okinawaHeightAt } from './okinawaWalkSurface';

export const OKINAWA_CAMERA = {
  minDistance: 4.2,
  maxDistance: 16,
  defaultDistance: 8.6,
  minPitch: 0.24,
  maxPitch: 1.1,
  defaultPitch: 0.52,
  /** 鏡頭看向角色胸口的高度。 */
  focusHeight: 1.15,
  /** 鏡頭離地的最小高度，避免鑽進草地或階梯。 */
  minGroundClearance: 0.8,
  /** 走進首里城正殿室內時鏡頭自動收近的比例（避免被屋頂與牆面遮住）。 */
  indoorDistanceFactor: 0.62,
} as const;

export function clampOkinawaCameraDistance(distance: number, indoor = false): number {
  const scaled = indoor ? distance * OKINAWA_CAMERA.indoorDistanceFactor : distance;
  return Math.min(OKINAWA_CAMERA.maxDistance, Math.max(OKINAWA_CAMERA.minDistance, scaled));
}

export function clampOkinawaCameraPitch(pitch: number): number {
  return Math.min(OKINAWA_CAMERA.maxPitch, Math.max(OKINAWA_CAMERA.minPitch, pitch));
}

/** 相機相對角色的水平位移方向（角色 → 相機）。 */
export function okinawaCameraOffset(yaw: number): { x: number; z: number } {
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

/** 角色面向 `yaw` 時，鏡頭應該待在身後的方位角。 */
export function okinawaCameraYawBehind(actorYaw: number): number {
  return actorYaw + Math.PI;
}

/**
 * 掩蔽收鏡：從角色往鏡頭方向逐段檢查建築碰撞箱，
 * 撞到就把距離收到障礙物前面，避免整個視角被牆面糊住。
 */
export function okinawaCameraClearDistance(
  targetX: number,
  targetZ: number,
  dirX: number,
  dirZ: number,
  distance: number,
  blocked: (x: number, z: number, radius: number) => boolean = isOkinawaBlocked,
): number {
  const step = 0.45;
  for (let travelled = 1.1; travelled <= distance; travelled += step) {
    if (blocked(targetX + dirX * travelled, targetZ + dirZ * travelled, 0.45)) {
      return Math.max(1.1, travelled - step);
    }
  }
  return distance;
}

/** 鏡頭高度不得低於地形；走上首里丘陵或白色階梯時會自然抬高。 */
export function okinawaCameraSafeY(x: number, z: number, y: number): number {
  return Math.max(y, okinawaHeightAt(x, z) + OKINAWA_CAMERA.minGroundClearance);
}
