/**
 * 白川鄉分區互動熱點的感應計算（純計算）。
 *
 * 3D 熱點光圈、HUD 提示與點擊判定都走同一份距離規則，
 * 因此畫面上亮起的提示與實際可點的範圍永遠一致。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  SHIRAKAWA_INTERACTIONS,
  type ShirakawaInteraction,
  type ShirakawaInteractionKind,
} from '../../../data/shirakawa/interactions';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';

export function shirakawaInteractionById(id: string): ShirakawaInteraction | undefined {
  return SHIRAKAWA_INTERACTIONS.find((interaction) => interaction.id === id);
}

export function shirakawaInteractionsOfKind(
  zoneId: ShirakawaZoneId,
  kind: ShirakawaInteractionKind,
): ShirakawaInteraction[] {
  return SHIRAKAWA_INTERACTIONS.filter((interaction) => interaction.zoneId === zoneId && interaction.kind === kind);
}

/** 距離最近的熱點（超出感應半徑回傳 null）。 */
export function nearestShirakawaInteraction(
  zoneId: ShirakawaZoneId,
  x: number,
  z: number,
): ShirakawaInteraction | null {
  let best: ShirakawaInteraction | null = null;
  let bestDistance = Infinity;
  for (const interaction of SHIRAKAWA_INTERACTIONS) {
    if (interaction.zoneId !== zoneId) continue;
    const distance = Math.hypot(interaction.x - x, interaction.z - z);
    if (distance <= interaction.radius && distance < bestDistance) {
      best = interaction;
      bestDistance = distance;
    }
  }
  return best;
}

/** 熱點是否在感應圈內（點擊熱點時使用）。 */
export function isInsideShirakawaInteraction(
  interaction: ShirakawaInteraction,
  x: number,
  z: number,
): boolean {
  return Math.hypot(interaction.x - x, interaction.z - z) <= interaction.radius;
}
