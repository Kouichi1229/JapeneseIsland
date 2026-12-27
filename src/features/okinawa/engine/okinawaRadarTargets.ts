/**
 * 「沖繩觀光導覽雷達」的快捷傳送點（純計算）。
 *
 * 每個觀光區與每位主線 NPC 都準備一個「景點前方的無碰撞開闊空地」：
 * 座標固定寫在這裡，`isSafeOkinawaTeleport()` 會用同一套地形與碰撞規則驗證，
 * 因此傳送後角色一定站在可走的平地上，不會卡進建築或掉進海裡。
 */
import type { OkinawaLevelId } from '../../../data/okinawa';
import { OKINAWA_TOUR_ZONE_BY_ID, type OkinawaTourZoneId } from '../../../data/okinawa/tourZones';
import { OKINAWA_SCENE_MAPS, type OkinawaSceneMapId } from './okinawaSceneMaps';
import { isOkinawaBlocked, isOkinawaWalkable, okinawaHeightAt } from './okinawaWalkSurface';

export interface OkinawaTeleportTarget {
  x: number;
  z: number;
  /** 傳送後角色面向的 yaw（local +z 為 0）。 */
  yaw: number;
}

export interface OkinawaZoneTeleport extends OkinawaTeleportTarget {
  id: OkinawaTourZoneId;
}

/** 各分區地圖的傳送空地：站在景點前方，抬頭就能看到地標。 */
export const OKINAWA_ZONE_TELEPORTS: readonly OkinawaZoneTeleport[] = [
  { id: 'naha-airport', x: 4.6, z: 13.8, yaw: Math.PI / 2 },
  { id: 'kokusai-dori', x: 0, z: -6.0, yaw: 0 },
  { id: 'shuri-street', x: 7.6, z: -3.4, yaw: Math.PI / 2 },
  { id: 'senagajima', x: -14.0, z: 14.8, yaw: Math.PI },
  { id: 'taketomi-beach', x: 0, z: -30.2, yaw: Math.PI },
];

export const OKINAWA_ZONE_TELEPORT_BY_ID = new Map(OKINAWA_ZONE_TELEPORTS.map((entry) => [entry.id, entry]));

/** 導覽雷達的四大分區地圖清單：與 `OKINAWA_SCENE_MAPS` 一一對應。 */
export interface OkinawaRadarMapEntry {
  mapId: OkinawaSceneMapId;
  titleZh: string;
  titleJa: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  accent: string;
}

const RADAR_MAP_COPY: Record<OkinawaSceneMapId, Omit<OkinawaRadarMapEntry, 'mapId' | 'accent'>> = {
  'naha-airport': {
    titleZh: '那霸空港・空港駅',
    titleJa: '那覇空港・空港駅',
    titleEn: 'Naha Airport & Airport Station',
    subtitleZh: '入境大廳＆單軌起點',
    subtitleEn: 'Arrival hall & monorail origin',
  },
  'makishi-dori': {
    titleZh: '牧志駅・國際通商店街',
    titleJa: '牧志駅・国際通り商店街',
    titleEn: 'Makishi Station & Kokusai-dori',
    subtitleZh: '國際通大道＆伴手禮街',
    subtitleEn: 'Kokusai-dori avenue & souvenir street',
  },
  'shuri-oldtown': {
    titleZh: '首里駅・首里城公園',
    titleJa: '首里駅・首里城公園',
    titleEn: 'Shuri Station & Shurijo Park',
    subtitleZh: '金城町石疊道＆首里城正殿',
    subtitleEn: 'Kinjo stone path & the Seiden hall',
  },
  'senaga-resort': {
    titleZh: '瀬長島・海景露台',
    titleJa: '瀬長島・海景テラス',
    titleEn: 'Senagajima Ocean Terrace',
    subtitleZh: '藍白海岸露台＆海景廣場',
    subtitleEn: 'Blue-and-white terraces & ocean plaza',
  },
};

export const OKINAWA_RADAR_MAP_ENTRIES: readonly OkinawaRadarMapEntry[] = OKINAWA_SCENE_MAPS.map((map) => ({
  mapId: map.id,
  ...RADAR_MAP_COPY[map.id],
  accent: OKINAWA_TOUR_ZONE_BY_ID.get(map.zoneIds[0])?.accent ?? '#2f9fb5',
}));

/** 八位主線 NPC 的傳送空地：站在 NPC 前方 1.7～2.2m，立刻可觸發對話。 */
export const OKINAWA_NPC_TELEPORTS: Record<OkinawaLevelId, OkinawaTeleportTarget> = {
  customs: { x: -1.0, z: 15.0, yaw: Math.atan2(-1.2, -0.4) },
  'yui-rail': { x: 6.0, z: 13.0, yaw: Math.atan2(2.4, -0.4) },
  minshuku: { x: 11.6, z: -7.6, yaw: Math.PI },
  restaurant: { x: -3.5, z: 7.4, yaw: 0 },
  shopping: { x: 3.6, z: 3.0, yaw: 0 },
  directions: { x: 9.0, z: -11.6, yaw: Math.PI },
  sightseeing: { x: -14.0, z: 7.0, yaw: Math.PI },
  return: { x: -5.4, z: 13.6, yaw: 0 },
};

export function okinawaNpcTeleport(levelId: OkinawaLevelId): OkinawaTeleportTarget {
  return OKINAWA_NPC_TELEPORTS[levelId];
}

/** 傳送點是否安全：可走、不在任何建築碰撞箱內。 */
export function isSafeOkinawaTeleport(x: number, z: number): boolean {
  return isOkinawaWalkable(x, z) && !isOkinawaBlocked(x, z);
}

/** 傳送點的站立高度（跟隨相機與角色貼地用）。 */
export function okinawaTeleportHeight(x: number, z: number): number {
  return okinawaHeightAt(x, z);
}
