/**
 * 御台場沙盒「全區路網與地形輪廓」的純幾何片段（禁 three／React）。
 *
 * 內容：雙色石磚海濱主幹道（含黃色導盲磚）、南側外環道路與兩座商場的地基廣場、
 * ゆりかもめ高架軌道廊道（混凝土橋墩＋軌道床＋鋼軌＋導牆）、
 * 包住跨海木橋的石砌防波堤（砌石胸牆＋堤腳拋石）、
 * 台場公園砲台半島後緣的石砌胸牆（實體邊界），以及西北海面的彩虹大橋遠景。
 * 所有座標與尺寸都讀 `data/world/odaibaParkRoads` 與 `features/world/engine/odaibaParkRoads`。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_BREAKWATER as BREAKWATER,
  ODAIBA_PARK_FORT_PARAPET as PARAPET,
  ODAIBA_PARK_MONORAIL as MONORAIL,
  ODAIBA_PARK_RAINBOW as RAINBOW,
  ODAIBA_PARK_RING_ROAD as RING,
  ODAIBA_PARK_SKYLINE as SKYLINE,
  ODAIBA_PARK_ROAD_LAYER as LAYER,
  ODAIBA_PARK_TRUNK as TRUNK,
} from '../../../data/world/odaibaParkRoads';
import { geo, mat, part, singlePart, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { segmentBarPose } from './odaibaParkRailing';
import {
  breakwaterParts,
  fortParapetBlocks,
  mallYards,
  monorailDeckSegments,
  monorailPiers,
  trunkBeds,
  trunkBricks,
  trunkTactileStrips,
} from './odaibaParkRoads';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 10);

type Point3 = { x: number; y: number; z: number };

/** 兩點之間的箱體：主纜與吊索共用（長軸精準沿線段，水平段不會變成平躺的直桿）。 */
function betweenBox(a: Point3, b: Point3, width: number, height: number): PartPose {
  return segmentBarPose([a.x, a.y, a.z] as PartVec3, [b.x, b.y, b.z] as PartVec3, width, height);
}

/** ① 雙色石磚海濱主幹道：路基、交錯砌法的石磚與黃色導盲磚。 */
function trunkParts(): PartGroup[] {
  const bricks = trunkBricks();
  const body = (colorIndex: 0 | 1) => bricks
    .filter((brick) => brick.colorIndex === colorIndex)
    .map((brick) => ({
      geometry: geo.box(brick.width, 0.016, brick.depth),
      color: colorIndex === 0 ? TRUNK.colors.brickA : TRUNK.colors.brickB,
      position: [brick.x, GROUND_Y + LAYER.brick, brick.z] as PartVec3,
    }));
  return [
    part(UNIT_BOX, mat(TRUNK.colors.bed, { roughness: 0.98 }), trunkBeds().map((bed) => ({
      position: [(bed.minX + bed.maxX) / 2, GROUND_Y + LAYER.base, (bed.minZ + bed.maxZ) / 2] as PartVec3,
      scale: [bed.maxX - bed.minX, 0.04, bed.maxZ - bed.minZ] as PartVec3,
    })), { receiveShadow: true }),
    ...[0, 1].map((side) => {
      const entries = body(side as 0 | 1);
      return part(entries[0].geometry, mat(entries[0].color, { roughness: 0.95, flatShading: true }), entries.map((entry) => ({
        position: entry.position,
      })), { receiveShadow: true });
    }),
    part(UNIT_BOX, mat(TRUNK.colors.tactile, { roughness: 0.9 }), trunkTactileStrips().map((strip) => ({
      position: [(strip.minX + strip.maxX) / 2, GROUND_Y + LAYER.tactile, strip.z] as PartVec3,
      scale: [strip.maxX - strip.minX, 0.016, strip.width] as PartVec3,
    })), { receiveShadow: true }),
  ];
}

/** ② 南側外環道路（海濱大道）路基與兩座商場的地基廣場。 */
function ringAndYardParts(): PartGroup[] {
  const length = RING.toX - RING.fromX;
  const centerX = (RING.fromX + RING.toX) / 2;
  return [
    singlePart(geo.box(length, 0.02, RING.width), mat(RING.colors.asphalt, { roughness: 0.97 }), [
      centerX,
      GROUND_Y + LAYER.roadbed,
      RING.z,
    ] as PartVec3, {}, { receiveShadow: true }),
    part(UNIT_BOX, mat(RING.colors.edge, { roughness: 0.9 }), [-1, 1].map((side) => ({
      position: [centerX, GROUND_Y + LAYER.roadbed + 0.012, RING.z + side * (RING.width / 2 - 0.1)] as PartVec3,
      scale: [length, 0.012, 0.1] as PartVec3,
    }))),
    part(UNIT_BOX, mat(C.stoneLight, { roughness: 0.96 }), mallYards().map((yard) => ({
      position: [yard.x, GROUND_Y + 0.016, yard.z] as PartVec3,
      scale: [yard.width, 0.032, yard.depth] as PartVec3,
    })), { receiveShadow: true }),
    part(UNIT_BOX, mat(C.stone, { roughness: 0.96, flatShading: true }), mallYards().map((yard) => ({
      position: [yard.x, GROUND_Y + 0.036, yard.minZ + 0.09] as PartVec3,
      scale: [yard.width, 0.072, 0.18] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** ③ ゆりかもめ高架軌道廊道：混凝土橋墩、柱頂橫樑、軌道床、鋼軌與導牆。 */
function monorailParts(): PartGroup[] {
  const piers = monorailPiers();
  const segments = monorailDeckSegments();
  const deckY = MONORAIL.deckY;
  const railZ = MONORAIL.railGauge / 2;
  const railLength = MONORAIL.toX - MONORAIL.fromX;
  const centerX = (MONORAIL.fromX + MONORAIL.toX) / 2;
  return [
    part(UNIT_CYLINDER, mat(MONORAIL.colors.concrete, { roughness: 0.93, flatShading: true }), piers.map((pier) => ({
      position: [pier.x, (pier.baseY + pier.topY) / 2, pier.z] as PartVec3,
      scale: [MONORAIL.pierRadius, pier.topY - pier.baseY, MONORAIL.pierRadius] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(MONORAIL.colors.concreteDark, { roughness: 0.94, flatShading: true }), piers.map((pier) => ({
      position: [pier.x, pier.topY + MONORAIL.pierCapHeight / 2, pier.z] as PartVec3,
      scale: [MONORAIL.pierCapWidth, MONORAIL.pierCapHeight, 0.8] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(1, 1, 1), mat(MONORAIL.colors.bed, { roughness: 0.95, flatShading: true }), segments.map((segment) => ({
      position: [segment.x, deckY - MONORAIL.deckThickness / 2, segment.z] as PartVec3,
      scale: [MONORAIL.deckWidth, MONORAIL.deckThickness, segment.length] as PartVec3,
    })), { castShadow: true, receiveShadow: true }),
    // 兩條鋼軌：貫穿整條高架軌道（不分段，減少繪製物件）。
    part(UNIT_BOX, mat(MONORAIL.colors.rail, { roughness: 0.4, metalness: 0.55 }), [-1, 1].map((side) => ({
      position: [centerX, deckY + MONORAIL.railHeight / 2, MONORAIL.z + side * railZ] as PartVec3,
      scale: [railLength, MONORAIL.railHeight, 0.14] as PartVec3,
    }))),
    // 兩側導牆：高架橋邊緣的實體護牆。
    part(UNIT_BOX, mat(MONORAIL.colors.parapet, { roughness: 0.94, flatShading: true }), [-1, 1].map((side) => ({
      position: [centerX, deckY + MONORAIL.parapetHeight / 2, MONORAIL.z + side * (MONORAIL.deckWidth / 2 - MONORAIL.parapetThickness / 2)] as PartVec3,
      scale: [railLength, MONORAIL.parapetHeight, MONORAIL.parapetThickness] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** ④ 石砌防波堤陸橋：兩側砌石胸牆、壓頂石與堤腳拋石（橋面本身仍由木棧橋提供）。 */
function breakwaterGeomParts(): PartGroup[] {
  const breakwater = breakwaterParts();
  const midY = ODAIBA_PARK_SURFACE.ground + (ODAIBA_PARK_SURFACE.terrace - ODAIBA_PARK_SURFACE.ground) / 2;
  return [
    part(geo.box(BREAKWATER.block.length - 0.04, BREAKWATER.parapetHeight, BREAKWATER.parapetThickness),
      mat(BREAKWATER.colors.stone, { roughness: 0.98, flatShading: true }),
      breakwater.parapets.map((block) => ({
        position: [block.x, block.y + BREAKWATER.parapetHeight / 2, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
      })), { castShadow: true, receiveShadow: true }),
    part(geo.box(BREAKWATER.block.length + 0.04, 0.1, BREAKWATER.parapetThickness + 0.08),
      mat(BREAKWATER.colors.stoneLight, { roughness: 0.97, flatShading: true }),
      breakwater.parapets.map((block) => ({
        position: [block.x, block.y + BREAKWATER.parapetHeight + 0.05, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
      })), { castShadow: true }),
    part(geo.dodecahedron(BREAKWATER.riprap.radius, 0),
      mat(BREAKWATER.colors.riprap, { roughness: 0.99, flatShading: true }),
      breakwater.riprap.map((stone, index) => ({
        position: [stone.x, stone.y, stone.z] as PartVec3,
        scale: [1, 0.72 + (index % 3) * 0.08, 0.88] as PartVec3,
        rotation: [0, index * 0.9, 0] as PartVec3,
      })), { castShadow: true }),
    // 堤身肩部的砌石（貼在木橋兩側下方，看得出是石砌防波堤而不是空橋）。
    part(UNIT_BOX, mat(BREAKWATER.colors.stoneDark, { roughness: 0.99, flatShading: true }),
      breakwater.parapets.map((block) => ({
        position: [block.x, midY, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
        scale: [0.9, midY * 1.6, 0.5] as PartVec3,
      }))),
  ];
}

/**
 * ⑤ 台場公園砲台半島後緣的石砌胸牆（唯一的陸路豁口在石階方向）。
 *
 * 單一排平順低矮的連續石砌護欄：砌石彼此交疊、上面只壓一道連續淺灰壓頂石，
 * 舊版貼地那排深灰基座（看起來像第二排更低的灰方塊柱）整組刪除。
 */
function fortParapetParts(): PartGroup[] {
  const blocks = fortParapetBlocks();
  const baseY = ODAIBA_PARK_SURFACE.terrace;
  return [
    part(UNIT_BOX, mat(PARAPET.colors.stone, { roughness: 0.98, flatShading: true }),
      blocks.map((block) => ({
        position: [block.x, baseY + PARAPET.height / 2, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
        scale: [block.length, PARAPET.height, PARAPET.thickness] as PartVec3,
      })), { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(PARAPET.colors.cap, { roughness: 0.97, flatShading: true }),
      blocks.map((block) => ({
        position: [block.x, baseY + PARAPET.height + PARAPET.capHeight / 2, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
        scale: [block.length + 0.02, PARAPET.capHeight, PARAPET.thickness + PARAPET.capBite * 2] as PartVec3,
      })), { castShadow: true }),
  ];
}

/** 全區路網與地形輪廓的靜態造景片段（主幹道、外環道路、軌道廊道、防波堤與胸牆）。
 *  遠景的彩虹大橋、天際線立面與鳥島已搬到 `odaibaParkBayParts`（單檔 ≤400 行）。 */
export function odaibaParkRoadParts(): PartGroup[] {
  return [
    ...trunkParts(),
    ...ringAndYardParts(),
    ...monorailParts(),
    ...breakwaterGeomParts(),
    ...fortParapetParts(),
  ];
}

/** 砲台公園胸牆的世界座標（僅給 HUD／測試核對用）。 */
export function fortParapetSummary() {
  return { center: ODAIBA_PARK_FORT.center, blocks: fortParapetBlocks().length };
}
