/**
 * 沖繩旅行島對共用 `WalkSurface` 介面的實作。
 *
 * 沖繩是平面沙盒：地面高度固定 0，行走範圍是圓形邊界，
 * 超出半徑時把座標投影回圓周（行為與 `okinawaPlayerRig` 原本的夾制完全相同）。
 */
import type { WalkSurface } from '../../world/engine/walkSurface';

export const OKINAWA_SANDBOX_RADIUS = 8.6;
export const OKINAWA_GROUND_Y = 0;

export function resolveOkinawaWalk(
  _fromX: number,
  _fromZ: number,
  toX: number,
  toZ: number,
): { x: number; z: number } {
  const radius = Math.hypot(toX, toZ);
  if (radius <= OKINAWA_SANDBOX_RADIUS) return { x: toX, z: toZ };
  const scale = OKINAWA_SANDBOX_RADIUS / radius;
  return { x: toX * scale, z: toZ * scale };
}

export const OKINAWA_WALK_SURFACE: WalkSurface = {
  heightAt: () => OKINAWA_GROUND_Y,
  resolve: resolveOkinawaWalk,
};
