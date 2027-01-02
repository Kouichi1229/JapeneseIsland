/**
 * 分區①：西段的綠蔭、花崗岩塊矮牆、橘棕色木長椅與石磚路面（純幾何，禁 three／React）。
 *
 * 消除「光禿草皮＋棒棒糖樹」：常綠樹一律「樹幹＋三層收尖樹冠」，
 * 樹高 2.4～3.6m 錯落；松樹用三層扁平的傘狀樹冠。
 * 山坡側是一排天然花崗岩塊矮牆，前面一整排橘棕色木長椅面海；
 * 下層大道鋪深灰石磚與黃色導盲磚，親水側換成深棕金屬欄杆與復古黑色路燈。
 * 所有座標都讀 `data/world/odaibaParkWestLayout`，元件內不得硬寫。
 */
import { ODAIBA_PARK_COLORS as C, ODAIBA_PARK_LIBERTY, ODAIBA_PARK_SURFACE as SURFACE } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_WEST_GREEN as GREEN } from '../../../data/world/odaibaParkWestLayout';
import { geo, mat, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_SPHERE = geo.sphere(1, 10, 7);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 7);
const UNIT_CONE = geo.cone(1, 1, 8);

const DECK_Y = SURFACE.deck;
const GROUND_Y = SURFACE.ground;

/** 常綠樹與松樹的深綠色票（低飽和、層次分明，不是螢光綠）。 */
const EVERGREEN = ['#2F4A33', '#3A5C3D', '#476F48'] as const;
const PINE_COLOR = '#33513A';
const PINE_LIGHT = '#3E6145';
/** 橘棕色木長椅與深棕金屬欄杆、復古黑色路燈。 */
const BENCH_WOOD = '#B4693A';
const BENCH_DARK = '#8A4E2B';
const RAIL_METAL = '#4A3B2A';
const LAMP_BLACK = '#24262A';

/** 多層次常綠樹：樹幹 + 三層收尖樹冠（下層最寬、上層最尖，樹頂正好到指定樹高）。 */
function evergreenParts(): PartGroup[] {
  const trunks: PartVec3[] = [];
  const layers: Array<{ ratio: number; height: number; radius: number }> = [
    { ratio: 0.3, height: 0.4, radius: 0.3 },
    { ratio: 0.5, height: 0.34, radius: 0.22 },
    { ratio: 0.68, height: 0.32, radius: 0.15 },
  ];
  const crowns = layers.map(() => [] as PartPose[]);
  for (const [x, z, height] of GREEN.evergreens) {
    trunks.push([x, GROUND_Y + height * 0.3, z] as PartVec3);
    layers.forEach((layer, index) => {
      crowns[index].push({
        position: [x, GROUND_Y + height * (layer.ratio + layer.height / 2), z] as PartVec3,
        scale: [height * layer.radius, height * layer.height, height * layer.radius] as PartVec3,
        rotation: [0, index * 0.7, 0] as PartVec3,
      });
    });
  }
  return [
    part(UNIT_CYLINDER, mat('#5A4632', { roughness: 0.95, flatShading: true }), trunks.map((position) => ({
      position,
      scale: [0.11, 0.9, 0.11] as PartVec3,
    })), { castShadow: true }),
    ...crowns.map((poses, index) => part(UNIT_CONE, mat(EVERGREEN[index], { roughness: 0.96, flatShading: true }), poses, { castShadow: true })),
  ];
}

/** 松樹：樹幹微微傾斜 + 三層扁平的傘狀樹冠。 */
function pineParts(): PartGroup[] {
  const trunks: PartVec3[] = [];
  const crownA: PartVec3[] = [];
  const crownB: PartVec3[] = [];
  for (const [x, z, height] of GREEN.pines) {
    trunks.push([x, GROUND_Y + height * 0.3, z] as PartVec3);
    crownA.push([x, GROUND_Y + height * 0.62, z] as PartVec3);
    crownB.push([x, GROUND_Y + height * 0.84, z] as PartVec3);
  }
  return [
    part(UNIT_CYLINDER, mat('#4E3B2A', { roughness: 0.95, flatShading: true }), trunks.map((position, index) => ({
      position,
      scale: [0.12, Number(GREEN.pines[index][2]) * 0.62, 0.12] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_SPHERE, mat(PINE_COLOR, { roughness: 0.97, flatShading: true }), crownA.map((position, index) => ({
      position,
      scale: [Number(GREEN.pines[index][2]) * 0.34, Number(GREEN.pines[index][2]) * 0.16, Number(GREEN.pines[index][2]) * 0.34] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_SPHERE, mat(PINE_LIGHT, { roughness: 0.97, flatShading: true }), crownB.map((position, index) => ({
      position,
      scale: [Number(GREEN.pines[index][2]) * 0.24, Number(GREEN.pines[index][2]) * 0.12, Number(GREEN.pines[index][2]) * 0.24] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 天然花崗岩塊矮牆：一排高低錯落的石塊，與木長椅背板保持 0.1m 淨距。 */
function graniteWallParts(): PartGroup[] {
  const wall = GREEN.graniteWall;
  const step = wall.blockWidth + wall.gap;
  const blocks: PartVec3[] = [];
  const caps: PartVec3[] = [];
  const span = wall.toX - wall.fromX;
  const count = Math.max(1, Math.floor(span / step));
  for (let index = 0; index < count; index += 1) {
    const x = wall.fromX + wall.blockWidth / 2 + index * step;
    const height = wall.height * (index % 3 === 1 ? 0.86 : index % 3 === 2 ? 1.08 : 1);
    blocks.push([x, DECK_Y + height / 2, wall.z] as PartVec3);
    caps.push([x, DECK_Y + height + 0.03, wall.z] as PartVec3);
  }
  return [
    part(UNIT_BOX, mat(C.granite, { roughness: 0.97, flatShading: true }), blocks.map((position, index) => ({
      position,
      scale: [
        wall.blockWidth,
        wall.height * (index % 3 === 1 ? 0.86 : index % 3 === 2 ? 1.08 : 1),
        wall.depth,
      ] as PartVec3,
      rotation: [0, (index % 2 === 0 ? 0.02 : -0.025), 0] as PartVec3,
    })), { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(C.graniteLight, { roughness: 0.95, flatShading: true }), caps.map((position) => ({
      position,
      scale: [wall.blockWidth + 0.06, 0.06, wall.depth + 0.06] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 一排橘棕色木長椅（面海）：座面、靠背、扶手與四隻腳全部落在甲板上。 */
function benchRowParts(): PartGroup[] {
  const row = GREEN.benchRow;
  const seats: PartVec3[] = [];
  const backs: PartVec3[] = [];
  const legs: PartVec3[] = [];
  const arms: PartVec3[] = [];
  for (const x of row.xs) {
    seats.push([x, DECK_Y + 0.4, row.z] as PartVec3);
    backs.push([x, DECK_Y + 0.62, row.z + row.depth / 2 - 0.06] as PartVec3);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) legs.push([x + sx * (row.width / 2 - 0.1), DECK_Y + 0.2, row.z + sz * 0.16] as PartVec3);
      arms.push([x + sx * (row.width / 2 - 0.06), DECK_Y + 0.56, row.z] as PartVec3);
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

/** 深灰石磚路面與黃色導盲磚（甲板與海濱大道兩段，層差 ≥0.015）。 */
function pavingParts(): PartGroup[] {
  const paving = GREEN.paving;
  const brickWidth = 0.62;
  const brickDepth = 0.42;
  const columns = Math.max(1, Math.round((paving.maxX - paving.minX) / brickWidth));
  const rows = Math.max(1, Math.round((paving.maxZ - paving.minZ) / brickDepth));
  const bricksA: PartVec3[] = [];
  const bricksB: PartVec3[] = [];
  for (let ix = 0; ix < columns; ix += 1) {
    for (let iz = 0; iz < rows; iz += 1) {
      // 交錯砌法：單數橫列往右錯開 1/3 磚寬，看起來才是真的石磚路面。
      const x = paving.minX + (ix + 0.5) * brickWidth + (iz % 2 === 1 ? brickWidth / 3 : 0);
      const z = paving.minZ + (iz + 0.5) * brickDepth;
      if (x > paving.maxX - brickWidth / 2) continue;
      (iz % 2 === 0 ? bricksA : bricksB).push([x, DECK_Y + 0.0075, z] as PartVec3);
    }
  }
  const lower = GREEN.lowerPaving;
  const lowerBricksA: PartVec3[] = [];
  const lowerBricksB: PartVec3[] = [];
  const lowerCount = Math.max(1, Math.round((lower.toX - lower.fromX) / brickWidth));
  for (let index = 0; index < lowerCount; index += 1) {
    const x = lower.fromX + (index + 0.5) * (lower.toX - lower.fromX) / lowerCount;
    for (const side of [-1, 1]) {
      const z = lower.z + side * lower.width * 0.24;
      (index % 2 === 0 ? lowerBricksA : lowerBricksB).push([x, GROUND_Y + 0.038, z] as PartVec3);
    }
  }
  return [
    part(geo.box(brickWidth - 0.03, 0.015, brickDepth - 0.03), mat(C.stoneDark, { roughness: 0.98, flatShading: true }), bricksA.map((position) => ({ position })), { receiveShadow: true }),
    part(geo.box(brickWidth - 0.03, 0.015, brickDepth - 0.03), mat(C.stone, { roughness: 0.98, flatShading: true }), bricksB.map((position) => ({ position })), { receiveShadow: true }),
    // 黃色導盲磚：從入口廣場一路鋪到平緩斜坡的落點。
    part(UNIT_BOX, mat('#E3B23C', { roughness: 0.9 }), {
      position: [(paving.minX + paving.maxX) / 2, DECK_Y + 0.033, GREEN.tactile.z] as PartVec3,
      scale: [paving.maxX - paving.minX, 0.016, GREEN.tactile.width] as PartVec3,
    }, { receiveShadow: true }),
    part(UNIT_BOX, mat('#E3B23C', { roughness: 0.9 }), {
      position: [paving.maxX - 0.6, DECK_Y + 0.033, (GREEN.tactile.z + paving.maxZ) / 2] as PartVec3,
      scale: [GREEN.tactile.width, 0.016, paving.maxZ - GREEN.tactile.z] as PartVec3,
    }, { receiveShadow: true }),
    part(geo.box(brickWidth - 0.03, 0.016, lower.width * 0.46), mat(C.stoneDark, { roughness: 0.98, flatShading: true }), lowerBricksA.map((position) => ({ position })), { receiveShadow: true }),
    part(geo.box(brickWidth - 0.03, 0.016, lower.width * 0.46), mat(C.stone, { roughness: 0.98, flatShading: true }), lowerBricksB.map((position) => ({ position })), { receiveShadow: true }),
    part(UNIT_BOX, mat('#E3B23C', { roughness: 0.9 }), {
      position: [(lower.fromX + lower.toX) / 2, GROUND_Y + 0.058, lower.z] as PartVec3,
      scale: [lower.toX - lower.fromX, 0.016, GREEN.tactile.width] as PartVec3,
    }, { receiveShadow: true }),
  ];
}

/** 親水側深棕金屬欄杆與復古黑色路燈（沿甲板南緣，緊鄰磯浜礁岩）。 */
function waterfrontParts(): PartGroup[] {
  const rail = GREEN.waterfrontRail;
  const length = rail.toX - rail.fromX;
  const posts: PartVec3[] = [];
  const count = Math.max(2, Math.round(length / 0.9));
  for (let index = 0; index <= count; index += 1) {
    posts.push([rail.fromX + (length * index) / count, DECK_Y + rail.height / 2, rail.z] as PartVec3);
  }
  const lamps: PartVec3[] = [];
  const lanterns: PartVec3[] = [];
  const caps: PartVec3[] = [];
  for (const x of GREEN.waterfrontLamps) {
    lamps.push([x, DECK_Y + 0.95, rail.z + 0.55] as PartVec3);
    lanterns.push([x, DECK_Y + 1.95, rail.z + 0.55] as PartVec3);
    caps.push([x, DECK_Y + 2.16, rail.z + 0.55] as PartVec3);
  }
  return [
    part(UNIT_BOX, mat(RAIL_METAL, { roughness: 0.5, metalness: 0.55 }), posts.map((position) => ({
      position,
      scale: [0.06, rail.height, 0.06] as PartVec3,
    }))),
    part(geo.box(0.07, 0.07, length), mat(RAIL_METAL, { roughness: 0.45, metalness: 0.6 }), {
      position: [(rail.fromX + rail.toX) / 2, DECK_Y + rail.height, rail.z] as PartVec3,
    }, { castShadow: true }),
    part(geo.box(0.05, 0.05, length), mat(RAIL_METAL, { roughness: 0.5, metalness: 0.55 }), {
      position: [(rail.fromX + rail.toX) / 2, DECK_Y + rail.height * 0.55, rail.z] as PartVec3,
    }),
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

/**
 * 自由女神像基座正面的木柵欄與花圃（與石座、長椅都保持淨距）。
 * 花圃落在石座前方的甲板上，站在這裡可以與女神像並肩看海。
 */
function statueGardenParts(): PartGroup[] {
  const bedZ = -8.1;
  const bedWidth = 2.5;
  const bedX = ODAIBA_PARK_LIBERTY.x;
  const fenceZ = -8.3;
  const posts: PartVec3[] = [];
  const fenceCount = 5;
  for (let index = 0; index < fenceCount; index += 1) {
    const x = bedX - bedWidth / 2 + (bedWidth * index) / (fenceCount - 1);
    posts.push([x, DECK_Y + 0.26, fenceZ] as PartVec3);
  }
  const flowers: Array<[string, PartVec3[]]> = [
    ['#E2554F', []],
    ['#F0A13E', []],
    ['#F2D24E', []],
  ];
  for (let index = 0; index < 9; index += 1) {
    const x = bedX - bedWidth / 2 + 0.24 + (index * (bedWidth - 0.48)) / 8;
    const z = bedZ + (index % 2 === 0 ? -0.06 : 0.06);
    flowers[index % flowers.length][1].push([x, DECK_Y + 0.34, z] as PartVec3);
  }
  return [
    part(UNIT_BOX, mat(BENCH_DARK, { roughness: 0.94 }), posts.map((position) => ({
      position,
      scale: [0.07, 0.52, 0.07] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(bedWidth, 0.06, 0.06), mat(BENCH_WOOD, { roughness: 0.92 }), {
      position: [bedX, DECK_Y + 0.48, fenceZ] as PartVec3,
    }, { castShadow: true }),
    part(geo.box(bedWidth, 0.05, 0.05), mat(BENCH_WOOD, { roughness: 0.92 }), {
      position: [bedX, DECK_Y + 0.26, fenceZ] as PartVec3,
    }),
    // 花崗岩花台、深色培養土與三色花叢。
    part(geo.box(bedWidth, 0.16, 0.34), mat(C.graniteLight, { roughness: 0.97, flatShading: true }), {
      position: [bedX, DECK_Y + 0.08, bedZ] as PartVec3,
    }, { castShadow: true, receiveShadow: true }),
    part(geo.box(bedWidth - 0.14, 0.06, 0.24), mat('#4A4034', { roughness: 0.99 }), {
      position: [bedX, DECK_Y + 0.19, bedZ] as PartVec3,
    }),
    ...flowers.map(([color, positions]) => part(UNIT_SPHERE, mat(color, { roughness: 0.9, flatShading: true }), positions.map((position) => ({
      position,
      scale: [0.09, 0.08, 0.09] as PartVec3,
    })), { castShadow: true })),
  ];
}

/** 分區①的全部綠蔭、矮牆、長椅、鋪面與親水細節片段。 */
export function odaibaParkWestGreenParts(): PartGroup[] {
  return [
    ...statueGardenParts(),
    ...evergreenParts(),
    ...pineParts(),
    ...graniteWallParts(),
    ...benchRowParts(),
    ...pavingParts(),
    ...waterfrontParts(),
  ];
}
