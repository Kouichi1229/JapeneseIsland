/**
 * 古剎・除夜鐘島的走面高度、步行範圍與碰撞（純計算）。
 *
 * 三條規則：
 * 1. 走面：古剎島台地坪 Y = 0；弁天山鐘樓高台 0.9m 與大本堂基壇 0.45m
 *    都只能走正面石階上去。
 * 2. 範圍：整座圓角島台（外緣留 `TEMPLE_WALK_MARGIN` 淨距）就是可行走區域，
 *    玩家不會踩到海面上；西端 `TEMPLE_ISLAND_ARRIVAL` 是登島落點。
 * 3. 障礙：建築牆體、山門立柱、石階扶手、櫃檯與常香爐一律不可穿越；
 *    弁天山鐘樓的四根木柱與石階護欄另加 `TEMPLE_PLAYER_RADIUS` 安全緩衝，
 *    一步超過 `TEMPLE_STEP_LIMIT` 的移動一律退回，不能從高台側邊滑落。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  TEMPLE_BELL_TOWER,
  TEMPLE_BLOCKS,
  TEMPLE_HONDO,
  TEMPLE_ISLAND,
  TEMPLE_ISLAND_ARRIVAL,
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

/** 登島落點：島台西端的石板參道口。 */
export const TEMPLE_SPAWN: readonly [number, number] = [TEMPLE_ISLAND_ARRIVAL.x, TEMPLE_ISLAND_ARRIVAL.z];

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

/** 點是否落在古剎島台（含島緣淨距）。 */
export function insideTempleIsland(x: number, z: number, margin = TEMPLE_WALK_MARGIN): boolean {
  return insideRoundedRect(x, z, TEMPLE_ISLAND_RECT, TEMPLE_ISLAND.cornerRadius, margin);
}

/** 古剎島台的障礙物碰撞盒（只留會推開玩家的種類）。 */
export const TEMPLE_WALK_OBSTACLES: readonly TempleRect[] = TEMPLE_BLOCKS
  .filter((block) => TEMPLE_SOLID_KINDS.includes(block.kind))
  .map((block) => block.rect);

export function templeIslandBlocked(x: number, z: number): boolean {
  return TEMPLE_WALK_OBSTACLES.some((rect) => pointInRect(x, z, rect));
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

/** 玩家的腳底高度：島台、石階與基壇共用同一條曲線。 */
export function templeIslandHeightAt(x: number, z: number): number {
  if (pointInRect(x, z, TEMPLE_BELL_TOWER.platform)) return TEMPLE_BELL_TOWER.platform.height;
  if (pointInRect(x, z, BELL_STAIR_RECT)) return bellStairHeight(z);
  if (pointInRect(x, z, TEMPLE_HONDO.podium)) return TEMPLE_HONDO.podium.height;
  if (pointInRect(x, z, HONDO_STAIR_RECT)) return hondoStairHeight(x);
  return 0;
}

/** 玩家是否可以站在島上的這一點（在島台內且不在障礙物裡）。 */
export function templeIslandWalkable(x: number, z: number): boolean {
  return insideTempleIsland(x, z) && !templeIslandBlocked(x, z);
}

/**
 * 單步位移是否合法：高低差超過 `TEMPLE_STEP_LIMIT` 一律擋下。
 * 因此鐘樓高台只能走正面石階上去，也無法從側邊滑落。
 */
export function templeStepAllowed(fromY: number, toY: number): boolean {
  return Math.abs(toY - fromY) <= TEMPLE_STEP_LIMIT;
}

/** 古剎參道走廊（供排除區稽核使用，植物／石燈籠／木牌不得踏進來）。 */
export const TEMPLE_CORRIDOR: TempleRect = {
  x0: TEMPLE_MAIN_PATH.x0,
  x1: TEMPLE_MAIN_PATH.x1,
  z0: TEMPLE_MAIN_PATH.z0,
  z1: TEMPLE_MAIN_PATH.z1,
};

/**
 * 一步位移的完整判定：先看終點是否可站立，再看高低差。
 * `from` 由呼叫端（3D 步行控制器）提供，兩邊共用同一條規則。
 */
export function templeStepWalkable(
  from: TemplePoint & { y: number },
  nextX: number,
  nextZ: number,
): boolean {
  if (!templeIslandWalkable(nextX, nextZ)) return false;
  return templeStepAllowed(from.y, templeIslandHeightAt(nextX, nextZ));
}
