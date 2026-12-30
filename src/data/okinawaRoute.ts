import type { OkinawaLevelId } from './okinawa';

/**
 * 沖繩旅行島的觀光散步主幹道（島嶼本地座標，x／z）。
 *
 * 石板主幹道現在沿擴建後的地圖繞行一圈：那霸空港（1、2、8 關）
 * → 首里古街石疊緩坡與民宿（3 關）→ 国際通り商店街（4、5 關）
 * → 壺屋陶藝巷與首里城參道（6 關）→ 瀬長島藍白露台（7 關）
 * → 回到空港。沿路散步就會依序遇見第 1～8 關的村民。
 */
export interface OkinawaRoutePoint {
  x: number;
  z: number;
}

export const OKINAWA_WALK_START: [number, number] = [0, 18.4];

export const OKINAWA_COASTAL_ROUTE: OkinawaRoutePoint[] = [
  { x: 0, z: 18.4 },
  { x: -2.2, z: 16.4 },
  { x: -2.2, z: 14.6 },
  { x: 2.0, z: 13.6 },
  { x: 5.8, z: 13.4 },
  { x: 8.4, z: 12.6 },
  { x: 12.0, z: 11.0 },
  { x: 17.8, z: 10.8 },
  { x: 15.0, z: 10.0 },
  { x: 9.0, z: 10.0 },
  { x: 8.0, z: 2.0 },
  { x: 12.4, z: -5.0 },
  { x: 12.8, z: -8.6 },
  { x: 11.6, z: -9.4 },
  { x: 14.0, z: -13.2 },
  { x: 12.0, z: -9.0 },
  { x: 10.0, z: -4.0 },
  { x: 6.0, z: 0.0 },
  { x: 0.0, z: 0.0 },
  { x: -3.5, z: 4.0 },
  { x: -3.5, z: 7.4 },
  { x: -3.5, z: 9.4 },
  { x: 0.0, z: 9.4 },
  { x: 3.6, z: 6.6 },
  { x: 3.6, z: 5.0 },
  { x: 5.0, z: 2.0 },
  { x: 7.0, z: -4.0 },
  { x: 9.0, z: -9.0 },
  { x: 9.0, z: -13.6 },
  { x: 4.0, z: -8.0 },
  { x: 0.0, z: -2.0 },
  { x: -6.0, z: 4.0 },
  { x: -12.0, z: 8.0 },
  { x: -14.0, z: 10.1 },
  { x: -14.0, z: 7.0 },
  { x: -14.0, z: 3.0 },
  { x: -14.0, z: 1.7 },
  { x: -12.0, z: 8.0 },
  { x: -9.0, z: 12.0 },
  { x: -5.4, z: 15.6 },
];

/**
 * 八位主線 NPC 依職業與情境分散在自己工作的設施旁：
 * 1、2、8 關在那霸空港（海關櫃檯、空港站階梯、出境航廈），
 * 3、6 關在首里（民宿平台、壺屋石疊道），4、5 關在国際通り（麵食堂、伴手禮店），
 * 7 關在瀬長島第二層露台的海景咖啡旁。
 */
export const OKINAWA_NPC_POSITIONS: Record<OkinawaLevelId, [number, number]> = {
  customs: [-2.2, 14.6],
  'yui-rail': [4.6, 12.8],
  minshuku: [17.8, 10.8],
  restaurant: [-3.5, 9.4],
  shopping: [3.6, 5.0],
  directions: [9.0, -13.6],
  sightseeing: [-14.0, 5.9],
  return: [-5.4, 15.6],
};

/** 每位村民沿主幹道出現的順序（與關卡編號一致）。 */
const LEVEL_ROUTE_INDEX: Record<OkinawaLevelId, number> = {
  customs: 2,
  'yui-rail': 5,
  minshuku: 11,
  restaurant: 19,
  shopping: 22,
  directions: 26,
  sightseeing: 35,
  return: 37,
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
      if (distance <= threshold && distance < nearestDistance) {
        nearest = id;
        nearestDistance = distance;
      }
    }
    if (!nearest) return;
    encountered.push(nearest);
    pending.splice(pending.indexOf(nearest), 1);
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

/** 把主幹道取樣成 3D 石板路；間距由呼叫端控制。 */
export function sampleOkinawaRoute(spacing = 0.62): { x: number; z: number; angle: number }[] {
  const samples: { x: number; z: number; angle: number }[] = [];
  for (let index = 0; index < OKINAWA_COASTAL_ROUTE.length - 1; index += 1) {
    const from = OKINAWA_COASTAL_ROUTE[index];
    const to = OKINAWA_COASTAL_ROUTE[index + 1];
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    const count = Math.max(1, Math.round(length / spacing));
    const angle = Math.atan2(to.x - from.x, to.z - from.z);
    for (let step = 0; step < count; step += 1) {
      const t = step / count;
      samples.push({ x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t, angle });
    }
  }
  return samples;
}
