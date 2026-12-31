/**
 * 金澤茶街・第五站「河岸佈告欄」的純戶外互動幾何。
 *
 * 佈告欄不進室內：玩家走近或點擊時，鏡頭在河堤旁平滑對焦到
 * 「高札場佈告欄 ＋ 淺野川河景 ＋ 同行朋友」，對話直接開在戶外。
 */
import { TEA_STREET_STATIONS, type TeaStreetPoint } from './teaStreetLayout';

export const TEA_STREET_BOARD = (() => {
  const station = TEA_STREET_STATIONS.find((entry) => entry.id === 'board');
  return { x: station?.marker[0] ?? -1.45, z: station?.marker[1] ?? -18 };
})();

export const TEA_STREET_BOARD_FOCUS = {
  /** 鏡頭站在街道上，斜看佈告欄與背後的淺野川。 */
  camera: [-0.1, 2.3, -14.2] as [number, number, number],
  target: [-1.3, 1.35, -18.1] as [number, number, number],
  /** 走進這個半徑就對焦，離開外圈才收鏡（避免站在邊界反覆開關）。 */
  enterRadius: 2.7,
  leaveRadius: 3.6,
  /** 對焦／收鏡的收斂時間常數（秒）。 */
  seconds: 0.55,
} as const;

/** 點擊 HUD 站點時，玩家先走到佈告欄前的這塊空地。 */
export const TEA_STREET_BOARD_APPROACH: TeaStreetPoint = [0.85, -16.9];

/** 同行朋友站在佈告欄旁，面向玩家與街道。 */
export const TEA_STREET_FRIEND = {
  x: -0.6,
  z: -18.95,
  /** 面向 +X／+Z（街道與玩家）。 */
  facing: 0.5,
  /** 腳底接觸陰影半徑。 */
  shadowRadius: 0.42,
} as const;

export function boardFocusCamera(): {
  position: [number, number, number];
  target: [number, number, number];
} {
  return { position: TEA_STREET_BOARD_FOCUS.camera, target: TEA_STREET_BOARD_FOCUS.target };
}

export function boardFocusDistance(x: number, z: number): number {
  return Math.hypot(x - TEA_STREET_BOARD.x, z - TEA_STREET_BOARD.z);
}

export function boardFocusEntered(x: number, z: number): boolean {
  return boardFocusDistance(x, z) <= TEA_STREET_BOARD_FOCUS.enterRadius;
}

export function boardFocusLeft(x: number, z: number): boolean {
  return boardFocusDistance(x, z) >= TEA_STREET_BOARD_FOCUS.leaveRadius;
}

/** 對焦權重：指數收斂，1 代表鏡頭完全交給佈告欄機位。 */
export function boardFocusBlend(current: number, active: boolean, delta: number): number {
  const target = active ? 1 : 0;
  const smoothing = 1 - Math.exp(-Math.max(0, delta) / TEA_STREET_BOARD_FOCUS.seconds);
  const next = current + (target - current) * smoothing;
  if (Math.abs(next - target) < 0.005) return target;
  return next;
}

/** 對焦權重轉成相機插值係數：兩端斜率為零，起收鏡都不會頓一下。 */
export function boardFocusEase(blend: number): number {
  const t = Math.min(1, Math.max(0, blend));
  return t * t * (3 - 2 * t);
}
