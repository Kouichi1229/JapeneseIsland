/**
 * 御台場沙盒「分區⑤：台場公園（第三台場跡）」的細部尺寸表
 * （純資料，禁 React／three）。
 *
 * 第三台場是一座實心的六角形砲台：外圈是江戶時代的斜坡梯形石垣護岸
 * （上窄下寬、分層砌石、連續壓頂），頂面一圈石砌矮胸牆圍住砲台區；
 * 中央草坡土壘上是綠意草坡、碎石環形步道、沿海黑松林與四大史跡
 * （砲台跡・火薬庫跡・陣屋跡・かまど跡），每處遺跡旁都有日英雙語解說牌。
 *
 * 台場公園主入口（跨海陸橋橋頭）改為平緩石垣夾道：兩側對稱的低矮御影石墩，
 * 沒有任何斜插在土坡上的巨大灰方塊，也沒有生硬的門框石條。
 */

/** 分區⑤：台場公園（第三台場跡）大型六角星形石垣土壘半島。 */
export const ODAIBA_PARK_FORT = {
  center: [52, -30] as const,
  /** 石垣外緣（六角形外接圓半徑）與石垣頂面半徑。 */
  wallRadius: 10,
  terraceRadius: 9.5,
  /** 草坡土壘頂面半徑與高台高度。 */
  plateauRadius: 7.8,
  plateauY: 2.35,
  rotation: Math.PI / 6,
  /** 連續石階：從石垣頂面（terraceRadius）走到高台邊緣（plateauRadius）。 */
  stair: { width: 2.4, steps: 8 },
} as const;

/** 分區⑤：連接東側海堤步道與石垣陸橋（走上土壘高台）。 */
export const ODAIBA_PARK_BRIDGE = {
  from: [52, -9] as const,
  to: [52, -20.4] as const,
  width: 2.6,
  railHeight: 0.55,
} as const;

/** 分區⑤：台場公園入口的雙柱史跡導覽牌（陸橋橋頭、面向海濱大道）。 */
export const ODAIBA_PARK_FORT_SIGN = {
  x: 48.4,
  z: -8.4,
  yaw: -Math.PI / 2 + 0.12,
  postSpan: 1.8,
  postHeight: 1.4,
  postSize: 0.1,
  boardWidth: 2.2,
  boardHeight: 0.6,
  boardThickness: 0.06,
} as const;

/** 分區⑤：四大歷史遺跡造景（全部落在高台平面內）。 */
export const ODAIBA_PARK_RELICS = {
  /** 砲台跡：南側海堤上一整條石砌砲座，三門青銅古砲並排對準東京灣。 */
  cannon: { x: 51.6, z: -34, width: 7.4, depth: 1.8, yaw: 0.02 },
  magazine: { x: 48.4, z: -27.6, width: 3.2, depth: 2.5, yaw: -0.06 },
  jinya: { x: 55.6, z: -27.4, width: 3.4, depth: 2.6, yaw: 0.04 },
  kamado: { x: 54.4, z: -30.8, width: 1.7, depth: 1.5, yaw: 0.2 },
} as const;

/** 石垣護岸的分層砌石：每層高度、外凸量與層數（上窄下寬的斜坡梯形）。 */
export const ODAIBA_PARK_FORT_WALL = {
  /** 石垣底緣（深嵌水面以下）與頂面（石垣平台走面）。 */
  bottomY: -0.55,
  topY: 1,
  /** 底緣外接圓半徑：比石垣頂面再外張，形成江戶石垣的斜坡收分。 */
  bottomRadius: 10.9,
  segments: 6,
  /** 分層壓頂石：層數、單層高度與外凸量。 */
  courses: 7,
  courseHeight: 0.2,
  courseBite: 0.07,
} as const;

/** 土壘高台的碎石環形步道與綠色草坡（整個高台不再是光禿的灰色石板）。 */
export const ODAIBA_PARK_FORT_PATH = {
  /** 碎石環形步道的外緣與內緣半徑。 */
  outerRadius: 6.9,
  innerRadius: 5.5,
  /** 步道與內圈草地的抬升高度（避免與草坡共面閃爍）。 */
  gravelLift: 0.015,
  grassLift: 0.031,
  segments: 24,
} as const;

/** 砲台入口的平緩石垣夾道：兩側對稱的低矮御影石墩（取代斜插灰方塊與門框石條）。 */
export const ODAIBA_PARK_FORT_GATE = {
  /** 御影石墩：高度、斷面、間距與柱頭壓頂。 */
  bollardHeight: 0.82,
  bollardSize: 0.42,
  bollardCap: 0.1,
  /** 入口夾道的矮石牆：每一階的高度、厚度與沿石階的踏面長度。 */
  cheekHeight: 0.44,
  cheekThickness: 0.3,
  scratch: 0.02,
} as const;

/**
 * 砲台跡的青銅古砲群：主砲座由 `ODAIBA_PARK_RELICS.cannon` 提供，
 * 這裡再補左右兩門同型古砲，三門一起對準東京灣海面。
 * 砲座、砲架、木輪、砲彈堆與砲眼胸牆的展開尺寸。
 */
export const ODAIBA_PARK_FORT_BATTERY = {
  /** 砲台上的三門古砲（主砲座由 `ODAIBA_PARK_RELICS.cannon` 提供，砲口一律朝海 −Z）。 */
  guns: [
    { x: 49.2, z: -34.0, yaw: 0.16 },
    { x: 51.6, z: -34.0, yaw: 0.02 },
    { x: 54.0, z: -34.0, yaw: -0.14 },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number }>,
  /** 石砌砲座與砲眼胸牆的尺寸（三座砲眼由同一座石砌砲台串起來）。 */
  platform: { width: 7.4, depth: 1.8, height: 0.44 },
  embrasure: { width: 2.2, height: 0.62, thickness: 0.4, offset: 0.35 },
  /** 青銅砲身：尾徑、口徑、長度、仰角與離砲座頂面的架高。 */
  barrel: { breech: 0.16, muzzle: 0.1, length: 1.5, elevation: 0.21, lift: 0.36 },
  /** 砲彈堆的半徑與數量（沿砲座兩側堆放）。 */
  shot: { radius: 0.11, perGun: 4 },
} as const;

/**
 * 高台上的沿海黑松與常綠樹林候選座標（[x, z, 樹高, 種類]）。
 *
 * 真正的落點由 `odaibaParkFortTrees()` 依遺跡、解說牌視野與碎石步道淨距解算：
 * 樹幹深嵌草坡 0.08m，與石垣遺跡至少留 1.0m，擋到解說牌正前方視野的候選一律淘汰。
 */
/** 高台中央（碎石步道以內）的疏林：[x, z, 樹高, 種類]。 */
export const ODAIBA_PARK_FORT_TREES: readonly (readonly [number, number, number, 'pine' | 'evergreen'])[] = [
  [49.7, -31.3, 2.4, 'evergreen'],
  [52.4, -32.4, 2.8, 'pine'],
  [54.4, -31.2, 2.3, 'evergreen'],
  [50.2, -28.9, 2.7, 'pine'],
] as const;

/**
 * 沿海黑松林的環形候選：沿著土壘斜坡（六角軸向半徑 `hexRadius`）繞一圈，
 * 真正的落點由 `odaibaParkFortTrees()` 再過濾入口動線、遺跡與解說牌視野。
 */
export const ODAIBA_PARK_FORT_TREE_RING = {
  hexRadius: 8.32,
  count: 22,
  startAngle: 0.16,
  /** 樹高在 `minHeight`～`maxHeight` 之間交錯，避免一整排複製貼上的同高圓錐。 */
  minHeight: 2.1,
  maxHeight: 3.0,
} as const;

/** 高台石刻遺構的碰撞與淨距基準（遺跡包圍盒彼此至少留 1.25m）。 */
export const ODAIBA_PARK_FORT_RELIC_GAP = 1.25;

/**
 * 每處史跡解說牌：牌面站在遺跡外側、文字面朝向碎石環形步道（正反兩面都有文字）。
 *
 * `clearance` 是牌框／雙柱與任何建築牆體的最小安全淨距（0.8m）：舊版火薬庫跡的
 * 木牌左半邊直接嵌進灰色石砌牆體裡，牌面被吃掉一半。
 */
export const ODAIBA_PARK_FORT_BOARD = {
  postSpan: 1.15,
  postHeight: 0.95,
  postSize: 0.08,
  boardWidth: 1.35,
  boardHeight: 0.46,
  boardThickness: 0.05,
  /** 牌面（含雙柱）離任何建築／史跡包圍盒的淨距。 */
  clearance: 0.8,
  /** 正反兩面文字貼圖各自往牌框外推的距離（≥0.015 防閃爍）。 */
  faceGap: 0.02,
} as const;
