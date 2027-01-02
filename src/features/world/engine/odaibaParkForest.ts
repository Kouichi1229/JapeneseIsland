/**
 * 御台場海濱公園綠林的碰撞與淨距稽核（純計算，禁 three／React）。
 *
 * 樹木與灌木的座標在 `data/world/odaibaParkForest`，這裡只把每棵樹的樹幹
 * 換算成碰撞圓，並檢查綠帶沒有壓到 Sky Walk、露台、石階、緩坡、海濱大道、
 * 沙灘中央或任何建築包圍盒。3D 幾何與碰撞都讀同一份資料。
 */
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_DECKS,
  ODAIBA_PARK_GUIDE_SIGN,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_PLAZA,
  ODAIBA_PARK_WAITING_ROOM,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_BEACH } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_TRUNK } from '../../../data/world/odaibaParkRoads';
import { ODAIBA_PARK_EVERGREENS, ODAIBA_PARK_PINES, ODAIBA_PARK_SHRUBS } from '../../../data/world/odaibaParkForest';
import { getOdaibaSkywalkHeight } from './odaibaParkSkywalkPlan';
import { odaibaParkShoreZ } from './odaibaParkTerrain';

export type ForestCollider = { kind: 'circle'; x: number; z: number; radius: number };

/** 樹木與灌木的實體碰撞圓（樹幹半徑；灌木只有 0.22m，仍不會穿模）。 */
export function odaibaParkForestColliders(): ForestCollider[] {
  return [
    ...ODAIBA_PARK_EVERGREENS.map(([x, z]) => ({ kind: 'circle' as const, x, z, radius: 0.38 })),
    ...ODAIBA_PARK_PINES.map(([x, z]) => ({ kind: 'circle' as const, x, z, radius: 0.34 })),
    ...ODAIBA_PARK_SHRUBS.map(([x, z]) => ({ kind: 'circle' as const, x, z, radius: 0.22 })),
  ];
}

type Rect = { id: string; minX: number; maxX: number; minZ: number; maxZ: number };

const footprint = (id: string, spec: { x: number; z: number; width: number; depth: number }, pad = 0.7): Rect => ({
  id,
  minX: spec.x - spec.width / 2 - pad,
  maxX: spec.x + spec.width / 2 + pad,
  minZ: spec.z - spec.depth / 2 - pad,
  maxZ: spec.z + spec.depth / 2 + pad,
});

/** 綠帶需要保持淨空的建築與廣場包圍盒（含 0.7m 安全淨距）。 */
function keepClearRects(): Rect[] {
  return [
    footprint('libertyPlinth', { x: ODAIBA_PARK_LIBERTY.x, z: ODAIBA_PARK_LIBERTY.z, width: ODAIBA_PARK_LIBERTY.plinth.lowerSize, depth: ODAIBA_PARK_LIBERTY.plinth.lowerSize }),
    footprint('waitingRoom', ODAIBA_PARK_WAITING_ROOM),
    footprint('office', ODAIBA_PARK_OFFICE),
    footprint('boardShed', ODAIBA_PARK_BOARD_SHED),
    footprint('marineHouse', ODAIBA_PARK_MARINE_HOUSE),
    footprint('aquaCity', ODAIBA_PARK_AQUA_CITY),
    footprint('decks', ODAIBA_PARK_DECKS),
    footprint('guideSign', { x: ODAIBA_PARK_GUIDE_SIGN.x, z: ODAIBA_PARK_GUIDE_SIGN.z, width: 2, depth: 0.6 }),
    { id: 'plaza', minX: ODAIBA_PARK_PLAZA.x - ODAIBA_PARK_PLAZA.width / 2, maxX: ODAIBA_PARK_PLAZA.x + ODAIBA_PARK_PLAZA.width / 2, minZ: ODAIBA_PARK_PLAZA.z - ODAIBA_PARK_PLAZA.depth / 2, maxZ: ODAIBA_PARK_PLAZA.z + ODAIBA_PARK_PLAZA.depth / 2 },
  ];
}

const inRect = (rect: Rect, x: number, z: number) =>
  x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;

/** 綠林幾何稽核：樹量、層次、走道淨空與不穿模，全部通過才回傳空陣列。 */
export function odaibaParkForestAudit() {
  const problems: string[] = [];
  if (ODAIBA_PARK_EVERGREENS.length < 40) problems.push(`常綠喬木只有 ${ODAIBA_PARK_EVERGREENS.length} 棵，林蔭不夠茂密`);
  if (ODAIBA_PARK_PINES.length < 12) problems.push(`松樹只有 ${ODAIBA_PARK_PINES.length} 棵，缺少海濱公園層次`);
  if (ODAIBA_PARK_SHRUBS.length < 30) problems.push(`灌木花叢只有 ${ODAIBA_PARK_SHRUBS.length} 叢，綠帶太光禿`);
  const evergreenHeights = ODAIBA_PARK_EVERGREENS.map(([, , height]) => height);
  if (Math.max(...evergreenHeights) / Math.min(...evergreenHeights) < 1.25) problems.push('常綠樹高沒有自然錯落');
  const keepClear = keepClearRects();
  const trunkZ = ODAIBA_PARK_TRUNK.z;
  const trunkHalf = ODAIBA_PARK_TRUNK.width / 2;
  const beach = ODAIBA_PARK_BEACH;
  for (const [x, z] of [...ODAIBA_PARK_EVERGREENS, ...ODAIBA_PARK_PINES]) {
    if (getOdaibaSkywalkHeight(x, z) !== null) problems.push(`樹木（${x}, ${z}）壓在上層走面上`);
    if (Math.abs(z - trunkZ) <= trunkHalf + 0.5) problems.push(`樹木（${x}, ${z}）擋住海濱大道`);
    for (const rect of keepClear) {
      if (inRect(rect, x, z)) problems.push(`樹木（${x}, ${z}）穿進 ${rect.id}`);
    }
    if (x > beach.minX && x < beach.maxX && z > odaibaParkShoreZ(x) - 0.5 && z < odaibaParkShoreZ(x) + beach.width + 0.5) {
      problems.push(`樹木（${x}, ${z}）種在沙灘走道中央`);
    }
  }
  for (const [x, z] of ODAIBA_PARK_SHRUBS) {
    if (getOdaibaSkywalkHeight(x, z) !== null) problems.push(`灌木（${x}, ${z}）壓在上層走面上`);
    if (Math.abs(z - trunkZ) <= trunkHalf) problems.push(`灌木（${x}, ${z}）擋住海濱大道`);
    for (const rect of keepClear) {
      if (inRect(rect, x, z)) problems.push(`灌木（${x}, ${z}）穿進 ${rect.id}`);
    }
  }
  // 兩棵樹的樹幹不得重疊（保留 ≥1.0m 淨距）。
  const trunks = [...ODAIBA_PARK_EVERGREENS, ...ODAIBA_PARK_PINES];
  for (let a = 0; a < trunks.length; a += 1) {
    for (let b = a + 1; b < trunks.length; b += 1) {
      if (Math.hypot(trunks[a][0] - trunks[b][0], trunks[a][1] - trunks[b][1]) < 1.0) {
        problems.push(`樹木（${trunks[a][0]}, ${trunks[a][1]}）與（${trunks[b][0]}, ${trunks[b][1]}）距離太近`);
      }
    }
  }
  return [...new Set(problems)];
}
