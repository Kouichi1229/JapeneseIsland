/**
 * 分區③：東側灣岸「御台場沙灘（おだいばビーチ）＆ Marine House」（純幾何，禁 three／React）。
 *
 * 內容：沿著內凹弧形岸線鋪設的金色細沙灘與浪花線、遊泳・釣り禁止木牌、
 * 沙灘中段後方的艇庫（ボード保管庫，旁邊架著彩色風帆板與獨木舟），
 * 以及沙灘東端的 Marine House 與戶外木甲板桌椅。
 */
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FOAM as FOAM,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, part, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, gableRoof, many, one, signFaceOffsets } from './odaibaParkKit';
import { getOdaibaParkTerrainHeight, odaibaParkBeachSegments, odaibaParkShoreZ } from './odaibaParkTerrain';
import { odaibaParkBeachFurnitureParts } from './odaibaParkBeachFurniture';
import { odaibaParkBeachSkirt, odaibaParkFoamRibbon } from './odaibaParkBeachSeam';

const BEACH = ODAIBA_PARK_BEACH;
const BEACH_Y = ODAIBA_PARK_SURFACE.beach;
const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
/**
 * 沙面幾何整體下沉 2cm。
 *
 * 沙灘後方的無縫草地多邊形頂面是 Y=0，沙面內陸緣若是同高就會與草地共面閃爍，
 * 而且斜切沙段的內陸角會冒出沙色細邊。整片沙面下沉 2cm 之後，沙面永遠收在
 * 草地量體底下，接縫只剩一道自然的 2cm 小落差；玩家踩在沙上雙腳微陷入沙。
 */
const SAND_SINK = 0.02;

/**
 * 弧形沙灘：沿著外凸的弧形水際線切成 48 段，整片砂面由內陸 Y=0 平緩降到
 * 水際線 Y=-0.04。砂面直接咬進海濱大道的下緣（z＝−9.4），沒有水泥斷層、
 * 沒有懸空黃斜板，玩家從自由女神像正前方就能一路走下去踩沙。
 *
 * 沙段只繞 Y 軸偏航（跟著水際線轉），**不做俯仰**：斜切箱體的角落會翹到草地
 * 高度之上、接縫冒出沙色細邊。旋轉沙段的內陸角會往內縮，因此內陸側一律由
 * `odaibaParkBeachSkirt()` 的三片平直沙台壓進石磚大道與木棧道底下，
 * 接縫（三角形的海水縫）100% 封死；外海側的浪花則改成沿切線鋪的連續弧線。
 */
function beachParts(): PartGroup[] {
  const parts: PartGroup[] = [];
  for (const { x0, x1 } of odaibaParkBeachSegments()) {
    const z0 = odaibaParkShoreZ(x0);
    const z1 = odaibaParkShoreZ(x1);
    const midX = (x0 + x1) / 2;
    const shore = odaibaParkShoreZ(midX);
    const depth = BEACH.inlandZ - shore;
    if (depth <= 0.02) continue;
    const length = Math.hypot(x1 - x0, z1 - z0) + 0.06;
    const yaw = Math.atan2(-(z1 - z0), x1 - x0);
    const topY = (BEACH_Y + GROUND_Y) / 2 - SAND_SINK;
    parts.push(
      one(geo.box(length, 0.05, depth), C.sand, [
        midX,
        topY - 0.025,
        shore + depth / 2,
      ], { roughness: 0.99, flatShading: true }, { rotation: [0, yaw, 0] }, { receiveShadow: true }),
      // 水際線的淺色濕沙帶：貼著沙面而不是浮在水上。
      one(geo.box(length, 0.012, 0.65), '#EFE0B8', [
        midX,
        topY + 0.006,
        shore + 0.32,
      ], { roughness: 0.98, flatShading: true }, { rotation: [0, yaw, 0] }, { receiveShadow: true }),
    );
  }
  // 內陸側三階平直沙台：壓進石磚大道與木棧道底下 ≥1.0m，封死所有三角形接縫。
  for (const step of odaibaParkBeachSkirt()) {
    const height = step.topY - step.bottomY;
    parts.push(one(
      geo.box(step.maxX - step.minX, height, step.maxZ - step.minZ),
      C.sandShelf,
      [(step.minX + step.maxX) / 2, step.topY - height / 2, (step.minZ + step.maxZ) / 2],
      { roughness: 0.99, flatShading: true },
      {},
      { receiveShadow: true },
    ));
  }
  // 淺灘浪花線：兩道沿著水際線切線鋪開的連續白浪（不再是鋸齒狀方塊）。
  for (const band of [0, 1]) {
    const foam = odaibaParkFoamRibbon().filter((segment) => Math.abs(segment.opacity - (0.74 - band * 0.16)) < 1e-9);
    if (!foam.length) continue;
    parts.push(part(
      geo.box(1, 0.018, FOAM.bandDepth),
      { color: '#F2FBFF', roughness: 0.42, transparent: true, opacity: 0.74 - band * 0.16 },
      foam.map((segment) => ({
        position: [segment.x, segment.y, segment.z] as PartVec3,
        rotation: [0, segment.yaw, 0] as PartVec3,
        scale: [segment.length, 1, segment.depth / FOAM.bandDepth] as PartVec3,
      })),
    ));
  }
  return parts;
}

/** 艇庫（ボード保管庫）：山牆屋頂木構倉庫，正面敞開收納風帆板。 */
function boardShedParts(): PartGroup[] {
  const shed = ODAIBA_PARK_BOARD_SHED;
  const baseY = GROUND_Y;
  const wallTop = baseY + shed.wallHeight;
  return [
    one(geo.box(shed.width + 0.3, 0.22, shed.depth + 0.3), C.stone, [shed.x, baseY - 0.06, shed.z], { roughness: 0.97, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(shed.width, shed.wallHeight, shed.depth), C.wood, [shed.x, baseY + shed.wallHeight / 2, shed.z], { roughness: 0.94, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 正面敞開的收納口（深色內凹）與兩側木柱。
    one(geo.box(shed.width * 0.72, shed.wallHeight * 0.72, 0.1), C.woodDark, [shed.x, baseY + shed.wallHeight * 0.4, shed.z - shed.depth / 2 - 0.03], { roughness: 0.96 }),
    many(geo.box(0.14, shed.wallHeight, 0.14), C.woodDark, [-1, 1].map((side) => [
      shed.x + side * (shed.width / 2 - 0.08),
      baseY + shed.wallHeight / 2,
      shed.z - shed.depth / 2 - 0.02,
    ] as PartVec3), { roughness: 0.92 }, {}, { castShadow: true }),
    ...gableRoof({
      x: shed.x,
      z: shed.z,
      width: shed.width,
      depth: shed.depth,
      baseY: wallTop,
      height: shed.roofHeight,
      roofColor: C.roofTile,
      eaveColor: C.woodDark,
      ridgeColor: C.woodDark,
    }),
  ];
}

/** 艇庫旁的彩色風帆衝浪板與獨木舟（斜靠在牆邊，不是插在地上的方塊）。 */
function waterSportsParts(): PartGroup[] {
  const shed = ODAIBA_PARK_BOARD_SHED;
  const boards: PartVec3[] = [];
  for (let index = 0; index < 5; index += 1) {
    boards.push([shed.x - 1.5 + index * 0.34, GROUND_Y + 0.85, shed.z - shed.depth / 2 - 0.42] as PartVec3);
  }
  return [
    many(geo.box(0.28, 1.8, 0.06), C.sail[0], boards, { roughness: 0.6 }, { rotation: [-0.22, 0, 0.06] }, { castShadow: true }),
    ...boards.map((position, index) => one(geo.box(0.26, 1.7, 0.05), C.sail[(index + 2) % C.sail.length], [
      position[0],
      position[1] + 0.02,
      position[2] - 0.05,
    ], { roughness: 0.6 }, { rotation: [-0.24, 0, 0.06] })),
    // 獨木舟：兩艘橫放在艇庫東側的沙地上。
    many(geo.cylinder(0.26, 0.26, 2.6, 7), C.sail[3], [
      [shed.x + 2.6, GROUND_Y + 0.26, shed.z - 0.4],
      [shed.x + 2.6, GROUND_Y + 0.52, shed.z - 0.95],
    ] as PartVec3[], { roughness: 0.7, flatShading: true }, { rotation: [0, 0, Math.PI / 2] }, { castShadow: true }),
  ];
}

/** Marine House（マリンハウス）：海景木構建築 ＋ 戶外木甲板桌椅。 */
function marineHouseParts(): PartGroup[] {
  const house = ODAIBA_PARK_MARINE_HOUSE;
  const baseY = GROUND_Y;
  const wallTop = baseY + house.wallHeight;
  const deck = house.deck;
  const deckCenterX = (deck.minX + deck.maxX) / 2;
  const deckCenterZ = (deck.minZ + deck.maxZ) / 2;
  const tables: PartVec3[] = [
    [deck.minX + 1.3, deck.y, deckCenterZ],
    [deck.maxX - 1.3, deck.y, deckCenterZ],
  ];
  return [
    one(geo.box(house.width + 0.3, 0.22, house.depth + 0.3), C.stone, [house.x, baseY - 0.06, house.z], { roughness: 0.97, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(house.width, house.wallHeight, house.depth), C.plaster, [house.x, baseY + house.wallHeight / 2, house.z], { roughness: 0.9, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 面海的連續落地窗與木框。
    one(geo.box(house.width * 0.82, 1.6, 0.07), C.glass, [house.x, baseY + 1.35, house.z - house.depth / 2 - 0.02], { roughness: 0.25, metalness: 0.3, emissive: C.lamp, emissiveIntensity: 0.22 }),
    many(geo.box(0.1, house.wallHeight, 0.12), C.woodDark, [-1, 1].map((side) => [
      house.x + side * (house.width / 2 - 0.1),
      baseY + house.wallHeight / 2,
      house.z - house.depth / 2 - 0.04,
    ] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    ...gableRoof({
      x: house.x,
      z: house.z,
      width: house.width,
      depth: house.depth,
      baseY: wallTop,
      height: house.roofHeight,
      roofColor: C.roofTile,
      eaveColor: C.woodDark,
      ridgeColor: C.woodDark,
    }),
    // 戶外木甲板：抬高 0.34，下面有木樁撐著。
    one(geo.box(deck.maxX - deck.minX, 0.08, deck.maxZ - deck.minZ), C.plankA, [deckCenterX, deck.y - 0.04, deckCenterZ], { roughness: 0.93, flatShading: true }, {}, { receiveShadow: true }),
    many(geo.cylinder(0.08, 0.09, deck.y, 6), C.woodDark, [
      [deck.minX + 0.3, deck.y / 2 - 0.04, deck.minZ + 0.25],
      [deck.maxX - 0.3, deck.y / 2 - 0.04, deck.minZ + 0.25],
      [deck.minX + 0.3, deck.y / 2 - 0.04, deck.maxZ - 0.25],
      [deck.maxX - 0.3, deck.y / 2 - 0.04, deck.maxZ - 0.25],
    ] as PartVec3[], { roughness: 0.95 }),
    ...tables.flatMap(([x, y, z]) => [
      one(geo.cylinder(0.42, 0.42, 0.06, 12), C.woodLight, [x, y + 0.72, z], { roughness: 0.9 }, {}, { castShadow: true }),
      one(geo.cylinder(0.06, 0.08, 0.7, 6), C.woodDark, [x, y + 0.36, z], { roughness: 0.92 }),
      one(geo.box(0.34, 0.05, 0.34), C.woodLight, [x - 0.62, y + 0.44, z], { roughness: 0.9 }),
      one(geo.box(0.34, 0.05, 0.34), C.woodLight, [x + 0.62, y + 0.44, z], { roughness: 0.9 }),
    ]),
  ];
}

/** 分區③的全部靜態造景片段。 */
export function odaibaParkBeachParts(): PartGroup[] {
  const sign = doublePostSign({
    x: ODAIBA_PARK_BEACH_SIGN.x,
    z: ODAIBA_PARK_BEACH_SIGN.z,
    yaw: ODAIBA_PARK_BEACH_SIGN.yaw,
    baseY: getOdaibaParkTerrainHeight(ODAIBA_PARK_BEACH_SIGN.x, ODAIBA_PARK_BEACH_SIGN.z),
    postSpan: ODAIBA_PARK_BEACH_SIGN.postSpan,
    postHeight: ODAIBA_PARK_BEACH_SIGN.postHeight,
    postSize: ODAIBA_PARK_BEACH_SIGN.postSize,
    boardWidth: ODAIBA_PARK_BEACH_SIGN.boardWidth,
    boardHeight: ODAIBA_PARK_BEACH_SIGN.boardHeight,
    boardThickness: ODAIBA_PARK_BEACH_SIGN.boardThickness,
    postColor: C.woodDark,
    boardColor: C.wood,
    paperColor: C.paper,
  });
  return [
    ...beachParts(),
    ...boardShedParts(),
    ...waterSportsParts(),
    ...marineHouseParts(),
    ...odaibaParkBeachFurnitureParts(),
    ...sign.parts,
  ];
}

/** 沙灘「遊泳・釣り禁止」木牌的牌面姿態。 */
export function odaibaParkBeachSignPose() {
  const sign = ODAIBA_PARK_BEACH_SIGN;
  const baseY = getOdaibaParkTerrainHeight(sign.x, sign.z);
  const face = signFaceOffsets(sign.boardThickness);
  return {
    position: [
      sign.x + Math.sin(sign.yaw) * face.textFace,
      baseY + sign.postHeight + sign.boardHeight / 2,
      sign.z + Math.cos(sign.yaw) * face.textFace,
    ] as PartVec3,
    rotation: [0, sign.yaw, 0] as PartVec3,
    width: sign.boardWidth * 0.84,
    height: sign.boardHeight * 0.76,
  };
}
