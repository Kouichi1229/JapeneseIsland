/**
 * 冬夜合掌村的玩家走面與碰撞（純計算）。
 *
 * 四條規則：
 * 1. 走面高度：城跡展望台的木棧雪階是連續斜坡，相逢橋兩端是 0.8m 緩坡，
 *    其餘雪地一律貼地 0，角色不會突然彈起或陷進橋板。
 * 2. 碰撞：合掌屋、候車亭、鳥居、神社本殿、公車、小亭與展望台木護欄的碰撞盒都會把玩家推開，
 *    相逢橋是可走表面而不是障礙物。
 * 3. 邊界：分區雪地外緣、莊川水面（只留橋面走廊）與村落可通行邊界都會把玩家擋住。
 * 4. 護欄與雪山坡：木護欄比照建築推出並保留 `playerRadius` 緩衝；有登記可通行邊界的分區
 *    （和田家聚落）會在雪道邊緣平滑夾制，玩家不會走進雪山斜坡內部。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_PLAYER } from '../../../data/shirakawa/player';
import { shirakawaWalkBounds, type ShirakawaWalkBounds } from '../../../data/shirakawa/walkBounds';
import {
  SHIRAKAWA_BRIDGE_DECK_Y,
  SHIRAKAWA_SOLID_KINDS,
  shirakawaPropById,
  shirakawaPropsForZone,
  type ShirakawaProp,
  type ShirakawaPropKind,
} from '../../../data/shirakawa/worldProps';
import { SHIRAKAWA_OBSERVATORY, shirakawaZone, type ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { propRect, pushCircleOutOfCircle, pushCircleOutOfRect } from './shirakawaGeometry';
import { observatoryStairCovers, observatoryStairHeight } from './shirakawaObservatoryStairs';
import { shirakawaObservatoryResolve } from './shirakawaObservatoryWalk';

export interface ShirakawaWalkPoint {
  x: number;
  z: number;
}

/** 相逢橋橋面：中央走廊 3m 寬、全長 13m，兩端各留 0.8m 緩坡。 */
export const SHIRAKAWA_BRIDGE_WALK = {
  halfWidth: 1.5,
  halfLength: 6.5,
  rampLength: 0.8,
} as const;

/** 莊川水面（z 向）：只有橋面走廊可以跨過。 */
export const SHIRAKAWA_RIVER_BAND = {
  halfDepth: 4.5,
  bridgeHalfWidth: 1.4,
} as const;

/** 相逢橋橋面高度：中央全高 0.70m，兩端 0.8m 緩坡銜接雪地。 */
export function shirakawaBridgeDeckHeight(x: number, z: number): number {
  const { halfWidth, halfLength, rampLength } = SHIRAKAWA_BRIDGE_WALK;
  if (Math.abs(x) > halfWidth || Math.abs(z) > halfLength) return 0;
  const ramp = Math.min(1, (halfLength - Math.abs(z)) / rampLength);
  return SHIRAKAWA_BRIDGE_DECK_Y * Math.max(0, ramp);
}

/** 玩家的腳底高度：樓梯斜坡、平台、橋面與雪地共用同一條曲線。 */
export function shirakawaWalkHeight(zoneId: ShirakawaZoneId, x: number, z: number): number {
  if (zoneId === 'bus_observatory') {
    // 木棧雪階與 3D 階梯共用 `shirakawaObservatoryStairs` 的座標：階梯長在正面（+z）。
    if (observatoryStairCovers(x, z)) return observatoryStairHeight(z);
    // 平台以外一律貼地 0：沒有階梯的邊緣不會再出現「可以走下去」的緩坡。
    const distance = Math.hypot(x - SHIRAKAWA_OBSERVATORY.x, z - SHIRAKAWA_OBSERVATORY.z);
    return distance <= SHIRAKAWA_OBSERVATORY.radius ? SHIRAKAWA_OBSERVATORY.height : 0;
  }
  if (zoneId === 'deai_bridge') return shirakawaBridgeDeckHeight(x, z);
  return 0;
}

/**
 * 雪松／杉樹的樹幹碰撞半徑（公尺）：樹冠 2.4m 寬，真正擋住玩家的是樹幹，
 * 因此用圓形碰撞而不是整個樹冠的方盒，玩家才能貼著樹邊平滑繞過去。
 */
export const SHIRAKAWA_TREE_TRUNK_RADIUS = 0.52;

export interface ShirakawaTreeCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
}

/** 分區內所有雪松／杉樹的樹幹碰撞圓（3D 樹木與步行碰撞共用同一份座標）。 */
export function shirakawaTreeColliders(zoneId: ShirakawaZoneId): ShirakawaTreeCollider[] {
  return shirakawaPropsForZone(zoneId)
    .filter((prop) => prop.kind === 'tree')
    .map((prop) => ({ id: prop.id, x: prop.x, z: prop.z, radius: SHIRAKAWA_TREE_TRUNK_RADIUS }));
}

/** 這一點是否被樹幹擋住（守門測試與點擊落點使用）。 */
export function shirakawaTreeBlockedAt(
  zoneId: ShirakawaZoneId,
  x: number,
  z: number,
  radius = SHIRAKAWA_PLAYER.radius,
): ShirakawaTreeCollider | null {
  for (const tree of shirakawaTreeColliders(zoneId)) {
    if (Math.hypot(x - tree.x, z - tree.z) < tree.radius + radius - 1e-9) return tree;
  }
  return null;
}

/** 可阻擋玩家的量體：建築、鳥居、公車、小亭與木護欄；橋面是可走表面，不算障礙。 */
export const SHIRAKAWA_PLAYER_BLOCKING_KINDS: readonly ShirakawaPropKind[] = [
  ...SHIRAKAWA_SOLID_KINDS,
  'fence',
];

export function shirakawaWalkObstacles(zoneId: ShirakawaZoneId): ShirakawaProp[] {
  return shirakawaPropsForZone(zoneId)
    .filter((prop) => SHIRAKAWA_PLAYER_BLOCKING_KINDS.includes(prop.kind) && prop.kind !== 'bridge');
}

/** 建築碰撞推出：連續 3 次迭代，轉角同時卡到兩棟房子也能被推到空地。 */
function pushOutOfBuildings(zoneId: ShirakawaZoneId, x: number, z: number): ShirakawaWalkPoint {
  const obstacles = shirakawaWalkObstacles(zoneId);
  let pointX = x;
  let pointZ = z;
  for (let pass = 0; pass < 3; pass += 1) {
    let moved = false;
    for (const obstacle of obstacles) {
      const pushed = pushCircleOutOfRect(pointX, pointZ, propRect(obstacle), SHIRAKAWA_PLAYER.radius);
      if (!pushed) continue;
      pointX = pushed.x;
      pointZ = pushed.z;
      moved = true;
    }
    if (!moved) break;
  }
  return { x: pointX, z: pointZ };
}

/**
 * 樹幹碰撞推出：雪松／杉樹一律視為圓柱，玩家撞上就被平滑推開，
 * 不會再直接穿樹而過。連續兩趟讓「樹後又貼著建築」的角落也能被推開。
 */
function pushOutOfTrees(zoneId: ShirakawaZoneId, x: number, z: number): ShirakawaWalkPoint {
  let pointX = x;
  let pointZ = z;
  for (let pass = 0; pass < 2; pass += 1) {
    let moved = false;
    for (const tree of shirakawaTreeColliders(zoneId)) {
      const pushed = pushCircleOutOfCircle(pointX, pointZ, tree.x, tree.z, tree.radius, SHIRAKAWA_PLAYER.radius);
      if (!pushed) continue;
      pointX = pushed.x;
      pointZ = pushed.z;
      moved = true;
    }
    if (!moved) break;
  }
  return { x: pointX, z: pointZ };
}

/**
 * 莊川河岸：水面不能直接走過去，只能沿橋面走廊跨到對岸。
 * 在橋上橫向跨出欄杆時夾回橋面，從河岸踏進水面時退回原岸。
 */
function keepOnRiverBanks(point: ShirakawaWalkPoint, from?: ShirakawaWalkPoint): ShirakawaWalkPoint {
  const { halfDepth, bridgeHalfWidth } = SHIRAKAWA_RIVER_BAND;
  if (Math.abs(point.z) >= halfDepth || Math.abs(point.x) <= bridgeHalfWidth) return point;
  const wasOnBridge = Boolean(from && Math.abs(from.x) <= bridgeHalfWidth && Math.abs(from.z) < halfDepth);
  if (wasOnBridge) return { x: Math.sign(point.x) * bridgeHalfWidth, z: point.z };
  const bank = from && Math.abs(from.z) >= halfDepth ? Math.sign(from.z) : Math.sign(point.z) || 1;
  return { x: point.x, z: bank * halfDepth };
}

/** 分區雪地外緣：把玩家夾回可走的圓盤內。 */
function clampToZone(point: ShirakawaWalkPoint, zoneId: ShirakawaZoneId): ShirakawaWalkPoint {
  const limit = shirakawaZone(zoneId).radius - SHIRAKAWA_PLAYER.edgeMargin;
  const distance = Math.hypot(point.x, point.z);
  if (distance <= limit) return point;
  const ratio = limit / distance;
  return { x: point.x * ratio, z: point.z * ratio };
}

/**
 * 村落可通行邊界：把玩家夾回雪道矩形內，保留 `playerRadius` 的牆面淨距。
 * 沿著邊界平行走仍然順暢（只夾住越界的那一軸），不會一走到底就被黏住。
 */
export function clampToWalkBounds(
  point: ShirakawaWalkPoint,
  bounds: ShirakawaWalkBounds,
  radius = SHIRAKAWA_PLAYER.radius,
): ShirakawaWalkPoint {
  const minX = bounds.minX + radius;
  const maxX = bounds.maxX - radius;
  const minZ = bounds.minZ + radius;
  const maxZ = bounds.maxZ - radius;
  return {
    x: Math.min(maxX, Math.max(minX, point.x)),
    z: Math.min(maxZ, Math.max(minZ, point.z)),
  };
}

/** 點是否落在村落可通行邊界內（守門測試與點擊落點使用）。 */
export function isInsideWalkBounds(
  zoneId: ShirakawaZoneId,
  x: number,
  z: number,
  radius = SHIRAKAWA_PLAYER.radius,
): boolean {
  const bounds = shirakawaWalkBounds(zoneId);
  if (!bounds) return true;
  const clamped = clampToWalkBounds({ x, z }, bounds, radius);
  return Math.abs(clamped.x - x) < 1e-9 && Math.abs(clamped.z - z) < 1e-9;
}

/**
 * 把一步移動夾回合法走面：先推離建築與木護欄，再處理展望台高台／階梯、河岸、
 * 分區邊界與村落可通行邊界。
 * `from` 是移動前的位置，用來決定被河面擋住時要退回哪一岸，
 * 以及這一步是「從階梯正面入口上樓」還是「從階梯側面硬擠」。
 */
export function shirakawaResolveWalkPosition(
  zoneId: ShirakawaZoneId,
  x: number,
  z: number,
  from?: ShirakawaWalkPoint,
): ShirakawaWalkPoint {
  const treed = pushOutOfTrees(zoneId, x, z);
  const pushed = pushOutOfBuildings(zoneId, treed.x, treed.z);
  const walked = zoneId === 'bus_observatory'
    ? shirakawaObservatoryResolve(pushed.x, pushed.z, from)
    : pushed;
  const banked = zoneId === 'deai_bridge' ? keepOnRiverBanks(walked, from) : walked;
  const zoned = clampToZone(banked, zoneId);
  const bounds = shirakawaWalkBounds(zoneId);
  return bounds ? clampToWalkBounds(zoned, bounds) : zoned;
}

/** 出生點：接駁巴士的下車點，先確認沒有站在建築裡。 */
export function shirakawaWalkSpawn(zoneId: ShirakawaZoneId): ShirakawaWalkPoint {
  const arrival = shirakawaZone(zoneId).arrival;
  return shirakawaResolveWalkPosition(zoneId, arrival.x, arrival.z);
}

/** 搭話站位：站在 NPC 正前方 1.05m 處，面向對方才不會隔著牆說話。 */
export function shirakawaTalkStandPoint(npc: { x: number; z: number; facing: number }): ShirakawaWalkPoint {
  const reach = 1.05;
  return {
    x: npc.x + Math.sin(npc.facing) * reach,
    z: npc.z + Math.cos(npc.facing) * reach,
  };
}

/** 分區內是否有這個可碰撞量體；守門測試用。 */
export function shirakawaWalkBlockingProp(zoneId: ShirakawaZoneId, propId: string): ShirakawaProp | undefined {
  const prop = shirakawaPropById(propId);
  if (!prop || prop.zoneId !== zoneId) return undefined;
  return SHIRAKAWA_PLAYER_BLOCKING_KINDS.includes(prop.kind) && prop.kind !== 'bridge' ? prop : undefined;
}
