/**
 * 古寺區的走面高度、步行範圍與碰撞（純計算）。
 *
 * 四條規則：
 * 1. 走面：古寺島台與神社同高（Y = 0）；連通橋橋面 0.1m、兩端 0.9m 緩坡；
 *    鐘樓高台 0.9m 只能走正面石階，大本堂基壇 0.45m 只能走正面石階。
 * 2. 範圍：左區神社中央參道、東側引道、連通橋與右區古寺島台（圓角矩形）連成一條路，
 *    島台外緣留 `TEMPLE_WALK_MARGIN` 淨距，玩家不會踩到海面上。
 * 3. 障礙：建築牆體、山門立柱、石階扶手、櫃檯與常香爐一律不可穿越。
 * 4. 高低差：一步超過 `TEMPLE_STEP_LIMIT` 的移動一律退回，玩家不能從高台側邊滑落，
 *    也不能從側邊擠上石階。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  TEMPLE_APPROACH,
  TEMPLE_BELL_TOWER,
  TEMPLE_BLOCKS,
  TEMPLE_BRIDGE,
  TEMPLE_HONDO,
  TEMPLE_ISLAND,
  TEMPLE_ISLAND_RECT,
  TEMPLE_MAIN_PATH,
  TEMPLE_SOLID_KINDS,
  type TempleRect,
} from '../../../../data/culture/templeIsland';
import {
  insideRoundedRect,
  pointInRect,
  ramp,
  type TemplePoint,
} from './templeIslandGeometry';

/** 島台外緣留給角色的淨距（公尺）。 */
export const TEMPLE_WALK_MARGIN = 0.45;

/** 一步允許的最大高低差：0.4m 讓石階斜坡走得上去，卻擋住 0.9m 高台與 0.45m 基壇側面。 */
export const TEMPLE_STEP_LIMIT = 0.4;

/** 古寺區以西的引道起點：從這裡開始套用高低差限制。 */
export const TEMPLE_AREA_MIN_X = 9;

/** 左區神社中央參道（與 `shrineLayout` 共用同一組數字）。 */
export const SHRINE_WALK_REGION: TempleRect = { x0: -7.2, x1: 7.2, z0: -19, z1: 21 };

export type TempleWalkZoneId = 'island' | 'bridge' | 'approach';

const BRIDGE_WALK: TempleRect = {
  x0: TEMPLE_BRIDGE.x0 - 0.2,
  x1: TEMPLE_BRIDGE.x1,
  z0: TEMPLE_BRIDGE.centerZ - TEMPLE_BRIDGE.walkHalfWidth,
  z1: TEMPLE_BRIDGE.centerZ + TEMPLE_BRIDGE.walkHalfWidth,
};

/** 鐘樓正面石階的外框（由高台邊緣往參道方向下降）。 */
export const BELL_STAIR_RECT: TempleRect = {
  x0: TEMPLE_BELL_TOWER.stairs.x0,
  x1: TEMPLE_BELL_TOWER.stairs.x1,
  z0: TEMPLE_BELL_TOWER.stairs.zBottom,
  z1: TEMPLE_BELL_TOWER.stairs.zTop,
};

/** 大本堂正面石階的外框（由基壇邊緣往參道方向下降）。 */
export const HONDO_STAIR_RECT: TempleRect = {
  x0: TEMPLE_HONDO.stairs.x0,
  x1: TEMPLE_HONDO.stairs.x1,
  z0: TEMPLE_HONDO.stairs.z0,
  z1: TEMPLE_HONDO.stairs.z1,
};

/** 點是否落在古寺島台（含島緣淨距）。 */
export function insideTempleIsland(x: number, z: number, margin = TEMPLE_WALK_MARGIN): boolean {
  return insideRoundedRect(x, z, TEMPLE_ISLAND_RECT, TEMPLE_ISLAND.cornerRadius, margin);
}

/** 點是否落在連通橋橋面（護欄內側的步行淨寬）。 */
export function insideBridgeWalk(x: number, z: number): boolean {
  return pointInRect(x, z, BRIDGE_WALK);
}

/** 點是否落在神社島東側引道。 */
export function insideApproachWalk(x: number, z: number): boolean {
  return pointInRect(x, z, TEMPLE_APPROACH.walk);
}

/** 玩家可以站立的古寺區分區（島台／橋面／引道）；不在任何一區就回傳 null。 */
export function templeWalkZone(x: number, z: number): TempleWalkZoneId | null {
  if (insideTempleIsland(x, z)) return 'island';
  if (insideBridgeWalk(x, z)) return 'bridge';
  if (insideApproachWalk(x, z)) return 'approach';
  return null;
}

/** 古寺區的障礙物碰撞盒（只留會推開玩家的種類）。 */
export const TEMPLE_WALK_OBSTACLES: readonly TempleRect[] = TEMPLE_BLOCKS
  .filter((block) => TEMPLE_SOLID_KINDS.includes(block.kind))
  .map((block) => block.rect);

export function templeIslandBlocked(x: number, z: number): boolean {
  return TEMPLE_WALK_OBSTACLES.some((rect) => pointInRect(x, z, rect));
}

/** 連通橋橋面高度：中央全高 0.1m，兩端各留 0.9m 緩坡銜接兩座島台。 */
export function bridgeDeckHeight(x: number): number {
  const { x0, x1, deckY, rampLength } = TEMPLE_BRIDGE;
  if (x <= x0 || x >= x1) return 0;
  const rise = Math.min(1, (x - x0) / rampLength);
  const fall = Math.min(1, (x1 - x) / rampLength);
  return deckY * Math.min(rise, fall);
}

/** 鐘樓石階：由參道（z = zBottom，高度 0）往高台（z = zTop，高度 0.9）連續上升。 */
export function bellStairHeight(z: number): number {
  const { zTop, zBottom } = TEMPLE_BELL_TOWER.stairs;
  return ramp(0, TEMPLE_BELL_TOWER.platform.height, (z - zBottom) / (zTop - zBottom));
}

/** 大本堂石階：由參道（x = x0，高度 0）往基壇（x = x1，高度 0.45）連續上升。 */
export function hondoStairHeight(x: number): number {
  const { x0, x1 } = TEMPLE_HONDO.stairs;
  return ramp(0, TEMPLE_HONDO.podium.height, (x - x0) / (x1 - x0));
}

/** 玩家的腳底高度：古寺島台、石階、基壇與連通橋共用同一條曲線。 */
export function templeIslandHeightAt(x: number, z: number): number {
  if (pointInRect(x, z, TEMPLE_BELL_TOWER.platform)) return TEMPLE_BELL_TOWER.platform.height;
  if (pointInRect(x, z, BELL_STAIR_RECT)) return bellStairHeight(z);
  if (pointInRect(x, z, TEMPLE_HONDO.podium)) return TEMPLE_HONDO.podium.height;
  if (pointInRect(x, z, HONDO_STAIR_RECT)) return hondoStairHeight(x);
  if (insideBridgeWalk(x, z)) return bridgeDeckHeight(x);
  return 0;
}

/** 玩家是否可以站在古寺區的這一點（分區內且不在障礙物裡）。 */
export function templeIslandWalkable(x: number, z: number): boolean {
  return templeWalkZone(x, z) !== null && !templeIslandBlocked(x, z);
}

/** 古寺區一帶（含引道與橋面）才套用高低差限制，左區神社原有地形不受影響。 */
export function inTempleArea(x: number): boolean {
  return x >= TEMPLE_AREA_MIN_X;
}

/**
 * 單步位移是否合法：起點或終點在古寺區時，高低差超過 `TEMPLE_STEP_LIMIT` 一律擋下。
 * 因此鐘樓高台只能走正面石階上去，也無法從側邊滑落。
 */
export function templeStepAllowed(fromX: number, fromY: number, toX: number, toY: number): boolean {
  if (!inTempleArea(fromX) && !inTempleArea(toX)) return true;
  return Math.abs(toY - fromY) <= TEMPLE_STEP_LIMIT;
}

/** 古寺參道走廊（供排除區稽核使用，植物／石燈籠／木牌不得踏進來）。 */
export const TEMPLE_CORRIDOR: TempleRect = {
  x0: TEMPLE_MAIN_PATH.x0,
  x1: TEMPLE_MAIN_PATH.x1,
  z0: TEMPLE_MAIN_PATH.z0,
  z1: TEMPLE_MAIN_PATH.z1,
};

/**
 * 一步位移的完整判定：先看終點是否可站立，再看高低差。
 * `currentHeight` 由呼叫端（3D 步行控制器）提供，兩邊共用同一條規則。
 */
export function templeStepWalkable(
  from: TemplePoint & { y: number },
  nextX: number,
  nextZ: number,
): boolean {
  if (!templeIslandWalkable(nextX, nextZ)) return false;
  return templeStepAllowed(from.x, from.y, nextX, templeIslandHeightAt(nextX, nextZ));
}
