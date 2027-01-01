/**
 * 姬路城護城河的走面與實體碰撞（純計算）。
 *
 * 三條規則，玩家、路人 NPC 與點擊落點共用同一份：
 * 1. 走面：島台草地 `HIMEJI_LAWN_Y`；石垣基座頂與橋面同高 `deckY`，
 *    橋面由外圍草地一段緩坡爬升，任何位置都連續、不會突然跳高。
 * 2. 護城河不可踏入：水帶（內緣 2.6m ～ 外圍石堤外皮）整圈封閉，
 *    只有正面朱紅木橋的中央走道能跨過去。
 * 3. 落水就被推回最近的岸：靠石垣一端推回基座頂，靠外圍一端推回草地，
 *    因此玩家只會自然停在岸邊，不會滑進水裡穿模。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  HIMEJI_BRIDGE,
  HIMEJI_CASTLE_BASE,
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

export interface HimejiPoint {
  x: number;
  z: number;
}

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

/** 是否站在木橋的中央走道上（只有這裡可以跨過護城河）。 */
export function himejiOnBridge(x: number, z: number): boolean {
  if (Math.abs(x) > HIMEJI_BRIDGE_WALK_HALF_WIDTH) return false;
  return z >= HIMEJI_BRIDGE.innerZ - 0.05 && z <= HIMEJI_BRIDGE.outerZ;
}

/** 橋面高度：外圍草地一段緩坡，之後水平通往石垣基座。 */
export function himejiBridgeDeckY(z: number): number {
  const { rampOuterZ, rampInnerZ, deckY } = HIMEJI_BRIDGE;
  if (z <= rampInnerZ) return deckY;
  if (z >= rampOuterZ) return HIMEJI_LAWN_Y;
  const t = clamp01((rampOuterZ - z) / (rampOuterZ - rampInnerZ));
  return HIMEJI_LAWN_Y + (deckY - HIMEJI_LAWN_Y) * t;
}

/** 玩家腳底高度：草地、木橋緩坡與石垣基座頂共用同一條曲線。 */
export function himejiTerrainHeightAt(x: number, z: number): number {
  if (himejiOnBridge(x, z)) return himejiBridgeDeckY(z);
  if (Math.hypot(x, z) <= HIMEJI_CASTLE_BASE.radiusTop) return HIMEJI_CASTLE_BASE.topY;
  return HIMEJI_LAWN_Y;
}

/** 岸邊判定的浮點容差：推到岸邊時多留一點縫，避免貼在邊界又被判成落水。 */
const SHORE_EPSILON = 1e-3;

/** 這一步是否踩進護城河水帶（木橋走道以外一律算落水）。 */
export function himejiMoatBlocksWater(x: number, z: number): boolean {
  const distance = Math.hypot(x, z);
  if (distance >= HIMEJI_MOAT_BLOCK_RADIUS - SHORE_EPSILON) return false;
  if (distance <= HIMEJI_CASTLE_BASE.radiusTop - HIMEJI_PLAYER_CLEARANCE + SHORE_EPSILON) return false;
  return !himejiOnBridge(x, z);
}

/**
 * 防穿模：站在水帶裡就推回最近的岸。
 * 靠石垣這一側推回基座頂邊緣，靠外圍這一側推回石堤外皮，
 * 切線方向保留，沿著岸邊走會自然滑行。
 */
export function resolveHimejiMoat(x: number, z: number): HimejiPoint {
  if (!himejiMoatBlocksWater(x, z)) return { x, z };
  const distance = Math.hypot(x, z);
  const nx = distance > 1e-6 ? x / distance : 0;
  const nz = distance > 1e-6 ? z / distance : 1;
  const innerShore = HIMEJI_BASE_WALK_RADIUS - SHORE_EPSILON;
  const outerShore = HIMEJI_MOAT_BLOCK_RADIUS + SHORE_EPSILON;
  const radius = distance - innerShore <= outerShore - distance ? innerShore : outerShore;
  return { x: nx * radius, z: nz * radius };
}

/**
 * 姬路城本體（石垣上的天守）的圓形碰撞。
 * 護城河的水帶與木橋兩側扶手都由 `resolveHimejiMoat` 的環形／走道判定處理，
 * 這裡只放天守本體這一顆量體。
 */
export function himejiCastleObstacles(): Array<{ x: number; z: number; radius: number }> {
  return [{ x: 0, z: 0, radius: 1.32 }];
}
