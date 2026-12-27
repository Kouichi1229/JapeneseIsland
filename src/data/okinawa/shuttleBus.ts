/**
 * 瀬長島接駁巴士（シャトルバス）的站牌、車輛與目的地資料（純資料層）。
 *
 * 巴士停在右側海濱廣場入口的臨海道路邊，可前往牧志駅、那霸空港駅與首里駅；
 * 票價與單軌電車同為 20 金幣，金幣不足時沿用新手免費觀光體驗券。
 * 乘車狀態機、車內鏡頭與落點在 `features/okinawa/engine/okinawaShuttleBus.ts`；
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import {
  OKINAWA_RAIL_STATIONS,
  type OkinawaRailStation,
  type OkinawaRailStationId,
} from './railStations';

/** 巴士停靠位置：廣場東側臨海道路邊，車頭朝 +z（海側）。 */
export const OKINAWA_SHUTTLE_BUS_PARK = { x: 8.4, z: 16.4, heading: 0 } as const;

/** 車體尺寸（公尺）：含後照鏡的實際碰撞寬度另由 collision 決定。 */
export const OKINAWA_SHUTTLE_BUS_SIZE = {
  width: 2.3,
  length: 4.8,
  height: 2.5,
} as const;

/** 乘客上車的車門踏板（面向廣場西側）。 */
export const OKINAWA_SHUTTLE_BUS_DOOR = { x: 6.95, z: 17.3 } as const;

/** 靠近車門多近時亮起「搭接駁巴士」提示。 */
export const OKINAWA_SHUTTLE_BUS_NEAR_RADIUS = 2.2;

/** 站牌：立在巴士南側路邊，牌面朝廣場。 */
export const OKINAWA_SHUTTLE_BUS_SIGN = {
  x: 6.8,
  z: 18.5,
  rotation: -Math.PI / 2,
  postHeight: 2.5,
} as const;

/** 站牌上的日文名稱（語言學習內容，中英文介面都保留）。 */
export const OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA = '瀬長島シャトルバス乗り場';

/** 發車前的日文車內廣播（語言學習內容）。 */
export const OKINAWA_SHUTTLE_BUS_BOARDING_JA = 'ドアが閉まります。シートにお掛けください。';

/** 巴士專用的臨海道路鋪面。 */
export const OKINAWA_SHUTTLE_BUS_ROAD = {
  x: 8.5,
  z: 16.4,
  width: 2.8,
  depth: 8.2,
} as const;

/** 單程票價（金幣），與ゆいレール一致。 */
export const OKINAWA_SHUTTLE_BUS_FARE_COINS = 20;

/** 三個可搭乘目的地（牧志駅／那霸空港駅／首里駅）。 */
export const OKINAWA_SHUTTLE_BUS_DESTINATION_IDS: readonly OkinawaRailStationId[] = [
  'makishi',
  'naha_airport',
  'shuri',
];

export const OKINAWA_SHUTTLE_BUS_DESTINATIONS: readonly OkinawaRailStation[] =
  OKINAWA_RAIL_STATIONS.filter((station) => OKINAWA_SHUTTLE_BUS_DESTINATION_IDS.includes(station.id));

export function isOkinawaShuttleBusDestination(value: string): value is OkinawaRailStationId {
  return (OKINAWA_SHUTTLE_BUS_DESTINATION_IDS as readonly string[]).includes(value);
}

/** 巴士車體與站牌立柱的碰撞箱（引擎與 3D 共用同一組數字）。 */
export const OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES = [
  {
    id: 'senaga-shuttle-bus',
    minX: OKINAWA_SHUTTLE_BUS_PARK.x - OKINAWA_SHUTTLE_BUS_SIZE.width / 2 - 0.05,
    maxX: OKINAWA_SHUTTLE_BUS_PARK.x + OKINAWA_SHUTTLE_BUS_SIZE.width / 2 + 0.05,
    minZ: OKINAWA_SHUTTLE_BUS_PARK.z - OKINAWA_SHUTTLE_BUS_SIZE.length / 2 - 0.05,
    maxZ: OKINAWA_SHUTTLE_BUS_PARK.z + OKINAWA_SHUTTLE_BUS_SIZE.length / 2 + 0.05,
  },
  {
    id: 'senaga-shuttle-bus-sign',
    minX: OKINAWA_SHUTTLE_BUS_SIGN.x - 0.16,
    maxX: OKINAWA_SHUTTLE_BUS_SIGN.x + 0.16,
    minZ: OKINAWA_SHUTTLE_BUS_SIGN.z - 0.16,
    maxZ: OKINAWA_SHUTTLE_BUS_SIGN.z + 0.16,
  },
] as const;
