/**
 * 分區①：下層海濱大道的花崗岩矮牆、橘棕色木長椅與親水欄杆（純幾何，禁 three／React）。
 *
 * 綠樹與灌木叢已集中到 `odaibaParkForestParts`（多層次常綠喬木、松樹、灌木花叢），
 * 這裡只留下靠山坡側的天然花崗岩塊矮牆、面海一整排橘棕色木長椅，
 * 以及靠海側深棕金屬欄杆與復古路燈。座標都讀 `odaibaParkWestLayout`。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_WEST_GREEN as GREEN } from '../../../data/world/odaibaParkWestLayout';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { many } from './odaibaParkKit';
import { odaibaParkWaterfrontRailRuns } from './odaibaParkLamps';
import { railBarGeometry, railBarPose, railPostPositions } from './odaibaParkRailing';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 7);
const UNIT_CONE = geo.cone(1, 1, 8);
const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
const DECK_Y = ODAIBA_PARK_SURFACE.deck;
const BENCH_WOOD = '#B4693A';
const BENCH_DARK = '#8A4E2B';
const RAIL_METAL = '#4A3B2A';
const LAMP_BLACK = '#24262A';

/** 天然花崗岩塊矮牆：一排高低錯落的石塊，貼在土坡腳。 */
function graniteWallParts(): PartGroup[] {
  const wall = GREEN.graniteWall;
  const step = wall.blockWidth + wall.gap;
  const span = wall.toX - wall.fromX;
  const count = Math.max(1, Math.floor(span / step));
  const blocks: PartVec3[] = [];
  const caps: PartVec3[] = [];
  for (let index = 0; index < count; index += 1) {
    const x = wall.fromX + wall.blockWidth / 2 + index * step;
    const height = wall.height * (index % 3 === 1 ? 0.86 : index % 3 === 2 ? 1.08 : 1);
    blocks.push([x, GROUND_Y + height / 2, wall.z] as PartVec3);
    caps.push([x, GROUND_Y + height + 0.03, wall.z] as PartVec3);
  }
  return [
    part(UNIT_BOX, mat(C.granite, { roughness: 0.97, flatShading: true }), blocks.map((position, index) => ({
      position,
      scale: [wall.blockWidth, wall.height * (index % 3 === 1 ? 0.86 : index % 3 === 2 ? 1.08 : 1), wall.depth] as PartVec3,
      rotation: [0, index % 2 === 0 ? 0.02 : -0.025, 0] as PartVec3,
    })), { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(C.graniteLight, { roughness: 0.95, flatShading: true }), caps.map((position) => ({
      position,
      scale: [wall.blockWidth + 0.06, 0.06, wall.depth + 0.06] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 一整排橘棕色木長椅（面海）：座面、靠背、扶手與四隻腳全部落在 Y=0 大道路面。 */
function benchRowParts(): PartGroup[] {
  const row = GREEN.benchRow;
  const seats: PartVec3[] = [];
  const backs: PartVec3[] = [];
  const legs: PartVec3[] = [];
  const arms: PartVec3[] = [];
  for (const x of row.xs) {
    seats.push([x, GROUND_Y + 0.4, row.z] as PartVec3);
    backs.push([x, GROUND_Y + 0.62, row.z + row.depth / 2 - 0.06] as PartVec3);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) legs.push([x + sx * (row.width / 2 - 0.1), GROUND_Y + 0.2, row.z + sz * 0.16] as PartVec3);
      arms.push([x + sx * (row.width / 2 - 0.06), GROUND_Y + 0.56, row.z] as PartVec3);
    }
  }
  return [
    part(UNIT_BOX, mat(BENCH_WOOD, { roughness: 0.92 }), seats.map((position) => ({
      position,
      scale: [row.width, 0.08, row.depth - 0.06] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(BENCH_WOOD, { roughness: 0.92 }), backs.map((position) => ({
      position,
      scale: [row.width, 0.42, 0.07] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(BENCH_DARK, { roughness: 0.95 }), legs.map((position) => ({
      position,
      scale: [0.08, 0.4, 0.08] as PartVec3,
    }))),
    part(UNIT_BOX, mat(BENCH_DARK, { roughness: 0.93 }), arms.map((position) => ({
      position,
      scale: [0.06, 0.07, row.depth - 0.1] as PartVec3,
    }))),
  ];
}

/**
 * 親水側深棕金屬欄杆與復古黑色路燈（沿微抬 4cm 的木棧道外緣）。
 *
 * 兩道橫桿一律沿 X 方向鋪（`railBarPose` 的長軸就是線段方向）：舊寫法把
 * 長軸寫在本地 +Z，結果兩根 21.6m 的深色細長桿直接穿過木棧道、越過路燈
 * 一路懸空伸進海面中央——就是施工單要刪掉的那兩條黑線。
 */
function waterfrontParts(): PartGroup[] {
  const rail = GREEN.waterfrontRail;
  const runs = odaibaParkWaterfrontRailRuns().map((segment) => ({
    from: [segment.fromX, rail.z] as const,
    to: [segment.toX, rail.z] as const,
    fromY: DECK_Y,
    toY: DECK_Y,
    height: rail.height,
  }));
  const posts = runs.flatMap((run) => railPostPositions(run, 0.9, 0.06));
  const lamps: PartVec3[] = [];
  const lanterns: PartVec3[] = [];
  const caps: PartVec3[] = [];
  for (const x of GREEN.waterfrontLamps) {
    lamps.push([x, DECK_Y + 0.95, rail.z + 0.55] as PartVec3);
    lanterns.push([x, DECK_Y + 1.95, rail.z + 0.55] as PartVec3);
    caps.push([x, DECK_Y + 2.16, rail.z + 0.55] as PartVec3);
  }
  return [
    part(UNIT_BOX, mat(RAIL_METAL, { roughness: 0.5, metalness: 0.55 }), posts),
    // 下沙灘缺口的木踏板：木棧道與沙面只差 5cm，踏板把落差收成一小階。
    many(geo.box(GREEN.beachAccess.width - 0.3, 0.08, 0.5), C.plankA, [[
      GREEN.beachAccess.x,
      DECK_Y - 0.03,
      rail.z - 0.34,
    ] as PartVec3], { roughness: 0.92, flatShading: true }, {}, { receiveShadow: true }),
    part(railBarGeometry(), mat(RAIL_METAL, { roughness: 0.45, metalness: 0.6 }), runs.map((run) => railBarPose(run, 1, 0.07, 0.07)), { castShadow: true }),
    part(railBarGeometry(), mat(RAIL_METAL, { roughness: 0.5, metalness: 0.55 }), runs.map((run) => railBarPose(run, 0.55, 0.05, 0.05))),
    part(UNIT_CYLINDER, mat(LAMP_BLACK, { roughness: 0.6, metalness: 0.35 }), lamps.map((position) => ({
      position,
      scale: [0.06, 1.9, 0.06] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(0.26, 0.3, 0.26), mat(C.lamp, { roughness: 0.5, emissive: C.lamp, emissiveIntensity: 1.5, toneMapped: false }), lanterns.map((position) => ({ position }))),
    part(UNIT_CONE, mat(LAMP_BLACK, { roughness: 0.6, metalness: 0.3 }), caps.map((position) => ({
      position,
      scale: [0.22, 0.16, 0.22] as PartVec3,
    }))),
  ];
}

/** 分區①的全部下層綠帶、矮牆、長椅與親水細節片段。 */
export function odaibaParkWestGreenParts(): PartGroup[] {
  return [
    ...graniteWallParts(),
    ...benchRowParts(),
    ...waterfrontParts(),
  ];
}

/** 親水木棧道寬度（給 HUD／測試核對用）。 */
export const ODAIBA_WATERFRONT_DECK_DEPTH = ODAIBA_PARK_DECK.maxZ - ODAIBA_PARK_DECK.minZ;
