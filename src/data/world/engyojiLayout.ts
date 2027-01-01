/**
 * 書寫山圓教寺（動詞鍛造島右側古剎）的佈局資料（純資料）。
 *
 * 座標是「打卡點本地座標」：原點在 `verb-spot-3` 的 offset 上，
 * 地面 Y = 0（島台草地），+Z 是參道入口方向。
 * 建築只有兩座：入口的「仁王山門」與後方的「懸空木柱舞台式摩尼殿」，
 * 不再是神社鳥居＋拜殿。周圍環繞翠綠杉樹林。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

/** 參道石階：由外側參道走進山門的三級石階。 */
export const ENGYOJI_STEPS = {
  count: 3,
  startZ: 2.18,
  stepZ: 0.26,
  width: 1.5,
  height: 0.09,
  color: '#B3AA99',
} as const;

/** 仁王山門：沉穩的木造山門（兩根粗柱、冠木、實心側壁與黑瓦山牆屋頂）。 */
export const ENGYOJI_GATE = {
  z: 1.05,
  halfWidth: 0.78,
  postThickness: 0.15,
  postHeight: 1.12,
  lintelY: 0.98,
  /** 屋頂在兩根柱頂之上，屋脊沿 X 方向。 */
  roofY: 1.18,
  /** 屋脊方向（X）的總長與出簷方向（Z）的總深。 */
  roofSpanX: 1.78,
  roofSpanZ: 0.98,
  roofHeight: 0.26,
  wallWidth: 0.3,
  wallHeight: 0.72,
  woodColor: '#6B4A2F',
  woodDarkColor: '#4A3220',
  roofColor: '#26292E',
  gableColor: '#3B2820',
  statueColor: '#8A4A3A',
} as const;

/**
 * 摩尼殿（懸空木柱舞台式）：清水造的木構高台。
 * 下方是縱橫交錯的深棕木柱群，撐起懸空木平台與圍欄；
 * 上方是重簷黑瓦歇山頂主殿（深紅木柱、暖黃透光木格窗與賽錢箱）。
 */
export const ENGYOJI_MANIDEN = {
  z: -0.95,
  /** 舞台面高度（懸空高台）。 */
  stageY: 0.95,
  stageWidth: 1.62,
  stageDepth: 1.34,
  stageThickness: 0.1,
  /** 支柱陣列的 x／z 位置（外圈柱腳）。 */
  pillarXs: [-0.62, 0, 0.62] as ReadonlyArray<number>,
  pillarZs: [-1.42, -0.95, -0.48] as ReadonlyArray<number>,
  pillarThickness: 0.11,
  /** 縱橫交錯的貫（水平橫樑）高度。 */
  braceYs: [0.34, 0.68] as ReadonlyArray<number>,
  /** 圍欄：欄柱高度與欄杆高度。 */
  railHeight: 0.34,
  railPostThickness: 0.055,
  /** 主殿量體（坐在舞台上）。 */
  hallWidth: 1.16,
  hallDepth: 0.96,
  hallHeight: 0.54,
  hallInsetZ: -0.06,
  /** 重簷屋瓦。 */
  roofWidth: 1.34,
  roofDepth: 1.12,
  roofHeight: 0.66,
  windowCount: 3,
  saisenSize: 0.26,
  woodColor: '#4A3220',
  pillarColor: '#7A2E24',
  wallColor: '#EFE7D6',
  roofColor: '#26292E',
  gableColor: '#3B2820',
  trimColor: '#F5F3EE',
  windowColor: '#FFE0A3',
  saisenColor: '#6B4A2F',
} as const;

/** 書寫山杉樹林：圍在古剎後方與兩側的常綠杉木。 */
export const ENGYOJI_CEDARS = [
  { x: -1.85, z: -1.55, scale: 1.05 },
  { x: 1.85, z: -1.5, scale: 0.95 },
  { x: -1.55, z: 0.15, scale: 0.82 },
  { x: 1.6, z: 0.2, scale: 1.02 },
  { x: -1.15, z: -2.15, scale: 0.9 },
  { x: 1.2, z: -2.2, scale: 1.08 },
  { x: 0.1, z: -2.4, scale: 0.86 },
] as ReadonlyArray<{ x: number; z: number; scale: number }>;

/** 杉木配色與樹形。 */
export const ENGYOJI_CEDAR_STYLE = {
  trunkColor: '#4A3220',
  foliageColor: '#2F4A38',
  foliageLightColor: '#3C5B44',
  trunkHeight: 0.62,
  crownHeight: 0.9,
} as const;
