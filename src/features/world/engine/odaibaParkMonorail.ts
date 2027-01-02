/**
 * 御台場沙盒「ゆりかもめ高架軌道廊道」的座標稽核（純數學，禁 three／React）。
 *
 * 施工單要求整條高架軌道與橋墩退到**外環馬路外緣的綠化隔離帶**上：
 * ① 軌道床、柱頂橫樑與橋墩的最外輪廓整組落在 `MONORAIL.verge` 之內；
 * ② 走廊與兩棟商場（AQUA CITY／DECKS）外牆（含屋簷與雨庇）保有 ≥2.0m 淨距；
 * ③ 走廊與外環道路的車道帶零交集（沒有任何橋柱插在車道正中央）；
 * ④ 橋墩全部踩在實心陸地、綠化隔離帶與可行走範圍之外。
 *
 * 幾何（`odaibaParkRoadParts`）與守門測試都讀這一份，不得各寫一套座標。
 */
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_DECKS,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_MONORAIL as MONORAIL,
  ODAIBA_PARK_RING_ROAD as RING,
} from '../../../data/world/odaibaParkRoads';
import type { RoadRect } from './odaibaParkRoads';
import { monorailPiers } from './odaibaParkRoads';
import { odaibaParkOnLand } from './odaibaParkTerrain';
import { ODAIBA_PARK_EAVE_PAD } from './odaibaParkSetback';

/** 外環道路的車道帶（柏油路床，車輛實際行駛的範圍）。 */
export function ringRoadLane(): RoadRect {
  return {
    minX: RING.fromX,
    maxX: RING.toX,
    minZ: RING.z - RING.width / 2,
    maxZ: RING.z + RING.width / 2,
  };
}

/**
 * 軌道廊道的水平包圍盒（軌道床、柱頂橫樑與橋墩的最外輪廓）。
 *
 * 橋墩、蓋梁與軌道床寬度不同，取最大的一項當作走廊半寬。
 */
export function monorailEnvelope(): RoadRect & { halfZ: number } {
  const halfZ = Math.max(MONORAIL.deckWidth / 2, MONORAIL.pierCapDepth / 2, MONORAIL.pierRadius);
  return {
    minX: MONORAIL.fromX,
    maxX: MONORAIL.toX,
    minZ: MONORAIL.z - halfZ,
    maxZ: MONORAIL.z + halfZ,
    halfZ,
  };
}

/** 兩棟商場外牆（含屋簷、雨庇外凸 0.24m）的軸向包圍盒。 */
function mallEnvelopes(): Array<{ id: string; minX: number; maxX: number; minZ: number; maxZ: number }> {
  return [
    { id: 'aquaCity', mall: ODAIBA_PARK_AQUA_CITY },
    { id: 'decks', mall: ODAIBA_PARK_DECKS },
  ].map(({ id, mall }) => ({
    id,
    minX: mall.x - mall.width / 2 - ODAIBA_PARK_EAVE_PAD,
    maxX: mall.x + mall.width / 2 + ODAIBA_PARK_EAVE_PAD,
    minZ: mall.z - mall.depth / 2 - ODAIBA_PARK_EAVE_PAD,
    maxZ: mall.z + mall.depth / 2 + ODAIBA_PARK_EAVE_PAD,
  }));
}

/**
 * 高架軌道廊道與兩棟商場外牆（含屋簷與雨庇）的實際水平淨距。
 *
 * 施工單要求 ≥ `MONORAIL.clearance`（2.0m）的零穿模淨距：
 * 蓋梁與橋墩不得插進白色商場（AQUA CITY）與棕色商場（DECKS）的側牆與遮雨棚。
 */
export function odaibaParkMonorailClearance(): Array<{ id: string; gap: number }> {
  const corridor = monorailEnvelope();
  return mallEnvelopes().map((rect) => {
    const dx = Math.max(0, Math.max(corridor.minX, rect.minX) - Math.min(corridor.maxX, rect.maxX));
    const dz = Math.max(0, Math.max(corridor.minZ, rect.minZ) - Math.min(corridor.maxZ, rect.maxZ));
    return { id: rect.id, gap: Math.hypot(dx, dz) };
  });
}

/** 高架軌道座標稽核（守門測試要求空陣列）。 */
export function odaibaParkMonorailAudit(): string[] {
  const problems: string[] = [];
  const corridor = monorailEnvelope();
  const verge = MONORAIL.verge;
  for (const pier of monorailPiers()) {
    if (!odaibaParkOnLand(pier.x, pier.z)) problems.push(`百合海鷗號橋墩（${pier.x.toFixed(1)}）沒有落在實心陸地上`);
    if (pier.z <= 20) problems.push('百合海鷗號橋墩落在可行走範圍內，會擋住玩家');
    if (pier.z - MONORAIL.pierRadius < verge.minZ - 1e-9
      || pier.z + MONORAIL.pierRadius > verge.maxZ + 1e-9) {
      problems.push('百合海鷗號橋墩沒有整根坐在綠化隔離帶上');
    }
  }
  if (corridor.minZ < verge.minZ - 1e-9 || corridor.maxZ > verge.maxZ + 1e-9) {
    problems.push('高架軌道廊道沒有整個落在綠化隔離帶上');
  }
  const lane = ringRoadLane();
  if (corridor.minZ < lane.maxZ && corridor.maxZ > lane.minZ) {
    problems.push('高架軌道廊道壓在外環車道上（橋柱會插在車道正中央）');
  }
  for (const { id, gap } of odaibaParkMonorailClearance()) {
    if (gap < MONORAIL.clearance - 1e-9) {
      problems.push(`百合海鷗號離 ${id} 只有 ${gap.toFixed(2)}m（要求 ≥${MONORAIL.clearance}m 淨距）`);
    }
  }
  return problems;
}
