/**
 * 沖繩旅行島接駁巴士（シャトルバス）的站牌、車輛與目的地資料（純資料層）。
 *
 * 巴士分別停靠在瀬長島海濱廣場、那霸空港站外車道與牧志國際通入口路邊。
 * 依真實沖繩接駁營運：空港與牧志只開往瀬長島，瀬長島只開往空港與牧志；
 * 首里沒有接駁巴士，旅客必須先搭ゆいレール到空港或牧志再轉乘。
 * 票價與單軌同為 20 金幣，金幣不足時沿用新手免費觀光體驗券。乘車狀態機、車內鏡頭與落點在
 * `features/okinawa/engine/okinawaShuttleBus.ts`；
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import {
  OKINAWA_RAIL_STATIONS,
  type OkinawaRailStation,
  type OkinawaRailStationId,
} from './railStations';

export type OkinawaShuttleBusMapId = 'naha-airport' | 'makishi-dori' | 'senaga-resort';
export type OkinawaShuttleBusDestinationId = OkinawaRailStationId | 'senagajima';

export interface OkinawaShuttleBusStop {
  mapId: OkinawaShuttleBusMapId;
  /** 巴士停靠位置與車頭朝向（heading 0 = 車頭朝 +z）。 */
  park: { x: number; z: number; heading: number };
  /** 面向廣場的車門踏板。 */
  door: { x: number; z: number };
  /** 靠近車門多近時亮起「搭接駁巴士」提示。 */
  nearRadius: number;
  /** 站牌座標與牌面朝向。 */
  sign: { x: number; z: number; rotation: number; postHeight: number };
  /** 巴士專用的臨海道路鋪面。 */
  road: { x: number; z: number; width: number; depth: number };
  labelJa: string;
}

/** 車體尺寸（公尺）。 */
export const OKINAWA_SHUTTLE_BUS_SIZE = {
  width: 2.3,
  length: 4.8,
  height: 2.5,
} as const;

/** 最高車頂的頂面高度：車頂燈箱底座必須貼在這個高度之上。 */
export const OKINAWA_SHUTTLE_BUS_ROOF_TOP = 2.45;
/** 車頂「シャトルバス」燈箱尺寸與中心高度（牌面下緣高於車頂，文字完整露出）。 */
export const OKINAWA_SHUTTLE_BUS_LIGHTBOX = {
  width: 1.5,
  height: 0.26,
  y: 2.63,
} as const;

/** 站牌上的日文名稱（語言學習內容，中英文介面都保留）。 */
export const OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA = 'シャトルバス乗り場';

/** 接駁巴士實際營運的三個目的地（首里沒有接駁）。 */
export type OkinawaShuttleBusAudioId = 'senagajima' | 'naha_airport' | 'makishi';

/** 三個目的地各自對應的 AivisSpeech 預錄車內廣播（相對 `public/`）。 */
export const OKINAWA_SHUTTLE_BUS_AUDIO_PATHS: Record<OkinawaShuttleBusAudioId, string> = {
  senagajima: 'audio/okinawa/shuttle-bus-senagajima.mp3',
  naha_airport: 'audio/okinawa/shuttle-bus-naha-airport.mp3',
  makishi: 'audio/okinawa/shuttle-bus-makishi.mp3',
};

/**
 * 三個目的地車內廣播 MP3 的實測長度（秒）。
 * 巴士動畫長度由此反推（見 `features/okinawa/engine/okinawaShuttleBus.ts`）；
 * `npm run audio:measure-broadcast` 可重新量測，測試會比對實際音檔。
 */
export const OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS: Record<OkinawaShuttleBusAudioId, number> = {
  senagajima: 12.3,
  naha_airport: 12.36,
  makishi: 12.85,
};

/** 取得目的地的廣播音檔路徑；首里等未營運路線回傳 null。 */
export function okinawaShuttleBusAudioSrc(
  id: OkinawaShuttleBusDestinationId,
): string | null {
  if (id === 'senagajima' || id === 'naha_airport' || id === 'makishi') {
    return OKINAWA_SHUTTLE_BUS_AUDIO_PATHS[id];
  }
  return null;
}

/** 發車前的日文車內廣播（語言學習內容）。 */
export const OKINAWA_SHUTTLE_BUS_BOARDING_JA = 'ドアが閉まります。シートにお掛けください。';
/** 單程票價（金幣），與ゆいレール一致。 */
export const OKINAWA_SHUTTLE_BUS_FARE_COINS = 20;

const SENAGA_STOP: OkinawaShuttleBusStop = {
  mapId: 'senaga-resort',
  park: { x: 8.4, z: 16.4, heading: 0 },
  door: { x: 6.85, z: 17.3 },
  nearRadius: 2.2,
  // 站牌立在車頭前側的路邊外側，與車身保持 2m 以上淨空，牌面朝向廣場。
  sign: { x: 5.0, z: 19.2, rotation: -Math.PI / 2, postHeight: 2.5 },
  road: { x: 8.5, z: 16.4, width: 2.8, depth: 8.2 },
  labelJa: OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
};

/** 那霸空港站外車道旁：航廈前的巴士停靠格。 */
const NAHA_STOP: OkinawaShuttleBusStop = {
  mapId: 'naha-airport',
  park: { x: -5.0, z: 8.0, heading: 0 },
  door: { x: -6.55, z: 8.9 },
  nearRadius: 2.2,
  sign: { x: -8.3, z: 11.2, rotation: Math.PI / 2, postHeight: 2.5 },
  road: { x: -4.9, z: 8.0, width: 2.8, depth: 8.2 },
  labelJa: OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
};

/** 牧志國際通入口路邊：紅牌樓旁的臨時停靠格。 */
const MAKISHI_STOP: OkinawaShuttleBusStop = {
  mapId: 'makishi-dori',
  park: { x: -7.0, z: 13.5, heading: 0 },
  door: { x: -8.55, z: 14.4 },
  nearRadius: 2.2,
  sign: { x: -9.6, z: 17.9, rotation: Math.PI / 2, postHeight: 2.5 },
  road: { x: -7.0, z: 13.5, width: 2.8, depth: 6.0 },
  labelJa: OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
};

export const OKINAWA_SHUTTLE_BUS_STOPS: readonly OkinawaShuttleBusStop[] = [
  SENAGA_STOP,
  NAHA_STOP,
  MAKISHI_STOP,
];

export function shuttleBusStopForMap(mapId: string): OkinawaShuttleBusStop | null {
  return OKINAWA_SHUTTLE_BUS_STOPS.find((stop) => stop.mapId === mapId) ?? null;
}

/** 瀬長島站牌的既有匯出（相容舊呼叫端）。 */
export const OKINAWA_SHUTTLE_BUS_PARK = SENAGA_STOP.park;
export const OKINAWA_SHUTTLE_BUS_DOOR = SENAGA_STOP.door;
export const OKINAWA_SHUTTLE_BUS_NEAR_RADIUS = SENAGA_STOP.nearRadius;
export const OKINAWA_SHUTTLE_BUS_SIGN = SENAGA_STOP.sign;
export const OKINAWA_SHUTTLE_BUS_ROAD = SENAGA_STOP.road;

export interface OkinawaShuttleDestination {
  id: OkinawaShuttleBusDestinationId;
  nameJa: string;
  kana: string;
  romaji: string;
  nameZh: string;
  nameEn: string;
  accent: string;
  phraseJa: string;
  phraseZh: string;
  phraseEn: string;
  announcementJa: string;
  announcementZh: string;
  announcementEn: string;
}

const fromStation = (station: OkinawaRailStation): OkinawaShuttleDestination => ({ ...station });

/** 專屬的瀬長島目的地（不在單軌三站之內）。 */
export const OKINAWA_SENAGAJIMA_DESTINATION: OkinawaShuttleDestination = {
  id: 'senagajima',
  nameJa: '瀬長島',
  kana: 'せながじま',
  romaji: 'Senagajima',
  nameZh: '瀬長島',
  nameEn: 'Senagajima',
  accent: '#2f9fb5',
  phraseJa: '瀬長島のシャトルバスに乗りたいです。',
  phraseZh: '我想搭接駁巴士到瀬長島。',
  phraseEn: 'I would like to take the shuttle bus to Senagajima.',
  announcementJa: '次は、終点、瀬長島です。海の見える広場はお降りください。',
  announcementZh: '下一站是終點瀬長島。想前往海景廣場的旅客請下車。',
  announcementEn: 'Next stop, the last stop: Senagajima. Passengers for the ocean plaza, please get off here.',
};

const STATION_DESTINATIONS = OKINAWA_RAIL_STATIONS.map(fromStation);
const DESTINATION_BY_ID = new Map<OkinawaShuttleBusDestinationId, OkinawaShuttleDestination>([
  ...STATION_DESTINATIONS.map((destination) => [destination.id, destination] as const),
  [OKINAWA_SENAGAJIMA_DESTINATION.id, OKINAWA_SENAGAJIMA_DESTINATION],
]);

const stationDestination = (id: OkinawaRailStationId): OkinawaShuttleDestination => DESTINATION_BY_ID.get(id)!;

/** 依目的地 ID 取得站名與車內廣播台詞；未知 ID 回傳 null。 */
export function okinawaShuttleDestination(
  id: OkinawaShuttleBusDestinationId,
): OkinawaShuttleDestination | null {
  return DESTINATION_BY_ID.get(id) ?? null;
}

/**
 * 真實營運路線：空港與牧志只開往瀬長島；瀬長島只開往那霸空港與牧志（國際通）。
 * 首里沒有接駁巴士，任何清單都不得出現 `shuri`。
 */
export const OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP: Record<OkinawaShuttleBusMapId, readonly OkinawaShuttleDestination[]> = {
  'senaga-resort': [stationDestination('naha_airport'), stationDestination('makishi')],
  'naha-airport': [OKINAWA_SENAGAJIMA_DESTINATION],
  'makishi-dori': [OKINAWA_SENAGAJIMA_DESTINATION],
};

export function shuttleBusDestinationsForMap(mapId: string): readonly OkinawaShuttleDestination[] {
  return OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP[mapId as OkinawaShuttleBusMapId] ?? [];
}

export const OKINAWA_SHUTTLE_BUS_DESTINATIONS = OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP['senaga-resort'];

/** 瀬長島出發的兩個目的地（相容舊測試與舊呼叫端）；絕不包含首里。 */
export const OKINAWA_SHUTTLE_BUS_DESTINATION_IDS: readonly OkinawaRailStationId[] = [
  'naha_airport',
  'makishi',
];

export function isOkinawaShuttleBusDestination(value: string): value is OkinawaRailStationId {
  return (OKINAWA_SHUTTLE_BUS_DESTINATION_IDS as readonly string[]).includes(value);
}

export function isOkinawaShuttleBusDestinationForMap(
  mapId: string,
  value: string,
): value is OkinawaShuttleBusDestinationId {
  return shuttleBusDestinationsForMap(mapId).some((destination) => destination.id === value);
}

/** 巴士車體與站牌立柱的碰撞箱（引擎與 3D 共用同一組數字）。 */
export const OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES = OKINAWA_SHUTTLE_BUS_STOPS.flatMap((stop) => {
  const prefix = stop.mapId === 'senaga-resort' ? 'senaga' : stop.mapId === 'naha-airport' ? 'airport' : 'kokusai';
  return [
    {
      id: `${prefix}-shuttle-bus`,
      minX: stop.park.x - OKINAWA_SHUTTLE_BUS_SIZE.width / 2 - 0.05,
      maxX: stop.park.x + OKINAWA_SHUTTLE_BUS_SIZE.width / 2 + 0.05,
      minZ: stop.park.z - OKINAWA_SHUTTLE_BUS_SIZE.length / 2 - 0.05,
      maxZ: stop.park.z + OKINAWA_SHUTTLE_BUS_SIZE.length / 2 + 0.05,
    },
    {
      id: `${prefix}-shuttle-bus-sign`,
      minX: stop.sign.x - 0.16,
      maxX: stop.sign.x + 0.16,
      minZ: stop.sign.z - 0.16,
      maxZ: stop.sign.z + 0.16,
    },
  ];
});


/** 只有瀬長島站牌放進全域碰撞箱；空港與牧志的站牌由分區地圖自行組裝。 */
export const OKINAWA_SENAGA_SHUTTLE_BUS_OBSTACLE_BOXES = OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES
  .filter((box) => box.id.startsWith('senaga-'));
