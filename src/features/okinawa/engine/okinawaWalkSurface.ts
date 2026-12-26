/**
 * 沖繩旅行島對共用 `WalkSurface` 介面的實作。
 *
 * 島面是半徑 `OKINAWA_SANDBOX_RADIUS` 的圓形沙盒，超出半徑時把座標投影回圓周；
 * 島嶼南端的「瀨長島・展望海角」白色階梯露台是唯一的立體地形：
 * 階梯逐階升高，頂端平台與側面欄杆靠 `resolve()` 的一階高度差限制擋住。
 * 本檔為純計算，禁止引入 three／React。
 */
import type { WalkSurface } from '../../world/engine/walkSurface';

export const OKINAWA_SANDBOX_RADIUS = 10.8;
export const OKINAWA_GROUND_Y = 0;

/** 一階可跨越的最大高度差；超過視為牆面（平台側面與後方欄杆）。 */
export const OKINAWA_MAX_STEP_RISE = 0.3;

/**
 * 瀨長島・展望海角白色露台（Umikaji Terrace 風格）的尺寸與世界座標。
 *
 * 原點 `x`／`z` 是第一階前緣（靠島內側），階梯沿 -z 方向逐階升高，
 * 走完 `stepCount` 階後接上頂端平台。3D 場景以同一組常數組裝，
 * 因此視覺高度與可走高度永遠一致。
 */
export const SENAGA_TERRACE = {
  x: -1.2,
  z: -5.4,
  halfWidth: 2.6,
  stepCount: 5,
  stepDepth: 0.55,
  stepRise: 0.22,
  platformDepth: 1.8,
  railThickness: 0.1,
  railHeight: 0.52,
} as const;

export const SENAGA_TERRACE_STAIRS_DEPTH = SENAGA_TERRACE.stepCount * SENAGA_TERRACE.stepDepth;
export const SENAGA_TERRACE_PLATFORM_Y = SENAGA_TERRACE.stepCount * SENAGA_TERRACE.stepRise;
/** 平台最外側（靠海）的世界 z。 */
export const SENAGA_TERRACE_BACK_Z =
  SENAGA_TERRACE.z - SENAGA_TERRACE_STAIRS_DEPTH - SENAGA_TERRACE.platformDepth;

/** 露台階梯與平台的可站立高度；其餘地面一律回傳 `OKINAWA_GROUND_Y`。 */
export function senagaTerraceHeightAt(x: number, z: number): number {
  if (Math.abs(x - SENAGA_TERRACE.x) > SENAGA_TERRACE.halfWidth) return OKINAWA_GROUND_Y;
  const depth = SENAGA_TERRACE.z - z;
  if (depth < 0) return OKINAWA_GROUND_Y;
  if (depth < SENAGA_TERRACE_STAIRS_DEPTH) {
    const step = Math.min(
      SENAGA_TERRACE.stepCount - 1,
      Math.floor(depth / SENAGA_TERRACE.stepDepth),
    );
    return (step + 1) * SENAGA_TERRACE.stepRise;
  }
  if (depth <= SENAGA_TERRACE_STAIRS_DEPTH + SENAGA_TERRACE.platformDepth) {
    return SENAGA_TERRACE_PLATFORM_Y;
  }
  return OKINAWA_GROUND_Y;
}

export function okinawaHeightAt(x: number, z: number): number {
  return senagaTerraceHeightAt(x, z);
}

/**
 * 登島觀光漫遊（單島箱庭）時瀨長島露台的落點：島嶼本地座標，
 * 與景點資料 `okinawa-spot-8` 的 offset 一致，3D 地標群組以這裡為原點組裝。
 */
export const OKINAWA_WALK_TERRACE_ORIGIN = { x: 0, z: -7.6 } as const;

/**
 * 登島觀光漫遊的瀨長島露台高度（相對島面草地 0）。
 *
 * 漫遊場景沿用同一組 `SENAGA_TERRACE` 尺寸組裝白色階梯，只是搬到景點落點，
 * 因此這裡把本地座標平移回沙盒座標後再查階梯高度：角色踩上白色階梯時
 * Y 會逐階抬升，平台頂端為 `SENAGA_TERRACE_PLATFORM_Y`。
 */
export function okinawaWalkTerraceHeightAt(x: number, z: number): number {
  return senagaTerraceHeightAt(
    x + (SENAGA_TERRACE.x - OKINAWA_WALK_TERRACE_ORIGIN.x),
    z + (SENAGA_TERRACE.z - OKINAWA_WALK_TERRACE_ORIGIN.z),
  );
}

function clampToRadius(x: number, z: number): { x: number; z: number } {
  const radius = Math.hypot(x, z);
  if (radius <= OKINAWA_SANDBOX_RADIUS) return { x, z };
  const scale = OKINAWA_SANDBOX_RADIUS / radius;
  return { x: x * scale, z: z * scale };
}

/** 單次位移的嘗試：先夾回圓形邊界，再檢查是否超過一階高度差。 */
function attemptStep(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
): { x: number; z: number } | null {
  const clamped = clampToRadius(toX, toZ);
  const climb = okinawaHeightAt(clamped.x, clamped.z) - okinawaHeightAt(fromX, fromZ);
  if (Math.abs(climb) > OKINAWA_MAX_STEP_RISE) return null;
  return clamped;
}

/**
 * 把一次位移套用到圓形邊界與露台階梯上。
 *
 * 被擋住時依序退回單軸位移，讓角色能沿著平台側面滑行而不是整個人卡住；
 * 因此上平台只能從正面階梯走上去，也只能從階梯走下來。
 */
export function resolveOkinawaWalk(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
): { x: number; z: number } {
  return attemptStep(fromX, fromZ, toX, toZ)
    ?? attemptStep(fromX, fromZ, toX, fromZ)
    ?? attemptStep(fromX, fromZ, fromX, toZ)
    ?? { x: fromX, z: fromZ };
}

export const OKINAWA_WALK_SURFACE: WalkSurface = {
  heightAt: okinawaHeightAt,
  resolve: resolveOkinawaWalk,
};
