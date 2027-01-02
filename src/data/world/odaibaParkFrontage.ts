/**
 * 御台場沙盒最終造景收尾：前排商場立面細節、岸邊水紋與大氣霧氣的尺寸表。
 *
 * ① 前排白／棕兩棟海濱商場的一樓玻璃店面、招牌燈箱與屋頂女兒牆邊框
 *    （純色幾何方塊的積木感就是這樣消掉的）；
 * ② 金色沙灘與石垣護岸交界處的半透明白色岸邊水紋；
 * ③ 場景霧氣（Fog）的 `near`／`far`：`far` 拉遠之後，遠景彩虹大橋的吊橋鋼索
 *    才會清楚地浮在東京灣上，而不是整座被霧吃掉。
 *
 * 全部是純資料（禁 three／React），座標一律由 `engine/odaibaParkFrontage` 換算。
 */

/** 前排商場立面細節（AQUA CITY／DECKS 共用同一套比例）。 */
export const ODAIBA_PARK_MALL_FACADE_DETAIL = {
  /** 一樓玻璃店面：櫥窗寬度、窗間實牆寬度、離牆內縮量、窗台高度與櫥窗高度。 */
  shopfront: {
    panelWidth: 1.55,
    gap: 0.16,
    inset: 0.05,
    sillHeight: 0.34,
    height: 1.28,
    sillThickness: 0.1,
    frameWidth: 0.09,
    /** 兩側各留 `edgeMargin` 的實牆，櫥窗不會頂到建築轉角。 */
    edgeMargin: 0.55,
  },
  /** 一樓招牌燈箱：離地高度（貼在一樓樓板上緣）、燈箱高度、外凸量與板厚。 */
  fascia: {
    y: 1.66,
    height: 0.36,
    outset: 0.14,
    thickness: 0.1,
    /** 燈箱左右各比立面窄 `inset`。 */
    inset: 0.7,
  },
  /** 屋頂女兒牆邊框：沿屋頂四周一整圈（前緣＋左右兩側），不是一片薄屋頂板。 */
  parapet: {
    height: 0.42,
    thickness: 0.24,
    /** 女兒牆再往外凸出屋頂邊緣的量（做出簷口陰影）。 */
    overhang: 0.06,
  },
  colors: {
    glass: '#8FD3E8',
    glassLit: '#C9EEF8',
    frame: '#5E6A70',
    sill: '#D7D9D6',
    fascia: '#F2F4F5',
    fasciaGlow: '#FFE9B8',
    parapet: '#E7E9E7',
    parapetCap: '#C3C7C6',
    wood: '#9A6B41',
    woodDark: '#6E4A2C',
  },
} as const;

/**
 * 岸邊水紋：金色沙灘與石垣護岸交界處的一條半透明白色浪花帶。
 *
 * 沿水際線鋪（座標由 `odaibaParkShoreZ(x)` 推算），每一段交疊 0.12m，
 * 不會變成一排斷開的白色方塊；`opacity` 讓它看起來是「水紋」而不是白色水泥帶。
 */
export const ODAIBA_PARK_SHORE_FOAM = {
  fromX: -46,
  toX: 44,
  segments: 46,
  segmentWidth: 1.4,
  overlap: 0.12,
  depth: 1.5,
  /** 浪花帶離水際線往陸側的偏移與厚度（貼在沙面上，不與沙面共面）。 */
  offsetZ: -0.35,
  thickness: 0.05,
  opacity: 0.42,
  color: '#FFFFFF',
} as const;

/** 場景霧氣：`far` 拉遠到 520m，遠景彩虹大橋的鋼索輪廓才不會被霧吃掉。 */
export const ODAIBA_PARK_ATMOSPHERE = {
  fogNear: 96,
  fogFar: 520,
  dayColor: '#dff0f7',
  nightColor: '#141a2c',
} as const;

/** 公園草地上的木質長椅與復古路燈（取代殘留的灰色水泥方塊）。 */
export const ODAIBA_PARK_LAWN_SET = {
  /** 長椅：`yaw = 0` 面海（朝 −Z），`yaw = π` 面公園。 */
  benches: [
    { x: -38.6, z: 10.0, yaw: 0 },
    { x: -38.6, z: 12.2, yaw: Math.PI },
    { x: -21.4, z: 10.4, yaw: Math.PI / 2 },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number }>,
  bench: { width: 1.7, depth: 0.62, seatY: 0.4, backHeight: 0.42 },
  /** 復古路燈：黑色鑄鐵燈桿＋暖黃玻璃燈罩。 */
  lamps: [
    { x: -36.9, z: 9.6 },
    { x: -36.9, z: 12.6 },
    { x: -23.2, z: 9.6 },
    { x: -23.2, z: 12.6 },
  ] as ReadonlyArray<{ x: number; z: number }>,
  lamp: { postHeight: 2.1, postRadius: 0.06, globeSize: 0.26, baseRadius: 0.12 },
  colors: {
    wood: '#B4693A',
    woodDark: '#8A4E2B',
    iron: '#26282C',
    globe: '#FFD79A',
  },
} as const;
