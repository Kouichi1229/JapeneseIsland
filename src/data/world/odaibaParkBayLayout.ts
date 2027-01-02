/**
 * 御台場沙盒「東京灣遠景」的尺寸表（純資料，禁 React／three）。
 *
 * 三塊遠景地標集中在這裡：
 * ① レインボーブリッジ（彩虹大橋）：雙層橋面、A 字主塔多層橫樑、兩端錨碇座、
 *    塔身照明與紅色航空障礙燈——遠景也要看得出是那座真實的橋；
 * ② 對岸都市天際線（芝浦／晴海）：玻璃帷幕窗格、日夜窗光與多樣化樓頂結構；
 * ③ 第六台場跡（鳥の島）：六角石垣基座＋濃密深綠樹林＋海鷗礁岩的無人島礁。
 *
 * 尺寸由 `features/world/engine/odaibaParkBayPlan` 換算成幾何，元件不寫死座標。
 */

/** 彩虹大橋的構造細節（橋面本身的平面走向在 `odaibaParkRoads.ODAIBA_PARK_RAINBOW`）。 */
export const ODAIBA_PARK_RAINBOW_DETAIL = {
  /** 上層高速道路：橋面頂上那一層車道板、兩側防護牆與路燈柱。 */
  upperDeck: { lift: 3.1, thickness: 0.42, width: 4.6, parapetHeight: 0.55, lampSpacing: 3 },
  /** 下層步道／軌道層：上層橋面下方的第二層板、兩側欄杆與縱向桁架。 */
  lowerDeck: { thickness: 0.36, width: 3.8, railHeight: 0.62, trussPitch: 1.8 },
  /** 主塔：A 字型斜撐塔柱、多層橫樑、塔頂橫樑與塔身照明。 */
  tower: {
    /** 塔柱在橋面處的左右外擴量（A 字底部張開）與塔頂收合量。 */
    legSpread: 3.9,
    legTopSpread: 0.75,
    legRadius: 0.34,
    /** 橫樑高度比例（塔高 0～1）：至少三層，橋面以上才是 H 型結構。 */
    beamLevels: [0.32, 0.58, 0.82] as ReadonlyArray<number>,
    beamHeight: 0.34,
    beamDepth: 0.5,
    /** 塔頂橫樑（H 型頂帽）的寬度與厚度。 */
    capWidth: 5.4,
    capHeight: 0.62,
  },
  /** 兩端錨碇座（橋台墩座）：巨大實心混凝土塊把主纜拉回地面。 */
  anchorage: { length: 20, width: 9.5, height: 13.5, shoulder: 0.72, capHeight: 0.7 },
  /** 主塔照明燈飾（沿塔柱等距的暖白燈）與塔頂紅色航空障礙燈。 */
  lamps: { count: 4, radius: 0.2, color: '#FFEFC6' },
  aviation: { size: 0.44, color: '#E2554F' },
  colors: {
    upperDeck: '#C7D0D6',
    lowerDeck: '#AEB8C0',
    truss: '#8D979E',
    tower: '#E7ECEF',
    towerShadow: '#BCC5CB',
    anchorage: '#9FA8AE',
    anchorageCap: '#B7C0C6',
  },
} as const;

/** 對岸高樓群的立面細節（量體本身在 `odaibaParkRoads.ODAIBA_PARK_SKYLINE`）。 */
export const ODAIBA_PARK_SKYLINE_FACADE = {
  /** 窗格：水平／垂直間距、窗片尺寸、往立面外推的距離。 */
  window: { pitchU: 2.6, pitchV: 3, width: 1.6, height: 1.7, depth: 0.06, inset: 0.05 },
  /** 玻璃帷幕的深淺分段：每幾列換一次色，立面才有錯落的帷幕感。 */
  band: { rows: 3, shades: ['#93A6B3', '#7C8F9C', '#A6B8C4'] as ReadonlyArray<string> },
  /** 夜間微光窗戶點陣：大約幾成的窗會亮（依樓層與棟號決定，不是全亮）。 */
  litRatio: 0.42,
  windowColor: '#CBD8E0',
  windowLitColor: '#FFD79A',
  /** 樓頂結構：停機坪、屋頂天線與階梯狀退縮塔頂。 */
  roof: {
    helipad: { radius: 2.2, thickness: 0.28, railHeight: 0.5 },
    antenna: { radius: 0.16, height: 6.5, dishRadius: 1.1 },
    setback: { tiers: 2, shrink: 0.62, height: 3.4 },
  },
  colors: { roofDeck: '#8C949A', roofEdge: '#AAB2B8', antenna: '#C9D2D8' },
} as const;

/**
 * 第六台場跡（鳥の島）。
 *
 * 真實的第六台場就位在彩虹大橋與第三台場跡之間的海域，是一座只剩石垣與樹林的
 * 無人島礁（現在是海鷗與水鳥的繁殖地）。純遠景地標：不開放登島、沒有碰撞、
 * 整座島礁必須 100% 落在深水區，離沙灘水際線 ≥20m。
 */
export const ODAIBA_PARK_BIRD_ISLAND = {
  x: 22,
  z: -52,
  /** 六角形石垣外接圓半徑、分層數、每層高度與收分比例。 */
  radius: 8.6,
  rotation: Math.PI / 6,
  courses: 4,
  courseHeight: 1.15,
  courseTaper: 0.9,
  /** 石垣頂面的濃密深綠樹林：棵數、環半徑、樹高與樹冠半徑。 */
  forest: { count: 12, ringRadius: 4.4, treeHeight: 3.8, crownRadius: 1.45 },
  /** 海鷗棲息的礁岩（[角度, 半徑, 大小]）：散在石垣腳邊的浪蝕岩。 */
  rocks: [
    [0.3, 8.9, 1.15],
    [1.5, 9.4, 0.9],
    [2.7, 8.8, 1.3],
    [3.9, 9.3, 0.8],
    [5.1, 9, 1.05],
  ] as ReadonlyArray<readonly [number, number, number]>,
  colors: {
    stone: '#7E8386',
    stoneDark: '#5E6366',
    stoneLight: '#9AA0A3',
    top: '#6E8A5C',
    leafDark: '#2F5A3A',
    leafMid: '#3F6B45',
    leafLight: '#4E7C50',
    rock: '#5A5F62',
  },
} as const;
