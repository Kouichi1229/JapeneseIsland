/**
 * 沖繩旅行島五大觀光沙盒區的地形高度與碰撞（純計算）。
 *
 * 可站立高度由四塊立體地形組成：
 * 1. 瀨長島・展望海角的純白階梯露台（逐階台階＋頂端平台）。
 * 2. 首里古街的石疊緩坡丘陵（南坡上升、平台、北坡下降）。
 * 3. 竹富島跨海弧形木橋（中段抬高的弧線）。
 * 4. ゆいレール三座高架月台（2m 踏面＋8 階登車階梯，見 `okinawaYuiRailPlatform`）。
 *
 * 可走邊界是「主島圓盤 ∪ 星砂沙洲 ∪ 跨海木橋」，建築外牆與露台側面另有碰撞箱；
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { WalkSurface } from '../../world/engine/walkSurface';
import { OKINAWA_OBSTACLE_BOXES } from '../../../data/okinawa/worldProps';
import {
  OKINAWA_SANDBOX_RADIUS,
  OKINAWA_SHURI_HILL,
  OKINAWA_TAKETOMI_BRIDGE,
  OKINAWA_TAKETOMI_ISLET,
  OKINAWA_TERRACE_ZONE,
} from './okinawaWorldLayout';
import { railPlatformHeightAt } from './okinawaYuiRailPlatform';

export { OKINAWA_SANDBOX_RADIUS, OKINAWA_SHURI_HILL, OKINAWA_TAKETOMI_BRIDGE, OKINAWA_TAKETOMI_ISLET, OKINAWA_TERRACE_ZONE };

export const OKINAWA_GROUND_Y = 0;
/** 一階可跨越的最大高度差；超過視為牆面（平台側面、丘陵邊坡與建築外牆）。 */
export const OKINAWA_MAX_STEP_RISE = 0.3;
/** 角色碰撞半徑：建築碰撞箱會統一外擴這個距離。 */
export const OKINAWA_ACTOR_RADIUS = 0.32;

/**
 * 瀨長島白色露台的尺寸（以「露台本地座標」定義）。
 *
 * 原點 `x`／`z` 是第一階前緣，階梯沿 -z 方向逐階升高，走完 `stepCount` 階後接上頂端平台。
 * 沙盒中的實際落點與朝向見 `OKINAWA_TERRACE_ZONE`。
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
/** 平台最外側（靠海）的本地 z。 */
export const SENAGA_TERRACE_BACK_Z =
  SENAGA_TERRACE.z - SENAGA_TERRACE_STAIRS_DEPTH - SENAGA_TERRACE.platformDepth;
export const SENAGA_TERRACE_TOTAL_DEPTH = SENAGA_TERRACE_STAIRS_DEPTH + SENAGA_TERRACE.platformDepth;

/** 露台本地座標（第一階前緣為原點基準）的可站立高度。 */
export function senagaTerraceHeightAt(x: number, z: number): number {
  if (Math.abs(x - SENAGA_TERRACE.x) > SENAGA_TERRACE.halfWidth) return OKINAWA_GROUND_Y;
  const depth = SENAGA_TERRACE.z - z;
  if (depth < 0) return OKINAWA_GROUND_Y;
  if (depth < SENAGA_TERRACE_STAIRS_DEPTH) {
    const step = Math.min(SENAGA_TERRACE.stepCount - 1, Math.floor(depth / SENAGA_TERRACE.stepDepth));
    return (step + 1) * SENAGA_TERRACE.stepRise;
  }
  if (depth <= SENAGA_TERRACE_TOTAL_DEPTH) return SENAGA_TERRACE_PLATFORM_Y;
  return OKINAWA_GROUND_Y;
}

const TERRACE_COS = Math.cos(OKINAWA_TERRACE_ZONE.rotation);
const TERRACE_SIN = Math.sin(OKINAWA_TERRACE_ZONE.rotation);

/** 沙盒世界座標 → 露台本地座標。 */
export function senagaTerraceLocalPoint(x: number, z: number): { x: number; z: number } {
  const dx = x - OKINAWA_TERRACE_ZONE.x;
  const dz = z - OKINAWA_TERRACE_ZONE.z;
  return {
    x: SENAGA_TERRACE.x + dx * TERRACE_COS - dz * TERRACE_SIN,
    z: SENAGA_TERRACE.z + dx * TERRACE_SIN + dz * TERRACE_COS,
  };
}

/** 露台本地座標 → 沙盒世界座標。 */
export function senagaZonePoint(localX: number, localZ: number): { x: number; z: number } {
  const dx = localX - SENAGA_TERRACE.x;
  const dz = localZ - SENAGA_TERRACE.z;
  return {
    x: OKINAWA_TERRACE_ZONE.x + dx * TERRACE_COS + dz * TERRACE_SIN,
    z: OKINAWA_TERRACE_ZONE.z - dx * TERRACE_SIN + dz * TERRACE_COS,
  };
}

/** 沙盒中的白色階梯高度（露台以外一律回傳 0）。 */
export function senagaZoneHeightAt(x: number, z: number): number {
  const local = senagaTerraceLocalPoint(x, z);
  return senagaTerraceHeightAt(local.x, local.z);
}

/** 第 `index` 階（0 起算）踏面中心的世界座標；測試與 3D 場景共用。 */
export function senagaZoneStepCenter(index: number): { x: number; z: number } {
  return senagaZonePoint(
    SENAGA_TERRACE.x,
    SENAGA_TERRACE.z - (index + 0.5) * SENAGA_TERRACE.stepDepth,
  );
}

/** 露台正前方的安全空地（`distance` 公尺處，面向階梯）。 */
export function senagaZoneApproachPoint(distance = 1.4): { x: number; z: number } {
  return senagaZonePoint(SENAGA_TERRACE.x, SENAGA_TERRACE.z + distance);
}

/** 頂端平台中心的世界座標。 */
export const SENAGA_ZONE_PLATFORM_CENTER = senagaZonePoint(
  SENAGA_TERRACE.x,
  SENAGA_TERRACE.z - SENAGA_TERRACE_STAIRS_DEPTH - SENAGA_TERRACE.platformDepth / 2,
);

/** 首里古街丘陵的可站立高度（石疊緩坡→平台→北側緩降）。 */
export function shuriHillHeightAt(x: number, z: number): number {
  const hill = OKINAWA_SHURI_HILL;
  if (x < hill.minX || x > hill.maxX) return OKINAWA_GROUND_Y;
  if (z > hill.rampUpStartZ || z < hill.rampDownEndZ) return OKINAWA_GROUND_Y;
  if (z > hill.plateauStartZ) {
    const t = (hill.rampUpStartZ - z) / (hill.rampUpStartZ - hill.plateauStartZ);
    return t * hill.topY;
  }
  if (z >= hill.plateauEndZ) return hill.topY;
  const t = (hill.plateauEndZ - z) / (hill.plateauEndZ - hill.rampDownEndZ);
  return (1 - t) * hill.topY;
}

/** 跨海弧形木橋的橋面高度（橋外一律回傳 0）。 */
export function taketomiBridgeHeightAt(x: number, z: number): number {
  const bridge = OKINAWA_TAKETOMI_BRIDGE;
  if (Math.abs(x) > bridge.halfWidth) return OKINAWA_GROUND_Y;
  if (z > bridge.nearZ || z < bridge.farZ) return OKINAWA_GROUND_Y;
  const t = (bridge.nearZ - z) / (bridge.nearZ - bridge.farZ);
  return Math.sin(Math.PI * t) * bridge.rise;
}

export function okinawaHeightAt(x: number, z: number): number {
  return Math.max(
    OKINAWA_GROUND_Y,
    senagaZoneHeightAt(x, z),
    shuriHillHeightAt(x, z),
    taketomiBridgeHeightAt(x, z),
    railPlatformHeightAt(x, z),
  );
}

/** 是否落在可走區域：主島圓盤、星砂沙洲或跨海木橋。 */
export function isOkinawaWalkable(x: number, z: number): boolean {
  if (Math.hypot(x, z) <= OKINAWA_SANDBOX_RADIUS) return true;
  const islet = OKINAWA_TAKETOMI_ISLET;
  if (Math.hypot(x - islet.x, z - islet.z) <= islet.radius) return true;
  const bridge = OKINAWA_TAKETOMI_BRIDGE;
  return Math.abs(x) <= bridge.halfWidth && z <= bridge.nearZ && z >= bridge.farZ;
}

/** 建築外牆、門墩與大型道具的碰撞箱（含角色半徑外擴）。 */
export function isOkinawaBlocked(x: number, z: number, radius = OKINAWA_ACTOR_RADIUS): boolean {
  return OKINAWA_OBSTACLE_BOXES.some((box) => (
    x > box.minX - radius && x < box.maxX + radius
      && z > box.minZ - radius && z < box.maxZ + radius
  ));
}

function insideTerraceFootprint(local: { x: number; z: number }): boolean {
  return Math.abs(local.x - SENAGA_TERRACE.x) <= SENAGA_TERRACE.halfWidth
    && local.z <= SENAGA_TERRACE.z
    && local.z >= SENAGA_TERRACE.z - SENAGA_TERRACE_TOTAL_DEPTH;
}

/**
 * 白色露台的側面與後方是欄杆：只能從正面階梯走上高台。
 * 從側面或後方切入台階一律擋下，避免角色穿牆瞬移上平台。
 */
function terraceSideBlocked(fromX: number, fromZ: number, toX: number, toZ: number): boolean {
  const from = senagaTerraceLocalPoint(fromX, fromZ);
  const to = senagaTerraceLocalPoint(toX, toZ);
  if (!insideTerraceFootprint(to) || insideTerraceFootprint(from)) return false;
  return from.z <= SENAGA_TERRACE.z;
}

export interface OkinawaWalkFilter {
  /** 自訂可走邊界（分區地圖用）；預設整個沙盒。 */
  walkable?: (x: number, z: number) => boolean;
  /** 自訂碰撞判定（分區地圖只擋當前地圖的建築）。 */
  blocked?: (x: number, z: number, radius: number) => boolean;
}

function attemptStep(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  filter?: OkinawaWalkFilter,
): { x: number; z: number } | null {
  const walkable = filter?.walkable ?? isOkinawaWalkable;
  const blocked = filter?.blocked ?? isOkinawaBlocked;
  if (!walkable(toX, toZ)) return null;
  if (blocked(toX, toZ, OKINAWA_ACTOR_RADIUS)) return null;
  if (terraceSideBlocked(fromX, fromZ, toX, toZ)) return null;
  const climb = okinawaHeightAt(toX, toZ) - okinawaHeightAt(fromX, fromZ);
  if (Math.abs(climb) > OKINAWA_MAX_STEP_RISE) return null;
  return { x: toX, z: toZ };
}

/**
 * 把一次位移套用到五大觀光區的地形上。
 *
 * 被擋住時依序退回單軸位移，讓角色能沿著外牆、護欄與丘陵邊坡滑行；
 * 因此上露台只能走正面階梯，過海只能走木橋。
 * `filter` 供分區地圖替換可走邊界與碰撞箱，預設維持整座沙盒。
 */
export function resolveOkinawaWalk(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  filter?: OkinawaWalkFilter,
): { x: number; z: number } {
  return attemptStep(fromX, fromZ, toX, toZ, filter)
    ?? attemptStep(fromX, fromZ, toX, fromZ, filter)
    ?? attemptStep(fromX, fromZ, fromX, toZ, filter)
    ?? { x: fromX, z: fromZ };
}

export const OKINAWA_WALK_SURFACE: WalkSurface = {
  heightAt: okinawaHeightAt,
  resolve: resolveOkinawaWalk,
};

/**
 * 登島觀光漫遊（單島箱庭）時瀨長島露台的落點：島嶼本地座標，
 * 與景點資料 `okinawa-spot-8` 的 offset 一致，3D 地標群組以這裡為原點組裝。
 */
export const OKINAWA_WALK_TERRACE_ORIGIN = { x: 0, z: -7.6 } as const;

/** 景點箱庭的露台高度（沿用同一組露台尺寸，只是搬到景點落點）。 */
export function okinawaWalkTerraceHeightAt(x: number, z: number): number {
  return senagaTerraceHeightAt(
    x + (SENAGA_TERRACE.x - OKINAWA_WALK_TERRACE_ORIGIN.x),
    z + (SENAGA_TERRACE.z - OKINAWA_WALK_TERRACE_ORIGIN.z),
  );
}
