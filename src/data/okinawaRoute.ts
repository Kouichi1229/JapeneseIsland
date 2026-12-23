import type { OkinawaLevelId } from './okinawa';

/**
 * 學習沙盒的蜿蜒海岸觀光步道（島嶼本地座標，x／z）。
 *
 * 前 8 個轉角依序擺放第 1～8 關村民，玩家從起點沿路散步就會自然依序遇見，
 * 不需要依賴右上角關卡清單點擊跳關。最後三段是回程繞回中央的散步路線。
 */
export interface OkinawaRoutePoint {
  x: number;
  z: number;
}

export const OKINAWA_WALK_START: [number, number] = [0, 6.6];

export const OKINAWA_COASTAL_ROUTE: OkinawaRoutePoint[] = [
  { x: 0, z: 6.6 },
  { x: -2.6, z: 6.0 },
  { x: -5.2, z: 4.0 },
  { x: -6.2, z: 1.2 },
  { x: -4.8, z: -1.4 },
  { x: -1.8, z: -2.8 },
  { x: 1.4, z: -4.4 },
  { x: 4.4, z: -3.8 },
  { x: 6.0, z: -1.4 },
  { x: 5.6, z: 1.8 },
  { x: 3.2, z: 3.8 },
  { x: 0.4, z: 4.4 },
];

/** 第 N 關村民站在步道的第 N 個轉角。 */
const LEVEL_ROUTE_INDEX: Record<OkinawaLevelId, number> = {
  customs: 1,
  'yui-rail': 2,
  minshuku: 3,
  restaurant: 4,
  shopping: 5,
  directions: 6,
  sightseeing: 7,
  return: 8,
};

export const OKINAWA_NPC_POSITIONS: Record<OkinawaLevelId, [number, number]> = Object.fromEntries(
  (Object.entries(LEVEL_ROUTE_INDEX) as [OkinawaLevelId, number][]).map(([id, index]) => {
    const point = OKINAWA_COASTAL_ROUTE[index];
    return [id, [point.x, point.z]];
  }),
) as Record<OkinawaLevelId, [number, number]>;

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

/** 步道折線轉為連續取樣點，供 3D 場景鋪設步道石板。 */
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
