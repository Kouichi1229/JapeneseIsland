/**
 * 御台場海濱公園＆台場公園實境沙盒的尺寸表（純資料，禁 React／three）。
 *
 * 對齊官方導覽地圖的四大分區，方位與真實相對位置一致（＋X 向東、＋Z 向陸側）：
 * ① 西側海濱木棧道與自由女神像展望台（含磯浜礁岩）
 * ② 中央碼頭區：海上巴士船著場、候船室、雙層管理事務所
 * ③ 東側灣岸：おだいばビーチ弧形沙灘、艇庫、Marine House
 * ④ 東北側六角星形半島：台場公園（第三台場跡）石垣土壘與四大史跡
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
  terrace: 1.05,
  plateau: 2.05,
} as const;

/** 可行走範圍外框（含外海留白）。 */
export const ODAIBA_PARK_BOUNDS = { minX: -27.5, maxX: 34.5, minZ: -24, maxZ: 7 } as const;

/** 岸線基準 Z（沙灘段以外都是直線岸壁）。 */
export const ODAIBA_PARK_SHORE_Z = -5;

/** 玩家進入沙盒後的落點（西側木棧道展望區）與返回台場主島的出口光圈。 */
export const ODAIBA_PARK_SPAWN = [-20.4, 0.35] as const;
export const ODAIBA_PARK_EXIT = { x: -24.6, z: 0.9, triggerRadius: 0.85, ringRadius: 0.66 } as const;

/** 分區①：西側海濱木棧道（抬高 0.45 的展望甲板，東側短斜坡銜接海濱步道）。 */
export const ODAIBA_PARK_DECK = {
  minX: -26,
  maxX: -14,
  minZ: -5,
  maxZ: 1.5,
  /** 東側下坡道：從 `maxX` 走到 `rampMaxX` 回到地面。 */
  rampMaxX: -13,
  railHeight: 0.55,
  plankDepth: 0.32,
} as const;

/** 分區①：自由女神像與雙層花崗岩基座（面向海灣，遠處是彩虹大橋剪影）。 */
export const ODAIBA_PARK_LIBERTY = {
  x: -22.8,
  z: -2.6,
  rotation: 0.18,
  scale: 1.5,
  plinth: { lowerSize: 2.7, lowerHeight: 0.3, upperSize: 2.0, upperHeight: 0.26 },
} as const;

/** 分區①：雙人木長椅（與石座保持 ≥0.4m 淨距）與和風路燈。 */
export const ODAIBA_PARK_BENCH = {
  x: -18.2,
  z: -0.7,
  width: 1.8,
  depth: 0.62,
  yaw: Math.PI,
} as const;

export const ODAIBA_PARK_LAMPS: readonly (readonly [number, number])[] = [
  [-25.2, -4.4],
  [-15.2, -4.4],
  [-25.2, 0.9],
  [-8.4, -3.2],
  [10.5, 2.2],
];

/** 分區①：磯浜礁岩（伸入海面的天然灰黑礁石，[x, z, 半徑, 高度]）。 */
export const ODAIBA_PARK_REEF: readonly (readonly [number, number, number, number])[] = [
  [-24.4, -6.1, 1.15, 0.85],
  [-21.6, -6.6, 0.9, 0.62],
  [-18.9, -6.0, 1.0, 0.72],
  [-16.4, -6.5, 0.72, 0.5],
  [-14.6, -5.9, 0.55, 0.4],
];

/** 分區①：入口導覽木牌（雙柱式，柱頂止於牌框下緣）。 */
export const ODAIBA_PARK_SIGN = {
  x: -15.2,
  z: 0.9,
  yaw: 0.2,
  postSpan: 1.5,
  postHeight: 1.25,
  postSize: 0.1,
  boardWidth: 1.9,
  boardHeight: 0.55,
  boardThickness: 0.06,
} as const;

/** 分區②：海上巴士船著場（木質棧橋碼頭＋防撞木樁＋安全護欄）。 */
export const ODAIBA_PARK_PIER = {
  minX: -7,
  maxX: -3,
  minZ: -16.2,
  maxZ: -5.2,
  ramp: { minX: -6.4, maxX: -3.6, minZ: -5.2, maxZ: -3.4 },
  railHeight: 0.62,
  pileRadius: 0.17,
  plankDepth: 0.34,
} as const;

/** 分區②：停靠碼頭旁的東京灣海上巴士（水上バス）。 */
export const ODAIBA_PARK_SEA_BUS = {
  x: -1.3,
  z: -11.6,
  length: 7.2,
  width: 2.4,
  hullHeight: 0.95,
  cabinHeight: 1.15,
} as const;

/** 分區②：白牆藍頂候船室（海上バス待合所）。 */
export const ODAIBA_PARK_WAITING_ROOM = {
  x: -1.6,
  z: 1.4,
  width: 4.2,
  depth: 3,
  wallHeight: 2.5,
  roofHeight: 1.15,
} as const;

/** 分區②：雙層管理事務所（2F 展望陽台＋外梯＋雙柱導覽木牌）。 */
export const ODAIBA_PARK_OFFICE = {
  x: 6.2,
  z: 2.6,
  width: 4.2,
  depth: 3.6,
  floorHeight: 2.4,
  storeys: 2,
  roofHeight: 1.1,
  balconyDepth: 0.9,
  balconyRail: 0.55,
  stairWidth: 1.1,
} as const;

/** 分區②：事務所前的雙柱導覽木牌。 */
export const ODAIBA_PARK_GUIDE_SIGN = {
  x: 6.2,
  z: 0.1,
  yaw: Math.PI,
  postSpan: 1.35,
  postHeight: 1.2,
  postSize: 0.09,
  boardWidth: 1.7,
  boardHeight: 0.5,
  boardThickness: 0.05,
} as const;

/** 分區③：おだいばビーチ（東半部內凹的弧形金色沙灘）。 */
export const ODAIBA_PARK_BEACH = {
  minX: 3,
  maxX: 21,
  /** 岸線往陸側內凹的最大深度（中央最深）。 */
  inset: 2.4,
  /** 沙灘縱深與上岸斜坡寬度。 */
  width: 4.2,
  rampWidth: 1.3,
  segments: 20,
} as const;

/** 分區③：艇庫（ボード保管庫）與沙灘上的「遊泳・釣り禁止」木牌。 */
export const ODAIBA_PARK_BOARD_SHED = {
  x: 7.4,
  z: 2.6,
  width: 3.6,
  depth: 2.6,
  wallHeight: 2.2,
  roofHeight: 1,
} as const;

export const ODAIBA_PARK_BEACH_SIGN = {
  x: 11.4,
  z: -1.6,
  yaw: 0.12,
  postSpan: 1.1,
  postHeight: 1.1,
  postSize: 0.08,
  boardWidth: 1.3,
  boardHeight: 0.62,
  boardThickness: 0.05,
} as const;

/** 分區③：Marine House（マリンハウス）與戶外木甲板。 */
export const ODAIBA_PARK_MARINE_HOUSE = {
  x: 17.6,
  z: 3.4,
  width: 5,
  depth: 3.4,
  wallHeight: 2.6,
  roofHeight: 1.2,
  deck: { minX: 15.2, maxX: 20, minZ: 1.3, maxZ: 2.4, y: 0.34 },
} as const;

/** 分區④：台場公園（第三台場跡）六角星形半島。 */
export const ODAIBA_PARK_FORT = {
  center: [25.5, -14.5] as const,
  /** 石垣外緣（六角形外接圓半徑）與石垣頂面半徑。 */
  wallRadius: 7.4,
  terraceRadius: 7,
  /** 草坡土壘頂面半徑與高台高度。 */
  plateauRadius: 5.4,
  plateauY: 2.05,
  rotation: Math.PI / 6,
  /** 石階：從石垣頂面（terraceRadius）走到高台邊緣（plateauRadius）。 */
  stair: { width: 1.9, steps: 6 },
} as const;

/** 分區④：連接沙灘東端的海堤步道與跨海陸橋（走上石垣土壘高台）。 */
export const ODAIBA_PARK_BRIDGE = {
  from: [22.6, -4.6] as const,
  to: [25.5, -7.3] as const,
  width: 2.2,
  railHeight: 0.55,
} as const;

/** 分區④：四大歷史遺跡造景（全部落在高台平面內）。 */
export const ODAIBA_PARK_RELICS = {
  cannon: { x: 24.6, z: -17.8, width: 2.2, depth: 1.6, yaw: 0.1 },
  magazine: { x: 22.3, z: -14.2, width: 2.8, depth: 2.2, yaw: -0.06 },
  jinya: { x: 28.4, z: -13.4, width: 3, depth: 2.4, yaw: 0.04 },
  kamado: { x: 27.4, z: -17.4, width: 1.4, depth: 1.2, yaw: 0.2 },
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
    fort: { zh: '④ 台場公園（第三台場跡）', en: '④ Daiba Park (Third Battery)' },
  },
  enter: { zh: '進入御台場公園', en: 'Enter Odaiba Marine Park' },
} as const;
