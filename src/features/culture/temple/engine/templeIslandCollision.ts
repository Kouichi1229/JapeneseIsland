/**
 * 古寺區的「碰撞排除區」自動守門規則（純計算）。
 *
 * 四條紅線：
 * 1. 植物與石燈籠不卡建築：樹冠／灌木／石燈籠碰撞盒與任何建築量體交集必須為 0。
 * 2. 參道走廊零障礙：石板參道走廊內不得有植物、石燈籠或木牌。
 * 3. 木牌不貫穿牌面：立柱頂端必須止於牌框下緣，底座貼地、沒有前後傾斜。
 * 4. 道具不落海：所有植物、石燈籠與木牌都必須站在古寺島台地坪上。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  TEMPLE_BLOCKS,
  TEMPLE_PROPS,
  TEMPLE_SOLID_KINDS,
  type TempleBlock,
  type TempleProp,
} from '../../../../data/culture/templeIsland';
import {
  circleRect,
  circleRectOverlap,
  rectsOverlap,
} from './templeIslandGeometry';
import { TEMPLE_CORRIDOR, insideTempleIsland } from './templeIslandWalk';
import { templeSignMetrics } from './templeSignLayout';

export type TempleAuditRule = 'prop-building' | 'path-corridor' | 'sign-grounding' | 'island-deck';

export interface TempleAuditViolation {
  rule: TempleAuditRule;
  id: string;
  other?: string;
  detail: string;
}

export interface TempleAuditReport {
  ok: boolean;
  violations: TempleAuditViolation[];
}

/** 會撞到建築的道具：樹、灌木與石燈籠。 */
const PROP_COLLIDING_KINDS = new Set(['tree', 'shrub', 'lantern']);

/** 植物與石燈籠的碰撞盒不得與建築量體相交。 */
export function propBuildingViolations(
  props: readonly TempleProp[] = TEMPLE_PROPS,
  blocks: readonly TempleBlock[] = TEMPLE_BLOCKS,
): TempleAuditViolation[] {
  const solids = blocks.filter((block) => TEMPLE_SOLID_KINDS.includes(block.kind));
  const violations: TempleAuditViolation[] = [];
  for (const prop of props) {
    if (!PROP_COLLIDING_KINDS.has(prop.kind)) continue;
    for (const solid of solids) {
      if (circleRectOverlap(prop.x, prop.z, prop.radius, solid.rect)) {
        violations.push({
          rule: 'prop-building',
          id: prop.id,
          other: solid.id,
          detail: `${prop.id} 的碰撞盒與 ${solid.id} 的建築量體相交`,
        });
      }
    }
  }
  return violations;
}

/** 植物、石燈籠與木牌不得踏進石板參道走廊。 */
export function corridorViolations(
  props: readonly TempleProp[] = TEMPLE_PROPS,
): TempleAuditViolation[] {
  return props
    .filter((prop) => rectsOverlap(circleRect(prop.x, prop.z, prop.radius), TEMPLE_CORRIDOR))
    .map((prop) => ({
      rule: 'path-corridor' as const,
      id: prop.id,
      other: 'temple-main-path',
      detail: `${prop.id} 擋在古寺石板參道走廊內`,
    }));
}

/** 木牌：底座貼地、沒有傾斜，且立柱頂端止於牌框下緣。 */
export function signGroundingViolations(
  props: readonly TempleProp[] = TEMPLE_PROPS,
): TempleAuditViolation[] {
  const violations: TempleAuditViolation[] = [];
  for (const prop of props) {
    if (prop.kind !== 'sign') continue;
    const height = prop.height ?? 0;
    const width = prop.width ?? 0;
    if (height <= 0 || width <= 0) {
      violations.push({ rule: 'sign-grounding', id: prop.id, detail: `${prop.id} 缺少牌面尺寸` });
      continue;
    }
    const metrics = templeSignMetrics(height, width);
    if (metrics.boardBottomY <= 0) {
      violations.push({ rule: 'sign-grounding', id: prop.id, detail: `${prop.id} 的牌框高度不足，立柱沒有立足空間` });
    }
    if (Math.abs(metrics.postTopY - metrics.boardBottomY) > 1e-9) {
      violations.push({ rule: 'sign-grounding', id: prop.id, detail: `${prop.id} 的立柱貫穿牌框下緣` });
    }
    if (metrics.boardTopY > height + 1e-9) {
      violations.push({ rule: 'sign-grounding', id: prop.id, detail: `${prop.id} 的牌框超出木牌總高，牌面懸空` });
    }
  }
  return violations;
}

/** 所有道具都必須站在古寺島台地坪上，不能浮在海面。 */
export function islandDeckViolations(
  props: readonly TempleProp[] = TEMPLE_PROPS,
): TempleAuditViolation[] {
  return props
    .filter((prop) => !insideTempleIsland(prop.x, prop.z, 0))
    .map((prop) => ({
      rule: 'island-deck' as const,
      id: prop.id,
      detail: `${prop.id} 落在古寺島台之外，會浮在海面上`,
    }));
}

export function templeIslandAudit(
  props: readonly TempleProp[] = TEMPLE_PROPS,
  blocks: readonly TempleBlock[] = TEMPLE_BLOCKS,
): TempleAuditReport {
  const violations = [
    ...propBuildingViolations(props, blocks),
    ...corridorViolations(props),
    ...signGroundingViolations(props),
    ...islandDeckViolations(props),
  ];
  return { ok: violations.length === 0, violations };
}
