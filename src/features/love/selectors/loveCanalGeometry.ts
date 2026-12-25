/**
 * 戀愛心動島的運河幾何：中心線、太鼓橋與水面判定（純幾何，不引入 three.js）。
 *
 * 場景元件與 `loveTerrainHeights` 都從這裡取運河資料，避免顯示層與碰撞層各算一套。
 */
import { LOVE_BRIDGES, LOVE_CANAL, LOVE_CANAL_PATH } from '../../../data/love/island';

/** 紅橋木板半厚：碰撞高度回傳的是「可站立頂面」，不是板子中心。 */
export const LOVE_BRIDGE_PLANK_HALF_THICKNESS = 0.07;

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

/** 位在太鼓橋上時回傳「橋板可站立頂面」高度，否則回傳 null。 */
export function loveBridgeHeight(x: number, z: number): number | null {
  for (const bridge of LOVE_BRIDGE_POINTS) {
    const along = (x - bridge.x) * bridge.tangent.x + (z - bridge.z) * bridge.tangent.z;
    const across = Math.abs((x - bridge.x) * bridge.tangent.z - (z - bridge.z) * bridge.tangent.x);
    if (Math.abs(along) <= 2.0 && across <= 3.6) {
      return 0.16 + Math.cos((across / 3.6) * Math.PI * 0.5) * 0.52 + LOVE_BRIDGE_PLANK_HALF_THICKNESS;
    }
  }
  return null;
}

export function isInsideLoveCanal(x: number, z: number): boolean {
  return distanceToLoveCanal(x, z) < LOVE_CANAL.halfWidth + 0.35;
}
