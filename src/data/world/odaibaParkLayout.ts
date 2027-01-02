/**
 * 御台場海濱公園＆台場公園實境沙盒的尺寸表（純資料，禁 React／three）。
 *
 * 第一波施工單：整張沙盒地圖擴大為重整前的 3.5 倍（62×31 → 120×60），
 * 五大探險分區沿著真實相對位置拉開距離，中間留出寬闊的步行大道、沙灘與廣場
 * （＋X 向東、＋Z 向陸側、−Z 向海）：
 * ① 西側海濱：自由女神像展望台木棧道廣場與磯浜礁岩
 * ② 中央海灣：船著場長棧橋、海上巴士、候船室與雙層管理事務所
 * ③ 中北岸：おだいばビーチ弧形金沙灘、艇庫與 Marine House
 * ④ 南側商業海濱步道：AQUA CITY ODAIBA、DECKS Tokyo Beach 與公園主入口電子看板
 * ⑤ 東北側突出半島：台場公園（第三台場跡）六角星形石垣土壘與四大史跡
 *
 * 玩家一律用「沙盒本地座標」行走；地表高度由 `odaibaParkTerrain` 依本表算出。
 */

/** 沙盒各層地坪高度（公尺）。水平面一律拉開 ≥0.015，避免 Z-Fighting。 */
export const ODAIBA_PARK_SURFACE = {
  ground: 0.3,
  water: 0.02,
  beach: 0.1,
  deck: 0.45,
  pier: 0.78,
  terrace: 1.15,
  plateau: 2.35,
} as const;

/** 可行走範圍外框（含外海留白）：120 × 60 = 7,200 平方公尺。 */
export const ODAIBA_PARK_BOUNDS = { minX: -54, maxX: 66, minZ: -40, maxZ: 20 } as const;

/** 重整前的沙盒面積（62 × 31）與本波要求的 3.5 倍門檻，供守門測試比對。 */
export const ODAIBA_PARK_BASE_AREA = 62 * 31;
export const ODAIBA_PARK_EXPANSION_TARGET = 3.5;
export const ODAIBA_PARK_AREA =
  (ODAIBA_PARK_BOUNDS.maxX - ODAIBA_PARK_BOUNDS.minX)
  * (ODAIBA_PARK_BOUNDS.maxZ - ODAIBA_PARK_BOUNDS.minZ);

/** 岸線基準 Z（沙灘段以外都是直線岸壁）。 */
export const ODAIBA_PARK_SHORE_Z = -10;

/** 玩家進入沙盒後的落點（西側木棧道展望區）與返回台場主島的出口光圈。 */
export const ODAIBA_PARK_SPAWN = [-45.6, -2.2] as const;
export const ODAIBA_PARK_EXIT = { x: -48.4, z: 0.4, triggerRadius: 0.85, ringRadius: 0.66 } as const;

/** 陸地鋪面（[minX, maxX, minZ, maxZ]）：沙灘段後方的草地另由 `OdaibaParkGround` 逐段補滿。 */
export const ODAIBA_PARK_LAND: readonly (readonly [number, number, number, number])[] = [
  [-62, 8, -10, 22],
  [44, 68, -10, 22],
];

/** 分區①：西側海濱木棧道廣場（抬高 0.45 的展望甲板，東側短斜坡銜接海濱大道）。 */
export const ODAIBA_PARK_DECK = {
  minX: -50,
  maxX: -34,
  minZ: -10,
  maxZ: 2,
  /** 東側下坡道：從 `maxX` 走到 `rampMaxX` 回到地面。 */
  rampMaxX: -32.4,
  railHeight: 0.55,
  plankDepth: 0.32,
} as const;

/** 分區①：自由女神像與雙層花崗岩基座（面向海灣，遠處是彩虹大橋剪影）。 */
export const ODAIBA_PARK_LIBERTY = {
  x: -43.5,
  z: -6.4,
  rotation: 0.18,
  scale: 1.5,
  plinth: { lowerSize: 3, lowerHeight: 0.32, upperSize: 2.2, upperHeight: 0.28 },
} as const;

/** 分區①：雙人木長椅（與石座保持 ≥0.5m 淨距）與和風路燈。 */
export const ODAIBA_PARK_BENCH = {
  x: -38.6,
  z: -3.4,
  width: 1.9,
  depth: 0.64,
  yaw: Math.PI,
} as const;

export const ODAIBA_PARK_LAMPS: readonly (readonly [number, number])[] = [
  [-49.2, -9.2],
  [-35.2, -9.2],
  [-49.2, 1.2],
  [-35.2, 1.2],
  [-24, -6.4],
  [-6, -6.4],
  [10, 1.4],
  [30, 1.4],
  [46, -9],
  [-30, 8.4],
  [8, 12.6],
];

/** 分區①：甲板北側的花崗岩花台（[x, z]），尺寸見 `ODAIBA_PARK_PLANTER_SIZE`。 */
export const ODAIBA_PARK_PLANTERS: readonly (readonly [number, number])[] = [
  [-48, -8.9],
  [-46.2, -8.9],
  [-39.2, -8.9],
  [-37.4, -8.9],
];

export const ODAIBA_PARK_PLANTER_SIZE = { width: 1.6, depth: 0.9 } as const;

/** 分區①：磯浜礁岩（伸入海面的天然灰黑礁石，[x, z, 半徑, 高度]）。 */
export const ODAIBA_PARK_REEF: readonly (readonly [number, number, number, number])[] = [
  [-47.2, -10.9, 1.3, 0.9],
  [-43.5, -11.5, 1, 0.66],
  [-40, -10.9, 1.1, 0.78],
  [-36.4, -11.6, 0.85, 0.55],
  [-34.6, -10.9, 0.6, 0.42],
];

/** 分區①：入口導覽木牌（雙柱式，柱頂止於牌框下緣）。 */
export const ODAIBA_PARK_SIGN = {
  x: -35.2,
  z: 1,
  yaw: 0.2,
  postSpan: 1.6,
  postHeight: 1.3,
  postSize: 0.1,
  boardWidth: 2,
  boardHeight: 0.58,
  boardThickness: 0.06,
} as const;

/** 分區②：海上巴士船著場（加長木質棧橋碼頭＋防撞木樁＋安全護欄）。 */
export const ODAIBA_PARK_PIER = {
  minX: -24,
  maxX: -16,
  minZ: -32,
  maxZ: -10.4,
  ramp: { minX: -23, maxX: -17, minZ: -10.4, maxZ: -7.6 },
  railHeight: 0.62,
  pileRadius: 0.17,
  plankDepth: 0.34,
} as const;

/** 分區②：停靠碼頭旁的東京灣海上巴士（水上バス）。 */
export const ODAIBA_PARK_SEA_BUS = {
  x: -13.6,
  z: -22,
  length: 11.5,
  width: 3.4,
  hullHeight: 1.15,
  cabinHeight: 1.35,
} as const;

/** 分區②：白牆藍頂候船室（海上バス待合所）。 */
export const ODAIBA_PARK_WAITING_ROOM = {
  x: -9,
  z: 3.4,
  width: 4.8,
  depth: 3.6,
  wallHeight: 2.6,
  roofHeight: 1.2,
} as const;

/** 分區②：雙層管理事務所（2F 展望陽台＋外梯＋雙柱導覽木牌）。 */
export const ODAIBA_PARK_OFFICE = {
  x: 3.4,
  z: 4.6,
  width: 5.2,
  depth: 4.4,
  floorHeight: 2.4,
  storeys: 2,
  roofHeight: 1.15,
  balconyDepth: 0.9,
  balconyRail: 0.55,
  stairWidth: 1.1,
} as const;

/** 分區②：事務所前的雙柱導覽木牌。 */
export const ODAIBA_PARK_GUIDE_SIGN = {
  x: 3.4,
  z: 0.4,
  yaw: Math.PI,
  postSpan: 1.5,
  postHeight: 1.25,
  postSize: 0.09,
  boardWidth: 1.9,
  boardHeight: 0.54,
  boardThickness: 0.05,
} as const;

/** 分區②：船著場入口的雙柱導覽木牌（面對海濱大道）。 */
export const ODAIBA_PARK_PIER_SIGN = {
  x: -20,
  z: -6.2,
  yaw: 0,
  postSpan: 1.7,
  postHeight: 1.35,
  postSize: 0.1,
  boardWidth: 2.1,
  boardHeight: 0.58,
  boardThickness: 0.06,
} as const;

/** 分區③：おだいばビーチ（東半部內凹的長弧形金沙灘）。 */
export const ODAIBA_PARK_BEACH = {
  minX: 8,
  maxX: 44,
  /** 岸線往陸側內凹的最大深度（中央最深）。 */
  inset: 5,
  /** 沙灘縱深與上岸斜坡寬度。 */
  width: 7.5,
  rampWidth: 2,
  segments: 26,
} as const;

/** 分區③：艇庫（ボード保管庫）與沙灘上的「遊泳・釣り禁止」木牌。 */
export const ODAIBA_PARK_BOARD_SHED = {
  x: 16,
  z: 9,
  width: 4.4,
  depth: 3.2,
  wallHeight: 2.4,
  roofHeight: 1.1,
} as const;

export const ODAIBA_PARK_BEACH_SIGN = {
  x: 26,
  z: -1.4,
  yaw: 0.12,
  postSpan: 1.2,
  postHeight: 1.15,
  postSize: 0.08,
  boardWidth: 1.4,
  boardHeight: 0.66,
  boardThickness: 0.05,
} as const;

/** 分區③：Marine House（マリンハウス）與戶外木甲板。 */
export const ODAIBA_PARK_MARINE_HOUSE = {
  x: 37,
  z: 10.5,
  width: 5.6,
  depth: 4,
  wallHeight: 2.9,
  roofHeight: 1.35,
  deck: { minX: 33, maxX: 40.5, minZ: 6.6, maxZ: 8.4, y: 0.34 },
} as const;

/** 分區④：南側商業海濱步道（寬闊海濱大道，預留第二章劇本舞台）。 */
export const ODAIBA_PARK_PROMENADE = { minZ: 11, boulevardZ: 15.6, depth: 5 } as const;

/** 分區④：AQUA CITY ODAIBA（アクアシティお台場）：大型現代海濱商場＋頂樓觀景平台。 */
export const ODAIBA_PARK_AQUA_CITY = {
  x: 14,
  z: 16.6,
  width: 13,
  depth: 5.4,
  height: 8.4,
  floors: 4,
  glassInset: 0.12,
  /** 頂樓觀景平台：後續第二章的視角對齊舞台。 */
  deck: { railHeight: 1.05, y: 8.4 },
} as const;

/** 分區④：DECKS Tokyo Beach（デックス東京ビーチ）：木甲板風格商場立面。 */
export const ODAIBA_PARK_DECKS = {
  x: 34,
  z: 17,
  width: 12,
  depth: 5,
  height: 6.2,
  floors: 3,
  deckPlank: 0.34,
} as const;

/** 分區④：公園主入口廣場與大型雙柱「お台場デジタル掲示板」。 */
export const ODAIBA_PARK_PLAZA = { x: -30, z: 8.5, width: 20, depth: 9 } as const;

export const ODAIBA_PARK_DIGITAL_BOARD = {
  x: -30,
  z: 11.6,
  yaw: 0.08,
  postSpan: 5,
  postHeight: 3.6,
  postSize: 0.22,
  boardWidth: 6.4,
  boardHeight: 2.4,
  boardThickness: 0.16,
} as const;

/** 分區⑤：台場公園（第三台場跡）大型六角星形石垣土壘半島。 */
export const ODAIBA_PARK_FORT = {
  center: [52, -30] as const,
  /** 石垣外緣（六角形外接圓半徑）與石垣頂面半徑。 */
  wallRadius: 10,
  terraceRadius: 9.5,
  /** 草坡土壘頂面半徑與高台高度。 */
  plateauRadius: 7.8,
  plateauY: 2.35,
  rotation: Math.PI / 6,
  /** 連續石階：從石垣頂面（terraceRadius）走到高台邊緣（plateauRadius）。 */
  stair: { width: 2.4, steps: 8 },
} as const;

/** 分區⑤：連接東側海堤步道與石垣陸橋（走上土壘高台）。 */
export const ODAIBA_PARK_BRIDGE = {
  from: [52, -9] as const,
  to: [52, -20.4] as const,
  width: 2.6,
  railHeight: 0.55,
} as const;

/** 分區⑤：台場公園入口的雙柱史跡導覽牌（陸橋橋頭、面向海濱大道）。 */
export const ODAIBA_PARK_FORT_SIGN = {
  x: 48.4,
  z: -8.4,
  yaw: -Math.PI / 2 + 0.12,
  postSpan: 1.8,
  postHeight: 1.4,
  postSize: 0.1,
  boardWidth: 2.2,
  boardHeight: 0.6,
  boardThickness: 0.06,
} as const;

/** 分區⑤：四大歷史遺跡造景（全部落在高台平面內）。 */
export const ODAIBA_PARK_RELICS = {
  cannon: { x: 51, z: -33.6, width: 2.6, depth: 1.9, yaw: 0.1 },
  magazine: { x: 48.4, z: -27.6, width: 3.2, depth: 2.5, yaw: -0.06 },
  jinya: { x: 55.6, z: -27.4, width: 3.4, depth: 2.6, yaw: 0.04 },
  kamado: { x: 54.4, z: -33, width: 1.7, depth: 1.5, yaw: 0.2 },
} as const;

/** 和風低飽和色票（沿用 `specs/3D_MODELING_GUIDELINES.md` 第四節）。 */
export const ODAIBA_PARK_COLORS = {
  wood: '#9C7448',
  woodDark: '#6F5232',
  woodLight: '#C4955C',
  plankA: '#D3A267',
  plankB: '#C4955C',
  stone: '#7A7D80',
  stoneLight: '#9A9D9F',
  stoneDark: '#5E6164',
  granite: '#B9B3A4',
  graniteLight: '#CFC9BA',
  paper: '#FAF5EB',
  plaster: '#F5F3EE',
  roofBlue: '#3C6E8F',
  roofTile: '#26292E',
  grass: '#6F9860',
  grassDark: '#5B7A4E',
  sand: '#E4D2A4',
  sandWet: '#C9B68A',
  water: '#4FB2CF',
  glass: '#77909C',
  bronze: '#4A5D52',
  lamp: '#FFB84D',
  concrete: '#D8D4CC',
  glassBlue: '#7FA8C4',
  teal: '#3E7C8C',
  screen: '#1C2530',
  neon: '#7FE3FF',
  sail: ['#E2554F', '#F0A13E', '#F2D24E', '#6FBF74', '#5B9BD5'],
} as const;

/** 牌面文字：日文設計字樣固定顯示，中文／英文隨語系切換。 */
export const ODAIBA_PARK_SIGNS = {
  park: { ja: 'お台場海浜公園', zh: '御台場海濱公園', en: 'Odaiba Marine Park' },
  pier: { ja: 'お台場海浜公園船着場', zh: '御台場海濱公園船著場', en: 'Odaiba Marine Park Pier' },
  waitingRoom: { ja: '海上バス待合所', zh: '海上巴士候船室', en: 'Water Bus Waiting Room' },
  office: { ja: '管理事務所', zh: '御台場海濱公園管理事務所', en: 'Park Management Office' },
  beach: { ja: '遊泳・釣り禁止', zh: '禁止游泳與釣魚', en: 'No Swimming or Fishing' },
  boardShed: { ja: 'ボード保管庫', zh: '艇庫', en: 'Board Storage' },
  marineHouse: { ja: 'マリンハウス', zh: 'Marine House', en: 'Marine House' },
  aquaCity: { ja: 'アクアシティお台場', zh: 'AQUA CITY ODAIBA', en: 'AQUA CITY ODAIBA' },
  decks: { ja: 'デックス東京ビーチ', zh: 'DECKS Tokyo Beach', en: 'DECKS Tokyo Beach' },
  digitalBoard: { ja: 'お台場デジタル掲示板', zh: '台場電子看板', en: 'Odaiba Digital Board' },
  fort: { ja: '台場公園（第三台場跡）', zh: '台場公園（第三台場跡）', en: 'Daiba Park (Third Battery)' },
  cannon: { ja: '砲台跡', zh: '砲台跡', en: 'Cannon Battery Site' },
  magazine: { ja: '火薬庫跡', zh: '火薬庫跡', en: 'Powder Magazine Site' },
  jinya: { ja: '陣屋跡', zh: '陣屋跡', en: 'Guard House Site' },
  kamado: { ja: 'かまど跡', zh: 'かまど跡', en: 'Hearth Site' },
  liberty: { ja: '自由の女神像', zh: '自由女神像', en: 'Statue of Liberty' },
} as const;

/** 沙盒 HUD 文案（繁中與英文同步維護）。 */
export const ODAIBA_PARK_UI = {
  title: { zh: '御台場海濱公園＆台場公園', en: 'Odaiba Marine Park & Daiba Park' },
  subtitle: { zh: '東京・台場　海濱實境漫遊', en: 'Tokyo Odaiba waterfront walk' },
  exit: { zh: '返回台場主島', en: 'Back to Odaiba' },
  hint: { zh: 'WASD／方向鍵移動，點擊地面自動走過去', en: 'WASD / arrow keys to walk, click the ground to walk there' },
  loading: { zh: '御台場海濱公園載入中…', en: 'Loading Odaiba Marine Park…' },
  loadingHint: { zh: '正在鋪設木棧道、沙灘與台場公園石垣', en: 'Laying the boardwalk, beach and the stone walls of Daiba Park' },
  districts: {
    west: { zh: '① 海濱木棧道・自由女神像', en: '① Seaside boardwalk & Liberty' },
    pier: { zh: '② 中央碼頭・船著場', en: '② Central pier' },
    beach: { zh: '③ おだいばビーチ・Marine House', en: '③ Odaiba Beach & Marine House' },
    south: { zh: '④ 南側海濱大道・AQUA CITY', en: '④ Seaside promenade & AQUA CITY' },
    fort: { zh: '⑤ 台場公園（第三台場跡）', en: '⑤ Daiba Park (Third Battery)' },
  },
  enter: { zh: '進入御台場公園', en: 'Enter Odaiba Marine Park' },
} as const;
