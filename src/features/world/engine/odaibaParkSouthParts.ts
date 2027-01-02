/**
 * 分區④：南側商業海濱步道「AQUA CITY ODAIBA ＋ DECKS Tokyo Beach ＋ 電子看板」
 * （純幾何，禁 three／React）。
 *
 * 內容：寬闊的南側海濱大道鋪面與行道樹、大型現代海濱商場 AQUA CITY（玻璃帷幕、
 * 逐層陽台與頂樓觀景平台）、木甲板風格的 DECKS Tokyo Beach 商場立面，
 * 以及公園主入口廣場上的大型雙柱「お台場デジタル掲示板」。
 * 電子看板的文字貼圖由 `OdaibaParkDigitalBoard` 疊在螢幕前方 ≥0.02 處。
 */
import {
  ODAIBA_PARK_AQUA_CITY as AQUA,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DECKS as DECKS,
  ODAIBA_PARK_DIGITAL_BOARD as BOARD,
  ODAIBA_PARK_PLAZA as PLAZA,
  ODAIBA_PARK_PROMENADE as PROMENADE,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { many, one, signFaceOffsets } from './odaibaParkKit';
import { odaibaParkMallTerraceParts } from './odaibaParkMallTerraceParts';
import { odaibaParkMallFacadeParts } from './odaibaParkMallFacadeParts';
import { odaibaParkFujiTvParts } from './odaibaParkFujiTvParts';
import { odaibaParkMallFacadeBand } from './odaibaParkMallDoor';
import { odaibaParkFacadeSignPose } from './odaibaParkFacadeSigns';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;

/** 南側海濱大道：石材鋪面與入口廣場，行道樹統一由多層次綠林負責。 */
function promenadeParts(): PartGroup[] {
  return [
    one(geo.box(116, 0.02, PROMENADE.depth), C.stoneLight, [6, GROUND_Y + 0.004, PROMENADE.boulevardZ], { roughness: 0.97 }, {}, { receiveShadow: true }),
    one(geo.box(116, 0.015, 0.28), C.stone, [6, GROUND_Y + 0.024, PROMENADE.boulevardZ - PROMENADE.depth / 2], { roughness: 0.96 }),
    // 入口廣場鋪面（比大道再高一階，貼在地面上不共面）。
    one(geo.box(PLAZA.width, 0.02, PLAZA.depth), C.concrete, [PLAZA.x, GROUND_Y + 0.008, PLAZA.z], { roughness: 0.98 }, {}, { receiveShadow: true }),
    one(geo.box(0.5, 0.06, PLAZA.depth * 0.9), C.stone, [-PLAZA.width / 2 + PLAZA.x + 1.4, GROUND_Y + 0.03, PLAZA.z], { roughness: 0.96 }),
  ];
}

/** AQUA CITY ODAIBA：大型現代海濱商場（玻璃帷幕＋逐層陽台＋頂樓觀景平台）。 */
function aquaCityParts(): PartGroup[] {
  const floorHeight = AQUA.height / AQUA.floors;
  const floors: PartVec3[] = [];
  const balconies: PartVec3[] = [];
  const windows: PartVec3[] = [];
  for (let index = 1; index <= AQUA.floors; index += 1) {
    floors.push([AQUA.x, GROUND_Y + index * floorHeight, AQUA.z] as PartVec3);
    if (index < AQUA.floors) {
      balconies.push([AQUA.x, GROUND_Y + index * floorHeight + 0.1, AQUA.z - AQUA.depth / 2 - 0.42] as PartVec3);
      windows.push([AQUA.x, GROUND_Y + index * floorHeight + floorHeight * 0.52, AQUA.z - AQUA.depth / 2 - 0.005] as PartVec3);
    }
  }
  const deckY = GROUND_Y + AQUA.height;
  return [
    one(geo.box(AQUA.width + 0.5, 0.3, AQUA.depth + 0.5), C.stone, [AQUA.x, GROUND_Y - 0.08, AQUA.z], { roughness: 0.98, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(AQUA.width, AQUA.height, AQUA.depth), C.concrete, [AQUA.x, GROUND_Y + AQUA.height / 2, AQUA.z], { roughness: 0.92, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 面向海灣的玻璃帷幕：第一層是連續落地窗，其上是逐層帶窗。
    one(geo.box(AQUA.width * 0.92, floorHeight * 0.82, 0.06), C.glassBlue, [AQUA.x, GROUND_Y + floorHeight * 0.55, AQUA.z - AQUA.depth / 2 - 0.02], { roughness: 0.22, metalness: 0.3, emissive: C.lamp, emissiveIntensity: 0.16 }),
    // 2F 以上的帶窗遇到二樓自動門同樣左右分段（門口不會被玻璃帶糊住）。
    ...windows.flatMap(([x, y, z]) => odaibaParkMallFacadeBand(x - AQUA.width * 0.45, x + AQUA.width * 0.45, y - floorHeight * 0.23)
      .map((band) => one(geo.box(band.maxX - band.minX, floorHeight * 0.46, 0.05), C.glassBlue, [(band.minX + band.maxX) / 2, y, z], { roughness: 0.24, metalness: 0.28, emissive: C.lamp, emissiveIntensity: 0.12 }))),
    // 逐層水平陽台與白色女兒牆：大型商場的量體不會被壓成一塊水泥方塊。
    // 逐層陽台板遇到二樓自動門就左右分段（不會有一片樓板橫切過門口）。
    ...balconies.flatMap(([x, y, z]) => odaibaParkMallFacadeBand(x - AQUA.width * 0.48, x + AQUA.width * 0.48, y - 0.1)
      .map((band) => one(geo.box(band.maxX - band.minX, 0.08, 0.9), C.plaster, [(band.minX + band.maxX) / 2, y, z], { roughness: 0.9, flatShading: true }, {}, { castShadow: true }))),
    ...balconies.flatMap(([x, y, z]) => odaibaParkMallFacadeBand(x - AQUA.width * 0.48, x + AQUA.width * 0.48, y - 0.1)
      .map((band) => one(geo.box(band.maxX - band.minX, 0.06, 0.08), C.teal, [(band.minX + band.maxX) / 2, y + 0.42, z - 0.41], { roughness: 0.7, metalness: 0.2 }))),
    ...floors.flatMap(([x, y, z]) => odaibaParkMallFacadeBand(x - (AQUA.width + 0.1) / 2, x + (AQUA.width + 0.1) / 2, y - 0.03)
      .map((band) => one(geo.box(band.maxX - band.minX, 0.06, AQUA.depth + 0.1), C.stoneLight, [(band.minX + band.maxX) / 2, y, z], { roughness: 0.92 }))),
    // 屋頂觀景平台：後續第二章的視角對齊舞台（女兒牆＋壓頂）。
    one(geo.box(AQUA.width * 0.86, 0.06, AQUA.depth * 0.8), C.plaster, [AQUA.x, deckY + 0.03, AQUA.z + 0.3], { roughness: 0.94 }, {}, { receiveShadow: true }),
    many(geo.box(0.08, AQUA.deck.railHeight, 0.08), C.glassBlue, [
      [AQUA.x - AQUA.width * 0.42, deckY + AQUA.deck.railHeight / 2, AQUA.z - AQUA.depth * 0.36],
      [AQUA.x, deckY + AQUA.deck.railHeight / 2, AQUA.z - AQUA.depth * 0.36],
      [AQUA.x + AQUA.width * 0.42, deckY + AQUA.deck.railHeight / 2, AQUA.z - AQUA.depth * 0.36],
    ] as PartVec3[], { roughness: 0.3, metalness: 0.3, transparent: true, opacity: 0.7 }),
    one(geo.box(AQUA.width * 0.86, 0.07, 0.07), C.glassBlue, [AQUA.x, deckY + AQUA.deck.railHeight, AQUA.z - AQUA.depth * 0.36], { roughness: 0.3, metalness: 0.3, transparent: true, opacity: 0.7 }),
    // 正面入口雨遮與旋轉門。
    one(geo.box(AQUA.width * 0.5, 0.14, 1.9), C.plaster, [AQUA.x, GROUND_Y + 2.5, AQUA.z - AQUA.depth / 2 - 0.95], { roughness: 0.9, flatShading: true }, {}, { castShadow: true }),
    one(geo.box(2.2, 2.2, 0.1), C.woodDark, [AQUA.x, GROUND_Y + 1.1, AQUA.z - AQUA.depth / 2 - 0.06], { roughness: 0.88 }),
    one(geo.box(1.8, 2.0, 0.06), C.glassBlue, [AQUA.x, GROUND_Y + 1.1, AQUA.z - AQUA.depth / 2 - 0.12], { roughness: 0.24, metalness: 0.3 }),
  ];
}

/** 深藍玻璃櫥窗（DECKS 一樓到三樓的連續展示窗，比舊版淺灰玻璃更有質感）。 */
const DECK_GLASS = '#2B5876';

/**
 * DECKS Tokyo Beach：木甲板風格的商場立面（水平木板帶＋深藍玻璃櫥窗＋暖色壁燈）。
 *
 * 外牆木料的斷面一律讀 `DECKS.grille`：招牌必須掛在這些木料最外緣之前
 * （`odaibaParkFacadeSigns.odaibaParkDecksGrilleFrontZ()`），木格柵也會在招牌區間讓開。
 */
function decksParts(): PartGroup[] {
  const floorHeight = DECKS.height / DECKS.floors;
  const frontZ = DECKS.z - DECKS.depth / 2;
  const grille = DECKS.grille;
  const planks: PartVec3[] = [];
  const windows: PartVec3[] = [];
  for (let index = 0; index < DECKS.floors; index += 1) {
    const y = GROUND_Y + index * floorHeight;
    planks.push([DECKS.x, y + floorHeight - 0.18, frontZ - grille.plank.offset] as PartVec3);
    windows.push([DECKS.x, y + floorHeight * 0.5, frontZ - 0.02] as PartVec3);
  }
  const wallTop = GROUND_Y + DECKS.height;
  return [
    one(geo.box(DECKS.width + 0.5, 0.28, DECKS.depth + 0.5), C.stone, [DECKS.x, GROUND_Y - 0.07, DECKS.z], { roughness: 0.98, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.box(DECKS.width, DECKS.height, DECKS.depth), C.plankB, [DECKS.x, GROUND_Y + DECKS.height / 2, DECKS.z], { roughness: 0.94, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 深藍玻璃櫥窗：微反光的深色展示窗，比原本的淺灰玻璃帶更像百貨櫥窗。
    many(geo.box(DECKS.width * 0.86, floorHeight * 0.56, 0.06), DECK_GLASS, windows, { roughness: 0.14, metalness: 0.5, emissive: C.lamp, emissiveIntensity: 0.1 }, {}, { receiveShadow: true }),
    // 水平木板帶：逐層壓在窗帶上方。
    many(geo.box(DECKS.width * 0.96, 0.2, grille.plank.depth), C.woodDark, planks, { roughness: 0.93 }, {}, { castShadow: true }),
    // 轉角與中段立柱（斷面讀 grille.column，不會凸出到招牌前面）。
    many(geo.box(grille.column.depth, DECKS.height, grille.column.depth), C.woodDark, [-1, 0, 1].map((side) => [
      DECKS.x + side * (DECKS.width / 2 - 0.12),
      GROUND_Y + DECKS.height / 2,
      frontZ - grille.column.offset,
    ] as PartVec3), { roughness: 0.93 }, {}, { castShadow: true }),
    // 一樓木甲板外廊：商場前的戶外座位區。
    one(geo.box(DECKS.width * 0.9, 0.12, 1.7), C.plankA, [DECKS.x, GROUND_Y + 0.02, frontZ - 0.95], { roughness: 0.94, flatShading: true }, {}, { receiveShadow: true }),
    // 暖色壁燈：四盞藏在立柱與木板帶之間的暖光燈（夜間讓木立面不再是一片死板咖啡色）。
    many(geo.box(0.16, 0.24, 0.12), C.lamp, [-0.42, 0.42].flatMap((ratio) => [floorHeight * 0.92, floorHeight * 1.92].map((height) => [
      DECKS.x + ratio * DECKS.width,
      GROUND_Y + height,
      frontZ - 0.16,
    ] as PartVec3)), { emissive: C.lamp, emissiveIntensity: 1.5, toneMapped: false }),
    // 平屋簷與女兒牆壓頂。
    one(geo.box(DECKS.width + 0.5, 0.16, DECKS.depth + 0.4), C.woodDark, [DECKS.x, wallTop + 0.08, DECKS.z], { roughness: 0.93, flatShading: true }, {}, { castShadow: true }),
    one(geo.box(DECKS.width * 0.96, 0.14, 0.22), C.wood, [DECKS.x, wallTop + 0.22, frontZ - 0.2], { roughness: 0.92, flatShading: true }, {}, { castShadow: true }),
  ];
}

/**
 * 大型雙柱「お台場デジタル掲示板」：深色螢幕框＋發光邊框＋雙柱基座。
 * 看板前方沒有任何空白咖啡色木牌；整個牌面就是一片超大 LED 螢幕。
 */
function digitalBoardParts(): PartGroup[] {
  const face = signFaceOffsets(BOARD.boardThickness);
  const centerY = GROUND_Y + BOARD.postHeight + BOARD.boardHeight / 2;
  const posts = [-1, 1].map((side) => ({
    x: BOARD.x + Math.cos(BOARD.yaw) * (side * BOARD.postSpan) / 2,
    z: BOARD.z - Math.sin(BOARD.yaw) * (side * BOARD.postSpan) / 2,
  }));
  const neonVertical: PartVec3[] = [];
  const neonHorizontal: PartVec3[] = [];
  for (const side of [1, -1]) {
    const yaw = side > 0 ? BOARD.yaw : BOARD.yaw + Math.PI;
    const normalX = Math.sin(yaw) * (face.textFace + 0.01);
    const normalZ = Math.cos(yaw) * (face.textFace + 0.01);
    const tangentX = Math.cos(yaw);
    const tangentZ = -Math.sin(yaw);
    for (const vertical of [-1, 1]) {
      neonVertical.push([
        BOARD.x + normalX + tangentX * vertical * BOARD.boardWidth * 0.44,
        centerY,
        BOARD.z + normalZ + tangentZ * vertical * BOARD.boardWidth * 0.44,
      ] as PartVec3);
    }
    for (const horizontal of [-1, 1]) {
      neonHorizontal.push([
        BOARD.x + normalX,
        centerY + horizontal * BOARD.boardHeight * 0.44,
        BOARD.z + normalZ,
      ] as PartVec3);
    }
  }
  return [
    // 雙柱與混凝土基座：柱頂嚴格止於牌框下緣，不會貫穿螢幕。
    many(geo.box(BOARD.postSize, BOARD.postHeight, BOARD.postSize), C.stoneDark, posts.map((post) => [
      post.x,
      GROUND_Y + BOARD.postHeight / 2,
      post.z,
    ] as PartVec3), { roughness: 0.88, metalness: 0.15 }, { rotation: [0, BOARD.yaw, 0] }, { castShadow: true }),
    many(geo.box(BOARD.postSize * 2.6, 0.2, BOARD.postSize * 2.6), C.concrete, posts.map((post) => [
      post.x,
      GROUND_Y + 0.1,
      post.z,
    ] as PartVec3), { roughness: 0.97, flatShading: true }, {}, { castShadow: true }),
    // 牌框本體（深色）＋上下壓邊。
    one(geo.box(BOARD.boardWidth, BOARD.boardHeight, BOARD.boardThickness), C.screen, [BOARD.x, centerY, BOARD.z], { roughness: 0.62, metalness: 0.2 }, { rotation: [0, BOARD.yaw, 0] }, { castShadow: true }),
    many(geo.box(BOARD.boardWidth + 0.16, 0.1, BOARD.boardThickness + 0.1), C.stoneDark, [-1, 1].map((side) => [
      BOARD.x,
      centerY + side * (BOARD.boardHeight / 2 + 0.03),
      BOARD.z,
    ] as PartVec3), { roughness: 0.8 }, { rotation: [0, BOARD.yaw, 0] }, { castShadow: true }),
    // 發光邊框：壓在螢幕外緣，夜間自發光。
    many(geo.box(0.08, BOARD.boardHeight * 0.92, 0.06), C.neon, neonVertical, { emissive: C.neon, emissiveIntensity: 1.5, toneMapped: false }, { rotation: [0, BOARD.yaw, 0] }),
    many(geo.box(BOARD.boardWidth * 0.92, 0.08, 0.06), C.neon, neonHorizontal, { emissive: C.neon, emissiveIntensity: 1.5, toneMapped: false }, { rotation: [0, BOARD.yaw, 0] }),
  ];
}

/**
 * 兩座商場主招牌的發光邊框：四道霓虹燈條沿著匾額外緣一圈。
 *
 * 燈條比牌面大一圈（各外擴 8cm），因此**不會**壓在文字面上，
 * 匾額本身就是那唯一一塊會發光的招牌（AQUA CITY 不再上下疊牌）。
 */
function mallSignLightBoxes(): PartGroup[] {
  return (['aquaCity', 'decks'] as const).flatMap((id) => {
    const sign = odaibaParkFacadeSignPose(id);
    const width = sign.width + 0.16;
    const height = sign.height + 0.16;
    const [x, y] = sign.position;
    const z = sign.faceZ - 0.012;
    return [
      one(geo.box(width, 0.06, 0.05), C.neon, [x, y + height / 2, z], { emissive: C.neon, emissiveIntensity: 1.1, toneMapped: false }),
      one(geo.box(width, 0.06, 0.05), C.neon, [x, y - height / 2, z], { emissive: C.neon, emissiveIntensity: 1.1, toneMapped: false }),
      one(geo.box(0.06, height, 0.05), C.neon, [x - width / 2, y, z], { emissive: C.neon, emissiveIntensity: 1.1, toneMapped: false }),
      one(geo.box(0.06, height, 0.05), C.neon, [x + width / 2, y, z], { emissive: C.neon, emissiveIntensity: 1.1, toneMapped: false }),
    ];
  });
}

/** 分區④的全部靜態造景片段。 */
export function odaibaParkSouthParts(): PartGroup[] {
  return [
    ...promenadeParts(),
    ...aquaCityParts(),
    ...decksParts(),
    ...digitalBoardParts(),
    ...mallSignLightBoxes(),
    // 二樓連接 Sky Walk 的戶外木甲板露台（遮陽傘、咖啡桌與三面木扶手）。
    ...odaibaParkMallTerraceParts(),
    // 商場立面細節（玻璃帷幕、雨庇、露台欄杆）與二樓雙開玻璃自動門。
    ...odaibaParkMallFacadeParts(),
    // 商場與綠樹斜坡後方的遠景地標：富士電視台本社大樓（雙塔＋球體展望室）。
    ...odaibaParkFujiTvParts(),
  ];
}

/**
 * 電子看板的文字牌面姿態（文字貼圖已外推 ≥0.02）。
 * `side = -1` 是背面：背面同樣貼一張歡迎畫面，從廣場或海濱大道看過去都不會是黑屏。
 */
export function odaibaParkDigitalBoardPose(side: 1 | -1 = 1) {
  const face = signFaceOffsets(BOARD.boardThickness);
  const yaw = side > 0 ? BOARD.yaw : BOARD.yaw + Math.PI;
  return {
    position: [
      BOARD.x + Math.sin(yaw) * face.textFace,
      GROUND_Y + BOARD.postHeight + BOARD.boardHeight / 2,
      BOARD.z + Math.cos(yaw) * face.textFace,
    ] as PartVec3,
    rotation: [0, yaw, 0] as PartVec3,
    width: BOARD.boardWidth * 0.94,
    height: BOARD.boardHeight * 0.72,
  };
}

/** 商場主招牌的姿態一律來自 `odaibaParkFacadeSigns`（AQUA CITY 掛門楣、DECKS 外推木格柵外）。 */
export { odaibaParkFacadeSignPose } from './odaibaParkFacadeSigns';
