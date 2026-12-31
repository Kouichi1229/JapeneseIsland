/**
 * 白川鄉四張獨立分區地圖的查詢與走面（純計算）。
 *
 * 一次只組裝當前分區：換分區時整棵舊場景卸載，新分區重新鋪雪地、
 * 建築、植物與暖黃燈光。相機機位、抵達點與互動熱點都從資料層查詢。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  SHIRAKAWA_INITIAL_ZONE,
  SHIRAKAWA_OBSERVATORY,
  SHIRAKAWA_ZONES,
  shirakawaZone,
  type ShirakawaCameraPreset,
  type ShirakawaZone,
  type ShirakawaZoneId,
} from '../../../data/shirakawa/zones';
import {
  SHIRAKAWA_SOLID_KINDS,
  shirakawaPropsForZone,
  shirakawaRoadsForZone,
  type ShirakawaProp,
  type ShirakawaRoad,
} from '../../../data/shirakawa/worldProps';
import {
  shirakawaInteractionsForZone,
  type ShirakawaInteraction,
} from '../../../data/shirakawa/interactions';

export { SHIRAKAWA_INITIAL_ZONE };
export type { ShirakawaZoneId, ShirakawaZone };

export type ShirakawaCameraView = 'default' | 'alt';

export function shirakawaZoneMap(zoneId: ShirakawaZoneId): ShirakawaZone {
  return shirakawaZone(zoneId);
}

export function shirakawaZoneProps(zoneId: ShirakawaZoneId): ShirakawaProp[] {
  return shirakawaPropsForZone(zoneId);
}

export function shirakawaZoneRoads(zoneId: ShirakawaZoneId): ShirakawaRoad[] {
  return shirakawaRoadsForZone(zoneId);
}

export function shirakawaZoneObstacles(zoneId: ShirakawaZoneId): ShirakawaProp[] {
  return shirakawaPropsForZone(zoneId).filter((prop) => SHIRAKAWA_SOLID_KINDS.includes(prop.kind));
}

export function shirakawaZoneInteractions(zoneId: ShirakawaZoneId): ShirakawaInteraction[] {
  return shirakawaInteractionsForZone(zoneId);
}

/** 分區機位：展望台、三小屋拍照點使用 `alt`。 */
export function shirakawaZoneCamera(
  zoneId: ShirakawaZoneId,
  view: ShirakawaCameraView = 'default',
): ShirakawaCameraPreset {
  const zone = shirakawaZone(zoneId);
  return view === 'alt' && zone.altCamera ? zone.altCamera : zone.camera;
}

/** 抵達分區的下車點（接駁巴士車門外）。 */
export function shirakawaZoneSpawn(zoneId: ShirakawaZoneId): { x: number; z: number; yaw: number } {
  return { ...shirakawaZone(zoneId).arrival };
}

/** 分區走面高度：目前只有荻町城跡展望台是抬高的山坡平台。 */
export function shirakawaHeightAt(zoneId: ShirakawaZoneId, x: number, z: number): number {
  if (zoneId !== 'bus_observatory') return 0;
  const distance = Math.hypot(x - SHIRAKAWA_OBSERVATORY.x, z - SHIRAKAWA_OBSERVATORY.z);
  return distance <= SHIRAKAWA_OBSERVATORY.radius ? SHIRAKAWA_OBSERVATORY.height : 0;
}

/** 依分區順序取得下一站／上一站；接駁巴士面板用這份清單。 */
export function shirakawaZoneOrder(): readonly ShirakawaZone[] {
  return [...SHIRAKAWA_ZONES].sort((a, b) => a.order - b.order);
}
