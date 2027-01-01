/**
 * 姬路城護城河的走面與實體碰撞（純計算）。
 *
 * 四條規則，玩家、路人 NPC 與點擊落點共用同一份：
 * 1. 走面：島台草地 `HIMEJI_LAWN_Y`；石垣平台頂與橋面內端同高 `deckY`，
 *    木橋由外圍草地一段平滑拱形爬升，任何位置都連續、不會突然跳高。
 * 2. 護城河不可踏入：水帶（內緣 3.2m ～ 外圍石堤外皮）整圈封閉，
 *    只有正面朱紅木橋的中央走道能跨過去。
 * 3. 落水就被推回最近的岸：靠石垣一端推回平台頂，靠外圍一端推回草地，
 *    因此玩家只會自然停在岸邊，不會滑進水裡穿模。
 * 4. 雙向 100% 通行：木橋的走面走廊（`walkInnerZ`）刻意壓進石垣平台內，
 *    與平台可站範圍重疊，橋頭沒有「兩條走面之間的夾縫」，
 *    走進去、走回來都是同一條連續曲面。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  HIMEJI_BRIDGE,
  HIMEJI_CASTLE_BASE,
  HIMEJI_CASTLE_CENTER,
  HIMEJI_LAWN_Y,
  HIMEJI_MOAT,
} from '../../../data/world/himejiLayout';

/** 玩家碰撞半徑（公尺），與 `islandLayout` 的 `ACTOR_RADIUS` 相同。 */
export const HIMEJI_PLAYER_CLEARANCE = 0.28;

/** 外圍石堤的外皮半徑：玩家最遠只能站到這裡。 */
export const HIMEJI_BANK_OUTER_EDGE = HIMEJI_MOAT.bankRadius + HIMEJI_MOAT.bankHalfDepth;

/** 護城河封閉帶的外緣（含玩家半徑）。 */
export const HIMEJI_MOAT_BLOCK_RADIUS = HIMEJI_BANK_OUTER_EDGE + HIMEJI_PLAYER_CLEARANCE;

/** 石垣基座頂可站範圍（含玩家半徑的內縮）。 */
export const HIMEJI_BASE_WALK_RADIUS = HIMEJI_CASTLE_BASE.radiusTop - HIMEJI_PLAYER_CLEARANCE;

/** 橋面中央走道的可通行半寬（含玩家半徑）。 */
export const HIMEJI_BRIDGE_WALK_HALF_WIDTH = HIMEJI_BRIDGE.halfWidth - HIMEJI_PLAYER_CLEARANCE;

/** 走面對齊的浮點容差。 */
const EDGE_EPSILON = 0.02;

export interface HimejiPoint {
  x: number;
  z: number;
}

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

/** 三次平滑函式：兩端的一階導數都是 0，橋頭與平台、草地的斜率完全對齊。 */
function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/** 島台本地座標 → 姬路城本地座標（整組城郭的圓心在 `HIMEJI_CASTLE_CENTER`）。 */
export function himejiToCastleLocal(x: number, z: number): HimejiPoint {
  return { x: x - HIMEJI_CASTLE_CENTER[0], z: z - HIMEJI_CASTLE_CENTER[1] };
}

/** 姬路城本地座標 → 島台本地座標。 */
export function himejiToIslandPoint(localX: number, localZ: number): HimejiPoint {
  return { x: localX + HIMEJI_CASTLE_CENTER[0], z: localZ + HIMEJI_CASTLE_CENTER[1] };
}

/** 是否站在木橋的中央走道上（只有這裡可以跨過護城河）。 */
export function himejiOnBridge(x: number, z: number): boolean {
  const local = himejiToCastleLocal(x, z);
  return himejiOnBridgeLocal(local.x, local.z);
}

/** 姬路城本地座標版的橋面走道判定。 */
export function himejiOnBridgeLocal(localX: number, localZ: number): boolean {
  if (Math.abs(localX) > HIMEJI_BRIDGE_WALK_HALF_WIDTH) return false;
  return localZ >= HIMEJI_BRIDGE.walkInnerZ - EDGE_EPSILON && localZ <= HIMEJI_BRIDGE.outerZ;
}

/**
 * 橋面相對外圍草地的抬升（0 → `HIMEJI_BRIDGE.rise`）。
 * 兩端都收在 0，所以「草地 → 橋面」與「橋面 → 石垣平台」都是平滑銜接。
 */
export function himejiBridgeHeightAt(localZ: number): number {
  const { rampInnerZ, rampOuterZ, rise } = HIMEJI_BRIDGE;
  if (localZ >= rampOuterZ) return 0;
  if (localZ <= rampInnerZ) return rise;
  return rise * smoothstep((rampOuterZ - localZ) / (rampOuterZ - rampInnerZ));
}

/** 橋面絕對高度（草地 + 抬升）。 */
export function himejiBridgeDeckY(localZ: number): number {
  return HIMEJI_LAWN_Y + himejiBridgeHeightAt(localZ);
}

/** 玩家腳底高度：草地、木橋緩坡與石垣平台頂共用同一條曲線。 */
export function himejiTerrainHeightAt(x: number, z: number): number {
  const local = himejiToCastleLocal(x, z);
  if (himejiOnBridgeLocal(local.x, local.z)) return himejiBridgeDeckY(local.z);
  if (Math.hypot(local.x, local.z) <= HIMEJI_CASTLE_BASE.radiusTop) return HIMEJI_CASTLE_BASE.topY;
  return HIMEJI_LAWN_Y;
}

/** 岸邊判定的浮點容差：推到岸邊時多留一點縫，避免貼在邊界又被判成落水。 */
const SHORE_EPSILON = 1e-3;

/** 這一步是否踩進護城河水帶（木橋走道以外一律算落水）。 */
export function himejiMoatBlocksWater(x: number, z: number): boolean {
  const local = himejiToCastleLocal(x, z);
  const distance = Math.hypot(local.x, local.z);
  if (distance >= HIMEJI_MOAT_BLOCK_RADIUS - SHORE_EPSILON) return false;
  if (distance <= HIMEJI_BASE_WALK_RADIUS + SHORE_EPSILON) return false;
  return !himejiOnBridgeLocal(local.x, local.z);
}

/**
 * 防穿模：站在水帶裡就推回最近的岸。
 * 靠石垣這一側推回平台頂邊緣，靠外圍這一側推回石堤外皮，
 * 切線方向保留，沿著岸邊走會自然滑行。
 */
export function resolveHimejiMoat(x: number, z: number): HimejiPoint {
  if (!himejiMoatBlocksWater(x, z)) return { x, z };
  const local = himejiToCastleLocal(x, z);
  const distance = Math.hypot(local.x, local.z);
  const nx = distance > 1e-6 ? local.x / distance : 0;
  const nz = distance > 1e-6 ? local.z / distance : 1;
  const innerShore = HIMEJI_BASE_WALK_RADIUS - SHORE_EPSILON;
  const outerShore = HIMEJI_MOAT_BLOCK_RADIUS + SHORE_EPSILON;
  const radius = distance - innerShore <= outerShore - distance ? innerShore : outerShore;
  return himejiToIslandPoint(nx * radius, nz * radius);
}

/**
 * 木橋橋板（實際過水的橋面）在世界座標的範圍：測試、導覽與相機取景共用。
 * 走面走廊比橋板更往平台內延伸，那一段屬於石垣平台本身，不是橋面。
 */
export function himejiBridgeCorridor() {
  const start = himejiToIslandPoint(0, HIMEJI_BRIDGE.deckInnerZ);
  const end = himejiToIslandPoint(0, HIMEJI_BRIDGE.outerZ);
  return { x: 0, halfWidth: HIMEJI_BRIDGE_WALK_HALF_WIDTH, zMin: start.z, zMax: end.z };
}

/**
 * 姬路城本體的圓形碰撞：石垣上的大天守與左右連立小天守合成一顆量體。
 * 護城河的水帶與木橋兩側扶手都由 `resolveHimejiMoat` 的環形／走道判定處理。
 */
export function himejiCastleObstacles(): Array<{ x: number; z: number; radius: number }> {
  const center = himejiToIslandPoint(0, 0);
  return [{ x: center.x, z: center.z, radius: 1.95 }];
}
