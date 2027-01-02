/**
 * 分區⑤：東北側六角星形半島「台場公園（第三台場跡）」（純幾何，禁 three／React）。
 *
 * 內容：連接東側海堤步道的跨海陸橋、江戶石垣（含六座角樓狀突出）與草坡土壘、
 * 從石垣頂面走上高台的連續八階石階（含兩側石欄）、高台的石板平台，
 * 以及高台上的四大史跡——砲台跡（青銅古砲＋石砌砲座）、火薬庫跡（石砌半地下拱門建築）、
 * 陣屋跡（石砌地基輪廓＋木質解說牌）、かまど跡（石砌古灶）。
 */
import {
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_FORT_SIGN,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, many, one, signFaceOffsets } from './odaibaParkKit';
import { odaibaParkFortDetailParts } from './odaibaParkFortDetailParts';
import { getOdaibaParkTerrainHeight, odaibaParkFortStairAxis, odaibaParkHexRadius } from './odaibaParkTerrain';

const FORT = ODAIBA_PARK_FORT;
const TERRACE_Y = ODAIBA_PARK_SURFACE.terrace;
const PLATEAU_Y = ODAIBA_PARK_SURFACE.plateau;
const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
/** 六角稜柱的頂點方向（與 `CylinderGeometry`(6) 的頂點完全對齊）。 */
const HEX_VERTEX_ANGLES = Array.from({ length: 6 }, (_, index) => FORT.rotation + Math.PI / 6 + (index * Math.PI) / 3);

/** 跨海陸橋：12 段水平橋面（每段自己貼齊走面高度）＋ 兩側短護欄＋陸側橋台。 */
function bridgeParts(): PartGroup[] {
  const bridge = ODAIBA_PARK_BRIDGE;
  const dx = bridge.to[0] - bridge.from[0];
  const dz = bridge.to[1] - bridge.from[1];
  const length = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const segments = 12;
  const deck: PartVec3[] = [];
  const posts: PartVec3[] = [];
  const bars: PartVec3[] = [];
  for (let index = 0; index < segments; index += 1) {
    const t = (index + 0.5) / segments;
    const x = bridge.from[0] + dx * t;
    const z = bridge.from[1] + dz * t;
    const y = GROUND_Y + (TERRACE_Y - GROUND_Y) * t;
    deck.push([x, y - 0.06, z] as PartVec3);
    for (const side of [-1, 1]) {
      const ox = Math.cos(yaw) * (side * bridge.width) / 2;
      const oz = -Math.sin(yaw) * (side * bridge.width) / 2;
      posts.push([x + ox, y + 0.26, z + oz] as PartVec3);
      bars.push([x + ox, y + 0.5, z + oz] as PartVec3);
    }
  }
  return [
    many(geo.box(bridge.width, 0.12, length / segments + 0.03), C.plankA, deck, { roughness: 0.93, flatShading: true }, { rotation: [0, yaw, 0] }, { receiveShadow: true }),
    many(geo.box(0.07, 0.52, 0.07), C.woodDark, posts, { roughness: 0.92 }),
    many(geo.box(0.09, 0.07, length / segments + 0.05), C.woodLight, bars, { roughness: 0.9 }, { rotation: [0, yaw, 0] }, { castShadow: true }),
    // 橋墩：橋面下方兩側的木樁，高度跟著橋面爬升，橋不是浮在水上的。
    ...[0.25, 0.55, 0.85].map((t) => {
      const deckY = GROUND_Y + (TERRACE_Y - GROUND_Y) * t;
      const height = deckY + 0.5;
      return one(geo.cylinder(0.16, 0.18, height, 6), C.woodDark, [
        bridge.from[0] + dx * t,
        (deckY - 0.5) / 2,
        bridge.from[1] + dz * t,
      ], { roughness: 0.95 });
    }),
    // 陸側橋台與石砌橋墩：把橋牢牢釘在岸上。
    one(geo.box(bridge.width + 0.6, 0.5, 0.9), C.stone, [bridge.from[0], GROUND_Y + 0.1, bridge.from[1] - 0.2], { roughness: 0.98, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
  ];
}

/** 連續石階：高台邊緣到石垣頂面的八階石板，兩側各一道矮石欄。 */
function fortStairParts(): PartGroup[] {
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const run = (FORT.terraceRadius - FORT.plateauRadius) / FORT.stair.steps;
  const yaw = Math.atan2(axisX, axisZ);
  const steps: PartGroup[] = [];
  for (let index = 0; index < FORT.stair.steps; index += 1) {
    const innerRadius = FORT.plateauRadius + (index + 1) * run;
    const along = FORT.plateauRadius + (index + 0.5) * run;
    const slope = TERRACE_Y + (PLATEAU_Y - TERRACE_Y)
      * ((FORT.terraceRadius - innerRadius) / (FORT.terraceRadius - FORT.plateauRadius));
    const top = slope + 0.02;
    steps.push(one(geo.box(FORT.stair.width, 0.17, run + 0.02), index % 2 ? C.stone : C.stoneLight, [
      FORT.center[0] + axisX * along,
      top - 0.085,
      FORT.center[1] + axisZ * along,
    ], { roughness: 0.97, flatShading: true }, {}, { castShadow: true, receiveShadow: true }));
  }
  // 兩側矮石欄：跟著石階的坡度鋪，玩家走上高台時不會覺得階梯浮在草坡上。
  const midAlong = (FORT.plateauRadius + FORT.terraceRadius) / 2;
  const midY = (TERRACE_Y + PLATEAU_Y) / 2;
  const rise = PLATEAU_Y - TERRACE_Y;
  const tread = FORT.terraceRadius - FORT.plateauRadius;
  const slopeAngle = Math.atan2(rise, tread);
  const parapets = [-1, 1].map((side) => one(
    geo.box(0.26, 0.62, Math.hypot(tread, rise) + 0.3),
    C.stoneDark,
    [
      FORT.center[0] + axisX * midAlong + axisZ * side * (FORT.stair.width / 2 + 0.13),
      midY + 0.28,
      FORT.center[1] + axisZ * midAlong - axisX * side * (FORT.stair.width / 2 + 0.13),
    ],
    { roughness: 0.98, flatShading: true },
    { rotation: [-side * slopeAngle, yaw, 0] },
    { castShadow: true, receiveShadow: true },
  ));
  return [...steps, ...parapets];
}

/** 六角星形半島：江戶石垣（分層砌石＋六座角樓突出）＋草坡土壘＋石階＋高台石板平台。 */
function fortShellParts(): PartGroup[] {
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const slopeAngle = Math.atan2(axisZ, axisX);
  // 六座角樓：跳過石階所在的那一個方向，石階與陸橋的動線保持淨空。
  const bastions: PartVec3[] = HEX_VERTEX_ANGLES
    .filter((angle) => Math.abs(Math.atan2(Math.sin(angle - slopeAngle), Math.cos(angle - slopeAngle))) > 0.5)
    .map((angle) => [
      FORT.center[0] + Math.cos(angle) * (FORT.wallRadius - 0.95),
      TERRACE_Y - 0.2,
      FORT.center[1] + Math.sin(angle) * (FORT.wallRadius - 0.95),
    ] as PartVec3);
  return [
    // 石垣：上窄下寬的六角稜柱，往下深嵌水面以下（零懸空）。
    one(geo.cylinder(FORT.terraceRadius, FORT.wallRadius, TERRACE_Y + 0.5, 6), C.stone, [
      FORT.center[0],
      (TERRACE_Y - 0.5) / 2,
      FORT.center[1],
    ], { roughness: 0.98, flatShading: true }, { rotation: [0, FORT.rotation, 0] }, { castShadow: true, receiveShadow: true }),
    // 分層砌石腰帶：兩圈略為外凸的壓頂石，看得出江戶石垣的層理。
    many(geo.cylinder(FORT.terraceRadius + 0.12, FORT.terraceRadius + 0.2, 0.12, 6), C.stoneLight, [
      [FORT.center[0], TERRACE_Y - 0.34, FORT.center[1]],
      [FORT.center[0], TERRACE_Y * 0.45, FORT.center[1]],
    ] as PartVec3[], { roughness: 0.97, flatShading: true }, { rotation: [0, FORT.rotation, 0] }),
    // 石垣頂面的壓頂石圈（走道就在這一圈上）。
    one(geo.cylinder(FORT.terraceRadius + 0.05, FORT.terraceRadius + 0.05, 0.08, 6), C.stoneLight, [
      FORT.center[0],
      TERRACE_Y + 0.04,
      FORT.center[1],
    ], { roughness: 0.96, flatShading: true }, { rotation: [0, FORT.rotation, 0] }),
    // 六座角樓狀突出：讓半島是真的「星形」而不是一根大圓柱。
    many(geo.cylinder(0.95, 1.35, TERRACE_Y + 0.6, 6), C.stoneDark, bastions.map(([x, , z]) => [x, (TERRACE_Y - 0.6) / 2, z] as PartVec3), { roughness: 0.98, flatShading: true }, { rotation: [0, FORT.rotation, 0] }, { castShadow: true }),
    many(geo.cylinder(1.05, 1.05, 0.1, 6), C.stoneLight, bastions.map(([x, y, z]) => [x, y + 0.28, z] as PartVec3), { roughness: 0.97, flatShading: true }, { rotation: [0, FORT.rotation, 0] }),
    // 草坡土壘。
    one(geo.cylinder(FORT.plateauRadius, FORT.terraceRadius, PLATEAU_Y - TERRACE_Y, 6), C.grass, [
      FORT.center[0],
      (TERRACE_Y + PLATEAU_Y) / 2,
      FORT.center[1],
    ], { roughness: 0.99, flatShading: true }, { rotation: [0, FORT.rotation, 0] }, { receiveShadow: true }),
    // 高台中央的石板平台：四大史跡站在同一片石板上，不會陷進草裡。
    one(geo.cylinder(FORT.plateauRadius - 0.5, FORT.plateauRadius - 0.5, 0.06, 6), C.stoneLight, [
      FORT.center[0],
      PLATEAU_Y + 0.005,
      FORT.center[1],
    ], { roughness: 0.97, flatShading: true }, { rotation: [0, FORT.rotation, 0] }, { receiveShadow: true }),
    ...fortStairParts(),
  ];
}

/** 砲台跡：石砌砲座 ＋ 青銅古砲（砲身、砲架、木輪）與砲彈堆。 */
function cannonParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.cannon;
  const y = PLATEAU_Y;
  return [
    one(geo.box(relic.width, 0.44, relic.depth), C.stone, [relic.x, y + 0.22, relic.z], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { castShadow: true, receiveShadow: true }),
    one(geo.box(relic.width * 0.82, 0.16, relic.depth * 0.7), C.stoneLight, [relic.x, y + 0.52, relic.z], { roughness: 0.96 }, { rotation: [0, relic.yaw, 0] }),
    // 砲架與木輪。
    one(geo.box(0.7, 0.24, 0.44), C.woodDark, [relic.x, y + 0.7, relic.z], { roughness: 0.93 }, { rotation: [0, relic.yaw, 0] }, { castShadow: true }),
    many(geo.cylinder(0.2, 0.2, 0.08, 10), C.wood, [
      [relic.x - 0.3, y + 0.68, relic.z - 0.3],
      [relic.x - 0.3, y + 0.68, relic.z + 0.3],
    ] as PartVec3[], { roughness: 0.92 }, { rotation: [Math.PI / 2, 0, 0] }),
    // 青銅砲身：砲尾粗、砲口細，仰角 12 度指向海面。
    one(geo.cylinder(0.1, 0.16, 1.5, 10), C.bronze, [relic.x + 0.24, y + 0.88, relic.z], { roughness: 0.42, metalness: 0.55, flatShading: true }, { rotation: [0, relic.yaw, Math.PI / 2 - 0.21] }, { castShadow: true }),
    one(geo.cylinder(0.13, 0.13, 0.1, 10), C.stoneDark, [relic.x + 0.96, y + 0.94, relic.z], { roughness: 0.5, metalness: 0.5 }, { rotation: [0, relic.yaw, Math.PI / 2 - 0.21] }),
    // 砲彈堆。
    many(geo.sphere(0.11, 8, 6), C.stoneDark, [
      [relic.x - 0.7, y + 0.55, relic.z + 0.45],
      [relic.x - 0.5, y + 0.55, relic.z + 0.6],
      [relic.x - 0.62, y + 0.74, relic.z + 0.53],
    ] as PartVec3[], { roughness: 0.6, metalness: 0.3 }),
  ];
}

/** 火薬庫跡：石砌半地下拱門建築（拱頂、門洞與覆土）。 */
function magazineParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.magazine;
  const y = PLATEAU_Y;
  const bodyHeight = 1.5;
  return [
    one(geo.box(relic.width, bodyHeight, relic.depth), C.stone, [relic.x, y + bodyHeight / 2, relic.z], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { castShadow: true, receiveShadow: true }),
    // 半圓拱頂：橫放的圓柱切一半，兩端封實。
    one(geo.cylinder(relic.depth * 0.42, relic.depth * 0.42, relic.width, 12), C.stoneLight, [relic.x, y + bodyHeight, relic.z], { roughness: 0.96, flatShading: true }, { rotation: [0, relic.yaw, Math.PI / 2] }, { castShadow: true }),
    // 拱門門洞與門額石。
    one(geo.box(0.9, 1.05, 0.12), C.stoneDark, [relic.x, y + 0.55, relic.z - relic.depth / 2 - 0.02], { roughness: 0.98 }, { rotation: [0, relic.yaw, 0] }),
    one(geo.cylinder(0.45, 0.45, 0.12, 12), C.stoneDark, [relic.x, y + 1.08, relic.z - relic.depth / 2 - 0.02], { roughness: 0.98 }, { rotation: [Math.PI / 2, 0, 0] }),
    one(geo.box(relic.width * 1.1, 0.1, relic.depth * 1.1), C.stoneLight, [relic.x, y + bodyHeight + relic.depth * 0.42, relic.z], { roughness: 0.97 }, { rotation: [0, relic.yaw, 0] }),
    // 覆土草坡：把半地下建築壓回土壘裡。
    one(geo.box(relic.width * 1.14, 0.3, relic.depth * 1.14), C.grassDark, [relic.x, y + bodyHeight + relic.depth * 0.42 + 0.1, relic.z], { roughness: 0.99, flatShading: true }, { rotation: [0, relic.yaw, 0] }),
  ];
}

/** 陣屋跡：石砌地基輪廓 ＋ 木質史跡解說牌（雙柱，柱頂止於牌框下緣）。 */
function jinyaParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.jinya;
  const y = PLATEAU_Y;
  const halfW = relic.width / 2;
  const halfD = relic.depth / 2;
  const sign = doublePostSign({
    x: relic.x,
    z: relic.z - halfD - 0.5,
    yaw: 0,
    baseY: y,
    postSpan: 1.15,
    postHeight: 0.95,
    postSize: 0.08,
    boardWidth: 1.35,
    boardHeight: 0.46,
    boardThickness: 0.05,
    postColor: C.woodDark,
    boardColor: C.wood,
    paperColor: C.paper,
  });
  return [
    // 四邊地基石列：中間留空，看得出是建築輪廓而不是實心方塊。
    many(geo.box(relic.width, 0.26, 0.3), C.stone, [
      [relic.x, y + 0.13, relic.z - halfD],
      [relic.x, y + 0.13, relic.z + halfD],
    ] as PartVec3[], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { receiveShadow: true }),
    many(geo.box(0.3, 0.26, relic.depth), C.stone, [
      [relic.x - halfW, y + 0.13, relic.z],
      [relic.x + halfW, y + 0.13, relic.z],
    ] as PartVec3[], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { receiveShadow: true }),
    // 礎石：四角與中央的柱礎。
    many(geo.box(0.34, 0.12, 0.34), C.stoneLight, [
      [relic.x - halfW + 0.4, y + 0.32, relic.z - halfD + 0.4],
      [relic.x + halfW - 0.4, y + 0.32, relic.z - halfD + 0.4],
      [relic.x - halfW + 0.4, y + 0.32, relic.z + halfD - 0.4],
      [relic.x + halfW - 0.4, y + 0.32, relic.z + halfD - 0.4],
    ] as PartVec3[], { roughness: 0.96 }),
    ...sign.parts,
  ];
}

/** かまど跡：石砌古灶（灶口、灶壁與炊煙孔）。 */
function kamadoParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.kamado;
  const y = PLATEAU_Y;
  return [
    one(geo.box(relic.width, 0.55, relic.depth), C.stone, [relic.x, y + 0.27, relic.z], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { castShadow: true, receiveShadow: true }),
    one(geo.box(relic.width * 0.55, 0.32, 0.14), C.stoneDark, [relic.x, y + 0.24, relic.z - relic.depth / 2 - 0.02], { roughness: 0.99 }, { rotation: [0, relic.yaw, 0] }),
    one(geo.box(relic.width * 0.9, 0.1, relic.depth * 0.9), C.stoneLight, [relic.x, y + 0.58, relic.z], { roughness: 0.97 }, { rotation: [0, relic.yaw, 0] }),
    // 灶上的鐵鍋與煙囪石。
    one(geo.cylinder(0.22, 0.18, 0.16, 10), C.stoneDark, [relic.x, y + 0.68, relic.z], { roughness: 0.7, metalness: 0.3 }),
    one(geo.box(0.22, 0.5, 0.22), C.stone, [relic.x + 0.42, y + 0.8, relic.z + 0.3], { roughness: 0.97 }, { rotation: [0, relic.yaw, 0] }, { castShadow: true }),
  ];
}

/** 半島上的低矮松樹：數量少、高度低於石垣，不壓迫史跡。 */
function fortGreeneryParts(): PartGroup[] {
  const trees: PartVec3[] = [];
  const relics = Object.values(ODAIBA_PARK_RELICS);
  for (let index = 0; index < 10; index += 1) {
    const angle = (index / 10) * Math.PI * 2 + 0.4;
    const radius = FORT.plateauRadius - 1.1;
    const x = FORT.center[0] + Math.cos(angle) * radius;
    const z = FORT.center[1] + Math.sin(angle) * radius;
    if (odaibaParkHexRadius(x, z) > FORT.plateauRadius - 0.7) continue;
    // 松樹不得壓到史跡：離任何遺跡包圍盒都留 0.5m 以上。
    const blocked = relics.some((relic) => Math.abs(x - relic.x) < relic.width / 2 + 0.5
      && Math.abs(z - relic.z) < relic.depth / 2 + 0.5);
    if (blocked) continue;
    trees.push([x, PLATEAU_Y, z] as PartVec3);
  }
  return [
    many(geo.cylinder(0.09, 0.12, 0.9, 6), C.woodDark, trees.map(([x, y, z]) => [x, y + 0.45, z] as PartVec3), { roughness: 0.95 }),
    many(geo.cone(0.55, 1.35, 6), C.grassDark, trees.map(([x, y, z]) => [x, y + 1.5, z] as PartVec3), { roughness: 0.98, flatShading: true }, {}, { castShadow: true }),
  ];
}

/** 台場公園入口的雙柱史跡導覽牌（立在陸橋橋頭，面向海濱大道）。 */
function fortSignParts(): PartGroup[] {
  const sign = doublePostSign({
    x: ODAIBA_PARK_FORT_SIGN.x,
    z: ODAIBA_PARK_FORT_SIGN.z,
    yaw: ODAIBA_PARK_FORT_SIGN.yaw,
    baseY: getOdaibaParkTerrainHeight(ODAIBA_PARK_FORT_SIGN.x, ODAIBA_PARK_FORT_SIGN.z),
    postSpan: ODAIBA_PARK_FORT_SIGN.postSpan,
    postHeight: ODAIBA_PARK_FORT_SIGN.postHeight,
    postSize: ODAIBA_PARK_FORT_SIGN.postSize,
    boardWidth: ODAIBA_PARK_FORT_SIGN.boardWidth,
    boardHeight: ODAIBA_PARK_FORT_SIGN.boardHeight,
    boardThickness: ODAIBA_PARK_FORT_SIGN.boardThickness,
    postColor: C.woodDark,
    boardColor: C.wood,
    paperColor: C.paper,
  });
  return sign.parts;
}

/** 台場公園入口導覽牌的牌面姿態（文字貼圖已外推 ≥0.02）。 */
export function odaibaParkFortSignPose() {
  const sign = ODAIBA_PARK_FORT_SIGN;
  const face = signFaceOffsets(sign.boardThickness);
  return {
    position: [
      sign.x + Math.sin(sign.yaw) * face.textFace,
      getOdaibaParkTerrainHeight(sign.x, sign.z) + sign.postHeight + sign.boardHeight / 2,
      sign.z + Math.cos(sign.yaw) * face.textFace,
    ] as PartVec3,
    rotation: [0, sign.yaw, 0] as PartVec3,
    width: sign.boardWidth * 0.84,
    height: sign.boardHeight * 0.76,
  };
}

/** 分區⑤的全部靜態造景片段。 */
export function odaibaParkFortParts(): PartGroup[] {
  return [
    ...bridgeParts(),
    ...fortShellParts(),
    ...cannonParts(),
    ...magazineParts(),
    ...jinyaParts(),
    ...kamadoParts(),
    ...fortGreeneryParts(),
    ...fortSignParts(),
    // 石垣腰帶、石階前的石門、火藥庫前庭與砲眼胸牆等江戶遺構細節。
    ...odaibaParkFortDetailParts(),
  ];
}
