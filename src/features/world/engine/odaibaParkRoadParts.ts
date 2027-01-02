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
  ODAIBA_PARK_BRIDGE,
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
import { odaibaParkBridgeDeckAt } from './odaibaParkFortBridgePlan';
import { fortParapetPoses } from './odaibaParkFortParapet';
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

/** ③ ゆりかもめ高架軌道廊道：綠化隔離帶、混凝土橋墩、柱頂橫樑、軌道床、鋼軌與導牆。 */
function monorailParts(): PartGroup[] {
  const piers = monorailPiers();
  const segments = monorailDeckSegments();
  const deckY = MONORAIL.deckY;
  const railZ = MONORAIL.railGauge / 2;
  const railLength = MONORAIL.toX - MONORAIL.fromX;
  const centerX = (MONORAIL.fromX + MONORAIL.toX) / 2;
  const verge = MONORAIL.verge;
  const vergeLength = MONORAIL.toX - MONORAIL.fromX + 8;
  return [
    // 綠化隔離帶：整條軌道坐在草帶上（草坪＋兩側淺灰路緣石），橋墩長在草帶裡。
    part(UNIT_BOX, mat(MONORAIL.colors.verge, { roughness: 0.99, flatShading: true }), [{
      position: [centerX, verge.topY - verge.thickness / 2, (verge.minZ + verge.maxZ) / 2] as PartVec3,
      scale: [vergeLength, verge.thickness, verge.maxZ - verge.minZ] as PartVec3,
    }], { receiveShadow: true }),
    part(UNIT_BOX, mat(MONORAIL.colors.vergeCurb, { roughness: 0.95, flatShading: true }), [verge.minZ, verge.maxZ].map((z) => ({
      position: [centerX, verge.topY - 0.005, z] as PartVec3,
      scale: [vergeLength, 0.05, 0.16] as PartVec3,
    }))),
    part(UNIT_CYLINDER, mat(MONORAIL.colors.concrete, { roughness: 0.93, flatShading: true }), piers.map((pier) => ({
      position: [pier.x, (pier.baseY + pier.topY) / 2, pier.z] as PartVec3,
      scale: [MONORAIL.pierRadius, pier.topY - pier.baseY, MONORAIL.pierRadius] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(MONORAIL.colors.concreteDark, { roughness: 0.94, flatShading: true }), piers.map((pier) => ({
      position: [pier.x, pier.topY + MONORAIL.pierCapHeight / 2, pier.z] as PartVec3,
      scale: [MONORAIL.pierCapWidth, MONORAIL.pierCapHeight, MONORAIL.pierCapDepth] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(1, 1, 1), mat(MONORAIL.colors.bed, { roughness: 0.95, flatShading: true }), segments.map((segment) => ({
      position: [segment.x, deckY - MONORAIL.deckThickness / 2, segment.z] as PartVec3,
      // 長軸沿 X（整條廊道方向）、寬度沿 Z；舊版把長寬寫反，軌道床變成一片片橫向薄板。
      scale: [segment.length, MONORAIL.deckThickness, MONORAIL.deckWidth] as PartVec3,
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

/** 堤身肩部：左右各一道沿橋面傾角連續延伸的砌石斜牆（頂面收在橋板底面以下）。 */
function breakwaterShoulderPoses() {
  const bridge = ODAIBA_PARK_BRIDGE;
  const dx = bridge.to[0] - bridge.from[0];
  const dz = bridge.to[1] - bridge.from[1];
  const length = Math.hypot(dx, dz);
  const sideX = dz / length;
  const sideZ = -dx / length;
  const offset = bridge.width / 2 + BREAKWATER.parapetThickness + 0.12;
  const height = 0.95;
  return [-1, 1].map((side) => segmentBarPose(
    [bridge.from[0] + sideX * side * offset, odaibaParkBridgeDeckAt(0).bottomY - height / 2, bridge.from[1] + sideZ * side * offset] as PartVec3,
    [bridge.to[0] + sideX * side * offset, odaibaParkBridgeDeckAt(1).bottomY - height / 2, bridge.to[1] + sideZ * side * offset] as PartVec3,
    BREAKWATER.parapetThickness + 0.24,
    height,
  ));
}

/**
 * ④ 石砌防波堤陸橋：兩側**連續斜向**砌石堤身與堤腳拋石（橋面與胸牆由
 * `odaibaParkFortShellParts` 的陸橋片段提供）。
 *
 * 舊版兩側各排 12 塊一階一階往上疊的灰白方塊（胸牆）＋ 12 塊並排的堤身砌石，
 * 站在橋頭看過去就是兩排樂高積木；現在堤身只剩左右各一道沿橋面傾角連續延伸的
 * 石砌斜牆，胸牆則是陸橋片段那兩段連續石砌矮護欄（含連續壓頂石）。
 */
function breakwaterGeomParts(): PartGroup[] {
  const breakwater = breakwaterParts();
  return [
    part(geo.dodecahedron(BREAKWATER.riprap.radius, 0),
      mat(BREAKWATER.colors.riprap, { roughness: 0.99, flatShading: true }),
      breakwater.riprap.map((stone, index) => ({
        position: [stone.x, stone.y, stone.z] as PartVec3,
        scale: [1, 0.72 + (index % 3) * 0.08, 0.88] as PartVec3,
        rotation: [0, index * 0.9, 0] as PartVec3,
      })), { castShadow: true }),
    // 堤身肩部的砌石：左右各一整道順坡的斜牆，頂面收在橋板底面以下。
    part(UNIT_BOX, mat(BREAKWATER.colors.stoneDark, { roughness: 0.99, flatShading: true }),
      breakwaterShoulderPoses()),
  ];
}

/**
 * ⑤ 台場公園砲台半島後緣的石砌胸牆（唯一的陸路豁口在石階方向）。
 *
 * 單一排平順低矮的連續石砌護欄：砌石彼此交疊、上面只壓一道連續淺灰壓頂石，
 * 舊版貼地那排深灰基座（看起來像第二排更低的灰方塊柱）整組刪除。
 */
function fortParapetParts(): PartGroup[] {
  const parapet = fortParapetPoses();
  const baseY = ODAIBA_PARK_SURFACE.terrace;
  const lift = (poses: ReadonlyArray<{ position: readonly [number, number, number]; rotation: readonly [number, number, number]; scale: readonly [number, number, number] }>) =>
    poses.map((pose) => ({
      position: [pose.position[0], baseY + pose.position[1], pose.position[2]] as PartVec3,
      rotation: pose.rotation as PartVec3,
      scale: pose.scale as PartVec3,
    }));
  return [
    part(UNIT_BOX, mat(PARAPET.colors.stone, { roughness: 0.98, flatShading: true }), lift(parapet.wall), { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(PARAPET.colors.cap, { roughness: 0.97, flatShading: true }), lift(parapet.cap), { castShadow: true }),
    // 石階豁口兩端的收邊門柱石：胸牆不再是斷掉的兩截。
    part(UNIT_BOX, mat(PARAPET.colors.cap, { roughness: 0.98, flatShading: true }), parapet.posts.map((post) => ({
      position: [post.x, baseY + post.height / 2, post.z] as PartVec3,
      rotation: [0, post.yaw, 0] as PartVec3,
      scale: [post.width, post.height, post.thickness] as PartVec3,
    })), { castShadow: true, receiveShadow: true }),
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
