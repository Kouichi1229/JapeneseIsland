/**
 * 沖繩旅行島四張獨立分區地圖的世界座標、碰撞邊界與分區走面（純計算）。
 *
 * 一次只載入當前地圖：那霸空港、牧志國際通、首里古街、瀬長島海景度假區。
 * 每張地圖只保留自己的觀光區、車站、NPC 與碰撞箱，玩家搭ゆいレール或
 * 導覽雷達跨圖傳送時，整張舊地圖會卸載、新地圖重新組裝。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { OKINAWA_LEVELS, type OkinawaLevelId } from '../../../data/okinawa';
import type { OkinawaTourZoneId } from '../../../data/okinawa/tourZones';
import {
  OKINAWA_RAIL_STATION_BY_ID,
  type OkinawaRailStationId,
} from '../../../data/okinawa/railStations';
import { OKINAWA_CASUAL_NPCS } from '../../../data/okinawa/travelCasualChats';
import { OKINAWA_OBSTACLE_BOXES, type OkinawaObstacleBox } from '../../../data/okinawa/worldProps';
import { OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES } from '../../../data/okinawa/shuttleBus';
import type { WalkSurface } from '../../world/engine/walkSurface';
import {
  isOkinawaBlocked,
  isOkinawaWalkable,
  okinawaTerrainHeightAt,
  resolveOkinawaWalk,
} from './okinawaWalkSurface';
import { senagaApproachPoint } from './okinawaSenagaTerrace';
import { senagaResortHeightAt } from './okinawaSenagaGround';
import { kinjoStonePathHeightAt } from './kinjoStonePathProfile';
import {
  isRailStationFixtureBlocked,
  railStationFrame,
  railStationHeightAt,
  railStationLandingPoint,
} from './okinawaYuiRailPlatform';

export type OkinawaSceneMapId = 'naha-airport' | 'makishi-dori' | 'shuri-oldtown' | 'senaga-resort';

export interface OkinawaSceneMap {
  id: OkinawaSceneMapId;
  /** 這張地圖載入的觀光區（每次都只渲染這裡列出的區域）。 */
  zoneIds: readonly OkinawaTourZoneId[];
  /** 地圖內的單軌車站；度假區沒有車站，只能搭接駁或雷達前往。 */
  stationId: OkinawaRailStationId | null;
  /** 這張地圖會出現的八關主線 NPC。 */
  levelIds: readonly OkinawaLevelId[];
  /** 地圖中心（舊五大區座標系）；地面圓盤與可走邊界都以此為圓心。 */
  center: { x: number; z: number };
  /** 分區地面半徑（公尺）；`openIsland` 地圖改用整座沙盒邊界。 */
  radius: number;
  /** 度假區由主島、跨海木橋與星砂沙洲組成，沿用整座沙盒的可走邊界。 */
  openIsland?: boolean;
}

/**
 * 四張獨立地圖。主線 NPC 分佈與題目一致：
 * 1、2、8 關在空港；4、5 關在國際通；3、6 關在首里；7 關在度假區。
 */
export const OKINAWA_SCENE_MAPS: readonly OkinawaSceneMap[] = [
  {
    id: 'naha-airport',
    zoneIds: ['naha-airport'],
    stationId: 'naha_airport',
    levelIds: ['customs', 'yui-rail', 'return'],
    center: { x: 3.0, z: 15.0 },
    radius: 18.0,
  },
  {
    id: 'makishi-dori',
    zoneIds: ['kokusai-dori'],
    stationId: 'makishi',
    levelIds: ['restaurant', 'shopping'],
    center: { x: 0, z: 2.4 },
    radius: 19.0,
  },
  {
    id: 'shuri-oldtown',
    zoneIds: ['shuri-street'],
    stationId: 'shuri',
    levelIds: ['minshuku', 'directions'],
    center: { x: 12.0, z: -8.5 },
    radius: 24.0,
  },
  {
    id: 'senaga-resort',
    zoneIds: ['senagajima', 'taketomi-beach'],
    stationId: null,
    levelIds: ['sightseeing'],
    center: { x: 0, z: -10 },
    radius: 26,
    openIsland: true,
  },
];

export const OKINAWA_SCENE_MAP_BY_ID = new Map(OKINAWA_SCENE_MAPS.map((map) => [map.id, map]));

/** 初次進入沖繩時載入的地圖：那霸空港入境區。 */
export const OKINAWA_INITIAL_SCENE_MAP: OkinawaSceneMapId = 'naha-airport';

/** 每張地圖只保留自己的建築碰撞箱（依道具 ID 前綴歸屬）。 */
const MAP_OBSTACLE_PREFIX: Record<OkinawaSceneMapId, readonly string[]> = {
  'naha-airport': ['airport-'],
  'makishi-dori': ['kokusai-'],
  'shuri-oldtown': ['shuri-'],
  'senaga-resort': ['senaga-', 'taketomi-'],
};

export function isOkinawaSceneMapId(value: string): value is OkinawaSceneMapId {
  return OKINAWA_SCENE_MAP_BY_ID.has(value as OkinawaSceneMapId);
}

export function okinawaSceneMap(mapId: OkinawaSceneMapId): OkinawaSceneMap {
  return OKINAWA_SCENE_MAP_BY_ID.get(mapId) ?? OKINAWA_SCENE_MAPS[0];
}

/** 這張地圖會渲染的建築、長椅與站名牌柱碰撞箱。 */
export function okinawaSceneObstacleBoxes(mapId: OkinawaSceneMapId): OkinawaObstacleBox[] {
  const prefixes = MAP_OBSTACLE_PREFIX[mapId];
  const props = OKINAWA_OBSTACLE_BOXES.filter((box) => prefixes.some((prefix) => box.id.startsWith(prefix)));
  const known = new Set(props.map((box) => box.id));
  const bus = OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES.filter((box) => (
    prefixes.some((prefix) => box.id.startsWith(prefix)) && !known.has(box.id)
  ));
  return [...props, ...bus];
}

export function isOkinawaSceneBlocked(
  mapId: OkinawaSceneMapId,
  x: number,
  z: number,
  radius = 0.32,
): boolean {
  const hitsProp = okinawaSceneObstacleBoxes(mapId).some((box) => (
    x > box.minX - radius && x < box.maxX + radius
      && z > box.minZ - radius && z < box.maxZ + radius
  ));
  if (hitsProp) return true;
  const stationId = okinawaSceneMap(mapId).stationId;
  return stationId ? isRailStationFixtureBlocked(stationId, x, z, radius) : false;
}

/** 是否仍留在這張地圖內。度假區沿用主島＋星砂沙洲＋跨海木橋的可走邊界。 */
export function isPointInOkinawaSceneMap(mapId: OkinawaSceneMapId, x: number, z: number): boolean {
  const map = okinawaSceneMap(mapId);
  if (map.openIsland) return isOkinawaWalkable(x, z);
  return Math.hypot(x - map.center.x, z - map.center.z) <= map.radius;
}

/**
 * 這張地圖實際踩得到的地面高度。
 *
 * 度假區只有白色露台的石階與木棧台有高度，廣場與外圍草地嚴格為 0；
 * 其餘三張地圖沿用該區自己的丘陵、首里城、木橋與月台高度。
 *
 * 月台高度只認「這張地圖自己的車站」：ゆいレール 全線會跨過多張分區地圖，
 * 但別張地圖的月台／階梯在本地圖並沒有組裝，若一併算進高度，玩家就會踩到
 * 憑空浮在馬路或屋頂上的「幽靈月台」。跨圖的月台留給全域的 `okinawaHeightAt`。
 */
export function okinawaSceneHeightAt(mapId: OkinawaSceneMapId, x: number, z: number): number {
  if (mapId === 'senaga-resort') return senagaResortHeightAt(x, z);
  const base = okinawaTerrainHeightAt(x, z);
  const withPath = mapId === 'shuri-oldtown' ? Math.max(base, kinjoStonePathHeightAt(x, z)) : base;
  const stationId = okinawaSceneMap(mapId).stationId;
  if (!stationId) return withPath;
  return Math.max(withPath, railStationHeightAt(railStationFrame(stationId), x, z));
}

/** 這張地圖專屬的走面：高度只認這座島上的地形，邊界與碰撞也只認當前地圖。 */
export function createOkinawaSceneWalkSurface(mapId: OkinawaSceneMapId): WalkSurface {
  return {
    heightAt: (x, z) => okinawaSceneHeightAt(mapId, x, z),
    resolve: (fromX, fromZ, toX, toZ) => resolveOkinawaWalk(fromX, fromZ, toX, toZ, {
      walkable: (x, z) => isPointInOkinawaSceneMap(mapId, x, z),
      blocked: (x, z, radius) => isOkinawaSceneBlocked(mapId, x, z, radius),
      heightAt: (x, z) => okinawaSceneHeightAt(mapId, x, z),
    }),
  };
}

export const OKINAWA_SCENE_WALK_SURFACES: Record<OkinawaSceneMapId, WalkSurface> = {
  'naha-airport': createOkinawaSceneWalkSurface('naha-airport'),
  'makishi-dori': createOkinawaSceneWalkSurface('makishi-dori'),
  'shuri-oldtown': createOkinawaSceneWalkSurface('shuri-oldtown'),
  'senaga-resort': createOkinawaSceneWalkSurface('senaga-resort'),
};

/** 觀光區 → 地圖。 */
export function sceneMapForZone(zoneId: OkinawaTourZoneId): OkinawaSceneMapId {
  return OKINAWA_SCENE_MAPS.find((map) => map.zoneIds.includes(zoneId))?.id ?? OKINAWA_INITIAL_SCENE_MAP;
}

/** 單軌車站 → 地圖。 */
export function sceneMapForStation(stationId: OkinawaRailStationId): OkinawaSceneMapId {
  return OKINAWA_SCENE_MAPS.find((map) => map.stationId === stationId)?.id ?? OKINAWA_INITIAL_SCENE_MAP;
}

/** 八關主線 NPC → 地圖；未知關卡回傳初始地圖。 */
export function sceneMapForLevel(levelId: OkinawaLevelId): OkinawaSceneMapId {
  return OKINAWA_SCENE_MAPS.find((map) => map.levelIds.includes(levelId))?.id ?? OKINAWA_INITIAL_SCENE_MAP;
}

/** 自由對話 NPC → 地圖（依其 zoneId）。 */
export function sceneMapForCasualNpc(npcId: string): OkinawaSceneMapId {
  const npc = OKINAWA_CASUAL_NPCS.find((entry) => entry.id === npcId);
  return npc ? sceneMapForZone(npc.zoneId) : OKINAWA_INITIAL_SCENE_MAP;
}

export function sceneMapLevels(mapId: OkinawaSceneMapId) {
  const map = okinawaSceneMap(mapId);
  return OKINAWA_LEVELS.filter((level) => level.implemented && map.levelIds.includes(level.id));
}

/** 這張地圖的車站站體（度假區回傳 null）。 */
export function sceneMapStation(mapId: OkinawaSceneMapId) {
  const stationId = okinawaSceneMap(mapId).stationId;
  return stationId ? OKINAWA_RAIL_STATION_BY_ID.get(stationId) ?? null : null;
}

/** 玩家抵達某張地圖時的站立點：有車站就落在月台出口，度假區落在露台前。 */
export function okinawaSceneMapSpawn(mapId: OkinawaSceneMapId): { x: number; z: number; yaw: number } {
  const stationId = okinawaSceneMap(mapId).stationId;
  if (stationId) {
    const landing = railStationLandingPoint(stationId);
    return { x: landing.x, z: landing.z, yaw: landing.yaw };
  }
  const approach = senagaApproachPoint(1.8);
  return { x: approach.x, z: approach.z, yaw: Math.PI };
}

export type OkinawaSceneDestination =
  | { kind: 'station'; stationId: OkinawaRailStationId }
  | { kind: 'resort' };

export const OKINAWA_RESORT_DESTINATION: OkinawaSceneDestination = { kind: 'resort' };

export function okinawaSceneDestinationLanding(
  destination: OkinawaSceneDestination,
): { mapId: OkinawaSceneMapId; x: number; z: number; yaw: number } {
  if (destination.kind === 'station') {
    const mapId = sceneMapForStation(destination.stationId);
    const spawn = okinawaSceneMapSpawn(mapId);
    return { mapId, ...spawn };
  }
  const mapId: OkinawaSceneMapId = 'senaga-resort';
  const spawn = okinawaSceneMapSpawn(mapId);
  return { mapId, ...spawn };
}

/**
 * 只有那霸空港與牧志站外有瀬長島接駁巴士站牌。
 * 首里沒有接駁巴士，想去瀬長島必須先搭ゆいレール到空港或牧志轉乘。
 */
export function okinawaSceneShuttleAvailable(stationId: OkinawaRailStationId): boolean {
  return stationId === 'naha_airport' || stationId === 'makishi';
}
