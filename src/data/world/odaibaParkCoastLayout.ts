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
 * 金色沙灘內緣的「壓邊補土」與外海平滑浪花。
 *
 * 沙灘陸側內緣**不再**用一圈跟著水際線旋轉的斜切沙塊去拼：斜切箱體的內陸角
 * 會往內縮，於是石磚大道／親水木棧道的交界就露出一整排鋸齒狀的三角形海水縫。
 * 現在改成「旋轉沙段只鋪到水際線、內陸側由三片不旋轉的平直沙台壓進去」：
 * ・水平重疊 `overlap`（1.1m）壓進石磚大道與木棧道正下方，接縫 100% 封死；
 * ・最上層沙台頂面 `topY`（0.02）比鋪面（石磚 0.04／木棧道 0.04）低 0.02，
 *   三個沙台再各自拉開 `lift`（0.02），完全不會共面閃爍；
 * ・沙台一路往海側分三階降到 −0.02，最後與沙面（−0.04）只剩 2cm 小落差。
 */
export const ODAIBA_PARK_BEACH_SEAM = {
  /** 壓進石磚大道與木棧道正下方的水平重疊（施工單要求 ≥1.0m）。 */
  overlap: 1.1,
  /** 沙台左右緣與沙灘同寬（再往外伸就會在水際線末端露出沙舌）。 */
  padX: 0,
  /** 三階沙台：最高一階頂面高度、每階高差與每階往海側的寬度。 */
  steps: 3,
  stepDepth: 0.55,
  topY: 0.02,
  lift: 0.02,
  /** 沙台往下深嵌到水面以下，不會從側面看到透空的地皮。 */
  bottomY: -0.12,
} as const;

/**
 * 外海側的平滑浪花線（沿著弧形水際線切成旋轉薄板）。
 *
 * 舊版是一排「不旋轉的方形白色薄盒」沿著弧線排開，接縫處互不連續，
 * 看起來就是一整排生硬的鋸齒方塊。現在每一段都繞 Y 軸轉到水際線的切線方向、
 * 長度再交疊 16%，白色浪花就變成一道連續平滑的弧線波紋。
 */
export const ODAIBA_PARK_FOAM = {
  bands: 2,
  /** 每一道浪花帶的縱深與往外的間距。 */
  bandDepth: 0.34,
  bandGap: 0.36,
  /** 浪花帶離水際線的最近距離。 */
  inset: 0.24,
  /** 每一段的長度放大倍率（交疊後接縫不會斷）。 */
  overlapRatio: 1.16,
  minLength: 0.24,
  /** 兩道浪花帶的高度：貼著水面浮起，不與沙面共面。 */
  lift: 0.012,
  liftStep: 0.008,
} as const;

/**
 * 金色沙灘上的躺椅與海灘傘落點（[x, z]）。
 *
 * 一律由 `odaibaParkBeachFurniture` 依沙面高度貼地生成：
 * 躺椅朝向海面（−Z），海灘傘插在躺椅內陸側 1.35m 處。
 * 躺椅只擺在「寬闊沙灘空曠處」：舊版西端（−45, −11.7）那一組剛好插在
 * 返回主島出口光圈前的木棧道、黑色欄杆與復古路燈之間（傘面直接穿進木板），已整組刪除。
 */
export const ODAIBA_PARK_BEACH_SPOTS: readonly (readonly [number, number])[] = [
  [14, -12.6],
  [21, -13],
  [31, -13],
  [34, -12.6],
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
