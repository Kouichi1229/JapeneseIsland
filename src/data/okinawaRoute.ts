import type { OkinawaLevelId } from './okinawa';

/**
 * 沖繩旅行島的五大觀光區散步主幹道（島嶼本地座標，x／z）。
 *
 * 石板主幹道依序串起：那霸空港（1、2 關）→ 首里古街石疊緩坡（3 關）
 * → 國際通（4、5 關）→ 壺屋陶藝巷（6 關）→ 瀨長島露台（7 關）
 * → 回到空港（8 關）。沿路散步就會依序遇見第 1～8 關的村民。
 */
export interface OkinawaRoutePoint {
  x: number;
  z: number;
}

export const OKINAWA_WALK_START: [number, number] = [0, 18.4];

export const OKINAWA_COASTAL_ROUTE: OkinawaRoutePoint[] = [
  { x: 0, z: 18.4 },
  { x: 0, z: 14.4 },
  { x: 3.0, z: 13.6 },
  { x: 5.2, z: 12.4 },
  { x: 9.4, z: 11.8 },
  { x: 13.6, z: 10.2 },
  { x: 15.8, z: 5.0 },
  { x: 14.4, z: 0.4 },
  { x: 13.0, z: -2.0 },
  { x: 11.2, z: -7.4 },
  { x: 12.6, z: -9.6 },
  { x: 12.4, z: -12.6 },
  { x: 12.8, z: -14.9 },
  { x: 10.4, z: -16.6 },
  { x: 5.2, z: -15.8 },
  { x: 3.2, z: -9.0 },
  { x: 2.6, z: -2.0 },
  { x: 2.6, z: 3.6 },
  { x: 4.4, z: 2.6 },
  { x: 5.8, z: 1.2 },
  { x: 7.2, z: -4.4 },
  { x: 8.1, z: -9.4 },
  { x: 8.0, z: -12.6 },
  { x: 3.0, z: -16.4 },
  { x: -5.0, z: -11.4 },
  { x: -10.6, z: -2.4 },
  { x: -10.4, z: 5.0 },
  { x: -9.0, z: 10.4 },
  { x: -6.2, z: 16.4 },
  { x: -1.6, z: 17.4 },
];

/**
 * 八位主線 NPC 在五大觀光區的位置：
 * 1、2、8 關在那霸空港，3、6 關在首里／壺屋，4、5 關在國際通，7 關在瀨長島。
 */
export const OKINAWA_NPC_POSITIONS: Record<OkinawaLevelId, [number, number]> = {
  customs: [0, 14.4],
  'yui-rail': [5.2, 12.4],
  minshuku: [11.2, -7.4],
  restaurant: [2.6, 3.6],
  shopping: [5.8, 1.2],
  directions: [8.0, -12.6],
  sightseeing: [-10.4, 5.0],
  return: [-5.6, 13.8],
};

/** 每位村民沿主幹道出現的順序（與關卡編號一致）。 */
const LEVEL_ROUTE_INDEX: Record<OkinawaLevelId, number> = {
  customs: 1,
  'yui-rail': 3,
  minshuku: 9,
  restaurant: 17,
  shopping: 19,
  directions: 22,
  sightseeing: 26,
  return: 28,
};

/** 沿步道前進時，依序第一次靠近的村民順序；提供給測試與除錯使用。 */
export function okinawaEncounterOrder(threshold = 2.2, step = 0.05): OkinawaLevelId[] {
  const pending = (Object.keys(LEVEL_ROUTE_INDEX) as OkinawaLevelId[])
    .sort((a, b) => LEVEL_ROUTE_INDEX[a] - LEVEL_ROUTE_INDEX[b]);
  const encountered: OkinawaLevelId[] = [];

  const sample = (x: number, z: number) => {
    if (!pending.length) return;
    let nearest: OkinawaLevelId | null = null;
    let nearestDistance = Infinity;
    for (const id of pending) {
      const [nx, nz] = OKINAWA_NPC_POSITIONS[id];
      const distance = Math.hypot(x - nx, z - nz);
      if (distance < nearestDistance) {
        nearest = id;
        nearestDistance = distance;
      }
    }
    if (nearest && nearestDistance <= threshold) {
      encountered.push(nearest);
      pending.splice(pending.indexOf(nearest), 1);
    }
  };

  for (let index = 0; index < OKINAWA_COASTAL_ROUTE.length - 1; index += 1) {
    const from = OKINAWA_COASTAL_ROUTE[index];
    const to = OKINAWA_COASTAL_ROUTE[index + 1];
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    const steps = Math.max(1, Math.ceil(length / step));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      sample(from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t);
    }
  }
  return encountered;
}

/** 步道折線轉為連續取樣點，供 3D 場景鋪設石板主幹道。 */
export function sampleOkinawaRoute(spacing = 0.42): { x: number; z: number; angle: number }[] {
  const points: { x: number; z: number; angle: number }[] = [];
  for (let index = 0; index < OKINAWA_COASTAL_ROUTE.length - 1; index += 1) {
    const from = OKINAWA_COASTAL_ROUTE[index];
    const to = OKINAWA_COASTAL_ROUTE[index + 1];
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    const angle = Math.atan2(to.x - from.x, to.z - from.z);
    const steps = Math.max(1, Math.round(length / spacing));
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      points.push({ x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t, angle });
    }
  }
  const last = OKINAWA_COASTAL_ROUTE[OKINAWA_COASTAL_ROUTE.length - 1];
  const previous = OKINAWA_COASTAL_ROUTE[OKINAWA_COASTAL_ROUTE.length - 2];
  points.push({ x: last.x, z: last.z, angle: Math.atan2(last.x - previous.x, last.z - previous.z) });
  return points;
}
