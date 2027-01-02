/**
 * 富山縣・立山黑部（極限與強調島）三大景點的佈局（純資料）。
 *
 * 座標一律是「打卡點本地座標」：原點在打卡點上，+Z 朝島的入口廣場。
 * 三個景點分別是雪之大谷（雪牆步道）、黑部水壩（弧形拱壩與觀光放水）、
 * 室堂平（御庫裏池火山湖），加上島心登山口的山小屋廣場。
 *
 * 3D 幾何、幾何守門測試與步行淨距共用這一份資料，元件內不得硬寫尺寸。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

/** 雪之大谷：階梯式層理雪壁、瀝青步道與紅白高原觀光巴士。 */
export const TATEYAMA_SNOW_CORRIDOR = {
  /** 步道沿 Z 軸貫穿峽谷。 */
  halfLength: 2.15,
  /** 步道（含白色邊線）淨寬。 */
  roadHalfWidth: 0.8,
  /** 雪壁內側面到步道中心的距離。 */
  wallInnerX: 0.86,
  /** 雪壁分層：由下往上逐層內縮，底部帶冰藍陰影、頂層純白。 */
  tiers: [
    { height: 0.56, depth: 0.62, color: '#CFE6F2', inset: 0 },
    { height: 0.56, depth: 0.54, color: '#E3F0F7', inset: 0.05 },
    { height: 0.56, depth: 0.46, color: '#F1F8FB', inset: 0.1 },
    { height: 0.5, depth: 0.4, color: '#F9FCFE', inset: 0.15 },
  ] as ReadonlyArray<{ height: number; depth: number; color: string; inset: number }>,
  /** 雪簷（頂端自然起伏的圓弧）：三段不等高的橫向雪柱。 */
  cornice: [
    { z: -1.35, radius: 0.17, y: 2.2 },
    { z: 0, radius: 0.2, y: 2.24 },
    { z: 1.35, radius: 0.16, y: 2.18 },
  ] as ReadonlyArray<{ z: number; radius: number; y: number }>,
  roadColor: '#4A4F55',
  roadY: 0.03,
  laneColor: '#F2F4F5',
  laneInset: 0.58,
  laneWidth: 0.05,
  /** 雪壁內側面上的高度刻度牌（貼在面向步道的雪壁面，不再外凸到雪壁背面）。 */
  markers: [
    { side: -1, y: 1.86, height: 0.11, label: '18' },
    { side: -1, y: 1.4, height: 0.11, label: '15' },
    { side: 1, y: 1.86, height: 0.11, label: '18' },
    { side: 1, y: 1.4, height: 0.11, label: '15' },
  ] as ReadonlyArray<{ side: number; y: number; height: number; label: string }>,
  /** 刻度牌沿 Z 軸的位置、牌面厚度與牌寬（牌面平貼雪壁內側）。 */
  markerZ: -1.55,
  markerThickness: 0.03,
  markerDepth: 0.26,
  markerColor: '#D9482F',
} as const;

/** 立山・雪の大谷的木質高度標尺指示牌（雙柱，柱頂鎖在牌框下緣）。 */
export const TATEYAMA_HEIGHT_SIGN = {
  x: -0.62,
  z: 2.42,
  yaw: 0.16,
  boardWidth: 0.74,
  boardHeight: 0.52,
  boardThickness: 0.04,
  /** 牌框下緣高度：立柱頂端必須低於這個高度。 */
  boardBottomY: 0.46,
  postSize: 0.06,
  postSpan: 0.5,
  frameColor: '#5A3E28',
  boardColor: '#8A5F3C',
  /** 牌面 CanvasTexture 的文字（設計字樣，不進介面翻譯）。 */
  title: '立山・雪の大谷',
  subtitle: '標高 2,450m',
  ticks: ['18m', '15m', '10m'] as ReadonlyArray<string>,
  textureWidth: 512,
  textureHeight: 384,
} as const;

/** 立山黑部高原觀光巴士（紅白雙色）。 */
export const TATEYAMA_BUS = {
  x: 0.34,
  z: 0.98,
  yaw: -0.12,
  length: 1.42,
  width: 0.58,
  bodyHeight: 0.42,
  roofHeight: 0.2,
  /**
   * 前後兩軸共四顆黑色輪胎（軸距 ＝ `axleOffset`）：
   * 輪胎內緣整半顆咬進車身側緣（`wheelEmbed` 0.08 ≥ 0.02），
   * 外側只露出半顆輪胎厚度，四顆輪胎都緊貼車身、不會浮貼在車身外。
   */
  axleOffset: 0.4,
  wheelRadius: 0.125,
  wheelWidth: 0.16,
  wheelEmbed: 0.08,
  /** 輪胎外側露出的厚度比例（0.5＝只露出半顆輪胎）。 */
  wheelVisible: 0.5,
  /** 白色輪框中心點（貼在輪胎外側面）。 */
  hubRadius: 0.05,
  hubThickness: 0.02,
  bodyRed: '#C0392B',
  bodyWhite: '#F7F7F5',
  windowColor: '#2E3A45',
  trimColor: '#8C8F93',
  wheelColor: '#2B2E31',
  hubColor: '#F4F4F2',
} as const;

/** 黑部水壩：向內微彎的弧形重力式拱壩、壩頂步道與雙洩洪門放水。 */
export const KUROBE_DAM = {
  /** 壩體圓弧半徑與張角（往水庫側微彎）。 */
  arcRadius: 2.05,
  arcHalfAngle: 0.92,
  segments: 15,
  /** 壩體高度與厚度。 */
  height: 1.42,
  thickness: 0.32,
  crestWidth: 0.44,
  /** 壩體圓心（相對打卡點）：水庫在壩後（-Z）。 */
  centerX: 0,
  centerZ: 1.6,
  concrete: '#C9C6BC',
  concreteDark: '#BDB9AE',
  crestColor: '#D6D2C6',
  railColor: '#8C8F93',
  /** 壩頂兩座白色展望台小屋。 */
  huts: [
    { angle: -0.52, width: 0.3, height: 0.28, depth: 0.26 },
    { angle: 0.52, width: 0.3, height: 0.28, depth: 0.26 },
  ] as ReadonlyArray<{ angle: number; width: number; height: number; depth: number }>,
  hutColor: '#F7F7F2',
  hutRoofColor: '#8C8F93',
  /** 中央兩座洩洪閘門。 */
  gates: [-0.16, 0.16] as ReadonlyArray<number>,
  gateColor: '#5C6165',
  gateHeight: 0.46,
  gateWidth: 0.2,
  /** 白色泡沫水柱：從閘門斜射而下，落進下方水潭。 */
  jetTilt: 0.42,
  /** 水柱長度：柱底剛好落在水潭水面上（不懸空、不插進水底）。 */
  jetLength: 0.86,
  jetRadius: 0.075,
  jetColor: '#F2FAFF',
  foamColor: '#FFFFFF',
  /** 壩下深藍綠水潭。 */
  poolRadius: 1.05,
  poolZ: 0.78,
  /** 水潭水面高度：彩虹弧腳與浪花圈都以這個高度對齊。 */
  poolWaterY: 0.03,
  poolColor: '#1E5F6B',
  poolDeepColor: '#164C57',
  poolRimColor: '#7FB6B8',
  /**
   * 半透明七彩彩虹：上半圓拱（`arc = π`），正面朝向觀景遊客橫跨在水霧前方。
   * 弧心高度＝水面 ＋ 管徑，兩端弧腳剛好停在水潭水面上（不穿入水底）。
   */
  rainbowRadius: 0.78,
  rainbowTube: 0.03,
  rainbowArc: Math.PI,
  rainbowCenterZ: 0.52,
  rainbowCenterY: 0.03 + 0.03,
  rainbowColors: ['#E4534A', '#E9903C', '#E7C744', '#5BAF63', '#4A8FD0', '#5B5FA8', '#8E5FA8'] as ReadonlyArray<string>,
} as const;

/** 室堂平：立山連峰、御庫裏池火山湖、木棧道與雷鳥。 */
export const MIKURIGAIKE = {
  /** 火口湖：外圈淺藍、內圈深靛藍。 */
  lakeRadius: 1,
  lakeMidRadius: 0.8,
  lakeDeepRadius: 0.55,
  lakeY: 0.02,
  lakeShallowColor: '#4FB3D9',
  lakeMidColor: '#2E7FA8',
  lakeDeepColor: '#1B3B6F',
  /**
   * 湖畔安山岩塊（環湖一圈，半徑有大有小）。
   * 角度刻意避開觀景平台（45°）的方位，岩塊外緣最遠只到 1.24，
   * 環湖木棧道內緣在 1.48 之外，兩者零重疊。
   */
  boulders: [
    { angle: 0.349, radius: 1.09, size: 0.1 },
    { angle: 1.222, radius: 1.13, size: 0.08 },
    { angle: 1.833, radius: 1.1, size: 0.11 },
    { angle: 2.531, radius: 1.14, size: 0.09 },
    { angle: 3.142, radius: 1.09, size: 0.1 },
    { angle: 3.752, radius: 1.13, size: 0.09 },
    { angle: 4.363, radius: 1.1, size: 0.11 },
    { angle: 4.974, radius: 1.14, size: 0.09 },
    { angle: 5.585, radius: 1.09, size: 0.1 },
    { angle: 6.196, radius: 1.13, size: 0.08 },
  ] as ReadonlyArray<{ angle: number; radius: number; size: number }>,
  rockColor: '#5C5A57',
  rockColorAlt: '#6E6B67',
  /**
   * 立山連峰（雄山・大汝山）：島嶼後方連綿的山脈。
   * 山腳半徑大於峰距的一半，相鄰峰體在鞍部咬合；`footScale`／`footHeight`
   * 再鋪一層重疊的山腳丘陵，整片山體從任何角度看都是連續稜線。
   */
  peaks: [
    { x: -1.9, z: -1.25, radius: 0.72, height: 1.35 },
    { x: -1, z: -1.75, radius: 0.8, height: 1.75 },
    { x: 0, z: -2.05, radius: 0.86, height: 2.05 },
    { x: 1, z: -1.8, radius: 0.78, height: 1.7 },
    { x: 1.9, z: -1.25, radius: 0.7, height: 1.3 },
  ] as ReadonlyArray<{ x: number; z: number; radius: number; height: number }>,
  /** 山腳丘陵：比峰頂寬 1.5 倍、高 0.45，把五座峰連成一整片山體。 */
  footScale: 1.5,
  footHeight: 0.45,
  /** 鞍部連接段的半徑加寬量與高度比例（填滿兩峰之間的凹口）。 */
  saddlePad: 0.22,
  saddleHeightRatio: 0.86,
  /** 逐峰的雪線高度比例：雪頂底緣剛好貼在岩壁上（不懸空、不對稱）。 */
  snowlines: [0.62, 0.56, 0.68, 0.58, 0.64] as readonly number[],
  peakRockColor: '#5F5C58',
  peakRockDarkColor: '#4B4845',
  /** 山腳丘陵（比岩峰更深一階，襯出稜線的層次）。 */
  peakFootColor: '#57544F',
  snowColor: '#F7FAFC',
  snowShadeColor: '#DCE9F0',
  /**
   * 環湖木棧道與觀景平台。
   * 走道內緣 1.48（岩塊外緣 1.24 之外），外緣 1.76；觀景平台坐在 45° 方位的
   * 平橋缺口上，平台內緣 1.32 仍比岩塊外緣更外側，三者零重疊。
   */
  boardwalk: {
    radius: 1.62,
    planks: 26,
    plankWidth: 0.28,
    plankDepth: 0.4,
    height: 0.1,
    postHeight: 0.3,
    color: '#8A5F3C',
    colorLight: '#C79A6A',
    postColor: '#5A3E28',
  },
  /** 觀景平台：方位角、徑向／切向尺寸（坐在木棧道的缺口上）。 */
  platform: {
    angle: Math.PI / 4,
    width: 0.6,
    depth: 0.62,
    height: 0.1,
    railHeight: 0.34,
  },
  /** 雷鳥與高山偃松。 */
  ptarmigans: [
    { x: -0.72, z: 0.78, yaw: 0.4, scale: 1 },
    { x: 0.55, z: -1.02, yaw: -1.1, scale: 0.82 },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number; scale: number }>,
  ptarmiganBodyColor: '#FBFAF6',
  ptarmiganBeakColor: '#C9A227',
  creepingPines: [
    { x: -1.85, z: 0.5, scale: 1 },
    { x: 1.9, z: -0.55, scale: 0.85 },
    { x: 0.1, z: 1.95, scale: 0.78 },
  ] as ReadonlyArray<{ x: number; z: number; scale: number }>,
  creepingPineColor: '#33553A',
  creepingPineLightColor: '#466B45',
} as const;

/**
 * 島心登山口：立山黑部阿爾卑斯路線的「立山室堂山莊／高原車站」廣場。
 *
 * 建築＝石砌基座 ＋ 暖白外牆 ＋ 紅褐色切妻雙斜屋頂（封閉三角形山牆）
 * ＋ 木框窗與正面看板。所有尺寸都寫在這裡，3D 幾何與守門測試共用同一份。
 */
export const TATEYAMA_TRAILHEAD = {
  /**
   * 島心地標的雪地表面高度（＝島面 0.56）：山莊、看板、殘雪堆與高山松全部
   * 以這個高度為基準往上排，門框與一樓牆身不會再半身陷進雪裡。
   */
  groundY: 0.56,
  hut: {
    x: -0.35,
    z: -0.9,
    yaw: 0.16,
    /** 立體山莊比例：總高／面寬 1.13（落在 0.55～1.15 的正常區間）。 */
    width: 1.5,
    depth: 1,
    wallHeight: 0.95,
    roofHeight: 0.62,
    eave: 0.14,
    eaveZ: 0.12,
    /**
     * 石砌基座厚 0.30：底部 −0.05 深嵌雪面、頂面 0.25（`tateyamaHutFrame` 依此推導）。
     * 牆身底部 0.20 再與基座頂面重疊 0.05，整棟山莊一體成型、零縫隙。
     */
    baseHeight: 0.3,
    thresholdHeight: 0.06,
    /** 屋瓦斜板厚度：殘雪層據此平鋪在瓦面上。 */
    tileThickness: 0.05,
  },
  wallColor: '#F1E9D9',
  woodColor: '#5A3E28',
  beamColor: '#3B2820',
  /** 紅褐色切妻屋瓦。 */
  roofColor: '#7C3B2B',
  /** 封閉三角形山牆（妻壁）＝暖白灰泥，上面再加橫向木樑。 */
  gableColor: '#EFE4D2',
  trimColor: '#F5F3EE',
  windowColor: '#FFE2A1',
  snowColor: '#F4F9FC',
  stoneColor: '#B3AA99',
  /** 屋瓦殘雪：厚度、兩端與前後內縮比例（積雪不超出屋簷）。 */
  snow: { thickness: 0.055, lengthInset: 0.86, depthInset: 0.1 },
  /** 正面門口旁的雙柱木框看板：支柱頂端嚴格鎖在牌框下緣。 */
  sign: {
    /** 看板中心（山莊本地座標：＋X 右、＋Z 正面）。 */
    localX: 1,
    localZ: 0.62,
    boardWidth: 0.68,
    boardHeight: 0.36,
    boardThickness: 0.04,
    /** 牌框下緣高度＝立柱頂端高度。 */
    boardBottomY: 0.54,
    postSpan: 0.48,
    postSize: 0.05,
  },
  /** 看板牌面文字（日文設計字樣，比照雪壁高度標尺牌不做翻譯）。 */
  signText: { title: '立山室堂山莊', subtitle: '標高 2,450m · 高原車站' },
  /** 廣場上的殘雪堆。 */
  snowPiles: [
    { x: -1.5, z: 0.6, scale: 1 },
    { x: 1.4, z: -0.35, scale: 0.82 },
    { x: 0.2, z: 1.55, scale: 0.9 },
  ] as ReadonlyArray<{ x: number; z: number; scale: number }>,
} as const;
