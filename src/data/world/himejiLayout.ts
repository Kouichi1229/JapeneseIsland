/**
 * 兵庫縣・姬路（動詞鍛造島）的護城河、朱紅木橋與好古園佈局（純資料）。
 *
 * 座標一律是「島台本地座標」：島台草地 Y = `HIMEJI_LAWN_Y`（與
 * `ISLAND_SURFACE_Y` 同高），護城河繞著姬路城石垣基座，
 * 正面（+Z，入口廣場方向）架一座朱紅木橋，好古園的局部座標原點在
 * `KOKO_GARDEN_ORIGIN`（＝打卡點 `verb-spot-2` 的 offset）。
 *
 * 姬路城整組（石垣 ＋ 護城河 ＋ 木橋）以 `HIMEJI_CASTLE_CENTER` 為圓心，
 * 刻意壓在島的後半段：正面因此留出開闊的入口廣場，橋頭不會直接頂到出生點。
 * 3D 幾何、步行碰撞與守門測試共用這一份資料，元件內不得硬寫尺寸。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

/** 島台草地高度（＝`components/world/islandLayout` 的 `ISLAND_SURFACE_Y`）。 */
export const HIMEJI_LAWN_Y = 0.56;

/** 石垣平台（＝橋面內端）比草地高 0.4m，木橋就是這段高差之間的緩坡。 */
export const HIMEJI_PLATFORM_RISE = 0.4;

/**
 * 姬路城整組在島上的圓心（島台本地座標）。
 * 往 -Z 後移 2m：原本擠在島心的大天守退到後半段，正面廣場從 0.9m 拓寬到近 3m。
 */
export const HIMEJI_CASTLE_CENTER: readonly [number, number] = [0, -2];

/** 護城河：繞著中央石垣基座的一圈水帶。 */
export const HIMEJI_MOAT = {
  /** 水帶內緣（＝石垣基座外皮半徑，水面直接拍在石垣上）。 */
  innerRadius: 3.2,
  /** 水帶外緣（石砌河岸內側）。 */
  outerRadius: 4.4,
  waterY: 0.6,
  /** 清澈水波平面（施工單指定色）。 */
  waterColor: '#5BA4B5',
  rippleColor: '#BFE8EF',
  /** 水面漣漪圈的半徑（落在石垣外皮與石堤之間）。 */
  rippleRadii: [3.55, 4.05] as ReadonlyArray<number>,
  /** 石砌河岸：一圈低矮石堤，頂端高於水面，玩家撞上去就停住。 */
  bankRadius: 4.62,
  bankHalfDepth: 0.16,
  bankHeight: 0.3,
  bankTopY: 0.74,
  bankSegments: 28,
  bankColor: '#9E978A',
  bankCapColor: '#B3AA99',
  bottomColor: '#6E7B7A',
} as const;

/** 姬路城的和風石垣基座：上窄下寬的斜牆（扇坡石垣），城郭坐在上面。 */
export const HIMEJI_CASTLE_BASE = {
  radiusTop: 2.8,
  radiusBottom: 3.1,
  /** 埋進草地 0.2m：石垣底緣深嵌地面，任何角度都不會看到基座與草地的接縫。 */
  bottomY: HIMEJI_LAWN_Y - 0.2,
  topY: HIMEJI_LAWN_Y + HIMEJI_PLATFORM_RISE,
  capRadius: 2.92,
  capHeight: 0.05,
  capColor: '#8E9194',
  /** 青灰花崗岩石垣（施工單指定色）。 */
  wallColor: '#7A7D80',
  wallDarkColor: '#6A6D70',
  /** 石垣上的斜角帶（築石層）。 */
  bandCount: 3,
} as const;

/**
 * 正面護城河的朱紅木橋。
 *
 * 走面設計成「兩端都平滑」的緩坡：`rampOuterZ` 一端貼齊草地（高度 0），
 * `rampInnerZ` 一端升到石垣平台頂（`HIMEJI_PLATFORM_RISE`），
 * 兩端斜率都收斂成 0，所以來回走都不會有落差。
 * `walkInnerZ` 刻意壓進石垣平台內（< 平台可站半徑），
 * 橋面走廊與平台走面重疊，橋頭不會留下一條走不過去的夾縫。
 */
export const HIMEJI_BRIDGE = {
  /** 橋面淨寬的兩側半距。 */
  halfWidth: 0.85,
  /** 橋板最內側（壓在石垣平台邊緣上）。 */
  deckInnerZ: 2.55,
  /** 走面走廊最內側：與平台走面重疊近 1m，任何角度都走得回去。 */
  walkInnerZ: 1.68,
  /** 橋面靠外圍草地的一端。 */
  outerZ: 5.6,
  /** 由草地爬升到平台頂的緩坡區間（z 由大到小）。 */
  rampOuterZ: 5.6,
  rampInnerZ: 4.4,
  rise: HIMEJI_PLATFORM_RISE,
  deckY: HIMEJI_LAWN_Y + HIMEJI_PLATFORM_RISE,
  plankCount: 14,
  postCount: 4,
  railHeight: 0.5,
  railThickness: 0.07,
  railSegments: 6,
  postThickness: 0.09,
  /** 橋墩的 z 位置（立在護城河水裡）。 */
  pierZ: [3.5, 4.15] as ReadonlyArray<number>,
  /** 朱紅橋身（施工單指定色系）。 */
  color: '#C3452F',
  colorDark: '#8C3327',
  deckColor: '#B34A32',
  deckColorAlt: '#C9583C',
  pierColor: '#8E9194',
} as const;

/** 好古園：池泉迴遊庭園的局部座標原點（＝`verb-spot-2` 的 offset）。 */
export const KOKO_GARDEN_ORIGIN: readonly [number, number] = [-6, 4.35];

/** 枯山水白砂、曲水錦鯉池與踏腳汀步石。 */
export const KOKO_GARDEN_POND = {
  /** 不規則曲水：數個互相咬合的圓形水窪。 */
  lumps: [
    { x: -0.15, z: 0.55, radius: 0.8 },
    { x: 0.6, z: 0.2, radius: 0.58 },
    { x: 0.15, z: -0.15, radius: 0.48 },
    { x: -0.7, z: 0.05, radius: 0.4 },
  ] as ReadonlyArray<{ x: number; z: number; radius: number }>,
  waterY: 0.075,
  waterColor: '#5BA4B5',
  deepColor: '#3E8C9C',
  /** 鯉魚：紅白錦鯉的游姿（位置＋朝向＋體色），只露出背部一線。 */
  koi: [
    { x: -0.25, z: 0.6, yaw: 0.6, color: '#E8663A' },
    { x: 0.45, z: 0.32, yaw: -1.2, color: '#F7F2E8' },
    { x: 0.2, z: -0.28, yaw: 2.1, color: '#E0533F' },
    { x: -0.62, z: -0.02, yaw: 0.2, color: '#F2A07A' },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number; color: string }>,
  /** 踏腳汀步石（飛び石）：橫跨池面較窄的一段。 */
  steppingStones: [
    { x: 1.42, z: 0.72, yaw: 0.2 },
    { x: 1.02, z: 0.42, yaw: -0.4 },
    { x: 0.68, z: 0.06, yaw: 0.35 },
    { x: 0.34, z: -0.32, yaw: -0.2 },
    { x: 0.14, z: -0.42, yaw: 0.5 },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number }>,
  /**
   * 跨越曲水窄段的弧形切石橋：九段切石沿正弦弧線排成拱形，
   * 兩端各壓一座貼地石橋墩（沒有細木柱、沒有木欄杆）。
   */
  stoneArchBridge: {
    x: 0.15,
    z: 0.32,
    halfLength: 0.72,
    halfWidth: 0.18,
    riseY: 0.22,
    yaw: 0,
    /** 橋面切石段數：段數越多，弧線越平順。 */
    segments: 9,
    /** 橋面切石厚度。 */
    deckThickness: 0.09,
    deckColor: '#C9C1B2',
    deckColorAlt: '#BDB4A4',
    kerbColor: '#9E978A',
    pierColor: '#A9A292',
  } as const,
} as const;

/**
 * 和風茶室數寄屋（御屋敷の庭意象）：全部貼地，屋頂前後兩端都是實心山牆。
 *
 * 尺寸一律由「由下往上」五層公式推導（見 `specs/3D_MODELING_GUIDELINES.md`）：
 * 地基 → 白漆喰牆體 → 緣側立柱與桁條 → 封閉山牆屋頂。
 * 立柱、礎石與桁條的實際座標由 `features/world/engine/kokoTeaHouseGrid` 計算，
 * 3D 幾何與守門測試共用同一份結果，元件內不得硬寫柱子位置。
 */
export const KOKO_TEA_HOUSE = {
  x: -0.85,
  z: -1.85,
  yaw: 0.06,
  width: 1.4,
  depth: 1.1,
  /** 緣側（正面外推的木板）寬度。 */
  engawa: 0.5,
  /** 柱心到白牆面的走道淨距（施工單要求 ≥ 0.4，柱面再退半根柱寬）。 */
  walkway: 0.46,
  deckHeight: 0.1,
  wallHeight: 0.68,
  /** 白漆喰牆體厚度。 */
  wallThickness: 0.1,
  roofHeight: 0.46,
  /** 屋瓦斜板的水平飛簷。 */
  eave: 0.14,
  eaveZ: 0.12,
  /** 屋頂（含飛簷）的外徑與中心偏移：正面飛簷壓在緣側立柱上方。 */
  roofWidth: 2.3,
  roofDepth: 1.96,
  roofOffsetZ: 0.275,
  /** 緣側木地板的外徑與中心偏移：後緣貼齊白牆背面，正面外推 0.5。 */
  deckWidth: 1.7,
  deckDepth: 1.65,
  deckOffsetZ: 0.275,
  /** 緣側立柱：正面等距排列，兩側各一根收在屋簷下。 */
  postSize: 0.07,
  frontPostCount: 4,
  /** 兩側立柱的 z 位置（屋身中段，撐住側面飛簷桁條）。 */
  sidePostZ: 0.25,
  /** 礎石（圓盤）：每根柱子腳下各一顆，貼在緣側木板上。 */
  footingRadius: 0.09,
  footingHeight: 0.05,
  /** 黑瓦屋頂與白色灰泥牆。 */
  roofColor: '#2B3036',
  roofRidgeColor: '#1B1E22',
  /** 實心深焦茶木造三角形山牆與橫樑。 */
  gableColor: '#3B2820',
  beamColor: '#3B2820',
  /** 亮白色灰泥飾邊（白漆喰目地）。 */
  trimColor: '#F5F3EE',
  wallColor: '#F1E9D9',
  woodColor: '#8A5F3C',
  woodDarkColor: '#5A3E28',
  tatamiColor: '#D8C89A',
  latticeColor: '#3B2820',
  /** 障子拉門：米白色和紙與深木色格柵。 */
  shojiPaperColor: '#FAF5EB',
  shojiLatticeColor: '#5A3E28',
  shojiPanelCount: 3,
  /** 緣側坐榻：深木色坐板與紅殼色座布團。 */
  benchColor: '#4A3222',
  benchCushionColor: '#7A3226',
  benchSeatHeight: 0.2,
  benchDepth: 0.24,
  latticeCount: 4,
} as const;

/**
 * 庭園圍牆（築地塀）：後方、左右各一道，牆頂壓黑瓦。
 *
 * 三段牆一律退到茶室屋簷之外（屋簷外徑 x −2.10、z −2.18），
 * 茶室的木梁、桁條與緣側木板因此不可能穿出白牆。
 */
export const KOKO_GARDEN_WALL = {
  height: 0.56,
  thickness: 0.12,
  capColor: '#3F4A44',
  wallColor: '#E4DCCB',
  sections: [
    { x: 0, z: -2.85, length: 3.4, yaw: 0 },
    { x: -2.35, z: -1.35, length: 2.8, yaw: Math.PI / 2 },
    { x: 2.25, z: -1.45, length: 2.5, yaw: Math.PI / 2 },
  ] as ReadonlyArray<{ x: number; z: number; length: number; yaw: number }>,
} as const;

/**
 * 江戶池泉回遊庭園的點景：竹製添水（鹿威し）、石水鉢、六角笠石燈籠與
 * 修剪圓潤的低矮杜鵑花叢。全部貼地，並與茶室、圍牆、池水保持排他淨距。
 */
export const KOKO_GARDEN_DETAILS = {
  /** 竹製添水：兩根竹支柱、一根蹺蹺板竹筒與一顆敲石。 */
  shishiOdoshi: {
    x: -1.75,
    z: 0.9,
    yaw: 0.5,
    supportHeight: 0.44,
    supportRadius: 0.03,
    supportSpan: 0.22,
    tubeLength: 0.62,
    tubeRadius: 0.05,
    tubeTilt: 0.3,
    strikeRadius: 0.13,
    strikeHeight: 0.13,
    spoutHeight: 0.52,
    color: '#8FA85E',
    colorDark: '#6E8547',
  },
  /** 石水鉢（蹲踞）：圓石盆、水面、竹柄水杓與三顆踏石。 */
  waterBasin: {
    x: -1.45,
    z: 1.5,
    radius: 0.2,
    height: 0.26,
    color: '#9E978A',
    colorDark: '#8D887E',
    waterColor: '#7FB6C4',
    ladleColor: '#C7A86B',
  },
  /** 六角笠石燈籠：六角火袋與六角笠，夜裡透出暖光。 */
  hexLantern: {
    x: -0.75,
    z: 1.55,
    scale: 0.95,
    color: '#8D887E',
    colorDark: '#7A756C',
    lightColor: '#FFE2A1',
  },
  /** 修剪圓潤的低矮杜鵑花叢：不用尖刺多面體，改用扁球堆疊。 */
  azaleas: [
    { x: 0.1, z: 1.6, scale: 1 },
    { x: -0.2, z: 2.1, scale: 0.82 },
    { x: 1.75, z: -0.35, scale: 0.9 },
    { x: 0.2, z: 2.35, scale: 0.75 },
  ] as ReadonlyArray<{ x: number; z: number; scale: number }>,
  azaleaLeafColor: '#4F7F4A',
  azaleaLeafDarkColor: '#3E6A3D',
  azaleaFlowerColor: '#E7738F',
} as const;

/** 四季植栽與石燈籠：松樹、紅楓、青竹叢各自成叢。 */
export const KOKO_GARDEN_FLORA = {
  pines: [
    { x: 1.78, z: 1.02, scale: 0.92 },
    { x: -1.75, z: 2.1, scale: 0.7 },
    { x: 0.85, z: -1.9, scale: 0.7 },
  ] as ReadonlyArray<{ x: number; z: number; scale: number }>,
  maples: [
    { x: 1.45, z: -1.35, scale: 0.8 },
    { x: -1.15, z: 2.0, scale: 0.62 },
  ] as ReadonlyArray<{ x: number; z: number; scale: number }>,
  mapleColor: '#D9663A',
  bamboo: { x: -1.98, z: 0.2, stalks: 6, height: 1.5, color: '#6F9A4E' },
  lanterns: [
    { x: 0.95, z: 1.62, scale: 0.85 },
  ] as ReadonlyArray<{ x: number; z: number; scale: number }>,
} as const;

/** 枯山水白砂紋：池畔另一側的乾山水。 */
export const KOKO_DRY_GARDEN = {
  x: 1.25,
  z: 1.55,
  width: 1.75,
  depth: 0.95,
  sandColor: '#F4F1E6',
  rakeColor: '#D9D3C4',
  rakeCount: 5,
  rocks: [
    { x: 1.05, z: 1.45, scale: 0.9 },
    { x: 1.55, z: 1.7, scale: 0.62 },
  ] as ReadonlyArray<{ x: number; z: number; scale: number }>,
} as const;
