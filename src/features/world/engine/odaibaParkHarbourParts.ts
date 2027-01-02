/**
 * 分區②：中央碼頭區「御台場海濱公園船著場」（純幾何，禁 three／React）。
 *
 * 內容：伸向海面的木質棧橋碼頭（防撞木樁＋安全護欄）、停靠一旁的東京灣海上巴士、
 * 白牆藍頂候船室、雙層管理事務所（2F 展望陽台＋外梯）與門前雙柱導覽木牌。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_GUIDE_SIGN,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_WAITING_ROOM,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, gableRoof, many, one, railRun, signFaceOffsets } from './odaibaParkKit';
import { odaibaParkPierStructures } from './odaibaParkPierStructures';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

const PIER = ODAIBA_PARK_PIER;
const PIER_Y = ODAIBA_PARK_SURFACE.pier;

/** 碼頭棧橋：木樁、橋面、走道木板、防撞木樁與兩側護欄。 */
function pierParts(): PartGroup[] {
  const width = PIER.maxX - PIER.minX;
  const depth = PIER.maxZ - PIER.minZ;
  const centerX = (PIER.minX + PIER.maxX) / 2;
  const centerZ = (PIER.minZ + PIER.maxZ) / 2;
  const plankCount = Math.round(depth / 0.42);
  const piles: PartVec3[] = [];
  for (let z = PIER.minZ + 0.4; z <= PIER.maxZ; z += 1.6) {
    for (const x of [PIER.minX + 0.25, PIER.maxX - 0.25]) piles.push([x, ODAIBA_PARK_SURFACE.water - 0.22, z] as PartVec3);
  }
  const planks: PartVec3[] = Array.from({ length: plankCount }, (_, index) => [
    centerX,
    PIER_Y - 0.015,
    PIER.minZ + (index + 0.5) * (depth / plankCount),
  ] as PartVec3);
  return [
    many(geo.cylinder(PIER.pileRadius, PIER.pileRadius * 1.1, 0.9, 7), C.woodDark, piles, { roughness: 0.96 }),
    one(geo.box(width, 0.56, depth), C.wood, [centerX, PIER_Y - 0.28, centerZ], { roughness: 0.95, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    many(geo.box(width - 0.08, 0.03, depth / plankCount - 0.05), C.plankA, planks.filter((_, index) => index % 2 === 0), { roughness: 0.9, flatShading: true }, {}, { receiveShadow: true }),
    many(geo.box(width - 0.08, 0.03, depth / plankCount - 0.05), C.plankB, planks.filter((_, index) => index % 2 === 1), { roughness: 0.9, flatShading: true }, {}, { receiveShadow: true }),
    // 防撞木樁：碼頭四角與東側靠船面加粗，船身不會直接撞上橋面。
    many(geo.cylinder(0.2, 0.22, 1.5, 8), C.woodDark, [
      [PIER.minX - 0.1, PIER_Y + 0.62, PIER.minZ + 0.3],
      [PIER.maxX + 0.1, PIER_Y + 0.62, PIER.minZ + 0.3],
      [PIER.maxX + 0.1, PIER_Y + 0.62, centerZ],
      [PIER.maxX + 0.1, PIER_Y + 0.62, PIER.maxZ - 0.4],
    ] as PartVec3[], { roughness: 0.96 }, {}, { castShadow: true }),
    // 碼頭末端的繫船樁與迴船空間指示：海上巴士就在這裡靠泊。
    many(geo.cylinder(0.16, 0.18, 0.62, 8), C.woodDark, [
      [PIER.minX + 0.45, PIER_Y + 0.31, PIER.minZ + 0.5],
      [PIER.maxX - 0.45, PIER_Y + 0.31, PIER.minZ + 0.5],
      [PIER.maxX - 0.45, PIER_Y + 0.31, PIER.minZ + 2.6],
    ] as PartVec3[], { roughness: 0.94 }, {}, { castShadow: true }),
    // 上橋斜坡：從海濱大道 Y=0 平順爬升到橋面 Y=0.16。
    one(geo.box(PIER.ramp.maxX - PIER.ramp.minX, 0.08, 1.87), C.plankB, [
      (PIER.ramp.minX + PIER.ramp.maxX) / 2,
      (PIER_Y + ODAIBA_PARK_SURFACE.ground) / 2 - 0.04,
      (PIER.ramp.minZ + PIER.ramp.maxZ) / 2,
    ], { roughness: 0.92, flatShading: true }, { rotation: [0.055, 0, 0] }, { receiveShadow: true }),
    ...railRun({ from: [PIER.minX, PIER.minZ], to: [PIER.minX, PIER.maxZ], y: PIER_Y, height: PIER.railHeight, color: C.woodLight, postColor: C.woodDark }),
    ...railRun({ from: [PIER.maxX, PIER.minZ], to: [PIER.maxX, PIER.maxZ], y: PIER_Y, height: PIER.railHeight, color: C.woodLight, postColor: C.woodDark }),
    ...railRun({ from: [PIER.minX, PIER.minZ], to: [PIER.maxX, PIER.minZ], y: PIER_Y, height: PIER.railHeight, color: C.woodLight, postColor: C.woodDark }),
  ];
}

/** 東京灣海上巴士（水上バス）：流線型船身、白藍船艙、舷窗與船桅。 */
function seaBusParts(): PartGroup[] {
  const bus = ODAIBA_PARK_SEA_BUS;
  const hullY = ODAIBA_PARK_SURFACE.water + bus.hullHeight * 0.45;
  const cabinY = hullY + bus.hullHeight * 0.5 + bus.cabinHeight / 2;
  return [
    // 船身：主體 ＋ 船首斜切 ＋ 船尾平台。
    one(geo.box(bus.width, bus.hullHeight, bus.length * 0.86), C.plaster, [bus.x, hullY, bus.z], { roughness: 0.7, metalness: 0.1, flatShading: true }, {}, { castShadow: true }),
    one(geo.cone(bus.width * 0.5, bus.length * 0.16, 4), C.plaster, [bus.x, hullY, bus.z - bus.length * 0.5], { roughness: 0.7, metalness: 0.1, flatShading: true }, { rotation: [Math.PI / 2, Math.PI / 4, 0], scale: [1, 1, 0.9] }, { castShadow: true }),
    one(geo.box(bus.width * 0.96, 0.16, bus.length * 0.9), C.roofBlue, [bus.x, hullY + bus.hullHeight * 0.44, bus.z], { roughness: 0.6 }),
    // 船艙與連續舷窗帶。
    one(geo.box(bus.width * 0.84, bus.cabinHeight, bus.length * 0.66), C.plaster, [bus.x, cabinY, bus.z], { roughness: 0.62, flatShading: true }, {}, { castShadow: true }),
    one(geo.box(bus.width * 0.86, 0.34, bus.length * 0.66), C.glass, [bus.x, cabinY + 0.12, bus.z], { roughness: 0.25, metalness: 0.3, emissive: C.lamp, emissiveIntensity: 0.35 }),
    one(geo.box(bus.width * 0.7, 0.12, bus.length * 0.7), C.roofTile, [bus.x, cabinY + bus.cabinHeight / 2 + 0.06, bus.z], { roughness: 0.8 }),
    // 船桅、旗與船首護欄。
    one(geo.cylinder(0.04, 0.05, 1.5, 6), C.stoneLight, [bus.x, cabinY + bus.cabinHeight / 2 + 0.7, bus.z + bus.length * 0.18], { roughness: 0.5, metalness: 0.35 }),
    one(geo.box(0.5, 0.3, 0.03), C.sail[0], [bus.x + 0.26, cabinY + bus.cabinHeight / 2 + 1.2, bus.z + bus.length * 0.18], { roughness: 0.8 }),
    ...railRun({
      from: [bus.x + bus.width * 0.44, bus.z - bus.length * 0.3],
      to: [bus.x + bus.width * 0.44, bus.z + bus.length * 0.3],
      y: hullY + bus.hullHeight * 0.5,
      height: 0.34,
      color: C.stoneLight,
      postColor: C.stone,
    }),
  ];
}

/** 白牆藍頂候船室（海上バス待合所）：山牆屋頂、玻璃門窗與屋簷導覽牌。 */
function waitingRoomParts(): PartGroup[] {
  const room = ODAIBA_PARK_WAITING_ROOM;
  const baseY = ODAIBA_PARK_SURFACE.ground;
  const wallTop = baseY + room.wallHeight;
  return [
    // 基座：往下深嵌地面 0.12，建築不浮空。
    one(geo.box(room.width + 0.3, 0.24, room.depth + 0.3), C.stone, [room.x, baseY - 0.06, room.z], { roughness: 0.97, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(room.width, room.wallHeight, room.depth), C.plaster, [room.x, baseY + room.wallHeight / 2, room.z], { roughness: 0.9, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 正面（面海）落地玻璃與木框門。
    one(geo.box(room.width * 0.72, 1.5, 0.06), C.roofBlue, [room.x, baseY + 1.35, room.z - room.depth / 2 - 0.02], { roughness: 0.3, metalness: 0.25, emissive: C.lamp, emissiveIntensity: 0.18 }),
    one(geo.box(0.9, 1.9, 0.08), C.woodDark, [room.x - room.width * 0.28, baseY + 0.95, room.z - room.depth / 2 - 0.04], { roughness: 0.9 }),
    // 候船室前的售票窗口與候船長椅（都貼著牆面，不凸進走道）。
    one(geo.box(1.2, 0.9, 0.08), C.glass, [room.x + room.width * 0.3, baseY + 1.35, room.z - room.depth / 2 - 0.03], { roughness: 0.3, metalness: 0.25, emissive: C.lamp, emissiveIntensity: 0.16 }),
    one(geo.box(1.3, 0.1, 0.34), C.woodLight, [room.x + room.width * 0.3, baseY + 0.5, room.z - room.depth / 2 - 0.24], { roughness: 0.9 }, {}, { castShadow: true }),
    // 側面高窗。
    many(geo.box(0.06, 0.8, 1.1), C.roofBlue, [-1, 1].map((side) => [
      room.x + side * (room.width / 2 + 0.01),
      baseY + 1.75,
      room.z,
    ] as PartVec3), { roughness: 0.35, metalness: 0.2 }),
    ...gableRoof({
      x: room.x,
      z: room.z,
      width: room.width,
      depth: room.depth,
      baseY: wallTop,
      height: room.roofHeight,
      roofColor: C.roofBlue,
      eaveColor: C.plaster,
      ridgeColor: C.stoneDark,
    }),
  ];
}

/** 雙層管理事務所：2F 展望陽台、外梯、逐層腰帶與屋簷導覽牌。 */
function officeParts(): PartGroup[] {
  const office = ODAIBA_PARK_OFFICE;
  const baseY = ODAIBA_PARK_SURFACE.ground;
  const wallTop = baseY + office.floorHeight * office.storeys;
  const balconyY = baseY + office.floorHeight;
  const balconyZ = office.z - office.depth / 2 - office.balconyDepth / 2;
  const stairSteps = 12;
  const stairRise = (office.floorHeight) / stairSteps;
  const stairTread = 0.3;
  const stairX = office.x + office.width / 2 + office.stairWidth / 2;
  const stairStartZ = office.z + office.depth / 2;
  return [
    one(geo.box(office.width + 0.3, 0.26, office.depth + 0.3), C.stone, [office.x, baseY - 0.07, office.z], { roughness: 0.97, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(office.width, office.floorHeight * office.storeys, office.depth), C.plaster, [office.x, baseY + (office.floorHeight * office.storeys) / 2, office.z], { roughness: 0.9, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 逐層腰帶（把兩層量體清楚分開，不是一整塊被拉高的盒子）。
    many(geo.box(office.width + 0.12, 0.12, office.depth + 0.12), C.stoneLight, [balconyY, wallTop].map((y) => [
      office.x,
      y,
      office.z,
    ] as PartVec3), { roughness: 0.9 }),
    // 1F 入口與 2F 落地窗。
    one(geo.box(1.1, 1.9, 0.08), C.woodDark, [office.x - 0.7, baseY + 0.95, office.z - office.depth / 2 - 0.04], { roughness: 0.9 }),
    many(geo.box(1.2, 1.1, 0.06), C.roofBlue, [-1, 0, 1].map((side) => [
      office.x + side * 1.25,
      balconyY + 1.35,
      office.z - office.depth / 2 - 0.03,
    ] as PartVec3), { roughness: 0.3, metalness: 0.25, emissive: C.lamp, emissiveIntensity: 0.2 }),
    // 2F 展望陽台：樓板 ＋ 護欄 ＋ 支柱。
    one(geo.box(office.width + 0.2, 0.14, office.balconyDepth), C.woodLight, [office.x, balconyY + 0.07, balconyZ], { roughness: 0.9, flatShading: true }, {}, { castShadow: true }),
    ...railRun({
      from: [office.x - office.width / 2, balconyZ - office.balconyDepth / 2],
      to: [office.x + office.width / 2, balconyZ - office.balconyDepth / 2],
      y: balconyY + 0.14,
      height: office.balconyRail,
      color: C.wood,
      postColor: C.woodDark,
    }),
    many(geo.box(0.12, balconyY, 0.12), C.woodDark, [-1, 1].map((side) => [
      office.x + side * (office.width / 2 - 0.2),
      balconyY / 2,
      balconyZ - office.balconyDepth / 2 + 0.1,
    ] as PartVec3), { roughness: 0.92 }),
    // 外梯：12 階實心踏步，從地面直上 2F 陽台東端。
    many(geo.box(office.stairWidth, 0.16, stairTread + 0.02), C.stoneLight, Array.from({ length: stairSteps }, (_, index) => [
      stairX,
      baseY + (index + 1) * stairRise - 0.08,
      stairStartZ - (index + 0.5) * stairTread,
    ] as PartVec3), { roughness: 0.95 }, {}, { castShadow: true }),
    one(geo.box(0.08, 0.9, stairSteps * stairTread), C.stoneLight, [
      stairX + office.stairWidth / 2,
      baseY + office.floorHeight / 2 + 0.3,
      stairStartZ - (stairSteps * stairTread) / 2,
    ], { roughness: 0.7, metalness: 0.2 }, { rotation: [Math.atan2(office.floorHeight, stairSteps * stairTread), 0, 0] }),
    ...gableRoof({
      x: office.x,
      z: office.z,
      width: office.width,
      depth: office.depth,
      baseY: wallTop,
      height: office.roofHeight,
      roofColor: C.roofTile,
      eaveColor: C.plaster,
      ridgeColor: C.woodDark,
    }),
  ];
}

/** 分區②的全部靜態造景片段。 */
export function odaibaParkHarbourParts(): PartGroup[] {
  const guide = doublePostSign({
    x: ODAIBA_PARK_GUIDE_SIGN.x,
    z: ODAIBA_PARK_GUIDE_SIGN.z,
    yaw: ODAIBA_PARK_GUIDE_SIGN.yaw,
    baseY: getOdaibaParkTerrainHeight(ODAIBA_PARK_GUIDE_SIGN.x, ODAIBA_PARK_GUIDE_SIGN.z),
    postSpan: ODAIBA_PARK_GUIDE_SIGN.postSpan,
    postHeight: ODAIBA_PARK_GUIDE_SIGN.postHeight,
    postSize: ODAIBA_PARK_GUIDE_SIGN.postSize,
    boardWidth: ODAIBA_PARK_GUIDE_SIGN.boardWidth,
    boardHeight: ODAIBA_PARK_GUIDE_SIGN.boardHeight,
    boardThickness: ODAIBA_PARK_GUIDE_SIGN.boardThickness,
    postColor: C.woodDark,
    boardColor: C.wood,
    paperColor: C.paper,
  });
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
    ...seaBusParts(),
    ...waitingRoomParts(),
    ...officeParts(),
    // 白色弧形頂棚候船長廊＋水藍色 A 字龍門登船橋架。
    ...odaibaParkPierStructures(),
    ...guide.parts,
    ...pierSign.parts,
  ];
}

/** 雙柱木牌的共用姿態推算（文字貼圖一律外推 ≥0.02）。 */
function signPose(sign: typeof ODAIBA_PARK_GUIDE_SIGN | typeof ODAIBA_PARK_PIER_SIGN, baseY: number) {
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

/** 事務所門前導覽牌的牌面姿態。 */
export function odaibaParkGuideSignPose() {
  return signPose(ODAIBA_PARK_GUIDE_SIGN, getOdaibaParkTerrainHeight(ODAIBA_PARK_GUIDE_SIGN.x, ODAIBA_PARK_GUIDE_SIGN.z));
}

/** 船著場入口導覽牌的牌面姿態。 */
export function odaibaParkPierSignPose() {
  return signPose(ODAIBA_PARK_PIER_SIGN, getOdaibaParkTerrainHeight(ODAIBA_PARK_PIER_SIGN.x, ODAIBA_PARK_PIER_SIGN.z));
}
