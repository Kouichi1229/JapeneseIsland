/**
 * 分區②：中央碼頭區「御台場海濱公園船著場」（純幾何，禁 three／React）。
 *
 * 內容：伸向海面的木質棧橋碼頭（防撞木樁＋安全護欄）、停靠在旁的
 * HOTALUNA（ホタルナ）水上巴士（幾何另見 `odaibaParkWaterBusParts`）、
 * 白牆藍頂候船室、雙層管理事務所（2F 展望陽台＋外梯）與門前雙柱導覽木牌。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, many, one, railRun, signFaceOffsets } from './odaibaParkKit';
import { odaibaParkPierStructures } from './odaibaParkPierStructures';
import { odaibaParkGangwayParts, odaibaParkPierCanopyParts } from './odaibaParkPierCanopyParts';
import { odaibaParkPierRailRuns } from './odaibaParkGangway';
import { odaibaParkWaterBusParts } from './odaibaParkWaterBusParts';
import { odaibaParkWaitingRoomParts } from './odaibaParkWaitingRoomParts';
import { odaibaParkOfficeParts } from './odaibaParkOfficeParts';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

const PIER = ODAIBA_PARK_PIER;
const PIER_Y = ODAIBA_PARK_SURFACE.pier;

/**
 * 碼頭木地板的防閃爍分層。
 *
 * 底板（`baseTopY`）與上方木板條（`plankTopY`）刻意拉開 0.032m：
 * 舊版木板條的頂面與底板頂面都是 Y=0.16，兩個水平面完全共面，
 * 整片木地板因此沿著板縫瘋狂閃爍（就是施工單看到的黑色條紋）。
 * 現在底板壓低 3.2cm、木板條浮在底板上 2mm，走面高度仍是木板條頂面。
 */
export const ODAIBA_PIER_DECK_LAYER = {
  baseTopY: PIER_Y - 0.032,
  plankBottomY: PIER_Y - 0.03,
  plankTopY: PIER_Y,
} as const;

/**
 * 船著場斜坡的精準姿態：從海濱大道（Y=0）平順爬升到碼頭橋面（Y=0.16）。
 *
 * 斜面長度、傾角與中心高度全部由兩端高度反推，斜板的頂面因此在
 * `ramp.maxZ` 精準貼齊大道、在 `ramp.minZ` 精準貼齊橋面（零懸空縫隙）。
 */
export function odaibaParkPierRamp() {
  const ramp = PIER.ramp;
  const spanZ = ramp.maxZ - ramp.minZ;
  const rise = PIER_Y - ODAIBA_PARK_SURFACE.ground;
  const tilt = Math.atan2(rise, spanZ);
  const thickness = 0.06;
  return {
    minX: ramp.minX,
    maxX: ramp.maxX,
    minZ: ramp.minZ,
    maxZ: ramp.maxZ,
    width: ramp.maxX - ramp.minX,
    thickness,
    tilt,
    length: Math.hypot(spanZ, rise),
    centerZ: (ramp.minZ + ramp.maxZ) / 2 - (thickness / 2) * Math.sin(tilt),
    centerY: (ODAIBA_PARK_SURFACE.ground + PIER_Y) / 2 - (thickness / 2) * Math.cos(tilt),
    fromY: ODAIBA_PARK_SURFACE.ground,
    toY: PIER_Y,
  };
}

/** 碼頭棧橋：木樁、橋面、走道木板、防撞木樁與兩側護欄。 */
function pierParts(): PartGroup[] {
  const width = PIER.maxX - PIER.minX;
  const depth = PIER.maxZ - PIER.minZ;
  const centerX = (PIER.minX + PIER.maxX) / 2;
  const centerZ = (PIER.minZ + PIER.maxZ) / 2;
  const plankCount = Math.round(depth / 0.42);
  const ramp = odaibaParkPierRamp();
  const piles: PartVec3[] = [];
  for (let z = PIER.minZ + 0.4; z <= PIER.maxZ; z += 1.6) {
    for (const x of [PIER.minX + 0.25, PIER.maxX - 0.25]) piles.push([x, ODAIBA_PARK_SURFACE.water - 0.22, z] as PartVec3);
  }
  const planks: PartVec3[] = Array.from({ length: plankCount }, (_, index) => [
    centerX,
    ODAIBA_PIER_DECK_LAYER.plankTopY - 0.015,
    PIER.minZ + (index + 0.5) * (depth / plankCount),
  ] as PartVec3);
  return [
    many(geo.cylinder(PIER.pileRadius, PIER.pileRadius * 1.1, 0.9, 7), C.woodDark, piles, { roughness: 0.96 }),
    // 底板：頂面壓到 0.128，與上方木板條拉開 0.032m（不再共面閃爍）。
    one(geo.box(width, 0.56, depth), C.wood, [centerX, ODAIBA_PIER_DECK_LAYER.baseTopY - 0.28, centerZ], { roughness: 0.95, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    many(geo.box(width - 0.08, 0.03, depth / plankCount - 0.05), C.plankA, planks.filter((_, index) => index % 2 === 0), { roughness: 0.9, flatShading: true }, {}, { receiveShadow: true }),
    many(geo.box(width - 0.08, 0.03, depth / plankCount - 0.05), C.plankB, planks.filter((_, index) => index % 2 === 1), { roughness: 0.9, flatShading: true }, {}, { receiveShadow: true }),
    // 防撞木樁：碼頭四角與東側靠船面加粗，船身不會直接撞上橋面。
    many(geo.cylinder(0.2, 0.22, 1.5, 8), C.woodDark, [
      [PIER.minX - 0.1, PIER_Y + 0.62, PIER.minZ + 0.3],
      [PIER.maxX + 0.1, PIER_Y + 0.62, PIER.minZ + 0.3],
      [PIER.maxX + 0.1, PIER_Y + 0.62, centerZ],
      [PIER.maxX + 0.1, PIER_Y + 0.62, PIER.maxZ - 0.4],
    ] as PartVec3[], { roughness: 0.96 }, {}, { castShadow: true }),
    // 碼頭末端的繫船樁與迴船空間指示：HOTALUNA 就在這裡靠泊。
    many(geo.cylinder(0.16, 0.18, 0.62, 8), C.woodDark, [
      [PIER.minX + 0.45, PIER_Y + 0.31, PIER.minZ + 0.5],
      [PIER.maxX - 0.45, PIER_Y + 0.31, PIER.minZ + 0.5],
      [PIER.maxX - 0.45, PIER_Y + 0.31, PIER.minZ + 2.6],
    ] as PartVec3[], { roughness: 0.94 }, {}, { castShadow: true }),
    // 上橋斜坡：整片斜板精準跨在大道（Y=0）與橋面（Y=0.16）之間。
    one(geo.box(ramp.width, ramp.thickness, ramp.length), C.plankB, [
      (ramp.minX + ramp.maxX) / 2,
      ramp.centerY,
      ramp.centerZ,
    ], { roughness: 0.92, flatShading: true }, { rotation: [ramp.tilt, 0, 0] }, { receiveShadow: true }),
    // 三面護欄：東側靠船面留出明確的登船口缺口（不再三面圍死）。
    ...odaibaParkPierRailRuns().flatMap((rail) => railRun({
      from: rail.from,
      to: rail.to,
      y: rail.y,
      height: PIER.railHeight,
      color: C.woodLight,
      postColor: C.woodDark,
    })),
  ];
}

/** 分區②的全部靜態造景片段。 */
export function odaibaParkHarbourParts(): PartGroup[] {
  const pierSign = doublePostSign({
    x: ODAIBA_PARK_PIER_SIGN.x,
    z: ODAIBA_PARK_PIER_SIGN.z,
    yaw: ODAIBA_PARK_PIER_SIGN.yaw,
    baseY: getOdaibaParkTerrainHeight(ODAIBA_PARK_PIER_SIGN.x, ODAIBA_PARK_PIER_SIGN.z),
    postSpan: ODAIBA_PARK_PIER_SIGN.postSpan,
    postHeight: ODAIBA_PARK_PIER_SIGN.postHeight,
    postSize: ODAIBA_PARK_PIER_SIGN.postSize,
    boardWidth: ODAIBA_PARK_PIER_SIGN.boardWidth,
    boardHeight: ODAIBA_PARK_PIER_SIGN.boardHeight,
    boardThickness: ODAIBA_PARK_PIER_SIGN.boardThickness,
    postColor: C.woodDark,
    boardColor: C.wood,
    paperColor: C.paper,
  });
  return [
    ...pierParts(),
    ...odaibaParkWaterBusParts(),
    ...odaibaParkWaitingRoomParts(),
    ...odaibaParkOfficeParts(),
    // 白色弧形頂棚候船長廊＋水藍色 A 字龍門登船橋架。
    ...odaibaParkPierStructures(),
    // 碼頭上方一整條白色斜頂遮陽雨棚長廊與東側登船跳板。
    ...odaibaParkPierCanopyParts(),
    ...odaibaParkGangwayParts(),
    ...pierSign.parts,
  ];
}

/** 雙柱木牌的共用姿態推算（文字貼圖一律外推 ≥0.02）。 */
function signPose(sign: typeof ODAIBA_PARK_PIER_SIGN, baseY: number) {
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

/** 船著場入口導覽牌的牌面姿態。 */
export function odaibaParkPierSignPose() {
  return signPose(ODAIBA_PARK_PIER_SIGN, getOdaibaParkTerrainHeight(ODAIBA_PARK_PIER_SIGN.x, ODAIBA_PARK_PIER_SIGN.z));
}
