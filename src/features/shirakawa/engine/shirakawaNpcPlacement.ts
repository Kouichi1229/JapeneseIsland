/**
 * 白川鄉 7 位冬夜 NPC 的站位查詢與碰撞排除區稽核（純計算）。
 *
 * 三條紅線：
 * 1. 腳底貼地：戶外 NPC 的站立高度一律走分區走面 `shirakawaHeightAt`
 *    （城跡展望台的老爺爺因此站在 2.4m 平台上），室內 NPC 站在榻榻米面。
 * 2. 不穿模：NPC 的肩寬圓與同分區建築、柵欄、石燈籠、望遠鏡、木牌、
 *    以及和田家室內的圍爐裏與坐墊交集必須為 0（村長攤位與相逢橋面除外）。
 * 3. 彼此不重疊：同分區兩位 NPC 的肩寬圓不得相交。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  SHIRAKAWA_NPCS,
  SHIRAKAWA_NPC_STATION_COUNT,
  shirakawaNpc,
  type ShirakawaNpc,
  type ShirakawaNpcSpace,
} from '../../../data/shirakawa/npcs';
import {
  SHIRAKAWA_BRIDGE_DECK_Y,
  SHIRAKAWA_PROPS,
  type ShirakawaProp,
} from '../../../data/shirakawa/worldProps';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { pointInRect, propRect } from './shirakawaGeometry';
import {
  SHIRAKAWA_INTERIOR_SEATS,
  SHIRAKAWA_IRORI,
  SHIRAKAWA_ROOM,
} from './shirakawaInterior';
import { shirakawaHeightAt } from './shirakawaSceneMaps';

/** 肩寬碰撞圓半徑（公尺）：成人、微駝背長者與 Q 版三頭身朋友。 */
export const SHIRAKAWA_NPC_BODY_RADIUS: Record<ShirakawaNpc['silhouette'], number> = {
  adult: 0.42,
  elder: 0.4,
  chibi: 0.32,
};

/** 腳底接觸陰影貼片離地高度：貼在地面又不會與地板打架。 */
export const SHIRAKAWA_NPC_SHADOW_Y = 0.012;

/** 碰撞稽核要排除的道具種類：河流是水面，不是可撞的量體。 */
const CLEARANCE_SKIP_KINDS = new Set<ShirakawaProp['kind']>(['river']);

export function shirakawaNpcBodyRadius(npc: ShirakawaNpc): number {
  return SHIRAKAWA_NPC_BODY_RADIUS[npc.silhouette];
}

export function shirakawaNpcsForZone(zoneId: ShirakawaZoneId): ShirakawaNpc[] {
  return SHIRAKAWA_NPCS.filter((npc) => npc.zoneId === zoneId && npc.space === 'zone');
}

export function shirakawaNpcsForSpace(space: ShirakawaNpcSpace): ShirakawaNpc[] {
  return SHIRAKAWA_NPCS.filter((npc) => npc.space === space);
}

/** 腳底站立高度：戶外查分區走面（橋上 NPC 抬到橋面），室內站在榻榻米面。 */
export function shirakawaNpcGroundY(npc: ShirakawaNpc): number {
  if (npc.space === 'interior') return SHIRAKAWA_ROOM.floorY;
  if (npc.hostPropId === 'd-bridge') return SHIRAKAWA_BRIDGE_DECK_Y;
  return shirakawaHeightAt(npc.zoneId, npc.x, npc.z);
}

/** 主線第 `station` 站的 NPC；超出範圍回傳 null。 */
export function shirakawaNpcForStation(station: number): ShirakawaNpc | null {
  if (!Number.isInteger(station) || station < 1) return null;
  return SHIRAKAWA_NPCS.find((npc) => npc.station === station) ?? null;
}

/** 當前分區要顯示金色 ▼ 的目標 NPC：只有主線目標站在本分區時才回傳。 */
export function shirakawaNpcStationTarget(
  zoneId: ShirakawaZoneId,
  station: number,
): ShirakawaNpc | null {
  const target = shirakawaNpcForStation(station);
  if (!target || target.space !== 'zone' || target.zoneId !== zoneId) return null;
  return target;
}

/** 主線下一站的名稱（給寒暄完成提示用）；已走完回傳 null。 */
export function shirakawaNextStationNpc(station: number): ShirakawaNpc | null {
  if (station >= SHIRAKAWA_NPC_STATION_COUNT) return null;
  return shirakawaNpcForStation(station + 1);
}

export interface ShirakawaNpcViolation {
  id: string;
  other?: string;
  detail: string;
}

function zonePropViolations(npc: ShirakawaNpc): ShirakawaNpcViolation[] {
  const radius = shirakawaNpcBodyRadius(npc);
  const violations: ShirakawaNpcViolation[] = [];
  for (const prop of SHIRAKAWA_PROPS) {
    if (prop.zoneId !== npc.zoneId) continue;
    if (prop.id === npc.hostPropId) continue;
    if (CLEARANCE_SKIP_KINDS.has(prop.kind)) continue;
    if (pointInRect(npc.x, npc.z, propRect(prop), radius)) {
      violations.push({
        id: npc.id,
        other: prop.id,
        detail: `${npc.id} 的肩寬圓與 ${prop.id} 的碰撞盒相交`,
      });
    }
  }
  return violations;
}

function interiorPropViolations(npc: ShirakawaNpc): ShirakawaNpcViolation[] {
  const radius = shirakawaNpcBodyRadius(npc);
  const violations: ShirakawaNpcViolation[] = [];
  const halfWidth = SHIRAKAWA_ROOM.width / 2 - radius;
  const halfDepth = SHIRAKAWA_ROOM.depth / 2 - radius;
  if (Math.abs(npc.x) > halfWidth || Math.abs(npc.z) > halfDepth) {
    violations.push({ id: npc.id, other: 'wada-room', detail: `${npc.id} 站得離牆太近，肩膀會穿出牆面` });
  }
  const iroriSize = SHIRAKAWA_IRORI.size + 0.36;
  const iroriRect = { x: SHIRAKAWA_IRORI.x, z: SHIRAKAWA_IRORI.z, width: iroriSize, depth: iroriSize };
  if (pointInRect(npc.x, npc.z, iroriRect, radius)) {
    violations.push({ id: npc.id, other: 'wada-irori', detail: `${npc.id} 站進圍爐裏的炭火邊框內` });
  }
  SHIRAKAWA_INTERIOR_SEATS.forEach((seat, index) => {
    const seatRect = { x: seat.x, z: seat.z, width: 0.78, depth: 0.78 };
    if (pointInRect(npc.x, npc.z, seatRect, radius)) {
      violations.push({ id: npc.id, other: `wada-seat-${index + 1}`, detail: `${npc.id} 與第 ${index + 1} 張榻榻米坐墊重疊` });
    }
  });
  return violations;
}

/** NPC 與同分區建築、柵欄、室內圍爐裏與坐墊的穿模清單。 */
export function shirakawaNpcPropViolations(
  npcs: readonly ShirakawaNpc[] = SHIRAKAWA_NPCS,
): ShirakawaNpcViolation[] {
  return npcs.flatMap((npc) => (npc.space === 'interior' ? interiorPropViolations(npc) : zonePropViolations(npc)));
}

/** 同分區兩位 NPC 的肩寬圓不得相交。 */
export function shirakawaNpcOverlapViolations(
  npcs: readonly ShirakawaNpc[] = SHIRAKAWA_NPCS,
): ShirakawaNpcViolation[] {
  const violations: ShirakawaNpcViolation[] = [];
  for (let a = 0; a < npcs.length; a += 1) {
    for (let b = a + 1; b < npcs.length; b += 1) {
      const first = npcs[a];
      const second = npcs[b];
      if (first.zoneId !== second.zoneId || first.space !== second.space) continue;
      const minimum = shirakawaNpcBodyRadius(first) + shirakawaNpcBodyRadius(second);
      const distance = Math.hypot(first.x - second.x, first.z - second.z);
      if (distance < minimum) {
        violations.push({
          id: first.id,
          other: second.id,
          detail: `${first.id} 與 ${second.id} 的肩寬圓重疊（${distance.toFixed(2)}m < ${minimum.toFixed(2)}m）`,
        });
      }
    }
  }
  return violations;
}

/** 主線站點必須從 1 連續排到 6，且每位 NPC 都站在自己的分區裡。 */
export function shirakawaNpcStationViolations(
  npcs: readonly ShirakawaNpc[] = SHIRAKAWA_NPCS,
): ShirakawaNpcViolation[] {
  const stations = npcs
    .map((npc) => npc.station)
    .filter((station): station is number => station !== null)
    .sort((a, b) => a - b);
  const violations: ShirakawaNpcViolation[] = [];
  if (stations.length !== SHIRAKAWA_NPC_STATION_COUNT) {
    violations.push({ id: 'stations', detail: `主線站點數 ${stations.length} 不等於 ${SHIRAKAWA_NPC_STATION_COUNT}` });
  }
  stations.forEach((station, index) => {
    if (station !== index + 1) {
      violations.push({ id: `station-${station}`, detail: `主線站點必須從 1 連續排到 ${SHIRAKAWA_NPC_STATION_COUNT}` });
    }
  });
  for (const npc of npcs) {
    if (npc.space === 'interior' && npc.zoneId !== 'wada_village') {
      violations.push({ id: npc.id, detail: `${npc.id} 是室內 NPC，只能待在和田家` });
    }
  }
  return violations;
}

/** 整體稽核：站位、穿模與彼此重疊。 */
export function shirakawaNpcAudit(npcs: readonly ShirakawaNpc[] = SHIRAKAWA_NPCS): {
  ok: boolean;
  violations: ShirakawaNpcViolation[];
} {
  const violations = [
    ...shirakawaNpcPropViolations(npcs),
    ...shirakawaNpcOverlapViolations(npcs),
    ...shirakawaNpcStationViolations(npcs),
  ];
  return { ok: violations.length === 0, violations };
}

export { shirakawaNpc };
