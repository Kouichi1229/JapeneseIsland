/**
 * 分區③：東側灣岸「御台場沙灘（おだいばビーチ）＆ Marine House」（純幾何，禁 three／React）。
 *
 * 內容：沿著內凹弧形岸線鋪設的金色細沙灘與浪花線、遊泳・釣り禁止木牌、
 * 沙灘中段後方的敞開式艇庫（ボード保管庫，店內有板架、SUP 與租借櫃檯），
 * 以及沙灘東端的 Marine House（玻璃落地窗、雙開玻璃門與木百葉）與咖啡座。
 */
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FOAM as FOAM,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, part, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, gableRoof, many, one, signFaceOffsets } from './odaibaParkKit';
import { getOdaibaParkTerrainHeight, odaibaParkBeachSegments, odaibaParkShoreZ } from './odaibaParkTerrain';
import { odaibaParkBeachFurnitureParts } from './odaibaParkBeachFurniture';
import { odaibaParkBoardShedParts } from './odaibaParkBoardShedParts';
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

/**
 * Marine House（マリンハウス）的咖啡座：比例正常的圓桌 ＋ 兩張帶靠背的咖啡廳座椅。
 * 桌面 0.9m、椅面 0.45m、椅背再高 0.44m，全部落在正常家具比例內。
 */
function marineCafeSet(x: number, z: number, deckY: number): PartGroup[] {
  const chairOffsets = [-1, 1];
  return [
    one(geo.cylinder(0.45, 0.45, 0.05, 14), C.woodLight, [x, deckY + 0.72, z], { roughness: 0.88 }, {}, { castShadow: true }),
    one(geo.cylinder(0.05, 0.07, 0.68, 8), C.woodDark, [x, deckY + 0.36, z], { roughness: 0.92 }),
    one(geo.cylinder(0.26, 0.28, 0.03, 12), C.stoneDark, [x, deckY + 0.015, z], { roughness: 0.94 }),
    ...chairOffsets.flatMap((side) => {
      const chairX = x + side * 0.68;
      return [
        one(geo.box(0.4, 0.05, 0.4), C.woodLight, [chairX, deckY + 0.45, z], { roughness: 0.88 }, {}, { castShadow: true }),
        one(geo.box(0.4, 0.44, 0.05), C.woodLight, [chairX + side * 0.175, deckY + 0.67, z], { roughness: 0.88 }, {}, { castShadow: true }),
        many(geo.box(0.035, 0.45, 0.035), C.woodDark, [-1, 1].flatMap((legX) => [-1, 1].map((legZ) => [
          chairX + legX * 0.16,
          deckY + 0.225,
          z + legZ * 0.16,
        ] as PartVec3))),
      ];
    }),
  ];
}

/**
 * Marine House（マリンハウス）：透明反光玻璃落地窗 ＋ 雙開玻璃門 ＋ 木質百葉裝飾，
 * 門前戶外木甲板上是帶靠背椅的咖啡座（不再是整片純淺咖啡色大平面貼紙）。
 */
function marineHouseParts(): PartGroup[] {
  const house = ODAIBA_PARK_MARINE_HOUSE;
  const facade = house.facade;
  const deck = house.deck;
  const baseY = GROUND_Y;
  const wallTop = baseY + house.wallHeight;
  const frontZ = house.z - house.depth / 2;
  const glassZ = frontZ - facade.glassInset;
  const glassWidth = house.width * 0.9;
  const glassHeight = facade.glassTop - facade.glassBottom;
  const glassCenterY = baseY + (facade.glassTop + facade.glassBottom) / 2;
  const doorHalf = facade.doorWidth / 2;
  const sidePanelWidth = glassWidth / 2 - doorHalf;
  const deckCenterX = (deck.minX + deck.maxX) / 2;
  const deckCenterZ = (deck.minZ + deck.maxZ) / 2;
  const deckWidth = deck.maxX - deck.minX;
  const deckDepth = deck.maxZ - deck.minZ;
  const glassMaterial = { roughness: 0.12, metalness: 0.55, transparent: true, opacity: 0.62, emissive: C.lamp, emissiveIntensity: 0.18 };
  const mullionX = Array.from({ length: facade.mullions }, (_, index) => house.x - glassWidth / 2 + (glassWidth * (index + 1)) / (facade.mullions + 1))
    .filter((x) => Math.abs(x - house.x) > doorHalf + 0.1);
  return [
    one(geo.box(house.width + 0.3, 0.22, house.depth + 0.3), C.stone, [house.x, baseY - 0.06, house.z], { roughness: 0.97, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(house.width, house.wallHeight, house.depth), C.plaster, [house.x, baseY + house.wallHeight / 2, house.z], { roughness: 0.9, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 落地玻璃：門心左右各一片，玻璃面比牆面內縮 3cm（不與牆面共面閃爍）。
    many(geo.box(sidePanelWidth, glassHeight, 0.05), C.glassBlue, [-1, 1].map((side) => [
      house.x + side * (doorHalf + sidePanelWidth / 2),
      glassCenterY,
      glassZ,
    ] as PartVec3), glassMaterial, {}, { receiveShadow: true }),
    // 門頂橫楣玻璃：門框到玻璃帶頂端之間補滿。
    one(geo.box(facade.doorWidth, Math.max(0.04, facade.glassTop - (baseY + facade.doorHeight + 0.14)), 0.05), C.glassBlue, [
      house.x,
      (baseY + facade.doorHeight + 0.14 + baseY + facade.glassTop) / 2,
      glassZ,
    ], glassMaterial),
    // 木豎框：把玻璃帶切成 5 個櫥窗格（門心左右各兩根）。
    many(geo.box(0.07, glassHeight, 0.09), C.woodDark, mullionX.map((x) => [x, glassCenterY, glassZ - 0.02] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    // 玻璃帶上下兩道木壓條。
    many(geo.box(glassWidth, 0.07, 0.1), C.woodDark, [facade.glassBottom, facade.glassTop].map((height) => [
      house.x,
      baseY + height,
      glassZ - 0.02,
    ] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    // 雙開玻璃門：左右兩片玻璃門扇 ＋ 木門框 ＋ 直式把手。
    many(geo.box(facade.doorWidth / 2 - 0.03, facade.doorHeight, 0.04), C.glassBlue, [-1, 1].map((side) => [
      house.x + side * (facade.doorWidth / 4),
      baseY + facade.glassBottom + facade.doorHeight / 2,
      frontZ - 0.06,
    ] as PartVec3), glassMaterial),
    many(geo.box(0.08, facade.doorHeight + 0.06, 0.12), C.woodDark, [-1, 1].map((side) => [
      house.x + side * (doorHalf - 0.02),
      baseY + facade.glassBottom + facade.doorHeight / 2,
      frontZ - 0.05,
    ] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    one(geo.box(facade.doorWidth + 0.16, 0.12, 0.12), C.woodDark, [house.x, baseY + facade.glassBottom + facade.doorHeight + 0.06, frontZ - 0.05], { roughness: 0.9 }, {}, { castShadow: true }),
    many(geo.box(0.04, 0.42, 0.04), C.stoneLight, [-1, 1].map((side) => [
      house.x + side * 0.1,
      baseY + 1.02,
      frontZ - 0.11,
    ] as PartVec3), { roughness: 0.5, metalness: 0.35 }),
    // 木質百葉裝飾帶：玻璃上方三道斜百葉 ＋ 兩端木框。
    many(geo.box(glassWidth - 0.2, 0.055, 0.1), C.woodLight, [0.055, 0.115, 0.175].map((offset) => [
      house.x,
      baseY + facade.glassTop + 0.02 + offset,
      frontZ - 0.07,
    ] as PartVec3), { roughness: 0.88 }, { rotation: [0.34, 0, 0] }, { castShadow: true }),
    many(geo.box(0.1, facade.louverTop - facade.glassTop + 0.04, 0.12), C.woodDark, [-1, 1].map((side) => [
      house.x + side * (glassWidth / 2 - 0.05),
      baseY + (facade.glassTop + facade.louverTop) / 2,
      frontZ - 0.05,
    ] as PartVec3), { roughness: 0.9 }),
    // 兩側木質壁柱：立面收邊，玻璃不會直接撞到牆角。
    many(geo.box(0.16, house.wallHeight, 0.14), C.woodDark, [-1, 1].map((side) => [
      house.x + side * (house.width / 2 - 0.08),
      baseY + house.wallHeight / 2,
      frontZ - 0.04,
    ] as PartVec3), { roughness: 0.92 }, {}, { castShadow: true }),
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
    // 戶外木甲板：抬高 0.34，下面有木樁撐著，海側再加一道收邊木板。
    one(geo.box(deckWidth, 0.08, deckDepth), C.plankA, [deckCenterX, deck.y - 0.04, deckCenterZ], { roughness: 0.93, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(deckWidth, 0.1, 0.06), C.woodDark, [deckCenterX, deck.y - 0.02, deck.minZ + 0.03], { roughness: 0.92 }),
    many(geo.cylinder(0.08, 0.09, deck.y, 6), C.woodDark, [
      [deck.minX + 0.3, deck.y / 2 - 0.04, deck.minZ + 0.25],
      [deck.maxX - 0.3, deck.y / 2 - 0.04, deck.minZ + 0.25],
      [deck.minX + 0.3, deck.y / 2 - 0.04, deck.maxZ - 0.25],
      [deck.maxX - 0.3, deck.y / 2 - 0.04, deck.maxZ - 0.25],
    ] as PartVec3[], { roughness: 0.95 }),
    ...marineCafeSet(deck.minX + 1.5, deckCenterZ, deck.y),
    ...marineCafeSet(deck.maxX - 1.5, deckCenterZ, deck.y),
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
    ...odaibaParkBoardShedParts(),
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
