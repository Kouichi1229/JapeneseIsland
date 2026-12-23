/**
 * 戀愛心動島的純幾何：高度、邊界與運河碰撞。
 *
 * 這裡不引入 three.js，讓單元測試可以直接驗證走道連通與高度；
 * 場景元件只負責把這些數值畫成 mesh。
 */
import {
  LOVE_BRIDGES,
  LOVE_CANAL_PATH,
  LOVE_CANAL,
  LOVE_DOCK_END_Z,
  LOVE_PLAZA_RADIUS,
  LOVE_STAIR,
  LOVE_ZONES,
  type LoveZoneId,
} from '../../../data/love/island';

export const LOVE_BOUNDS = { minX: -66, maxX: 66, minZ: -52, maxZ: 57 } as const;
export const LOVE_SPAWN: [number, number] = [0, 48];
export const LOVE_WATER_Y = -0.42;
export const LOVE_HIGHLAND = { minX: -24, maxX: 24, minZ: -51, maxZ: -13 } as const;
export const LOVE_STAGE = { minX: 23, maxX: 53, minZ: -42, maxZ: -14, y: 0.5 } as const;
export const LOVE_COAST = { boardwalkInnerX: -34, boardwalkOuterX: -40, beachOuterX: -58, minZ: -8, maxZ: 38 } as const;

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function loveCanalLength(): number {
  let total = 0;
  for (let i = 1; i < LOVE_CANAL_PATH.length; i++) {
    const [ax, az] = LOVE_CANAL_PATH[i - 1];
    const [bx, bz] = LOVE_CANAL_PATH[i];
    total += Math.hypot(bx - ax, bz - az);
  }
  return total;
}

/** 依 0～1 參數取得運河中心線上的點。 */
export function loveCanalPointAt(t: number): { x: number; z: number; tangent: { x: number; z: number } } {
  const total = loveCanalLength();
  let target = Math.min(1, Math.max(0, t)) * total;
  for (let i = 1; i < LOVE_CANAL_PATH.length; i++) {
    const [ax, az] = LOVE_CANAL_PATH[i - 1];
    const [bx, bz] = LOVE_CANAL_PATH[i];
    const length = Math.hypot(bx - ax, bz - az);
    if (target <= length || i === LOVE_CANAL_PATH.length - 1) {
      const ratio = length === 0 ? 0 : target / length;
      return {
        x: ax + (bx - ax) * ratio,
        z: az + (bz - az) * ratio,
        tangent: { x: (bx - ax) / (length || 1), z: (bz - az) / (length || 1) },
      };
    }
    target -= length;
  }
  const [x, z] = LOVE_CANAL_PATH[0];
  return { x, z, tangent: { x: 0, z: 1 } };
}

export const LOVE_BRIDGE_POINTS = LOVE_BRIDGES.map((t) => loveCanalPointAt(t));

function distanceToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax;
  const dz = bz - az;
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq === 0 ? 0 : Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / lengthSq));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

export function distanceToLoveCanal(x: number, z: number): number {
  let best = Infinity;
  for (let i = 1; i < LOVE_CANAL_PATH.length; i++) {
    const [ax, az] = LOVE_CANAL_PATH[i - 1];
    const [bx, bz] = LOVE_CANAL_PATH[i];
    best = Math.min(best, distanceToSegment(x, z, ax, az, bx, bz));
  }
  return best;
}

/** 位在太鼓橋上時回傳橋面高度，否則回傳 null。 */
export function loveBridgeHeight(x: number, z: number): number | null {
  for (const bridge of LOVE_BRIDGE_POINTS) {
    const along = (x - bridge.x) * bridge.tangent.x + (z - bridge.z) * bridge.tangent.z;
    const across = Math.abs((x - bridge.x) * bridge.tangent.z - (z - bridge.z) * bridge.tangent.x);
    if (Math.abs(along) <= 2.1 && across <= 2.8) {
      return 0.16 + Math.cos((along / 2.1) * Math.PI * 0.5) * 0.52;
    }
  }
  return null;
}

function insideRect(x: number, z: number, minX: number, maxX: number, minZ: number, maxZ: number) {
  return x >= minX && x <= maxX && z >= minZ && z <= maxZ;
}

/** 18 階石階：從廣場 z=-13 爬升到高地 z=-23。 */
export function loveStairHeight(x: number, z: number): number | null {
  if (Math.abs(x) > LOVE_STAIR.halfWidth || z > LOVE_STAIR.startZ || z < LOVE_STAIR.endZ) return null;
  const ratio = (LOVE_STAIR.startZ - z) / (LOVE_STAIR.startZ - LOVE_STAIR.endZ);
  const step = Math.ceil(ratio * LOVE_STAIR.steps) / LOVE_STAIR.steps;
  return Math.min(1, Math.max(0, step)) * LOVE_STAIR.height;
}

export function getLoveGroundHeight(x: number, z: number): number {
  const bridge = loveBridgeHeight(x, z);
  if (bridge !== null) return bridge;

  const stair = loveStairHeight(x, z);
  if (stair !== null) return stair;

  if (insideRect(x, z, LOVE_HIGHLAND.minX, LOVE_HIGHLAND.maxX, LOVE_HIGHLAND.minZ, LOVE_HIGHLAND.maxZ)) {
    return LOVE_STAIR.height;
  }

  if (insideRect(x, z, LOVE_STAGE.minX, LOVE_STAGE.maxX, LOVE_STAGE.minZ, LOVE_STAGE.maxZ)) {
    return LOVE_STAGE.y;
  }

  if (z >= LOVE_COAST.minZ && z <= LOVE_COAST.maxZ) {
    if (x <= LOVE_COAST.boardwalkOuterX) {
      const ratio = Math.min(1, (LOVE_COAST.boardwalkOuterX - x) / (LOVE_COAST.boardwalkOuterX - LOVE_COAST.beachOuterX));
      return 0.3 - ratio * 0.9;
    }
    if (x < LOVE_COAST.boardwalkInnerX) {
      return 0.3 * smoothstep(LOVE_COAST.boardwalkInnerX, LOVE_COAST.boardwalkOuterX, x);
    }
  }

  return 0;
}

/** 高地南側是斷崖，只能走 6m 寬的石階上下。 */
export function isLoveCliffBlocked(x: number, z: number): boolean {
  return z <= LOVE_STAIR.startZ && z >= LOVE_STAIR.endZ
    && Math.abs(x) <= LOVE_HIGHLAND.maxX
    && Math.abs(x) > LOVE_STAIR.halfWidth + 0.1;
}

export function isInsideLoveCanal(x: number, z: number): boolean {
  return distanceToLoveCanal(x, z) < LOVE_CANAL.halfWidth + 0.35;
}

/** 玩家是否能站在這個座標；橋面與石階例外。 */
export function isLoveBlocked(x: number, z: number): boolean {
  if (x < LOVE_BOUNDS.minX || x > LOVE_BOUNDS.maxX || z < LOVE_BOUNDS.minZ || z > LOVE_BOUNDS.maxZ) return true;
  if (isLoveCliffBlocked(x, z)) return true;
  if (isInsideLoveCanal(x, z) && loveBridgeHeight(x, z) === null) return true;
  return false;
}

export function resolveLoveWalk(fromX: number, fromZ: number, toX: number, toZ: number): { x: number; z: number } {
  if (!isLoveBlocked(toX, toZ)) return { x: toX, z: toZ };
  if (!isLoveBlocked(toX, fromZ)) return { x: toX, z: fromZ };
  if (!isLoveBlocked(fromX, toZ)) return { x: fromX, z: toZ };
  return { x: fromX, z: fromZ };
}

export function loveZoneAt(x: number, z: number): LoveZoneId | null {
  if (Math.hypot(x, z - 35) <= LOVE_PLAZA_RADIUS) return 'dock';
  for (const zone of LOVE_ZONES) {
    const [cx, cz] = zone.center;
    const [width, depth] = zone.size;
    if (insideRect(x, z, cx - width / 2, cx + width / 2, cz - depth / 2, cz + depth / 2)) return zone.id;
  }
  return null;
}

/** 碼頭末端與五個區塊的傳送點；雷達面板與測試會共用。 */
export const LOVE_LANDMARKS = [
  { id: 'dock', name: '心動廣場噴水池', x: 0, z: 35 },
  { id: 'dock-end', name: '木棧道碼頭末端', x: 0, z: LOVE_DOCK_END_Z },
  { id: 'coast', name: '海風露天咖啡廳', x: -41, z: 15 },
  { id: 'shrine', name: '結緣神社本殿', x: 0, z: -30 },
  { id: 'market', name: '運河祭典街', x: 43, z: 12 },
  { id: 'stage', name: '星光舞台', x: 38, z: -27 },
] as const;

export function loveTeleportPoint(id: string): { x: number; z: number } | null {
  const landmark = LOVE_LANDMARKS.find((entry) => entry.id === id);
  return landmark ? { x: landmark.x, z: landmark.z } : null;
}
