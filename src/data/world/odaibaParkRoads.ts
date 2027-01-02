/**
 * 御台場海濱公園＆台場公園沙盒「全區路網與地形輪廓」的尺寸表
 * （純資料，禁 React／three）。
 *
 * 依東京台場（お台場海浜公園〜台場公園）的真實相對方位鋪設：
 * ① 雙色石磚海濱主幹道（含黃色導盲磚）沿南岸把西端廣場與東端海堤串起來；
 * ② 東南緣的「ゆりかもめ高架軌道廊道／海濱大道路基」與 AQUA CITY／DECKS 兩座商場的
 *    地基廣場；
 * ③ 東北端沙灘盡頭的石砌防波堤陸橋（台場公園砲台半島唯一的陸路）；
 * ④ 砲台半島後緣與外海側的石砌胸牆（實體碰撞邊界，玩家最遠只能走到砲台區）；
 * ⑤ 西北側海面的彩虹大橋（レインボーブリッジ）遠景橋體。
 *
 * 座標一律是沙盒本地座標（＋X 向東、＋Z 向陸側、−Z 向海）；走面高度由
 * `odaibaParkTerrain` 提供，本檔只放尺寸與色彩。
 */

/** 路網各層地坪高度（相對地面 0.30）：水平面一律拉開 ≥0.015，避免 Z-Fighting。 */
export const ODAIBA_PARK_ROAD_LAYER = {
  base: 0.02,
  brick: 0.038,
  tactile: 0.055,
  roadbed: 0.03,
} as const;

/** 雙色石磚海濱主幹道：沿南岸 z＝−7.6 由西端一路鋪到東端（沙灘與船著場斜坡處留空）。 */
export const ODAIBA_PARK_TRUNK = {
  z: -7.6,
  width: 3.6,
  /** 石磚塊尺寸（交錯砌法）。 */
  brick: { width: 0.62, depth: 0.42 },
  /** 黃色導盲磚：貼在靠陸側的帶狀區（中央給推車與輪椅留出淨空）。 */
  tactile: { offsetZ: 1.12, width: 0.32 },
  /**
   * 兩段落：西端廣場 → 船著場斜坡西側、船著場斜坡東側 → 台場公園海堤。
   * 唯一的缺口是「船著場斜坡」；金色沙灘整片落在這條主幹道的海側（z < −9.4），
   * 因此石磚路面可以一路連續鋪到東端，不必再為沙灘開第二道缺口。
   */
  runs: [
    { fromX: -50, toX: -24.6 },
    { fromX: -15.4, toX: 60 },
  ],
  colors: { brickA: '#7A7D80', brickB: '#9A9D9F', bed: '#D8D4CC', tactile: '#E3B23C' },
} as const;

/** 南側外環道路（海濱大道）路基：鋪在商場後方，與北側主幹道平行。 */
export const ODAIBA_PARK_RING_ROAD = {
  z: 21.2,
  fromX: -52,
  toX: 64,
  width: 1.6,
  colors: { asphalt: '#4A4F55', edge: '#E3E4E2' },
} as const;

/** AQUA CITY ODAIBA 與 DECKS Tokyo Beach 的地基廣場（商場後方的石材前庭）。 */
export const ODAIBA_PARK_MALL_YARDS = [
  { id: 'aquaCity', x: 14, z: 19, width: 17, depth: 1.8 },
  { id: 'decks', x: 34, z: 19, width: 15, depth: 1.8 },
] as const;

/**
 * ゆりかもめ（百合海鷗號）高架軌道廊道。
 *
 * 整條軌道與橋墩一律坐在**外環馬路南側的綠化隔離帶**上（`verge`），
 * 不再壓在外環道路的車道正中央，也不再貼著 AQUA CITY／DECKS 的後牆與雨庇：
 * ・廊道最外緣（軌道床半寬 1.1m）離兩棟商場外牆（含屋簷）保有 ≥2.0m（`clearance`）；
 * ・橋墩（含柱頂橫樑）整組落在 `verge` 之內，與外環道路的車道帶完全沒有交集。
 */
export const ODAIBA_PARK_MONORAIL = {
  z: 23.9,
  fromX: -92,
  toX: 96,
  /** 軌道床（高架橋面）高度、寬度與厚度。 */
  deckY: 4.6,
  deckWidth: 2.2,
  deckThickness: 0.46,
  /** 混凝土橋墩：間距、柱徑、柱頂橫樑的寬／深／高。 */
  pierSpacing: 7,
  pierRadius: 0.5,
  pierCapWidth: 3.1,
  pierCapDepth: 0.8,
  pierCapHeight: 0.34,
  /** 軌道床上的兩條鋼軌與兩側導牆。 */
  railGauge: 1.07,
  railHeight: 0.12,
  parapetHeight: 0.52,
  parapetThickness: 0.16,
  /** 綠化隔離帶：鋪在外環道路外緣的城市柏油地基上，橋墩就長在這條草帶裡。 */
  verge: { minZ: 22.3, maxZ: 25.5, topY: 0.05, thickness: 0.09 },
  /** 軌道廊道與商場外牆（含屋簷、雨庇）之間的最小安全淨距。 */
  clearance: 2,
  colors: {
    concrete: '#C9C6BC',
    concreteDark: '#8E8B84',
    bed: '#5E6164',
    rail: '#6F7378',
    parapet: '#B6B3AB',
    verge: '#6F9860',
    vergeDark: '#5B7A4E',
    vergeCurb: '#9A9D9F',
  },
} as const;

/** 石砌防波堤陸橋：包住既有木棧橋的砌石堤身、兩側胸牆與堤腳拋石。 */
export const ODAIBA_PARK_BREAKWATER = {
  /** 堤身比木橋再寬 1.1m（兩側各 0.55m 的砌石肩部）。 */
  shoulder: 0.55,
  parapetHeight: 0.64,
  parapetThickness: 0.36,
  /** 砌石塊（沿堤身兩側排列）。 */
  block: { length: 0.92, gap: 0.06 },
  /** 堤腳拋石：半沉在水裡的粗石，往外再推 0.9m。 */
  riprap: { offset: 0.95, radius: 0.42, spacing: 1.5 },
  colors: { stone: '#7A7D80', stoneDark: '#5E6164', stoneLight: '#9A9D9F', riprap: '#6E6B67' },
} as const;

/**
 * 台場公園砲台半島的石砌胸牆：沿六角石垣頂面內縮一圈排開，
 * 石階出入口留一道豁口（玩家只能從陸橋走進砲台區，走不到外海側的崖邊）。
 *
 * 舊版是一排「一高一低的粗灰方塊柱」（0.62m 高的砌石塊＋貼地那排深灰基座）
 * 加上陸橋的木頭細欄杆，站在橋頭看過去就是兩排生硬的灰方塊。現在改成
 * **單一排平順低矮的連續石砌護欄**：砌石塊彼此交疊（沒有縫），高度降到 0.46m，
 * 上面只壓一道連續淺灰壓頂石。
 */
export const ODAIBA_PARK_FORT_PARAPET = {
  /** 胸牆到石垣外緣的內縮距離。 */
  inset: 0.42,
  blockLength: 0.9,
  /** 砌石塊彼此交疊的長度（連續石砌護欄，不再是排隊的方塊柱）。 */
  blockOverlap: 0.06,
  height: 0.46,
  thickness: 0.34,
  /** 壓頂石的高度與外凸量。 */
  capHeight: 0.08,
  capBite: 0.05,
  /** 豁口半角（弧度）：對齊石階軸線，寬度足以讓玩家走進砲台區。 */
  gateHalfAngle: 0.2,
  /** 碰撞圓：沿胸牆每 0.42m 一顆、半徑 0.26m（彼此重疊，玩家絕對鑽不過去）。 */
  colliderRadius: 0.26,
  colliderSpacing: 0.42,
  colors: { stone: '#7A7D80', stoneDark: '#5E6164', cap: '#9A9D9F' },
} as const;

/**
 * 防波堤陸橋兩側的低矮連續石砌護欄（取代舊版的木頭細立柱與細橫桿）。
 *
 * 護欄沿著橋面坡度連續延伸（`railBarPose` 的長軸沿線段、俯仰角＝atan2(Δy,長度)），
 * 頂面是一條順坡的斜線，沒有任何斜插的細木棍。
 */
export const ODAIBA_PARK_BRIDGE_PARAPET = {
  height: 0.46,
  thickness: 0.3,
  capHeight: 0.08,
  capBite: 0.05,
  colors: { stone: '#7A7D80', cap: '#9A9D9F' },
} as const;

/**
 * 跨海木棧橋兩側的木製護欄：立在石砌胸牆的壓頂石上，一連串等距立柱＋上下兩道橫桿。
 *
 * `postSize` 刻意 ≥0.14m（不是插在橋頭的細木棍），`postSpacing` 讓立柱等距、
 * 橫桿貫穿整座橋；顏色走溫潤的柚木色，與下方的灰色石砌胸牆分層。
 */
export const ODAIBA_PARK_BRIDGE_HANDRAIL = {
  postSize: 0.14,
  postSpacing: 1.05,
  postHeight: 0.62,
  railDepth: 0.14,
  railHeight: 0.1,
  /** 兩道橫桿離壓頂石的高度（下橫桿／上橫桿的底面）。 */
  railHeights: [0.16, 0.46] as const,
  colors: { wood: '#A8703C', woodDark: '#7C5028', cap: '#C08B52' },
} as const;

/**
 * 遠景彩虹大橋（レインボーブリッジ）：退到東京灣天際線，
 * 兩端引道大幅拉長到視野邊緣之外，絕不壓在自由女神像頭頂，也不會出現懸空斷橋。
 */
export const ODAIBA_PARK_RAINBOW = {
  from: [-168, -74] as const,
  to: [128, -82] as const,
  /** 橋面（含引道）高度、寬度與厚度。 */
  deckY: 9.2,
  deckWidth: 4.4,
  deckThickness: 0.8,
  /** 兩座橋塔：高度、柱徑、在橋面上的位置比例與塔頂橫樑。 */
  towerHeight: 18,
  towerRadius: 0.5,
  towerRatios: [0.38, 0.62] as const,
  towerBeamWidth: 5.2,
  towerBeamHeight: 0.55,
  /** 主纜垂度（塔頂到跨中央最低點的高差）與吊索間距。 */
  sag: 3.8,
  hangerSpacing: 2,
  /** 主纜分段數（拋物線近似）。 */
  cableSegments: 26,
  /** 引道橋墩間距與柱徑：整條橋從海面一路撐起來，沒有懸空段。 */
  pierSpacing: 18,
  pierRadius: 0.42,
  colors: {
    deck: '#B9C2C9',
    deckDark: '#8D979E',
    tower: '#E3E8EC',
    towerShadow: '#B4BCC2',
    cable: '#D8DEE4',
    pier: '#8E9AA2',
  },
} as const;

/**
 * 遠岸城市高樓剪影：沿東京灣天際線排開的低飽和量體，
 * 搭配海霧把彩虹大橋兩端與城市接到同一個遠景過渡裡。
 */
export const ODAIBA_PARK_SKYLINE = {
  z: -96,
  buildings: [
    { x: -150, width: 16, depth: 14, height: 22 },
    { x: -128, width: 11, depth: 12, height: 30 },
    { x: -108, width: 14, depth: 10, height: 18 },
    { x: -86, width: 9, depth: 9, height: 26 },
    { x: -62, width: 18, depth: 12, height: 16 },
    { x: -38, width: 10, depth: 10, height: 31 },
    { x: -14, width: 15, depth: 13, height: 21 },
    { x: 10, width: 11, depth: 9, height: 27 },
    { x: 36, width: 19, depth: 14, height: 17 },
    { x: 62, width: 10, depth: 10, height: 29 },
    { x: 88, width: 16, depth: 12, height: 20 },
    { x: 112, width: 12, depth: 10, height: 25 },
    { x: 136, width: 17, depth: 13, height: 18 },
  ] as ReadonlyArray<{ x: number; width: number; depth: number; height: number }>,
  colors: { far: '#8FA1AD', near: '#A6B4BE', window: '#C7D4DC' },
} as const;
