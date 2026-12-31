/**
 * 白川鄉分區的「碰撞盒排除區」自動守門規則（純計算）。
 *
 * 三條紅線：
 * 1. 植物不卡建築：雪松／杉樹碰撞盒與任何建築量體交集必須為 0。
 * 2. 雪道走廊零植物：主雪道走廊＋兩側 0.5m 緩衝帶內不得有樹木或石燈籠。
 * 3. 招牌不懸空斜插：所有站牌、木牌底座貼地且垂直，沒有前後傾斜。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  SHIRAKAWA_CORRIDOR_CLEAR_KINDS,
  SHIRAKAWA_PROPS,
  SHIRAKAWA_ROADS,
  SHIRAKAWA_SOLID_KINDS,
  type ShirakawaProp,
  type ShirakawaRoad,
} from '../../../data/shirakawa/worldProps';
import { propRect, rectsOverlap, roadCorridor } from './shirakawaGeometry';

export type ShirakawaAuditRule = 'plant-building' | 'road-corridor' | 'sign-grounding';

export interface ShirakawaAuditViolation {
  rule: ShirakawaAuditRule;
  id: string;
  other?: string;
  detail: string;
}

export interface ShirakawaAuditReport {
  ok: boolean;
  violations: ShirakawaAuditViolation[];
}

/** 植物（雪松／杉樹）與同分區建築量體的交集。 */
export function plantBuildingViolations(
  props: readonly ShirakawaProp[] = SHIRAKAWA_PROPS,
): ShirakawaAuditViolation[] {
  const plants = props.filter((prop) => prop.kind === 'tree');
  const solids = props.filter((prop) => SHIRAKAWA_SOLID_KINDS.includes(prop.kind));
  const violations: ShirakawaAuditViolation[] = [];
  for (const plant of plants) {
    for (const solid of solids) {
      if (plant.zoneId !== solid.zoneId) continue;
      if (rectsOverlap(propRect(plant), propRect(solid))) {
        violations.push({
          rule: 'plant-building',
          id: plant.id,
          other: solid.id,
          detail: `${plant.id} 的樹冠碰撞盒與 ${solid.id} 的建築量體相交`,
        });
      }
    }
  }
  return violations;
}

/** 樹木與石燈籠不得踏進主雪道走廊（含兩側緩衝帶）。 */
export function roadCorridorViolations(
  props: readonly ShirakawaProp[] = SHIRAKAWA_PROPS,
  roads: readonly ShirakawaRoad[] = SHIRAKAWA_ROADS,
): ShirakawaAuditViolation[] {
  const blockers = props.filter((prop) => SHIRAKAWA_CORRIDOR_CLEAR_KINDS.includes(prop.kind));
  const violations: ShirakawaAuditViolation[] = [];
  for (const prop of blockers) {
    for (const road of roads) {
      if (prop.zoneId !== road.zoneId) continue;
      if (rectsOverlap(propRect(prop), roadCorridor(road))) {
        violations.push({
          rule: 'road-corridor',
          id: prop.id,
          other: road.id,
          detail: `${prop.id} 擋在 ${road.id} 的雪道走廊（含 ${road.buffer}m 緩衝帶）內`,
        });
      }
    }
  }
  return violations;
}

/** 招牌、木牌必須底座貼地（baseY = 0）且沒有前後傾斜。 */
export function signGroundingViolations(
  props: readonly ShirakawaProp[] = SHIRAKAWA_PROPS,
): ShirakawaAuditViolation[] {
  const violations: ShirakawaAuditViolation[] = [];
  for (const prop of props) {
    if (prop.kind !== 'sign') continue;
    const baseY = prop.baseY ?? 0;
    const tiltX = prop.tiltX ?? 0;
    const tiltZ = prop.tiltZ ?? 0;
    if (Math.abs(baseY) > 1e-6) {
      violations.push({
        rule: 'sign-grounding',
        id: prop.id,
        detail: `${prop.id} 的底座離地 ${baseY}m，招牌懸空`,
      });
    }
    if (Math.abs(tiltX) > 1e-6 || Math.abs(tiltZ) > 1e-6) {
      violations.push({
        rule: 'sign-grounding',
        id: prop.id,
        detail: `${prop.id} 有 ${tiltX}/${tiltZ} 弧度的前後傾斜，招牌斜插`,
      });
    }
  }
  return violations;
}

export function shirakawaAudit(
  props: readonly ShirakawaProp[] = SHIRAKAWA_PROPS,
  roads: readonly ShirakawaRoad[] = SHIRAKAWA_ROADS,
): ShirakawaAuditReport {
  const violations = [
    ...plantBuildingViolations(props),
    ...roadCorridorViolations(props, roads),
    ...signGroundingViolations(props),
  ];
  return { ok: violations.length === 0, violations };
}
