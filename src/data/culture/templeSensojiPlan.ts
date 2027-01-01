/**
 * 「🏯 古剎・除夜鐘島」的淺草寺 1:1 中軸線建築計畫（純資料）。
 *
 * 參照東京淺草寺的經典中軸線由入口筆直往深處：
 * ① 雷門（`TEMPLE_SANMON`）→ ② 仲見世通石板參道＋紅白棚架店鋪與石燈籠 →
 * ③ 寶藏門＋廣場中央的八角青銅常香爐 → ④ 大本堂（觀音堂）→
 * ⑤ 大本堂右前方的弁天山鐘樓與左後方的朱紅五重塔，四周由圓潤松樹林環繞。
 *
 * 所有量體一律「底部深嵌地面 Y = 0」（大本堂柱列坐在既有 0.45m 基壇上），
 * 沒有任何懸空球體、浮空燈籠、重疊灰塊或散落尖刺。
 * 島台範圍、走面與碰撞契約留在 `templeIsland.ts`，這裡只補中軸線的建築尺寸。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

/** 中軸線所在的 Z 座標（石板參道中心）。 */
export const SENSOJI_AXIS_Z = 5;

/**
 * ② 仲見世通：參道兩側對稱各兩座紅白棚架店鋪（合計 4 座）。
 *
 * `facing` 是店面朝向：北側店鋪面向 +Z（朝參道），南側店鋪面向 -Z。
 * 店鋪全部落在石板參道走廊（z 3～7）之外，玩家走在參道上不會撞到攤位。
 */
export interface SensojiShop {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  /** 紅白條紋遮雨棚的兩種顏色。 */
  awning: readonly [string, string];
  facing: number;
}

export const SENSOJI_NAKAMISE_SHOPS: readonly SensojiShop[] = [
  { id: 'nakamise-n1', x: 21.6, z: 1.5, width: 2.6, depth: 2.0, height: 2.2, awning: ['#C8321F', '#F6EFE2'], facing: 0 },
  { id: 'nakamise-n2', x: 25.2, z: 1.5, width: 2.6, depth: 2.0, height: 2.2, awning: ['#C8321F', '#F6EFE2'], facing: 0 },
  { id: 'nakamise-s1', x: 21.6, z: 8.5, width: 2.6, depth: 2.0, height: 2.2, awning: ['#B83228', '#F6EFE2'], facing: Math.PI },
  { id: 'nakamise-s2', x: 25.2, z: 8.5, width: 2.6, depth: 2.0, height: 2.2, awning: ['#B83228', '#F6EFE2'], facing: Math.PI },
] as const;

/** 棚架店鋪的共用剖面：屋簷、柱腳、暖簾與招牌。 */
export const SENSOJI_SHOP_PROFILE = {
  /** 屋簷出挑（四面同寬）。 */
  eaveOverhang: 0.34,
  eaveY: 2.05,
  roofRise: 0.42,
  pillarSection: 0.11,
  counterHeight: 0.92,
  counterDepth: 0.34,
  norenHeight: 0.62,
  signWidth: 1.5,
  signHeight: 0.4,
} as const;

/** ② 參道石燈籠：兩兩成對，全部站在參道走廊之外的草地上。 */
export const SENSOJI_LANTERNS: ReadonlyArray<readonly [number, number]> = [
  [17.4, 2.4], [17.4, 7.6],
  [19.6, 2.4], [19.6, 7.6],
  [23.4, 2.4], [23.4, 7.6],
] as const;

/**
 * ③ 寶藏門：朱紅二重門，下層掛巨型朱紅燈籠，上層有迴欄與第二重黑瓦屋頂。
 *
 * 兩根門柱站在石基座上（柱腳 Y = 0），門楣橫樑壓在柱頂；
 * 燈籠頂端 `lanternTopY` 緊貼門楣下緣，吊桿直接吃進橫樑，不會浮空。
 */
export const SENSOJI_HOZOMON = {
  x: 27.2,
  z: SENSOJI_AXIS_Z,
  baseHeight: 0.3,
  baseRadius: 0.46,
  pillarZ: 2.4,
  pillarRadius: 0.32,
  /** 柱腳坐在石基座上，柱頂剛好頂住下簷（二重門的下層柱不會穿出屋頂）。 */
  pillarHeight: 3.65,
  /** 下層門楣（貫）中心高度與斷面。 */
  lintelY: 3.5,
  lintelHeight: 0.26,
  /** 燈籠：頂端緊貼門楣下緣。 */
  lanternHeight: 0.92,
  lanternRadius: 0.4,
  lanternTopY: 3.5 - 0.13,
  /** 上層樓身（坐在下簷上）與迴欄：X 是門的厚度、Z 是門面寬度。 */
  storeyY: 4.15,
  storeyHeight: 0.8,
  storeyDepth: 1.9,
  storeyLength: 3.4,
  railHeight: 0.34,
  /** 兩重黑瓦屋頂：`roofDepth` 是 X 向厚度、`roofLength` 是 Z 向門面寬度。 */
  lowerRoofY: 4.05,
  upperRoofY: 5.15,
  roofDepth: 2.2,
  roofLength: 5.6,
  roofHeight: 0.62,
  /** 門牌毛筆字（CanvasTexture 繪製）。 */
  signText: '寶藏門',
} as const;

/**
 * ⑤ 朱紅五重塔：層層黑瓦屋簷逐層內縮，塔頂立金色相輪。
 *
 * 塔基（`plinthHeight`）直接坐在島面上，第一層塔身從塔基頂面往上長，
 * 五層塔簷與塔身交替內縮，最上層收成相輪，總高約 7m。
 */
export const SENSOJI_PAGODA = {
  x: 34.8,
  z: -5.2,
  /** 塔基半邊長與高度（貼地）。 */
  plinthHalf: 1.7,
  plinthHeight: 0.34,
  tierCount: 5,
  /** 第一層塔身寬度（正方形邊長）與每層內縮量。 */
  baseWidth: 2.5,
  tierInset: 0.2,
  bodyHeight: 0.66,
  /** 塔簷：出挑與厚度。 */
  eaveOverhang: 0.44,
  eaveHeight: 0.2,
  /** 相輪（塔剎）總高與寶珠數。 */
  sorinHeight: 1.7,
  sorinJewels: 4,
} as const;

/**
 * ④ 大本堂（觀音堂）：深焦茶木柱緊貼基壇、黑瓦屋頂完整封閉蓋在木柱上，
 * 正面另有一層上簷與金色屋脊，形成氣派的雙層飛簷。
 */
export const SENSOJI_HONDO_ROOF = {
  /** 木柱：貼著基壇邊緣、正面成排，柱腳坐在 0.45m 基壇上。 */
  columnSection: 0.24,
  columnHeight: 2.5,
  columnCount: 5,
  /** 下簷（第一重）與上簷（第二重）的高度。 */
  lowerEaveY: 3.05,
  lowerEaveOverhang: 0.86,
  upperStoreyHeight: 0.86,
  upperEaveY: 4.5,
  upperEaveOverhang: 0.6,
  ridgeY: 5.0,
  /** 屋頂斷面：每一重都是「底面 → 收分 → 屋脊」三段，屋簷不外露懸空構件。 */
  eaveThickness: 0.24,
  /** 正面階梯兩側的木欄杆（與碰撞盒同寬）。 */
  balconyRailHeight: 0.5,
} as const;

/**
 * 島嶼四周的圓潤松樹林：全部站在島面上，避開石板參道與所有建築量體。
 * `radius` 是樹冠碰撞半徑（守門測試用），`scale` 只影響外觀大小。
 */
export interface SensojiPine {
  x: number;
  z: number;
  radius: number;
  scale: number;
}

export const SENSOJI_PINES: readonly SensojiPine[] = [
  { x: 17.2, z: -3.4, radius: 0.95, scale: 1.05 },
  { x: 19.6, z: -7.8, radius: 0.95, scale: 1.15 },
  { x: 23.4, z: -9.4, radius: 0.95, scale: 1.1 },
  { x: 27.6, z: -9.8, radius: 0.95, scale: 1 },
  { x: 31.8, z: -10.0, radius: 0.95, scale: 1.12 },
  { x: 36.0, z: -9.6, radius: 0.95, scale: 1.05 },
  { x: 39.0, z: -7.2, radius: 0.95, scale: 1 },
  { x: 39.6, z: -2.2, radius: 0.95, scale: 1.08 },
  { x: 39.6, z: 2.4, radius: 0.95, scale: 1 },
  { x: 38.8, z: 7.6, radius: 0.95, scale: 1.06 },
  { x: 36.6, z: 11.2, radius: 0.95, scale: 1.1 },
  { x: 33.4, z: 12.4, radius: 0.95, scale: 1 },
  { x: 24.0, z: 12.4, radius: 0.95, scale: 1.12 },
  { x: 19.0, z: 11.4, radius: 0.95, scale: 1.05 },
  { x: 16.4, z: 8.6, radius: 0.95, scale: 1 },
  { x: 16.9, z: 0.2, radius: 0.95, scale: 1.02 },
] as const;

/** 廣場角落的圓潤灌木（松樹林之外的點綴，全部貼地）。 */
export const SENSOJI_SHRUBS: ReadonlyArray<readonly [number, number, number]> = [
  [17.8, -0.9, 0.55],
  [29.8, 0.4, 0.5],
  [38.0, 5.0, 0.52],
  [22.6, 10.2, 0.5],
] as const;
