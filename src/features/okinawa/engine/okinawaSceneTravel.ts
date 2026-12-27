/**
 * 分區地圖切換／接駁狀態機（純計算）。
 *
 * 玩家在月台購票或搭接駁車後，先播一段短過場字幕，再「卸載舊地圖、載入新地圖」，
 * 並把角色放回目標地圖的安全落點。狀態機不碰 React、three 或瀏覽器 API。
 */
import type { OkinawaLevelId } from '../../../data/okinawa';
import type { OkinawaTourZoneId } from '../../../data/okinawa/tourZones';
import { OKINAWA_NPC_TELEPORTS, OKINAWA_ZONE_TELEPORT_BY_ID } from './okinawaRadarTargets';
import {
  okinawaSceneDestinationLanding,
  sceneMapForLevel,
  sceneMapForZone,
  type OkinawaSceneDestination,
  type OkinawaSceneMapId,
} from './okinawaSceneMaps';

export const OKINAWA_SCENE_TRAVEL_SECONDS = 2.8;
export const OKINAWA_SCENE_TRAVEL_BOARDING_SECONDS = 0.4;

export type OkinawaSceneTravelPhase = 'boarding' | 'riding' | 'arrived';

export interface OkinawaSceneTravelState {
  fromMap: OkinawaSceneMapId;
  toMap: OkinawaSceneMapId;
  destination: OkinawaSceneDestination;
  elapsed: number;
  /** 0 → 1 的行進比例，供字幕進度條使用。 */
  progress: number;
  phase: OkinawaSceneTravelPhase;
}

export interface OkinawaSceneLanding {
  mapId: OkinawaSceneMapId;
  x: number;
  z: number;
  yaw: number;
}

function smoothstep(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

/** 開始切圖：目標地圖由目的地決定，同一張地圖也可以重新搭乘。 */
export function beginOkinawaSceneTravel(
  fromMap: OkinawaSceneMapId,
  destination: OkinawaSceneDestination,
): OkinawaSceneTravelState {
  const landing = okinawaSceneDestinationLanding(destination);
  return {
    fromMap,
    toMap: landing.mapId,
    destination,
    elapsed: 0,
    progress: 0,
    phase: 'boarding',
  };
}

/** 推進過場時鐘；到 2.8 秒後停在 arrived，等頁面呼叫 `okinawaSceneTravelArrival` 換圖。 */
export function advanceOkinawaSceneTravel(
  state: OkinawaSceneTravelState,
  delta: number,
): OkinawaSceneTravelState {
  const elapsed = Math.min(OKINAWA_SCENE_TRAVEL_SECONDS, state.elapsed + Math.max(0, delta));
  const moving = Math.max(0, elapsed - OKINAWA_SCENE_TRAVEL_BOARDING_SECONDS);
  const span = OKINAWA_SCENE_TRAVEL_SECONDS - OKINAWA_SCENE_TRAVEL_BOARDING_SECONDS;
  const progress = span <= 0 ? 1 : smoothstep(moving / span);
  const phase: OkinawaSceneTravelPhase = elapsed <= OKINAWA_SCENE_TRAVEL_BOARDING_SECONDS
    ? 'boarding'
    : elapsed >= OKINAWA_SCENE_TRAVEL_SECONDS ? 'arrived' : 'riding';
  return { ...state, elapsed, progress, phase };
}

/** 只有過場播完才允許換圖；回傳新地圖與安全落點，否則 null。 */
export function okinawaSceneTravelArrival(
  state: OkinawaSceneTravelState,
): OkinawaSceneLanding | null {
  if (state.phase !== 'arrived') return null;
  return okinawaSceneDestinationLanding(state.destination);
}

/**
 * 導覽雷達跨圖傳送：觀光區快傳會同時切換到該區所屬地圖，
 * 落點沿用引擎已驗證的無碰撞傳送點。
 */
export function okinawaSceneZoneTravel(
  zoneId: OkinawaTourZoneId,
): OkinawaSceneLanding | null {
  const target = OKINAWA_ZONE_TELEPORT_BY_ID.get(zoneId);
  if (!target) return null;
  return { mapId: sceneMapForZone(zoneId), x: target.x, z: target.z, yaw: target.yaw };
}

/** 導覽雷達八關 NPC 快傳：直接切到該 NPC 所在地圖。 */
export function okinawaSceneLevelTravel(
  levelId: OkinawaLevelId,
): OkinawaSceneLanding | null {
  const target = OKINAWA_NPC_TELEPORTS[levelId];
  if (!target) return null;
  return { mapId: sceneMapForLevel(levelId), x: target.x, z: target.z, yaw: target.yaw };
}
