/**
 * 分區④：南側兩座商場的立面細節與二樓連通出入口（純幾何，禁 three／React）。
 *
 * ① AQUA CITY ODAIBA：多層玻璃帷幕的直立豎框、樓層橫檔、逐層陽台的細密欄杆、
 *    遮陽雨庇，以及與 Sky Walk 二樓木甲板露台銜接的雙開玻璃自動門（含 7mm 連通踏板）。
 * ② DECKS Tokyo Beach：木格柵立面、二樓木雨庇與露台護欄，玻璃帶嵌在自己的框料裡。
 *
 * 尺寸全部讀 `ODAIBA_PARK_AQUA_CITY`／`ODAIBA_PARK_DECKS`／`ODAIBA_PARK_MALL_DOOR`，
 * 走面與稽核在 `odaibaParkMallDoor`，這裡只負責長出量體。
 */
import {
  ODAIBA_PARK_AQUA_CITY as AQUA,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DECKS as DECKS,
  ODAIBA_PARK_MALL_DOOR as DOOR,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import {
  odaibaParkMallDoorFrame,
  odaibaParkMallFacadeBand,
  odaibaParkMallFacadeClear,
  odaibaParkMallHandrails,
  odaibaParkMallThresholdLips,
} from './odaibaParkMallDoor';
import { odaibaParkFacadeSignPose } from './odaibaParkFacadeSigns';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;

/** 二樓雙開玻璃自動門：門套、兩片滑開的玻璃門扇、橫楣玻璃、感應器與連通踏板。 */
function mallDoorParts(): PartGroup[] {
  const frame = odaibaParkMallDoorFrame();
  const { minX, maxX, bottomY, topY, frontZ } = frame;
  const jambZ = frontZ - 0.02;
  const midY = (bottomY + topY) / 2;
  const leafHeight = topY - bottomY - 0.34;
  return [
    // 連通踏板：比木甲板高 7mm，露出一圈防滑收邊，玩家平順走進門內。
    one(geo.box(frame.threshold.maxX - frame.threshold.minX, 0.05, frame.threshold.maxZ - frame.threshold.minZ), C.stoneLight, [
      (frame.threshold.minX + frame.threshold.maxX) / 2,
      frame.threshold.topY - 0.025,
      (frame.threshold.minZ + frame.threshold.maxZ) / 2,
    ], { roughness: 0.96, flatShading: true }, {}, { receiveShadow: true }),
    // 導盲燈條只留在門心左右兩側：正對玻璃門的通行帶沒有任何橫桿。
    ...odaibaParkMallThresholdLips().map((lip) => one(geo.box(lip.maxX - lip.minX, 0.012, 0.1), C.neon, [
      (lip.minX + lip.maxX) / 2,
      frame.threshold.topY + 0.002,
      frame.threshold.minZ + 0.08,
    ], { emissive: C.neon, emissiveIntensity: 0.8, toneMapped: false })),
    // 門套：左右門柱與橫楣（深色金屬框）。
    many(geo.box(DOOR.frame, topY - bottomY + DOOR.frame, DOOR.depth), C.stoneDark, [
      [minX + DOOR.frame / 2, midY + DOOR.frame / 2, jambZ],
      [maxX - DOOR.frame / 2, midY + DOOR.frame / 2, jambZ],
    ] as PartVec3[], { roughness: 0.55, metalness: 0.3 }, {}, { castShadow: true }),
    one(geo.box(maxX - minX, DOOR.frame, DOOR.depth), C.stoneDark, [frame.centerX, topY - DOOR.frame / 2, jambZ], { roughness: 0.55, metalness: 0.3 }, {}, { castShadow: true }),
    // 兩片玻璃門扇：滑開後收在門柱內側，門心完全淨空。
    many(geo.box(DOOR.leafOpen - 0.04, leafHeight, 0.05), C.glassBlue, frame.leaves.map((x) => [
      x,
      bottomY + leafHeight / 2 + 0.02,
      frontZ - 0.06,
    ] as PartVec3), { roughness: 0.2, metalness: 0.34, transparent: true, opacity: 0.72, emissive: C.lamp, emissiveIntensity: 0.18 }),
    many(geo.box(0.05, leafHeight, 0.07), C.stoneLight, frame.leaves.flatMap((x) => [
      [x - (DOOR.leafOpen - 0.04) / 2, bottomY + leafHeight / 2 + 0.02, frontZ - 0.06] as PartVec3,
      [x + (DOOR.leafOpen - 0.04) / 2, bottomY + leafHeight / 2 + 0.02, frontZ - 0.06] as PartVec3,
    ]), { roughness: 0.5, metalness: 0.4 }),
    // 橫楣玻璃：門心上方的一片固定玻璃，門框不封死。
    one(geo.box(frame.clearWidth - 0.1, 0.26, 0.04), C.glassBlue, [frame.centerX, topY - 0.2, frontZ - 0.06], { roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.7 }),
    // 自動門感應器與門檻燈：門框上緣中央一只深色感應盒。
    one(geo.box(0.5, 0.09, 0.12), C.screen, [frame.centerX, topY + 0.06, frontZ - 0.1], { roughness: 0.6, metalness: 0.3 }),
    one(geo.box(0.16, 0.04, 0.03), C.neon, [frame.centerX, topY + 0.02, frontZ - 0.17], { emissive: C.neon, emissiveIntensity: 1.4, toneMapped: false }),
    // 門楣雨庇：白色平板往外挑出 1m，唯一的整合主招牌就掛在它正上方。
    one(geo.box(frame.canopy.maxX - frame.canopy.minX, DOOR.canopy.thickness, frame.canopy.maxZ - frame.canopy.minZ), C.plaster, [
      frame.centerX,
      (frame.canopy.bottomY + frame.canopy.topY) / 2,
      (frame.canopy.minZ + frame.canopy.maxZ) / 2,
    ], { roughness: 0.88, flatShading: true }, {}, { castShadow: true }),
    one(geo.box(frame.canopy.maxX - frame.canopy.minX, 0.05, 0.05), C.teal, [
      frame.centerX,
      frame.canopy.bottomY + 0.02,
      frame.canopy.minZ + 0.03,
    ], { roughness: 0.7, metalness: 0.2 }),
  ];
}

/** AQUA CITY：直立玻璃豎框、樓層橫檔、逐層陽台欄杆與遮陽雨庇。 */
function aquaFacadeParts(): PartGroup[] {
  const floorHeight = AQUA.height / AQUA.floors;
  const frontZ = AQUA.z - AQUA.depth / 2;
  const fins: PartVec3[] = [];
  const columns = 8;
  for (let index = 0; index <= columns; index += 1) {
    const x = AQUA.x - AQUA.width * 0.46 + (AQUA.width * 0.92 * index) / columns;
    // 二樓出入口的寬度內不立豎框（否則整根柱子會擋在玻璃門前）。
    if (!odaibaParkMallFacadeClear(x, 3.4)) continue;
    fins.push([x, GROUND_Y + AQUA.height / 2, frontZ - 0.04]);
  }
  const mullions: PartVec3[] = [];
  const balusters: PartVec3[] = [];
  const awnings: PartVec3[] = [];
  for (let floor = 1; floor <= AQUA.floors; floor += 1) {
    const y = GROUND_Y + floor * floorHeight;
    mullions.push([AQUA.x, y, frontZ - 0.06]);
    if (floor >= AQUA.floors) continue;
    for (let index = 0; index <= 26; index += 1) {
      const x = AQUA.x - AQUA.width * 0.47 + (AQUA.width * 0.94 * index) / 26;
      if (!odaibaParkMallFacadeClear(x, y)) continue;
      balusters.push([x, y + 0.32, frontZ - 0.82]);
    }
    awnings.push([AQUA.x, y + 1.0, frontZ - 0.52]);
  }
  return [
    many(geo.box(0.09, AQUA.height, 0.09), C.glassBlue, fins, { roughness: 0.32, metalness: 0.4, transparent: true, opacity: 0.82 }),
    many(geo.box(AQUA.width * 0.96, 0.09, 0.1), C.stoneLight, mullions, { roughness: 0.7, metalness: 0.2 }),
    // 陽台欄杆：細密直欄杆＋一道扶手（不是一條細藍線）。
    many(geo.box(0.035, 0.5, 0.035), C.stoneLight, balusters, { roughness: 0.6, metalness: 0.3 }),
    // 陽台橫向扶手：只鋪在玻璃自動門左右兩側，門心正前方完全沒有橫線穿過。
    ...odaibaParkMallHandrails().map((rail) => one(
      geo.box(rail.maxX - rail.minX, 0.06, 0.06),
      C.glassBlue,
      [(rail.minX + rail.maxX) / 2, rail.y, rail.z],
      { roughness: 0.3, metalness: 0.3, transparent: true, opacity: 0.75 },
    )),
    // 逐層遮陽雨庇：斜板＋收邊；遇到二樓自動門同樣左右分段。
    ...awnings.flatMap(([x, y, z]) => odaibaParkMallFacadeBand(x - AQUA.width * 0.45, x + AQUA.width * 0.45, y - 0.3).flatMap((band) => [
      one(geo.box(band.maxX - band.minX, 0.08, 0.86), C.plaster, [(band.minX + band.maxX) / 2, y, z], { roughness: 0.88, flatShading: true }, { rotation: [0.18, 0, 0] }, { castShadow: true }),
      one(geo.box(band.maxX - band.minX, 0.05, 0.05), C.teal, [(band.minX + band.maxX) / 2, y - 0.06, z - 0.4], { roughness: 0.7, metalness: 0.2 }),
    ])),
  ];
}

/**
 * DECKS Tokyo Beach：木格柵立面、二樓木甲板露台、深藍櫥窗框料與外推招牌支架。
 *
 * 直立木格柵遇到主招牌就**上下分段讓開**（招牌區間內沒有任何垂直或斜向木棍），
 * 招牌本身再整塊外推到 `odaibaParkDecksGrilleFrontZ()` 之前，並用兩根短支架固定。
 */
function decksFacadeParts(): PartGroup[] {
  const floorHeight = DECKS.height / DECKS.floors;
  const frontZ = DECKS.z - DECKS.depth / 2;
  const grille = DECKS.grille;
  const sign = odaibaParkFacadeSignPose('decks');
  const signBottom = sign.position[1] - sign.height / 2;
  const signTop = sign.position[1] + sign.height / 2;
  const signMinX = sign.position[0] - sign.width / 2;
  const signMaxX = sign.position[0] + sign.width / 2;
  // 支架從匾額背面（往牌內咬 1cm）接到外牆（往牆內咬 2cm）。
  const bracketLength = frontZ + 0.02 - (sign.mountZ - 0.01);
  const bracketZ = (sign.mountZ - 0.01 + frontZ + 0.02) / 2;
  const finFaces: PartVec3[] = [];
  const finSegments: PartGroup[] = [];
  for (let index = 0; index <= 12; index += 1) {
    const x = DECKS.x - DECKS.width * 0.46 + (DECKS.width * 0.92 * index) / 12;
    if (x < signMinX - 0.08 || x > signMaxX + 0.08) {
      finFaces.push([x, GROUND_Y + DECKS.height / 2, frontZ - grille.fin.offset]);
      continue;
    }
    // 招牌區間：木格柵只留招牌上下兩段，招牌正面完全沒有木棍穿過。
    const lowerHeight = Math.max(0.1, signBottom - 0.08 - GROUND_Y);
    const upperBottom = signTop + 0.08;
    finSegments.push(
      one(geo.box(0.14, lowerHeight, grille.fin.depth), C.woodDark, [x, GROUND_Y + lowerHeight / 2, frontZ - grille.fin.offset], { roughness: 0.93 }, {}, { castShadow: true }),
      one(geo.box(0.14, DECKS.height - (upperBottom - GROUND_Y), grille.fin.depth), C.woodDark, [
        x,
        (upperBottom + GROUND_Y + DECKS.height) / 2,
        frontZ - grille.fin.offset,
      ], { roughness: 0.93 }, {}, { castShadow: true }),
    );
  }
  // 二樓木甲板露台的板條（讀 `DECKS.deckPlank` 的板寬，不再是一整片平木板）。
  const deckZmin = frontZ - 1.55;
  const deckZmax = frontZ - 0.1;
  const plankCount = Math.max(2, Math.round((deckZmax - deckZmin) / DECKS.deckPlank));
  const deckPlanks: PartVec3[] = Array.from({ length: plankCount }, (_, index) => [
    DECKS.x,
    GROUND_Y + floorHeight + 0.002,
    deckZmin + (index + 0.5) * ((deckZmax - deckZmin) / plankCount),
  ] as PartVec3);
  const balusters: PartVec3[] = [];
  for (let index = 0; index <= 20; index += 1) {
    const x = DECKS.x - DECKS.width * 0.44 + (DECKS.width * 0.88 * index) / 20;
    // 2F 木露台的護欄：欄杆腳踩在露台板上（板頂 = 二樓走面），不是浮在半空。
    balusters.push([x, GROUND_Y + floorHeight + 0.275, frontZ - 1.55]);
  }
  return [
    // 二樓木露台板：往外挑出 1.6m，下方一道木樑撐住（露台不是貼在牆上的貼紙）。
    one(geo.box(DECKS.width * 0.92, 0.12, 1.6), C.wood, [DECKS.x, GROUND_Y + floorHeight - 0.06, frontZ - 0.8], { roughness: 0.93, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    many(geo.box(DECKS.width * 0.9, 0.02, (deckZmax - deckZmin) / plankCount - 0.04), C.plankA, deckPlanks.filter((_, index) => index % 2 === 0).map(([x, y, z]) => [x, y, z] as PartVec3), { roughness: 0.92, flatShading: true }, {}, { receiveShadow: true }),
    many(geo.box(DECKS.width * 0.9, 0.02, (deckZmax - deckZmin) / plankCount - 0.04), C.plankB, deckPlanks.filter((_, index) => index % 2 === 1).map(([x, y, z]) => [x, y, z] as PartVec3), { roughness: 0.92, flatShading: true }, {}, { receiveShadow: true }),
    many(geo.box(0.1, 0.12, 1.3), C.woodDark, [-1, 1].map((side) => [
      DECKS.x + side * DECKS.width * 0.4,
      GROUND_Y + floorHeight - 0.3,
      frontZ - 0.72,
    ] as PartVec3), { roughness: 0.92 }, { rotation: [0.62, 0, 0] }, { castShadow: true }),
    many(geo.box(0.14, DECKS.height, grille.fin.depth), C.woodDark, finFaces, { roughness: 0.93 }, {}, { castShadow: true }),
    ...finSegments,
    // 二樓露台的木雨庇：一片斜板＋等距的木斜撐。
    one(geo.box(DECKS.width * 0.92, 0.12, 1.5), C.woodDark, [DECKS.x, GROUND_Y + floorHeight + 0.95, frontZ - 1.0], { roughness: 0.93, flatShading: true }, { rotation: [0.2, 0, 0] }, { castShadow: true }),
    many(geo.box(0.08, 0.08, 0.72), C.wood, [-0.34, -0.11, 0.11, 0.34].map((ratio) => [
      DECKS.x + ratio * DECKS.width,
      GROUND_Y + floorHeight + 0.6,
      frontZ - 1.34,
    ] as PartVec3), { roughness: 0.9 }, { rotation: [0.5, 0, 0] }),
    many(geo.box(0.045, 0.55, 0.045), C.woodLight, balusters, { roughness: 0.9 }),
    one(geo.box(DECKS.width * 0.9, 0.08, 0.08), C.woodDark, [DECKS.x, GROUND_Y + floorHeight + 0.56, frontZ - 1.55], { roughness: 0.9 }, {}, { castShadow: true }),
    // 一樓深藍櫥窗的白色框料：每個窗格都有上下框與窗台，不再只是一片玻璃貼紙。
    many(geo.box(DECKS.width * 0.86, 0.06, 0.1), C.stoneLight, [0.62, 1.62].map((height) => [
      DECKS.x,
      GROUND_Y + height,
      frontZ - 0.06,
    ] as PartVec3), { roughness: 0.7, metalness: 0.2 }),
    many(geo.box(0.05, 1.1, 0.09), C.woodDark, [-0.36, -0.12, 0.12, 0.36].map((ratio) => [
      DECKS.x + ratio * DECKS.width,
      GROUND_Y + 1.12,
      frontZ - 0.06,
    ] as PartVec3), { roughness: 0.92 }),
    // 招牌支架：兩根短木樑從匾額背面接到木格柵（整根都在牌面之後，不會擋字）。
    many(geo.box(0.07, 0.07, bracketLength), C.woodDark, [-1, 1].map((side) => [
      sign.position[0] + side * (sign.width / 2 - 0.5),
      sign.position[1],
      bracketZ,
    ] as PartVec3), { roughness: 0.92 }, {}, { castShadow: true }),
  ];
}

/** 分區④的商場立面片段（AQUA CITY 玻璃帷幕＋自動門、DECKS 木格柵立面）。 */
export function odaibaParkMallFacadeParts(): PartGroup[] {
  return [
    ...mallDoorParts(),
    ...aquaFacadeParts(),
    ...decksFacadeParts(),
  ];
}
