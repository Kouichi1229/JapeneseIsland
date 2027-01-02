/**
 * 分區①：西側海濱木棧道與自由女神像展望台（純幾何，禁 three／React）。
 *
 * 內容：抬高 0.45 的木棧道甲板與東側下坡道、三面木欄杆、和風路燈、
 * 雙人木長椅、お台場海浜公園導覽木牌、自由女神像的雙層花崗岩基座，
 * 以及伸入海面的天然灰黑礁岩「磯浜」。行走高度全部來自 `odaibaParkTerrain`。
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
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, many, one, railRun } from './odaibaParkKit';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

const DECK = ODAIBA_PARK_DECK;
const DECK_Y = ODAIBA_PARK_SURFACE.deck;

/** 木棧道甲板本體：頂面 0.42，木板的走面 0.45（分層 ≥0.015，不閃爍）。 */
function deckParts(): PartGroup[] {
  const width = DECK.maxX - DECK.minX;
  const depth = DECK.maxZ - DECK.minZ;
  const centerX = (DECK.minX + DECK.maxX) / 2;
  const centerZ = (DECK.minZ + DECK.maxZ) / 2;
  const plankCount = Math.round(depth / 0.36);
  const planks: PartVec3[] = Array.from({ length: plankCount }, (_, index) => [
    centerX,
    DECK_Y - 0.015,
    DECK.minZ + (index + 0.5) * (depth / plankCount),
  ] as PartVec3);
  const even = planks.filter((_, index) => index % 2 === 0);
  const odd = planks.filter((_, index) => index % 2 === 1);
  return [
    one(geo.box(width, 0.52, depth), C.woodDark, [centerX, 0.16, centerZ], { roughness: 0.96, flatShading: true }, {}, { receiveShadow: true }),
    many(geo.box(width - 0.06, 0.03, depth / plankCount - 0.04), C.plankA, even, { roughness: 0.9, flatShading: true }, {}, { receiveShadow: true }),
    many(geo.box(width - 0.06, 0.03, depth / plankCount - 0.04), C.plankB, odd, { roughness: 0.9, flatShading: true }, {}, { receiveShadow: true }),
    // 東側下坡道：從甲板 0.45 平順接到海濱步道 0.30。
    one(geo.box(1.03, 0.08, depth), C.plankB, [
      (DECK.maxX + DECK.rampMaxX) / 2,
      (DECK_Y + ODAIBA_PARK_SURFACE.ground) / 2 - 0.04,
      centerZ,
    ], { roughness: 0.92, flatShading: true }, { rotation: [0, 0, -0.1489] }, { receiveShadow: true }),
    // 甲板下方的木樁：把整座棧道釘在地面上（不是浮空的盒子）。
    many(geo.cylinder(0.09, 0.11, 0.5, 6), C.wood, [-1, 1].flatMap((sx) => [-1, 0, 1].map((sz) => [
      centerX + sx * (width / 2 - 0.35),
      0.1,
      centerZ + sz * (depth / 2 - 0.35),
    ] as PartVec3)), { roughness: 0.95 }),
  ];
}

/** 三面木護欄（東側是下坡道，留空讓玩家走進海濱步道）。 */
function deckRailParts(): PartGroup[] {
  const rail = { height: DECK.railHeight, color: C.woodLight, postColor: C.woodDark };
  return [
    ...railRun({ from: [DECK.minX, DECK.minZ], to: [DECK.minX, DECK.maxZ], y: DECK_Y, ...rail }),
    ...railRun({ from: [DECK.minX, DECK.maxZ], to: [DECK.rampMaxX, DECK.maxZ], y: DECK_Y, ...rail }),
    ...railRun({ from: [DECK.minX, DECK.minZ], to: [DECK.rampMaxX, DECK.minZ], y: DECK_Y, ...rail }),
  ];
}

/** 和風路燈：木柱 ＋ 挑臂 ＋ 暖光燈籠（夜間發光，不用點光源）。 */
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

/** 雙人木長椅：座面、靠背、扶手與四隻腳，全部落在甲板面上。 */
function benchParts(): PartGroup[] {
  const bench = ODAIBA_PARK_BENCH;
  const y = DECK_Y;
  const half = bench.width / 2;
  return [
    one(geo.box(bench.width, 0.08, bench.depth - 0.06), C.woodLight, [bench.x, y + 0.4, bench.z], { roughness: 0.92 }, { rotation: [0, bench.yaw, 0] }, { castShadow: true }),
    one(geo.box(bench.width, 0.44, 0.07), C.woodLight, [bench.x, y + 0.62, bench.z - 0.24 * Math.cos(bench.yaw)], { roughness: 0.92 }, { rotation: [-0.16 * Math.cos(bench.yaw), bench.yaw, 0] }, { castShadow: true }),
    many(geo.box(0.08, 0.4, 0.08), C.woodDark, [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [
      bench.x + sx * (half - 0.1),
      y + 0.2,
      bench.z + sz * 0.16,
    ] as PartVec3)), { roughness: 0.95 }),
    many(geo.box(0.06, 0.07, bench.depth - 0.1), C.woodDark, [-1, 1].map((sx) => [
      bench.x + sx * (half - 0.06),
      y + 0.56,
      bench.z,
    ] as PartVec3), { roughness: 0.92 }),
  ];
}

/** 自由女神像的雙層花崗岩基座（雕像本體由 `OdaibaLibertyStatue` 疊在上層）。 */
export function odaibaParkLibertyPlinth(): PartGroup[] {
  const { plinth } = ODAIBA_PARK_LIBERTY;
  const { x, z } = ODAIBA_PARK_LIBERTY;
  return [
    one(geo.box(plinth.lowerSize, plinth.lowerHeight, plinth.lowerSize), C.granite, [x, DECK_Y + plinth.lowerHeight / 2, z], { roughness: 0.97, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    one(geo.box(plinth.upperSize, plinth.upperHeight, plinth.upperSize), C.graniteLight, [x, DECK_Y + plinth.lowerHeight + plinth.upperHeight / 2, z], { roughness: 0.95, flatShading: true }, {}, { castShadow: true }),
    one(geo.box(plinth.upperSize * 0.86, 0.08, plinth.upperSize * 0.86), C.granite, [x, DECK_Y + plinth.lowerHeight + plinth.upperHeight + 0.04, z], { roughness: 0.95 }),
  ];
}

/** 雕像底座上緣高度：雕像模型直接踩在這裡。 */
export function odaibaParkLibertyBaseY(): number {
  const { plinth } = ODAIBA_PARK_LIBERTY;
  return DECK_Y + plinth.lowerHeight + plinth.upperHeight + 0.08;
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

/** 海濱步道的石材鋪面（貼在地面上 0.015，不與草地共面閃爍）。 */
function promenadeParts(): PartGroup[] {
  return [
    one(geo.box(16, 0.02, 2.6), C.stoneLight, [-5, ODAIBA_PARK_SURFACE.ground + 0.005, -3.7], { roughness: 0.97 }, {}, { receiveShadow: true }),
  ];
}

/** 分區①的全部靜態造景片段。 */
export function odaibaParkWestParts(): PartGroup[] {
  const sign = doublePostSign({
    x: ODAIBA_PARK_SIGN.x,
    z: ODAIBA_PARK_SIGN.z,
    yaw: ODAIBA_PARK_SIGN.yaw,
    baseY: DECK_Y,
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
    ...lampParts(),
    ...benchParts(),
    ...sign.parts,
    ...odaibaParkLibertyPlinth(),
    ...reefParts(),
    ...promenadeParts(),
  ];
}

/** 導覽木牌的牌面姿態（文字貼圖由元件疊上）。 */
export function odaibaParkSignPose() {
  const { x, z, yaw, postHeight, boardHeight, boardThickness } = ODAIBA_PARK_SIGN;
  return {
    position: [
      x + Math.sin(yaw) * (boardThickness / 2 + 0.01),
      DECK_Y + postHeight + boardHeight / 2,
      z + Math.cos(yaw) * (boardThickness / 2 + 0.01),
    ] as PartVec3,
    rotation: [0, yaw, 0] as PartVec3,
    width: ODAIBA_PARK_SIGN.boardWidth * 0.84,
    height: ODAIBA_PARK_SIGN.boardHeight * 0.76,
  };
}
