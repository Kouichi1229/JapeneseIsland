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

/**
 * 沙盒各層地坪高度（公尺）。水平面一律拉開 ≥0.015，避免 Z-Fighting。
 * 下層海濱大道是 Y=0；靠海側親水木棧道微抬 4cm；上層露台與 Sky Walk 是 Y=2.2。
 * 沙灘從陸側 Y=0 平緩微降到水際線 Y=-0.04，沒有水泥斷層或懸空斜板。
 */
export const ODAIBA_PARK_SURFACE = {
  water: -0.08,
  beach: -0.04,
  ground: 0,
  deck: 0.04,
  pier: 0.16,
  terrace: 1,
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

/**
 * 海岸線、陸地鋪面與沙灘家具集中在 `odaibaParkCoastLayout`（純資料），
 * 這裡只做 re-export，呼叫端的匯入路徑與既有形狀完全不變。
 */
export {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_BACK,
  ODAIBA_PARK_BEACH_SEAM,
  ODAIBA_PARK_BEACH_SPOTS,
  ODAIBA_PARK_CITY_APRON,
  ODAIBA_PARK_FOAM,
  ODAIBA_PARK_LAND,
  ODAIBA_PARK_LAND_TOP_Y,
  ODAIBA_PARK_LOUNGER,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SOUTH_EDGE_Z,
} from './odaibaParkCoastLayout';

/** 玩家進入沙盒後的落點（西側親水木棧道）與返回台場主島的出口光圈。 */
export const ODAIBA_PARK_SPAWN = [-46.6, -10.3] as const;
export const ODAIBA_PARK_EXIT = { x: -50.6, z: -10.3, triggerRadius: 0.85, ringRadius: 0.66 } as const;

/** 分區①：靠海側親水木棧道（寬 1.8m、微抬 4cm，東側短斜坡銜接海濱大道）。 */
export const ODAIBA_PARK_DECK = {
  minX: -52,
  maxX: -30,
  minZ: -11.3,
  maxZ: -9.5,
  /** 東側下坡道：從 `maxX` 走到 `rampMaxX` 回到地面。 */
  rampMaxX: -29.4,
  railHeight: 0.62,
  plankDepth: 0.32,
} as const;

export { ODAIBA_PARK_SKYWALK, ODAIBA_PARK_WEST_GREEN } from './odaibaParkWestLayout';

/** 分區①：自由女神像與雙層花崗岩基座（穩固立於 Y=2.2 的觀景大露台前方，俯瞰東京灣）。 */
export const ODAIBA_PARK_LIBERTY = {
  x: -47.4,
  z: -1.8,
  rotation: 0.18,
  scale: 1.5,
  plinth: { lowerSize: 3, lowerHeight: 0.32, upperSize: 2.2, upperHeight: 0.28 },
} as const;

/**
 * 和風路燈：只放在下層海濱大道（z＝−5 一整排）。
 * 親水木棧道上的照明統一由 `ODAIBA_PARK_WEST_GREEN.waterfrontLamps` 的復古黑路燈負責，
 * 這裡不得再放第二組木柱路燈，否則兩種燈會疊在同一根柱子旁邊。
 */
export const ODAIBA_PARK_LAMPS: readonly (readonly [number, number])[] = [
  [-24, -5],
  [-6, -5],
  [10, -5],
  [30, -5],
  [46, -5],
  [-30, -5],
];

/**
 * 分區①：磯浜礁岩（天然灰黑礁石，[x, z, 半徑, 高度]）。
 * 金色沙灘西延之後，礁岩只點綴在沙灘西端與水際線的交界處，不再擋住整片沙面。
 */
export const ODAIBA_PARK_REEF: readonly (readonly [number, number, number, number])[] = [
  [-48.6, -12.3, 1.1, 0.78],
  [-46.2, -12.9, 0.85, 0.58],
  [-43.6, -13.5, 1, 0.66],
  [-41.2, -14.1, 0.7, 0.46],
];

/**
 * 分區①：入口導覽木牌（雙柱式，柱頂止於牌框下緣，立在下層海濱大道旁）。
 *
 * `yaw` 以 `Math.PI` 起算：牌面法線 = (sin yaw, cos yaw)，因此文字面正對
 * −Z（海濱大道與人行步道），而不是背對步道去朝著斜坡綠地。
 */
export const ODAIBA_PARK_SIGN = {
  x: -32.5,
  z: -5.2,
  yaw: Math.PI + 0.2,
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
  /**
   * 東側靠船面的「登船口缺口」：護欄在這裡讓開一道 2.2m 寬的豁口，
   * 玩家沿著防滑跳板走上停靠中的 HOTALUNA（不再三面圍死）。
   */
  boarding: { z: -27, width: 2.2 } as { z: number; width: number },
} as const;

/**
 * 分區②：停靠碼頭旁的東京灣水上巴士「HOTALUNA（ホタルナ）」。
 *
 * `x`／`z` 是泊位的中心：整艘船必須 100% 浮在深水區，不得壓到金色沙灘。
 * 尺寸放大 1.4 倍之後（東京灣大型觀光船比例），船身往東（深水側）與南（外海側）
 * 各微調 0.7m／0.8m：船殼離碼頭東側護欄還有 1.8m，船尾離沙灘水際線也還有 2.8m。
 * `hotaluna` 是流線型船體的相對比例：銀灰金屬船殼、深黑吃水線與嵌入式天藍玻璃
 * 穹頂天窗，全部由 `odaibaParkWaterBusParts` 依這組數字（再乘 `scale`）生成。
 */
export const ODAIBA_PARK_SEA_BUS = {
  x: -11.9,
  z: -27.8,
  length: 11.5,
  width: 3.4,
  hullHeight: 1.15,
  cabinHeight: 1.35,
  hotaluna: {
    /** 長、寬、高等比例放大倍率（`odaibaParkWaterBusParts` 唯一讀取來源）。 */
    scale: 1.4,
    /** 銀灰船殼的半寬、半高（半長＝`length / 2`）。 */
    hullBeam: 1.6,
    /** 船殼半高：壓低到甲板折線附近，玻璃穹頂客艙才會明顯拱出船頂。 */
    hullHalfHeight: 0.78,
    /** 深黑吃水線船底的半高（比船殼寬 3cm，只在水線附近露出黑色腰帶）。 */
    hullDraft: 0.72,
    /** 甲板緣（一體成型船殼的折線）相對水線的高度與船艛半寬。 */
    deckLift: 1.3,
    deckBeam: 1.46,
    /** 嵌入式玻璃穹頂天窗：半寬、半高、長度與往甲板下埋入的深度。 */
    domeBeam: 0.98,
    domeHalfHeight: 0.46,
    domeLength: 5.2,
    domeSink: 0.18,
  },
} as const;

/** 分區②：白牆藍頂候船室（海上バス待合所）。 */
export const ODAIBA_PARK_WAITING_ROOM = {
  x: -9,
  z: -0.4,
  width: 4.8,
  depth: 3.6,
  wallHeight: 2.6,
  roofHeight: 1.2,
  /** 立體窗框、雨庇與屋簷收邊的斷面尺寸。 */
  trim: { frame: 0.09, sill: 0.12, awningDepth: 0.62, eaveFascia: 0.14 },
} as const;

/**
 * 分區②：雙層管理事務所（2F 展望陽台＋迴廊外梯）。
 *
 * 南側（−Z）退到 Sky Walk 橋面 2.6m 之外；2F 陽台往東延伸出一塊樓梯平台，
 * 外梯由東側牆面爬升、每階 0.20m（≤0.22 的可行走上限），梯頂與陽台同高相接。
 * `stair` 的尺寸由 `odaibaParkOfficeStair` 換算成走面高度與碰撞箱。
 */
export const ODAIBA_PARK_OFFICE = {
  x: 3.4,
  z: -0.8,
  width: 5.2,
  depth: 4.4,
  floorHeight: 2.4,
  storeys: 2,
  roofHeight: 1.15,
  balconyDepth: 1.0,
  balconyRail: 0.75,
  /** 陽台往東多伸出的平台寬度（樓梯頭的平台）。 */
  balconyExtraEast: 0.9,
  stairWidth: 1.3,
  /** 外梯：12 階 × 0.37m 踏面；階緣止滑條比踏面高 0.04m（相鄰踏步不得在 Z 向交疊）。 */
  stair: { steps: 12, tread: 0.37, nosingThickness: 0.04 },
  trim: { frame: 0.09, sill: 0.12, awningDepth: 0.7, eaveFascia: 0.14 },
} as const;

/**
 * 分區②：船著場入口的雙柱導覽木牌（文字面正對海濱大道 −Z 方向）。
 *
 * 舊版立在白色弧形候船長廊走道正中央（x＝−20），牌面橫在通行軸線上，
 * 玩家一走進雨棚就被擋住視線。現在整座牌退到雨棚入口東側（x＝−17.2），
 * 走道中央 2.5m 的動線淨空區完全暢通（`odaibaParkCorridor` 守門）。
 */
export const ODAIBA_PARK_PIER_SIGN = {
  x: -17.2,
  z: -5.4,
  yaw: Math.PI + 0.1,
  postSpan: 1.7,
  postHeight: 1.35,
  postSize: 0.1,
  boardWidth: 2.1,
  boardHeight: 0.58,
  boardThickness: 0.06,
} as const;

/**
 * 分區③：おだいばビーチ的沙灘尺寸、沙灘後方的無縫草地多邊形與沙灘家具
 * 全部集中在 `odaibaParkCoastLayout`（上面已 re-export）。
 */

/** 分區③：艇庫（ボード保管庫）與沙灘上的「遊泳・釣り禁止」木牌。 */
export const ODAIBA_PARK_BOARD_SHED = {
  x: 16,
  z: -0.4,
  width: 4.4,
  depth: 3.2,
  wallHeight: 2.4,
  roofHeight: 1.1,
} as const;

/** 分區③：沙灘上的「遊泳・釣り禁止」木牌（立在沙面內陸側，文字面正對步道）。 */
export const ODAIBA_PARK_BEACH_SIGN = {
  x: 26,
  z: -10.6,
  yaw: 0.12,
  postSpan: 1.2,
  postHeight: 1.15,
  postSize: 0.08,
  boardWidth: 1.4,
  boardHeight: 0.66,
  boardThickness: 0.05,
} as const;

/** 分區②與分區④的水上巴士碼頭結構、二樓木甲板露台尺寸另放 `odaibaParkStructures`。 */
export {
  ODAIBA_PARK_CANOPY,
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_GANGWAY,
  ODAIBA_PARK_MALL_DOOR,
  ODAIBA_PARK_MALL_TERRACE,
  ODAIBA_PARK_PIER_CANOPY,
} from './odaibaParkStructures';
// 分區⑤（台場公園）的尺寸表獨立成 `odaibaParkFortLayout`，這裡只做轉出，
// 呼叫端仍可從 `odaibaParkLayout` 一次取得全場常數。
export { ODAIBA_PARK_BRIDGE, ODAIBA_PARK_FORT, ODAIBA_PARK_FORT_SIGN, ODAIBA_PARK_RELICS } from './odaibaParkFortLayout';

/**
 * 分區③：Marine House（マリンハウス）與面海的戶外木甲板。
 * `facade` 是正面立面由下往上的分層（落地玻璃 → 木百葉帶 → 白色匾額）。
 */
export const ODAIBA_PARK_MARINE_HOUSE = {
  x: 37,
  z: -0.5,
  width: 5.6,
  depth: 3.6,
  wallHeight: 2.9,
  roofHeight: 1.35,
  facade: {
    glassBottom: 0.14, glassTop: 2.05, louverTop: 2.24,
    glassInset: 0.03, mullions: 4, doorWidth: 1.24, doorHeight: 1.92,
  },
  deck: { minX: 33.4, maxX: 39.4, minZ: -4.7, maxZ: -2.3, y: 0.34 },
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

/**
 * 分區④：DECKS Tokyo Beach（デックス東京ビーチ）：木甲板風格商場立面。
 * `grille` 是外牆木格柵（直立木料／水平木板帶／轉角立柱）的斷面表；
 * 商場招牌必須掛在這些木料最外緣之前，否則會被木籠切開。
 */
export const ODAIBA_PARK_DECKS = {
  x: 34,
  z: 17,
  width: 12,
  depth: 5,
  height: 6.2,
  floors: 3,
  deckPlank: 0.34,
  grille: { fin: { offset: 0.05, depth: 0.1 }, plank: { offset: 0.06, depth: 0.14 }, column: { offset: 0.08, depth: 0.16 } },
} as const;

/** 分區④：公園主入口廣場與大型雙柱「お台場デジタル掲示板」。 */
export const ODAIBA_PARK_PLAZA = { x: -30, z: 8.5, width: 20, depth: 9 } as const;

export const ODAIBA_PARK_DIGITAL_BOARD = {
  x: -30,
  z: 11.6,
  yaw: 0.08,
  postSpan: 8,
  postHeight: 3.2,
  postSize: 0.24,
  boardWidth: 9,
  boardHeight: 2.6,
  boardThickness: 0.2,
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
  /** 台場公園高台上的碎石環形步道。 */
  gravel: '#A9A294',
  paper: '#FAF5EB',
  plaster: '#F5F3EE',
  roofBlue: '#3C6E8F',
  roofTile: '#26292E',
  grass: '#6F9860',
  grassDark: '#5B7A4E',
  sand: '#E4D2A4',
  sandWet: '#C9B68A',
  /** 沙灘內陸側壓邊沙台的顏色（比乾沙略深，看得出是鋪面下方的收邊）。 */
  sandShelf: '#DCC79A',
  water: '#4FB2CF',
  glass: '#77909C',
  bronze: '#4A5D52',
  lamp: '#FFB84D',
  concrete: '#D8D4CC',
  glassBlue: '#7FA8C4',
  teal: '#3E7C8C',
  /** 水上バス乗り場龍門架的水藍色（東京灣的招牌色）。 */
  skyBlue: '#3FA9CE',
  /** 南側城市柏油地基（商場後方到ゆりかもめ廊道以南）。 */
  cityApron: '#565B60',
  /** HOTALUNA（ホタルナ）水上巴士：銀白船體、天藍玻璃穹頂與深黑吃水線。 */
  hotaluna: {
    hull: '#E8EDF1',
    hullShadow: '#C3CCD4',
    dome: '#8FD3EE',
    waterline: '#1B2026',
    foam: '#F4FBFF',
    trim: '#2E6F8E',
  },
  /** 白色弧形頂棚的暖白。 */
  canopy: '#F7F5EF',
  screen: '#1C2530',
  neon: '#7FE3FF',
  sail: ['#E2554F', '#F0A13E', '#F2D24E', '#6FBF74', '#5B9BD5'],
} as const;

export { ODAIBA_PARK_SIGNS, ODAIBA_PARK_UI } from './odaibaParkSignage';
