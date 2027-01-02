/**
 * 分區①：西側海濱親水木棧道、自由女神像觀景台與磯浜（純幾何，禁 three／React）。
 *
 * 上層 Y=2.2 的觀景大露台與米白色 Sky Walk 在 `odaibaParkSkywalkParts`；
 * 這裡負責下層 Y=0 的親水木棧道、和風路燈、導覽木牌、女神像雙層花崗岩基座與礁岩。
 * 女神像基座直接坐在露台上，`odaibaParkLibertyBaseY()` 與場景共用同一份高度。
 */
import {
  ODAIBA_PARK_BENCH,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_LAMPS,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_REEF,
  ODAIBA_PARK_SIGN,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_TERRACE as TERRACE } from '../../../data/world/odaibaParkWestLayout';
import { geo, part, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, one, railRun, signFaceOffsets } from './odaibaParkKit';
import { odaibaParkSkywalkParts } from './odaibaParkSkywalkParts';
import { odaibaParkWestGreenParts } from './odaibaParkWestGreenParts';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

const DECK = ODAIBA_PARK_DECK;
const DECK_Y = ODAIBA_PARK_SURFACE.deck;
const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
const TERRACE_Y = TERRACE.deckY;

/** 下層親水木棧道：窄長木平台、交錯木板與海側木樁（微抬 4cm）。 */
function deckParts(): PartGroup[] {
  const width = DECK.maxX - DECK.minX;
  const depth = DECK.maxZ - DECK.minZ;
  const centerX = (DECK.minX + DECK.maxX) / 2;
  const centerZ = (DECK.minZ + DECK.maxZ) / 2;
  const plankCount = Math.max(2, Math.round(depth / 0.34));
  const planks: PartVec3[] = Array.from({ length: plankCount }, (_, index) => [
    centerX,
    DECK_Y - 0.0075,
    DECK.minZ + (index + 0.5) * (depth / plankCount),
  ] as PartVec3);
  return [
    one(geo.box(width, 0.14, depth), C.woodDark, [centerX, DECK_Y - 0.08, centerZ], { roughness: 0.96, flatShading: true }, {}, { receiveShadow: true }),
    part(geo.box(width - 0.06, 0.015, depth / plankCount - 0.04), { color: C.plankA, roughness: 0.9, flatShading: true }, planks.filter((_, index) => index % 2 === 0).map((position) => ({ position })), { receiveShadow: true }),
    part(geo.box(width - 0.06, 0.015, depth / plankCount - 0.04), { color: C.plankB, roughness: 0.9, flatShading: true }, planks.filter((_, index) => index % 2 === 1).map((position) => ({ position })), { receiveShadow: true }),
    // 東側短下坡道：4cm 高差平順接回海濱大道。
    one(geo.box(DECK.rampMaxX - DECK.maxX, 0.06, depth), C.plankB, [
      (DECK.maxX + DECK.rampMaxX) / 2,
      (DECK_Y + GROUND_Y) / 2 - 0.04,
      centerZ,
    ], { roughness: 0.92, flatShading: true }, { rotation: [0, 0, -0.0667] }, { receiveShadow: true }),
    // 海側木樁：木棧道釘在水面上，不是浮空平台。
    part(geo.cylinder(0.09, 0.11, 1.2, 6), { color: C.wood, roughness: 0.95 }, [-1, 1].flatMap((sx) => [-1, 0, 1].map((sz) => ({
      position: [centerX + sx * (width / 2 - 0.35), ODAIBA_PARK_SURFACE.water + 0.45, centerZ + sz * (depth / 2 - 0.25)] as PartVec3,
    })))),
  ];
}

/** 木棧道西端護欄（東側接斜坡、陸側接大道，保持暢通）。 */
function deckRailParts(): PartGroup[] {
  return railRun({ from: [DECK.minX, DECK.minZ], to: [DECK.minX, DECK.maxZ], y: DECK_Y, height: DECK.railHeight, color: C.woodLight, postColor: C.woodDark });
}

/** 和風路燈：木柱＋挑臂＋暖光燈籠（夜間自發光，不用點光源）。 */
function lampParts(): PartGroup[] {
  const parts: PartGroup[] = [];
  for (const [x, z] of ODAIBA_PARK_LAMPS) {
    const baseY = getOdaibaParkTerrainHeight(x, z);
    parts.push(
      one(geo.cylinder(0.055, 0.075, 2.5, 6), C.woodDark, [x, baseY + 1.25, z], { roughness: 0.92 }, {}, { castShadow: true }),
      one(geo.box(0.5, 0.06, 0.06), C.woodDark, [x + 0.2, baseY + 2.46, z], { roughness: 0.9 }),
      one(geo.box(0.26, 0.3, 0.26), C.lamp, [x + 0.4, baseY + 2.3, z], {
        roughness: 0.5,
        emissive: C.lamp,
        emissiveIntensity: 1.6,
        toneMapped: false,
      }),
      one(geo.box(0.32, 0.05, 0.32), C.roofTile, [x + 0.4, baseY + 2.47, z], { roughness: 0.9 }),
      one(geo.box(0.3, 0.04, 0.3), C.roofTile, [x + 0.4, baseY + 2.13, z], { roughness: 0.9 }),
    );
  }
  return parts;
}

/** 下層單人木長椅：座面、靠背、扶手與四隻腳，全部落在大道路面。 */
function benchParts(): PartGroup[] {
  const bench = ODAIBA_PARK_BENCH;
  const y = GROUND_Y;
  const half = bench.width / 2;
  const backX = bench.x + Math.sin(bench.yaw) * (bench.depth / 2 - 0.06);
  const backZ = bench.z + Math.cos(bench.yaw) * (bench.depth / 2 - 0.06);
  return [
    one(geo.box(bench.width, 0.08, bench.depth - 0.06), C.woodLight, [bench.x, y + 0.4, bench.z], { roughness: 0.92 }, { rotation: [0, bench.yaw, 0] }, { castShadow: true }),
    one(geo.box(bench.width, 0.44, 0.07), C.woodLight, [backX, y + 0.62, backZ], { roughness: 0.92 }, { rotation: [0, bench.yaw, 0] }, { castShadow: true }),
    part(geo.box(0.08, 0.4, 0.08), { color: C.woodDark, roughness: 0.95 }, [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({
      position: [bench.x + sx * (half - 0.1), y + 0.2, bench.z + sz * 0.16] as PartVec3,
    })))),
    part(geo.box(0.06, 0.07, bench.depth - 0.1), { color: C.woodDark, roughness: 0.92 }, [-1, 1].map((sx) => ({
      position: [bench.x + sx * (half - 0.06), y + 0.56, bench.z] as PartVec3,
    }))),
  ];
}

/** 自由女神像的雙層花崗岩基座（穩固坐在 Y=2.2 的觀景大露台上）。 */
export function odaibaParkLibertyPlinth(): PartGroup[] {
  const { plinth } = ODAIBA_PARK_LIBERTY;
  const { x, z } = ODAIBA_PARK_LIBERTY;
  return [
    one(geo.box(plinth.lowerSize, plinth.lowerHeight, plinth.lowerSize), C.granite, [x, TERRACE_Y + plinth.lowerHeight / 2, z], { roughness: 0.97, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    one(geo.box(plinth.upperSize, plinth.upperHeight, plinth.upperSize), C.graniteLight, [x, TERRACE_Y + plinth.lowerHeight + plinth.upperHeight / 2, z], { roughness: 0.95, flatShading: true }, {}, { castShadow: true }),
    one(geo.box(plinth.upperSize * 0.86, 0.08, plinth.upperSize * 0.86), C.granite, [x, TERRACE_Y + plinth.lowerHeight + plinth.upperHeight + 0.04, z], { roughness: 0.95 }),
    // 露台前方的石欄杆（面向海灣），雕像站在欄杆後方俯瞰東京灣。
    part(geo.box(0.12, 0.5, 0.12), { color: C.granite, roughness: 0.96, flatShading: true }, [-1, 1].map((sx) => ({
      position: [x + sx * (plinth.lowerSize / 2 + 0.4), TERRACE_Y + 0.25, z - plinth.lowerSize / 2 - 1.35] as PartVec3,
    })), { castShadow: true }),
    one(geo.box(plinth.lowerSize + 0.92, 0.08, 0.09), C.graniteLight, [x, TERRACE_Y + 0.46, z - plinth.lowerSize / 2 - 1.35], { roughness: 0.95 }, {}, { castShadow: true }),
  ];
}

/** 雕像底座上緣高度：雕像模型直接踩在這裡。 */
export function odaibaParkLibertyBaseY(): number {
  const { plinth } = ODAIBA_PARK_LIBERTY;
  return TERRACE_Y + plinth.lowerHeight + plinth.upperHeight + 0.08;
}

/** 磯浜：伸入海面的天然灰黑礁岩（部分沒入水面，不擋住走道）。 */
function reefParts(): PartGroup[] {
  const parts: PartGroup[] = [];
  for (const [x, z, radius, height] of ODAIBA_PARK_REEF) {
    parts.push(
      one(geo.dodecahedron(radius, 0), C.stoneDark, [x, ODAIBA_PARK_SURFACE.water + height * 0.32, z], { roughness: 0.98, flatShading: true }, { scale: [1, height / radius, 0.86] }, { castShadow: true }),
      one(geo.dodecahedron(radius * 0.5, 0), C.stone, [x + radius * 0.7, ODAIBA_PARK_SURFACE.water + radius * 0.12, z + radius * 0.4], { roughness: 0.98, flatShading: true }, { scale: [1, 0.7, 1] }),
    );
  }
  return parts;
}

/** 分區①的全部下層造景片段。 */
export function odaibaParkWestParts(): PartGroup[] {
  const sign = doublePostSign({
    x: ODAIBA_PARK_SIGN.x,
    z: ODAIBA_PARK_SIGN.z,
    yaw: ODAIBA_PARK_SIGN.yaw,
    baseY: getOdaibaParkTerrainHeight(ODAIBA_PARK_SIGN.x, ODAIBA_PARK_SIGN.z),
    postSpan: ODAIBA_PARK_SIGN.postSpan,
    postHeight: ODAIBA_PARK_SIGN.postHeight,
    postSize: ODAIBA_PARK_SIGN.postSize,
    boardWidth: ODAIBA_PARK_SIGN.boardWidth,
    boardHeight: ODAIBA_PARK_SIGN.boardHeight,
    boardThickness: ODAIBA_PARK_SIGN.boardThickness,
    postColor: C.woodDark,
    boardColor: C.wood,
    paperColor: C.paper,
  });
  return [
    ...deckParts(),
    ...deckRailParts(),
    // 上層 Y=2.2：觀景大露台＋米白色 Sky Walk 高架長廊（石階、緩坡、橋墩）。
    ...odaibaParkSkywalkParts(),
    // 下層綠帶：花崗岩矮牆、橘棕色木長椅、親水欄杆與復古路燈。
    ...odaibaParkWestGreenParts(),
    ...lampParts(),
    ...benchParts(),
    ...sign.parts,
    ...odaibaParkLibertyPlinth(),
    ...reefParts(),
  ];
}

/** 導覽木牌的牌面姿態（文字貼圖由元件疊上，已再外推 ≥0.02）。 */
export function odaibaParkSignPose() {
  const { x, z, yaw, postHeight, boardHeight, boardThickness } = ODAIBA_PARK_SIGN;
  const baseY = getOdaibaParkTerrainHeight(x, z);
  const face = signFaceOffsets(boardThickness);
  return {
    position: [
      x + Math.sin(yaw) * face.textFace,
      baseY + postHeight + boardHeight / 2,
      z + Math.cos(yaw) * face.textFace,
    ] as PartVec3,
    rotation: [0, yaw, 0] as PartVec3,
    width: ODAIBA_PARK_SIGN.boardWidth * 0.84,
    height: ODAIBA_PARK_SIGN.boardHeight * 0.76,
  };
}
