/**
 * 沖繩石獅子（シーサー）的朝向純計算。
 *
 * `ShisaStatue` 的眉、眼、鼻、口、前肢與張口／閉口表情都建在 local +Z，
 * 尾巴與後腦捲毛在 -Z，所以 `rotation.y = 0` 就是正面朝向 +Z。
 * 成對門墩原本把整組轉了 180 度（臉朝島內），玩家只會看到尾巴與後腦勺；
 * 這裡把「正面迎賓」的角度、內八微傾與換算集中成一份契約，場景共用。
 */

/** 石獅子正面（臉部）朝向 local +Z 時的角度。 */
export const SHISA_FACE_FORWARD_Y = 0;

/** 舊版門墩背對步道時的方向；再加 180 度即為正面迎賓。 */
export const SHISA_HALF_TURN_Y = Math.PI;

/** 兩尊石獅子向內微傾的角度（約 13.8 度，落在 10～15 度的內八範圍）。 */
export const SHISA_INWARD_TILT_Y = 0.24;

export type ShisaSide = -1 | 1;

/** 左側（-X）朝 +X 傾、右側（+X）朝 -X 傾，兩尊都向門墩中央微微內八。 */
export function shisaGateStatueRotation(side: ShisaSide): number {
  return side < 0 ? SHISA_INWARD_TILT_Y : -SHISA_INWARD_TILT_Y;
}

/** 把 rotation.y 換算成石獅子臉部在世界座標的水平朝向。 */
export function shisaFacingVector(rotationY: number): { x: number; z: number } {
  return { x: Math.sin(rotationY), z: Math.cos(rotationY) };
}

/** 門墩整組的 rotation.y 疊上單尊的內傾角後，石獅子實際面對的方向。 */
export function shisaGateFacing(side: ShisaSide, gateRotationY: number): { x: number; z: number } {
  return shisaFacingVector(gateRotationY + shisaGateStatueRotation(side));
}
