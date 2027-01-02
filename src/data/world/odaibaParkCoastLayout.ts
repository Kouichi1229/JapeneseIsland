/**
 * 御台場海濱公園沙盒「海岸線、陸地鋪面與沙灘家具」的尺寸表（純資料，禁 React／three）。
 *
 * 這一份只放「陸地與沙灘的交界」：左右兩塊實心陸地、沙灘後方的單一無縫草地多邊形、
 * 南側城市柏油地基，以及金色沙灘上的躺椅／海灘傘落點。
 * 走面高度仍由 `features/world/engine/odaibaParkTerrain` 依同一份數字推導，
 * 3D 幾何（`OdaibaParkGround`、`odaibaParkBeachParts`）不得另外寫一套座標。
 */

/** 岸線基準 Z（沙灘段以外都是直線岸壁）。 */
export const ODAIBA_PARK_SHORE_Z = -10;

/** 南側陸地南緣：ゆりかもめ高架軌道後方仍留一段實心城市地基，看不到地皮斷崖。 */
export const ODAIBA_PARK_SOUTH_EDGE_Z = 30;

/**
 * 沙灘兩側的實心陸地鋪面（[minX, maxX, minZ, maxZ]）。
 *
 * 內側邊界與沙灘的左右緣完全貼齊（−50／44），沙灘後方的無縫草地多邊形再往兩側
 * 各多伸 1.5m 疊在陸地鋪面上（低 2cm，不共面），所以接縫處既沒有縫隙、也不會閃。
 * 南緣一路延伸到 `ODAIBA_PARK_SOUTH_EDGE_Z`，ゆりかもめ的橋墩與軌道床因此
 * 100% 坐在實心陸地上，不會再出現「電車蓋在水裡」的水藍色穿幫。
 */
export const ODAIBA_PARK_LAND: readonly (readonly [number, number, number, number])[] = [
  [-104, -50, -10, 30],
  [44, 116, -10, 30],
];

/**
 * 左右兩塊陸地鋪面的頂面高度（走面高度 0 再低 2cm）。
 *
 * 比沙灘後方的無縫草地多邊形（Y=0）低 2cm：兩者在沙灘兩側重疊 1.5m，
 * 拉開 2cm 之後就完全不會共面閃爍，而草地多邊形壓在上層，
 * 玩家看到、踩到的都是同一片連續草地。
 */
export const ODAIBA_PARK_LAND_TOP_Y = -0.02;

/**
 * 分區③：おだいばビーチ（金色弧形細沙灘）。
 *
 * 沙灘從自由女神像正前方（−50）一路沿著海灣岸線延伸到東北側防波堤（44）：
 * 水際線由 `bulge` 往海面外凸成一道大弧，內陸側固定貼齊海濱大道的下緣
 * `inlandZ`（−9.4），因此沙面永遠夾在「步道下緣 ↔ 水際線」之間，
 * 不會再壓到石磚主幹道。沙面由內陸 Y=0 平緩降到水際線 Y=-0.04。
 */
export const ODAIBA_PARK_BEACH = {
  minX: -50,
  maxX: 44,
  /** 水際線往海面外凸的最大幅度（海灣中央最深）。 */
  bulge: 7,
  /** 沙面內陸側邊緣：貼齊海濱大道（z＝−7.6、寬 3.6）的下緣。 */
  inlandZ: -9.4,
  segments: 48,
} as const;

/**
 * 金色沙灘後方的「單一完整無縫實心草地多邊形」。
 *
 * 舊版把這片草地切成 48 片「跟著水際線旋轉」的長條箱體：每片偏航角不同，
 * 30m 深的箱體一轉就在彼此之間撐出 V 形縫隙，往台場公園砲台方向因此出現
 * 平行條紋與三角形的水藍色破洞。現在整片草地只有**一個**不旋轉的實心多邊形：
 * ・左右緣各比沙灘多伸 `margin`（1.5m）咬進鄰接陸地，接縫不可能開天窗；
 * ・南緣一路鋪到 `maxZ`（＝陸地南緣），中間沒有任何分段或縫線；
 * ・頂面 Y=0，比海面（−0.08）高 0.08m，往下厚 0.8m 深嵌成實心量體。
 */
export const ODAIBA_PARK_BEACH_BACK = {
  margin: 1.5,
  minX: ODAIBA_PARK_BEACH.minX - 1.5,
  maxX: ODAIBA_PARK_BEACH.maxX + 1.5,
  minZ: ODAIBA_PARK_BEACH.inlandZ,
  maxZ: ODAIBA_PARK_SOUTH_EDGE_Z,
  topY: 0,
  thickness: 0.8,
} as const;

/**
 * 南側城市柏油地基：商場地基廣場後方一路到ゆりかもめ廊道以南的整片柏油地坪。
 *
 * 頂面 Y=0.019：比草地（0）高 19mm（符合地坪分層 ≥0.015 的防閃爍規範），
 * 又比外環道路路基下緣（0.02）低 1mm，兩層不共面、也不會互相打架；
 * 商場地基廣場（z 18.1～19.9）與它剛好接壤、不重疊。
 */
export const ODAIBA_PARK_CITY_APRON = {
  minX: -104,
  maxX: 116,
  minZ: 19.9,
  maxZ: 26,
  topY: 0.019,
  thickness: 0.6,
} as const;

/**
 * 金色沙灘上的躺椅與海灘傘落點（[x, z]）。
 *
 * 一律由 `odaibaParkBeachFurniture` 依沙面高度貼地生成：
 * 躺椅朝向海面（−Z），海灘傘插在躺椅內陸側 1.35m 處。
 */
export const ODAIBA_PARK_BEACH_SPOTS: readonly (readonly [number, number])[] = [
  [-45, -11.7],
  [14, -11.6],
  [21, -12.6],
  [31, -12.8],
  [38, -11.9],
];

/** 沙灘躺椅的尺寸（木框、椅墊、斜靠背與椅腳）。 */
export const ODAIBA_PARK_LOUNGER = {
  /** 四支深暖木椅腳：柱徑與「深嵌沙面」的深度。 */
  legRadius: 0.045,
  legInset: 0.05,
  /** 椅腳埋進沙面以下的深度（`minY <= groundY - 0.02`）。 */
  legSink: 0.05,
  /** 椅面離沙面的高度（椅腳淨高）。 */
  deckHeight: 0.26,
  /** 實心木框底座的厚度與外框尺寸。 */
  frameThickness: 0.08,
  frameWidth: 0.74,
  frameDepth: 1.5,
  /** 藍色椅墊：緊貼木框頂面，長度比木框短一截。 */
  cushionWidth: 0.62,
  cushionDepth: 1.02,
  cushionThickness: 0.07,
  /** 斜靠背：與椅墊後緣物理鉸接，後傾 34°。 */
  backWidth: 0.62,
  backLength: 0.62,
  backThickness: 0.06,
  backTilt: 0.6,
  /** 海灘傘：插進沙面 0.12m，傘面高 2.05m。 */
  parasolRadius: 1.15,
  parasolHeight: 2.05,
  parasolOffsetZ: 1.35,
} as const;
