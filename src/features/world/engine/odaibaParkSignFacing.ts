/**
 * 御台場沙盒「3D 導覽牌視野」的基礎幾何（純數學，禁 three／React）。
 *
 * 牌面法線一律是 `(sin yaw, cos yaw)`（與 `doublePostSign`、`signFaceOffsets`
 * 的貼圖外推方向完全一致），因此這裡算出來的扇形就是玩家實際看得到的那一片。
 * 單獨抽成一層，讓「招牌視野淨空」與「砲台樹林解算」共用同一份算式而不互相循環引用。
 */

/** 視野淨空的扇形半徑與半角（招牌正前方 2.5m、左右各 40°）。 */
export const SIGN_VIEW = { radius: 2.5, halfAngle: (40 * Math.PI) / 180 } as const;

export type ParkSignSpec = {
  id: string;
  x: number;
  z: number;
  yaw: number;
};

/** 牌面法線：`(sin yaw, cos yaw)`。 */
export function signFacing(yaw: number): readonly [number, number] {
  return [Math.sin(yaw), Math.cos(yaw)] as const;
}

/** 這個座標是否落在招牌正前方的扇形視野內。 */
export function insideSignView(spec: ParkSignSpec, x: number, z: number): boolean {
  const dx = x - spec.x;
  const dz = z - spec.z;
  const distance = Math.hypot(dx, dz);
  if (distance < 1e-6 || distance > SIGN_VIEW.radius) return false;
  const facing = signFacing(spec.yaw);
  const dot = (dx * facing[0] + dz * facing[1]) / distance;
  return dot >= Math.cos(SIGN_VIEW.halfAngle);
}
