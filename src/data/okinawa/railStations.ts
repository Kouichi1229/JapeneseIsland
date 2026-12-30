/**
 * ゆいレール（沖繩都市單軌電車）三座真實車站與路線資料（純資料層）。
 *
 * 真實路線：那霸空港駅 ⇄ 牧志駅（國際通） ⇄ 首里駅（古街民宿）。
 * 軌道曲線插值、月台高度、階梯與乘車狀態機都在 `features/okinawa/engine/`；
 * 本檔只放站名、票價、實用乘車句型、車內廣播與軌道控制點座標，
 * 不得引入 React、瀏覽器 API 或 Three.js。
 */
import type { OkinawaTourZoneId } from './tourZones';

export type OkinawaRailStationId = 'naha_airport' | 'makishi' | 'shuri';

export interface OkinawaRailPoint {
  x: number;
  z: number;
}

export interface OkinawaRailStation {
  id: OkinawaRailStationId;
  nameJa: string;
  kana: string;
  romaji: string;
  nameZh: string;
  nameEn: string;
  zone: OkinawaTourZoneId;
  accent: string;
  /** 列車在月台旁停穩的軌道中心座標。 */
  stop: OkinawaRailPoint;
  /** 月台在軌道的哪一側：1 = 行進方向的左側、-1 = 右側。 */
  platformSide: 1 | -1;
  /** 月台沿軌道方向的長度。 */
  platformLength: number;
  /** 月台寬度（垂直軌道）。 */
  platformWidth: number;
  /** 月台內緣與軌道中心線的距離（列車車身不會壓到月台）。 */
  platformInset: number;
  /** 階梯掛在月台哪一端：1 = 前進端、-1 = 後退端。 */
  stairEnd: 1 | -1;
  /** 階梯寬度（需小於月台寬度）。 */
  stairWidth: number;
  /** 在月台售票機買票時要說的實用句型。 */
  phraseJa: string;
  phraseZh: string;
  phraseEn: string;
  /** 列車接近該站時的車內廣播。 */
  announcementJa: string;
  announcementZh: string;
  announcementEn: string;
}

/** 那霸空港駅：Zone 1 機場航廈南側的高架月台。 */
export const NAHA_AIRPORT_STATION: OkinawaRailStation = {
  id: 'naha_airport',
  nameJa: '那覇空港駅',
  kana: 'なはくうこうえき',
  romaji: 'Naha Kūkō',
  nameZh: '那霸空港',
  nameEn: 'Naha Airport',
  zone: 'naha-airport',
  accent: '#2f6fb0',
  stop: { x: 9.3, z: 9.6 },
  platformSide: 1,
  platformLength: 3.4,
  platformWidth: 1.7,
  platformInset: 1.5,
  stairEnd: 1,
  stairWidth: 1.3,
  phraseJa: '牧志駅まで行きたいのですが。',
  phraseZh: '我想去牧志站，可以嗎？',
  phraseEn: 'I would like to go to Makishi Station.',
  announcementJa: '次は、那覇空港、那覇空港です。空港ターミナルはお降りください。',
  announcementZh: '下一站是那霸機場、那霸機場。前往機場航廈的旅客請下車。',
  announcementEn: 'Next stop: Naha Airport, Naha Airport. Passengers for the airport terminal, please get off here.',
};

/** 牧志駅：Zone 2 國際通入口的高架月台，軌道沿馬路中央雙黃線正上方通過。 */
export const MAKISHI_STATION: OkinawaRailStation = {
  id: 'makishi',
  nameJa: '牧志駅',
  kana: 'まきしえき',
  romaji: 'Makishi',
  nameZh: '牧志',
  nameEn: 'Makishi',
  zone: 'kokusai-dori',
  accent: '#d9532f',
  /** 停車點就在國際通馬路中央（雙黃線上方），月台落在西側人行道這一側。 */
  stop: { x: 0, z: 1.8 },
  platformSide: 1,
  platformLength: 2.6,
  platformWidth: 1.7,
  platformInset: 1.5,
  stairEnd: 1,
  stairWidth: 1.3,
  phraseJa: '国際通りへは、どちらの出口ですか。',
  phraseZh: '請問往國際通要從哪個出口走？',
  phraseEn: 'Which exit should I use for Kokusai-dori?',
  announcementJa: '次は、牧志、牧志です。国際通り方面はお降りください。',
  announcementZh: '下一站是牧志、牧志。前往國際通方向的旅客請下車。',
  announcementEn: 'Next stop: Makishi, Makishi. Passengers heading for Kokusai-dori, please get off here.',
};

/** 首里駅：Zone 3 首里古街民宿區的高架月台。 */
export const SHURI_STATION: OkinawaRailStation = {
  id: 'shuri',
  nameJa: '首里駅',
  kana: 'しゅりえき',
  romaji: 'Shuri',
  nameZh: '首里',
  nameEn: 'Shuri',
  zone: 'shuri-street',
  accent: '#b3402a',
  stop: { x: 6.4, z: -8.8 },
  platformSide: -1,
  platformLength: 3.2,
  platformWidth: 1.7,
  platformInset: 1.5,
  stairEnd: -1,
  stairWidth: 1.3,
  phraseJa: '首里駅まで大人一枚お願いします。',
  phraseZh: '我要一張到首里站的大人車票。',
  phraseEn: 'One adult ticket to Shuri Station, please.',
  announcementJa: '次は、首里、首里です。古城・民宿方面はお降りください。',
  announcementZh: '下一站是首里、首里。前往古城與民宿方向的旅客請下車。',
  announcementEn: 'Next stop: Shuri, Shuri. Passengers heading for the old town and guesthouses, please get off here.',
};

/** 依路線順序排列的三座車站（那霸空港 → 牧志 → 首里）。 */
export const OKINAWA_RAIL_STATIONS: OkinawaRailStation[] = [
  NAHA_AIRPORT_STATION,
  MAKISHI_STATION,
  SHURI_STATION,
];

export const OKINAWA_RAIL_STATION_BY_ID = new Map(
  OKINAWA_RAIL_STATIONS.map((station) => [station.id, station]),
);

export const OKINAWA_RAIL_STATION_IDS: OkinawaRailStationId[] = OKINAWA_RAIL_STATIONS.map((station) => station.id);

/**
 * 軌道曲線控制點；`station` 有值代表該控制點就是該站的停車位置。
 *
 * 三座月台前後各有一段 ≥4m 的筆直段（控制點共線），因此進站時軌道與月台
 * 完全平行、列車車身與軌道中心線重合；轉彎只發生在站與站之間，
 * 以一段半徑 5m 的圓弧切進國際通馬路中央（雙黃線上方），且整條路線
 * 只在馬路、人行道與空地上空通過，不會切進商店圍牆或民宿屋頂。
 * 路線兩端都是終點站，樑體會在 3D 層各多鋪一段尾軌（見 `yuiRailTrackCurve.ts`），
 * 停穩的列車車頭車尾不會掉出軌道。
 */
export const OKINAWA_RAIL_ROUTE: readonly { point: OkinawaRailPoint; station?: OkinawaRailStationId }[] = [
  { point: NAHA_AIRPORT_STATION.stop, station: 'naha_airport' },
  // 離開機場站：沿月台方向（向西）平順延伸約 4.7m。
  { point: { x: 6.02, z: 9.28 } },
  // 85° 圓弧（圓心 5.03,4.17、半徑 5m）由「向西」轉為「向南」，直接接到馬路中央。
  { point: { x: 4.55, z: 9.15 } },
  { point: { x: 3.52, z: 8.94 } },
  { point: { x: 2.56, z: 8.52 } },
  { point: { x: 1.7, z: 7.9 } },
  { point: { x: 1.0, z: 7.12 } },
  { point: { x: 0.47, z: 6.22 } },
  { point: { x: 0.14, z: 5.22 } },
  { point: { x: 0.03, z: 4.17 } },
  // 牧志站：軌道落在國際通馬路中央的雙黃線正上方，沿 z 軸筆直穿過月台。
  { point: MAKISHI_STATION.stop, station: 'makishi' },
  { point: { x: 0.0, z: -0.8 } },
  { point: { x: 0.0, z: -2.25 } },
  // 70° 圓弧（圓心 6.02,−2.25、半徑 6.02m）在商店街南端轉向東南，完全避開シーサー工房。
  { point: { x: 0.12, z: -3.47 } },
  { point: { x: 0.49, z: -4.63 } },
  { point: { x: 1.09, z: -5.7 } },
  { point: { x: 1.89, z: -6.63 } },
  { point: { x: 2.86, z: -7.38 } },
  { point: { x: 3.96, z: -7.91 } },
  { point: SHURI_STATION.stop, station: 'shuri' },
];

export interface OkinawaRailFare {
  from: OkinawaRailStationId;
  to: OkinawaRailStationId;
  yen: number;
}

/** 真實單軌票價級距（本站只保留 230 円與 300 円兩種級距）。 */
export const OKINAWA_RAIL_FARES: readonly OkinawaRailFare[] = [
  { from: 'naha_airport', to: 'makishi', yen: 300 },
  { from: 'naha_airport', to: 'shuri', yen: 300 },
  { from: 'makishi', to: 'shuri', yen: 230 },
];

/** 兩站之間的票價；同站或未知組合回傳 0。 */
export function okinawaRailFare(from: OkinawaRailStationId, to: OkinawaRailStationId): number {
  if (from === to) return 0;
  return OKINAWA_RAIL_FARES.find((fare) => (
    (fare.from === from && fare.to === to) || (fare.from === to && fare.to === from)
  ))?.yen ?? 0;
}

/** 另一座目的地車站（單軌只有兩座可選購票目的地）。 */
export function okinawaRailDestinations(from: OkinawaRailStationId): OkinawaRailStation[] {
  return OKINAWA_RAIL_STATIONS.filter((station) => station.id !== from);
}

export function isOkinawaRailStationId(value: string): value is OkinawaRailStationId {
  return OKINAWA_RAIL_STATION_BY_ID.has(value as OkinawaRailStationId);
}
