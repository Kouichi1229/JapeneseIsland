/**
 * 荻町城跡展望台的高台與木棧雪階實體碰撞（純計算）。
 *
 * 三條紅線：
 * 1. 高台（2.4m）與地面（0m）之間只能透過階梯最底端入口與最頂端出口連通。
 * 2. 高台四周是實體圍欄：站在高台上無法從沒有階梯的邊緣直接滑落。
 * 3. 木棧階梯左右兩側是實體扶手牆：只能從階梯正面入口沿坡度上下，
 *    不能從側邊硬擠上樓梯，也不能從階梯側面跳下斜坡。
 * 走面高度仍由 `shirakawaWalkSurface.shirakawaWalkHeight` 提供，本檔只管走不走得過去。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_PLAYER } from '../../../data/shirakawa/player';
import { SHIRAKAWA_OBSERVATORY } from '../../../data/shirakawa/zones';
import { SHIRAKAWA_OBSERVATORY_STAIR } from './shirakawaObservatoryStairs';

export interface ShirakawaObservatoryPoint {
  x: number;
  z: number;
}

export type ShirakawaObservatoryStand = 'platform' | 'stairs' | 'ground';

const CENTER = { x: SHIRAKAWA_OBSERVATORY.x, z: SHIRAKAWA_OBSERVATORY.z };

/** 高台可走半徑：扣掉玩家半徑，走到圍欄前就停下，不會穿出平台。 */
export const SHIRAKAWA_PLATFORM_WALK_RADIUS = SHIRAKAWA_OBSERVATORY.radius - SHIRAKAWA_PLAYER.radius;

/** 高台側壁：地面玩家離平台中心至少要保留這個距離，爬不上無階梯的坡。 */
export const SHIRAKAWA_PLATFORM_WALL_RADIUS = SHIRAKAWA_OBSERVATORY.radius + SHIRAKAWA_PLAYER.radius;

/** 階梯走道半寬：兩側扶手牆各扣掉玩家半徑。 */
export const SHIRAKAWA_STAIR_LANE_HALF_WIDTH = SHIRAKAWA_OBSERVATORY_STAIR.width / 2 - SHIRAKAWA_PLAYER.radius;

/** 階梯兩側扶手牆外緣：地面玩家靠不到樓梯側面。 */
export const SHIRAKAWA_STAIR_WALL_HALF_WIDTH = SHIRAKAWA_OBSERVATORY_STAIR.width / 2 + SHIRAKAWA_PLAYER.radius;

/** 階梯走道往平台內延伸的長度：階梯頂與平台連通，玩家不會卡在平台邊緣。 */
export const SHIRAKAWA_STAIR_LANE_OVERLAP = 0.6;

function distanceToCenter(x: number, z: number): number {
  return Math.hypot(x - CENTER.x, z - CENTER.z);
}

/** 階梯走道（含往平台內延伸的一小段）：只有這裡能上下高台。 */
export function shirakawaStairLaneCovers(x: number, z: number): boolean {
  const { footZ, topZ } = SHIRAKAWA_OBSERVATORY_STAIR;
  return Math.abs(x - CENTER.x) <= SHIRAKAWA_STAIR_LANE_HALF_WIDTH
    && z <= footZ
    && z >= topZ - SHIRAKAWA_STAIR_LANE_OVERLAP;
}

/** 浮點容差：夾回圍欄內側的點不會因為 1e-15 的誤差被判成地面。 */
const STAND_EPSILON = 1e-6;

/** 玩家站在高台、階梯走道還是地面：階梯優先於平台，平台優先於地面。 */
export function shirakawaObservatoryStand(x: number, z: number): ShirakawaObservatoryStand {
  if (shirakawaStairLaneCovers(x, z)) return 'stairs';
  if (distanceToCenter(x, z) <= SHIRAKAWA_PLATFORM_WALK_RADIUS + STAND_EPSILON) return 'platform';
  return 'ground';
}

/** 夾回階梯走道中線兩側（扶手牆）。 */
function clampToStairLane(x: number): number {
  const offset = Math.max(
    -SHIRAKAWA_STAIR_LANE_HALF_WIDTH,
    Math.min(SHIRAKAWA_STAIR_LANE_HALF_WIDTH, x - CENTER.x),
  );
  return CENTER.x + offset;
}

/** 夾回高台可走圓盤（圍欄內側）。 */
function clampInsidePlatform(x: number, z: number): ShirakawaObservatoryPoint {
  const dx = x - CENTER.x;
  const dz = z - CENTER.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= SHIRAKAWA_PLATFORM_WALK_RADIUS) return { x, z };
  const ratio = SHIRAKAWA_PLATFORM_WALK_RADIUS / (distance || 1);
  return { x: CENTER.x + dx * ratio, z: CENTER.z + dz * ratio };
}

/** 高台側壁：地面玩家徑向推到牆外，沿著坡壁滑動。 */
function pushOutsidePlatform(x: number, z: number): ShirakawaObservatoryPoint {
  const dx = x - CENTER.x;
  const dz = z - CENTER.z;
  const distance = Math.hypot(dx, dz);
  if (distance >= SHIRAKAWA_PLATFORM_WALL_RADIUS) return { x, z };
  const ratio = SHIRAKAWA_PLATFORM_WALL_RADIUS / (distance || 1);
  return { x: CENTER.x + dx * ratio, z: CENTER.z + dz * ratio };
}

/** 階梯兩側扶手牆的橫向阻擋：只擋左右，沿著牆前後滑動仍然順暢。 */
function blockedByStairWall(x: number, z: number): boolean {
  return z <= SHIRAKAWA_OBSERVATORY_STAIR.footZ
    && Math.abs(x - CENTER.x) < SHIRAKAWA_STAIR_WALL_HALF_WIDTH;
}

/**
 * 把一步移動夾回展望台的合法走面。
 * `from` 是移動前的位置，用來判斷這一步是「從階梯正面入口上樓」還是「從側面硬擠」；
 * 沒有 `from` 時（出生點、搭話站位、點擊落點）視同站在目標點所屬的走面上。
 */
export function shirakawaObservatoryResolve(
  x: number,
  z: number,
  from?: ShirakawaObservatoryPoint,
): ShirakawaObservatoryPoint {
  const nextStand = shirakawaObservatoryStand(x, z);
  const fromStand = from ? shirakawaObservatoryStand(from.x, from.z) : nextStand;
  const { footZ, topZ } = SHIRAKAWA_OBSERVATORY_STAIR;

  if (fromStand === 'platform') {
    // 高台：只能留在圍欄內，或從階梯頂出口走進走道；其餘方向一律被圍欄擋住。
    if (nextStand === 'stairs') return { x: clampToStairLane(x), z };
    return clampInsidePlatform(x, z);
  }

  if (fromStand === 'stairs') {
    // 階梯上：兩側扶手牆夾住，只能沿坡度上下；走完最底端才回到地面。
    if (nextStand === 'platform') return clampInsidePlatform(x, z);
    if (z > footZ) return { x: clampToStairLane(x), z };
    return { x: clampToStairLane(x), z: Math.max(z, topZ - SHIRAKAWA_STAIR_LANE_OVERLAP) };
  }

  // 地面：高台側壁與階梯側牆都是實體，只有階梯正面入口能走上高台。
  const enteringFromFoot = Boolean(
    from
    && from.z >= footZ
    && Math.abs(from.x - CENTER.x) <= SHIRAKAWA_OBSERVATORY_STAIR.width / 2,
  );
  if (nextStand === 'stairs' && enteringFromFoot) return { x: clampToStairLane(x), z };

  const outside = pushOutsidePlatform(x, z);
  if (blockedByStairWall(outside.x, outside.z)) {
    return { x: from ? from.x : outside.x, z: outside.z };
  }
  return outside;
}
