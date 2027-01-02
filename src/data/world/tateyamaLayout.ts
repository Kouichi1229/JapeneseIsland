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
  /** 雪壁上的高度刻度牌（15m／18m）。 */
  markers: [
    { side: 1, y: 1.46, height: 0.1, label: '15' },
    { side: 1, y: 1.92, height: 0.1, label: '18' },
  ] as ReadonlyArray<{ side: number; y: number; height: number; label: string }>,
  markerColor: '#D9482F',
  markerPostColor: '#5A3E28',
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
  wheelRadius: 0.09,
  wheelWidth: 0.06,
  bodyRed: '#C0392B',
  bodyWhite: '#F7F7F5',
  windowColor: '#2E3A45',
  trimColor: '#8C8F93',
  wheelColor: '#2B2E31',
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
  jetLength: 0.78,
  jetRadius: 0.075,
  jetColor: '#F2FAFF',
  foamColor: '#FFFFFF',
  /** 壩下深藍綠水潭。 */
  poolRadius: 1.05,
  poolZ: 0.78,
  poolColor: '#1E5F6B',
  poolDeepColor: '#164C57',
  poolRimColor: '#7FB6B8',
  /** 半透明七彩弧形彩虹光帶。 */
  rainbowRadius: 1.02,
  rainbowTube: 0.028,
  rainbowCenterZ: 0.62,
  rainbowCenterY: 0.66,
  rainbowTilt: 0.95,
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
  /** 湖畔安山岩塊（環湖一圈，半徑有大有小）。 */
  boulders: [
    { angle: 0.2, radius: 1.12, size: 0.1 },
    { angle: 0.75, radius: 1.16, size: 0.09 },
    { angle: 1.35, radius: 1.11, size: 0.11 },
    { angle: 2.0, radius: 1.17, size: 0.09 },
    { angle: 2.65, radius: 1.12, size: 0.1 },
    { angle: 3.3, radius: 1.16, size: 0.11 },
    { angle: 3.95, radius: 1.11, size: 0.09 },
    { angle: 4.6, radius: 1.15, size: 0.1 },
    { angle: 5.3, radius: 1.12, size: 0.09 },
    { angle: 5.95, radius: 1.16, size: 0.1 },
  ] as ReadonlyArray<{ angle: number; radius: number; size: number }>,
  rockColor: '#5C5A57',
  rockColorAlt: '#6E6B67',
  /** 立山連峰（雄山・大汝山）：島嶼後方環繞的層巒疊嶂。 */
  peaks: [
    { x: -1.75, z: -1.35, radius: 0.5, height: 1.55 },
    { x: -0.95, z: -1.95, radius: 0.58, height: 2.05 },
    { x: -0.05, z: -2.4, radius: 0.62, height: 2.55 },
    { x: 0.85, z: -2.05, radius: 0.55, height: 2.0 },
    { x: 1.65, z: -1.4, radius: 0.48, height: 1.5 },
  ] as ReadonlyArray<{ x: number; z: number; radius: number; height: number }>,
  peakRockColor: '#5F5C58',
  peakRockDarkColor: '#4B4845',
  snowColor: '#F7FAFC',
  snowShadeColor: '#DCE9F0',
  /** 環湖木棧道與觀景平台。 */
  boardwalk: {
    radius: 1.48,
    planks: 20,
    plankWidth: 0.26,
    plankDepth: 0.34,
    height: 0.1,
    postHeight: 0.3,
    color: '#8A5F3C',
    colorLight: '#C79A6A',
    postColor: '#5A3E28',
  },
  platform: { x: 1.25, z: 1.25, width: 0.72, depth: 0.6, height: 0.1, railHeight: 0.34 },
  /** 雷鳥與高山偃松。 */
  ptarmigans: [
    { x: -0.72, z: 0.78, yaw: 0.4, scale: 1 },
    { x: 0.45, z: -0.82, yaw: -1.1, scale: 0.82 },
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

/** 島心登山口：立山黑部阿爾卑斯路線的山小屋廣場。 */
export const TATEYAMA_TRAILHEAD = {
  hut: {
    x: -0.35,
    z: -0.85,
    yaw: 0.18,
    width: 1.5,
    depth: 1.05,
    wallHeight: 0.52,
    roofHeight: 0.36,
    eave: 0.14,
    eaveZ: 0.12,
  },
  wallColor: '#F1E9D9',
  woodColor: '#5A3E28',
  beamColor: '#3B2820',
  roofColor: '#3A4048',
  gableColor: '#3B2820',
  trimColor: '#F5F3EE',
  windowColor: '#FFE2A1',
  snowColor: '#F4F9FC',
  stoneColor: '#B3AA99',
  /** 站前的木柱立牌（單柱，柱子在牌背）。 */
  sign: { x: 0.95, z: 0.55, yaw: -0.4, width: 0.56, height: 0.34, poleHeight: 0.62 },
  /** 廣場上的殘雪堆。 */
  snowPiles: [
    { x: -1.5, z: 0.6, scale: 1 },
    { x: 1.4, z: -0.35, scale: 0.82 },
    { x: 0.2, z: 1.55, scale: 0.9 },
  ] as ReadonlyArray<{ x: number; z: number; scale: number }>,
} as const;
