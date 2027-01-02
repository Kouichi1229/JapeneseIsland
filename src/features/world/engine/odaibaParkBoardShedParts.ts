/**
 * 分區③：艇庫（ボード保管庫）敞開式水上用具租借店的幾何（純幾何，禁 three／React）。
 *
 * 正面整片封死的深咖啡色木板與貼色塊全部拆除，只留三面實心木牆、門楣橫樑與
 * 兩根門柱；室內鋪上比地面高 2cm 的木地板，往內延伸出木質租借櫃檯、後牆陳列架、
 * 直立式衝浪板架（流線型彩色衝浪板＋立槳 SUP＋船槳）與救生衣掛架，
 * 站在門口就能一眼看見整間店的空間（尺寸全部讀 `odaibaParkBoardShedPlan`）。
 */
import {
  ODAIBA_PARK_BOARD_SHED as SHED,
  ODAIBA_PARK_COLORS as C,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { gableRoof, many, one } from './odaibaParkKit';
import { odaibaParkBoardShedFrame } from './odaibaParkBoardShedPlan';

/** 衝浪板與 SUP 的流線型板身：細長的扁橢球（前後收尖，不是長方塊）。 */
const BOARD_SHELL = geo.sphere(1, 10, 8);
const BOARD_COLORS = C.sail;

/** 直立式衝浪板架：兩根立柱＋兩道橫桿，板面正對大門。 */
function rackParts(): PartGroup[] {
  const frame = odaibaParkBoardShedFrame();
  const { rack, floorTopY } = frame;
  const railZ = rack.maxZ - 0.06;
  const width = rack.maxX - rack.minX;
  const centerX = (rack.minX + rack.maxX) / 2;
  const boards: PartVec3[] = [0, 1, 2].map((index) => [rack.minX + 0.34 + index * 0.34, floorTopY + 0.95, railZ - 0.2]);
  return [
    many(geo.box(0.06, 1.4, 0.06), C.woodDark, [-1, 1].map((side) => [
      centerX + side * (width / 2 - 0.05),
      floorTopY + 0.7,
      railZ,
    ] as PartVec3), { roughness: 0.92 }, {}, { castShadow: true }),
    many(geo.box(width, 0.05, 0.05), C.woodLight, [0.72, 1.28].map((height) => [
      centerX,
      floorTopY + height,
      railZ,
    ] as PartVec3), { roughness: 0.9 }),
    // 三張流線型衝浪板（板面正對門口，微微後傾靠在橫桿上）。
    one(BOARD_SHELL, BOARD_COLORS[0], boards[0], { roughness: 0.42, metalness: 0.06 }, {
      rotation: [-0.1, 0, 0],
      scale: [0.16, 0.95, 0.03],
    }, { castShadow: true }),
    one(BOARD_SHELL, BOARD_COLORS[1], boards[1], { roughness: 0.42, metalness: 0.06 }, {
      rotation: [-0.1, 0, 0],
      scale: [0.15, 0.88, 0.03],
    }, { castShadow: true }),
    one(BOARD_SHELL, BOARD_COLORS[4], boards[2], { roughness: 0.42, metalness: 0.06 }, {
      rotation: [-0.1, 0, 0],
      scale: [0.17, 1, 0.03],
    }, { castShadow: true }),
    // 立槳 SUP：板身更長更厚，靠在最外側。
    one(BOARD_SHELL, BOARD_COLORS[3], [rack.maxX - 0.22, floorTopY + 1.02, railZ - 0.12], { roughness: 0.46, metalness: 0.04 }, {
      rotation: [-0.08, 0, 0],
      scale: [0.2, 1, 0.04],
    }, { castShadow: true }),
    // 兩支船槳斜靠在板架旁（槳桿＋槳葉）。
    many(geo.cylinder(0.016, 0.016, 1.55, 6), C.woodLight, [-1, 1].map((side) => [
      rack.minX + 0.16 + side * 0.05,
      floorTopY + 0.8,
      railZ + 0.1,
    ] as PartVec3), { roughness: 0.88 }, { rotation: [0.08, 0, 0.06] }, { castShadow: true }),
    many(geo.box(0.03, 0.34, 0.13), C.sail[2], [-1, 1].map((side) => [
      rack.minX + 0.16 + side * 0.05,
      floorTopY + 0.22,
      railZ + 0.15,
    ] as PartVec3), { roughness: 0.6 }, { rotation: [0.08, 0, 0.06] }, { castShadow: true }),
  ];
}

/** 木質租借櫃檯：檯面、前板、兩側板與後牆兩層陳列架。 */
function counterParts(): PartGroup[] {
  const frame = odaibaParkBoardShedFrame();
  const { counter, floorTopY, inner } = frame;
  const width = counter.maxX - counter.minX;
  const depth = counter.maxZ - counter.minZ;
  const centerX = (counter.minX + counter.maxX) / 2;
  const centerZ = (counter.minZ + counter.maxZ) / 2;
  const shelfZ = inner.maxZ - 0.12;
  return [
    one(geo.box(width + 0.06, 0.06, depth + 0.06), C.woodLight, [centerX, counter.topY - 0.03, centerZ], { roughness: 0.88 }, {}, { castShadow: true }),
    one(geo.box(width, 0.86, 0.06), C.wood, [centerX, floorTopY + 0.43, counter.minZ], { roughness: 0.92 }, {}, { castShadow: true }),
    many(geo.box(0.06, 0.86, depth), C.wood, [-1, 1].map((side) => [
      centerX + side * (width / 2 - 0.03),
      floorTopY + 0.43,
      centerZ,
    ] as PartVec3), { roughness: 0.92 }),
    // 後牆兩層陳列架與架上的小裝備（蛙鏡、防寒衣、配件盒）。
    many(geo.box(width * 0.92, 0.04, 0.22), C.woodLight, [1.52, 1.94].map((height) => [
      centerX,
      floorTopY + height,
      shelfZ,
    ] as PartVec3), { roughness: 0.9 }),
    many(geo.box(0.24, 0.2, 0.16), BOARD_COLORS[0], [-0.6, 0, 0.6].map((offset) => [
      centerX + offset,
      floorTopY + 1.64,
      shelfZ,
    ] as PartVec3), { roughness: 0.7 }, {}, { castShadow: true }),
    many(geo.box(0.22, 0.26, 0.14), BOARD_COLORS[4], [-0.5, 0.5].map((offset) => [
      centerX + offset,
      floorTopY + 2.07,
      shelfZ,
    ] as PartVec3), { roughness: 0.65 }, {}, { castShadow: true }),
  ];
}

/** 救生衣掛架：貼著西側牆的一道吊桿＋四件掛著的救生衣。 */
function lifeJacketParts(): PartGroup[] {
  const frame = odaibaParkBoardShedFrame();
  const { jacketRail, floorTopY } = frame;
  const railX = jacketRail.minX + 0.12;
  const length = jacketRail.maxZ - jacketRail.minZ;
  return [
    one(geo.box(0.05, 0.05, length), C.woodDark, [railX, floorTopY + 1.82, (jacketRail.minZ + jacketRail.maxZ) / 2], { roughness: 0.92 }, {}, { castShadow: true }),
    many(geo.box(0.1, 0.34, 0.03), C.stoneDark, [0, 1, 2, 3].map((index) => [
      railX,
      floorTopY + 1.66,
      jacketRail.minZ + 0.24 + index * (length - 0.4) / 3,
    ] as PartVec3), { roughness: 0.6, metalness: 0.2 }),
    many(geo.box(0.16, 0.4, 0.3), BOARD_COLORS[1], [0, 2].map((index) => [
      railX,
      floorTopY + 1.44,
      jacketRail.minZ + 0.24 + index * (length - 0.4) / 3,
    ] as PartVec3), { roughness: 0.72 }, {}, { castShadow: true }),
    many(geo.box(0.16, 0.4, 0.3), BOARD_COLORS[0], [1, 3].map((index) => [
      railX,
      floorTopY + 1.44,
      jacketRail.minZ + 0.24 + index * (length - 0.4) / 3,
    ] as PartVec3), { roughness: 0.72 }, {}, { castShadow: true }),
  ];
}

/** 艇庫的完整造景片段：敞開式店面、室內地板與全部租借陳設。 */
export function odaibaParkBoardShedParts(): PartGroup[] {
  const frame = odaibaParkBoardShedFrame();
  const { shed, baseY, wallTopY, floorTopY, frontZ, backZ, wall, walls } = frame;
  const wallHeight = shed.wallHeight;
  return [
    // 石砌基座：往下深嵌地面，店面不浮空。
    one(geo.box(shed.width + 0.3, 0.22, shed.depth + 0.3), C.stone, [shed.x, baseY - 0.06, shed.z], { roughness: 0.97, flatShading: true }, {}, { receiveShadow: true }),
    // 室內木地板：整片從門口往店內延伸，比地面高 2cm（不與地面共面閃爍）。
    one(geo.box(shed.width - 0.04, 0.1, shed.depth - 0.04), C.plankA, [shed.x, floorTopY - 0.05, shed.z], { roughness: 0.93, flatShading: true }, {}, { receiveShadow: true }),
    // 門口迎賓墊（只比地板高 2.5cm，不會把人絆住）。
    one(geo.box(1.5, 0.03, 0.46), C.plankB, [shed.x, floorTopY + 0.01, frontZ + 0.34], { roughness: 0.95 }, {}, { receiveShadow: true }),
    // 三面實心木牆：正面完全敞開，沒有任何一片封死的木板。
    one(geo.box(walls.back.maxX - walls.back.minX, wallHeight, wall), C.wood, [shed.x, baseY + wallHeight / 2, backZ - wall / 2], { roughness: 0.94, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    many(geo.box(wall, wallHeight, walls.west.maxZ - walls.west.minZ), C.wood, [-1, 1].map((side) => [
      shed.x + side * (shed.width / 2 - wall / 2),
      baseY + wallHeight / 2,
      (walls.west.minZ + walls.west.maxZ) / 2,
    ] as PartVec3), { roughness: 0.94, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 門楣橫樑與兩根門柱：屋頂穩穩撐在門框上，敞開的店門不會讓屋頂看起來浮著。
    one(geo.box(shed.width, frame.lintelHeight, 0.16), C.woodDark, [shed.x, wallTopY - frame.lintelHeight / 2, frontZ + 0.08], { roughness: 0.92, flatShading: true }, {}, { castShadow: true }),
    many(geo.box(0.16, wallHeight, 0.16), C.woodDark, [-1, 1].map((side) => [
      shed.x + side * (shed.width / 2 - 0.08),
      baseY + wallHeight / 2,
      frontZ + 0.08,
    ] as PartVec3), { roughness: 0.92 }, {}, { castShadow: true }),
    // 店內暖黃燈條：掛在屋頂下緣，晚上也看得見店內空間。
    one(geo.box(1.8, 0.06, 0.26), C.lamp, [shed.x, wallTopY - 0.075, shed.z], { emissive: C.lamp, emissiveIntensity: 1.3, toneMapped: false }),
    ...counterParts(),
    ...rackParts(),
    ...lifeJacketParts(),
    ...gableRoof({
      x: shed.x,
      z: shed.z,
      width: shed.width,
      depth: shed.depth,
      baseY: wallTopY,
      height: shed.roofHeight,
      roofColor: C.roofTile,
      eaveColor: C.woodDark,
      ridgeColor: C.woodDark,
    }),
  ];
}
