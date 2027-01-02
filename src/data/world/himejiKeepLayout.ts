/**
 * 姬路城「白鷺城」大天守的量體資料（純資料）。
 *
 * 五重層疊的白漆喰城牆、每層外展的黑瓦飛簷、對稱的千鳥破風、
 * 屋脊兩端的金鯱，以及左右連立的渡櫓與小天守。
 * 座標是「姬路城本地座標」：原點在石垣平台正中央，
 * Y 一律由 `HIMEJI_CASTLE_BASE.topY`（平台頂）往上堆疊。
 * 3D 幾何與守門測試共用這一份資料，元件內不得硬寫尺寸。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

/** 大天守的五重收分：每往上一層，面寬同步內縮（平面近方形，四坡屋瓦才收得乾淨）。 */
export const HIMEJI_KEEP_TIERS: ReadonlyArray<{ width: number }> = [
  { width: 2.2 },
  { width: 1.9 },
  { width: 1.62 },
  { width: 1.34 },
  { width: 1.08 },
];

/** 大天守的立面配色與構造尺寸。 */
export const HIMEJI_KEEP = {
  /** 白漆喰（施工單指定色）。 */
  wallColor: '#F5F3EE',
  /** 深煙燻黑瓦（施工單指定色）。 */
  roofColor: '#26292E',
  /** 屋簷邊緣的亮白灰泥飾邊（白漆喰目地）。 */
  trimColor: '#FFFFFF',
  /** 最底層略帶米白的漆喰牆基。 */
  podiumColor: '#EDE8DB',
  /** 連子窓的深棕色細格柵與夜間暖光。 */
  windowColor: '#3B2820',
  windowGlow: '#FFE9C4',
  /** 千鳥破風：白漆喰山牆＋黑瓦博風邊框。 */
  gableWallColor: '#F5F3EE',
  gableFrameColor: '#26292E',
  /** 屋脊兩端的暗金／青銅鯱鉾（施工單指定色系）。 */
  shachihokoColor: '#B08A3E',
  shachihokoDarkColor: '#8A6A2C',
  /** 每一層漆喰牆的高度與層距（白牆要比黑瓦高，白鷺展翅的層次才出得來）。 */
  wallHeight: 0.36,
  tierPitch: 0.52,
  /**
   * 牆體與屋簷的物理交疊量（公尺）。
   * 中間各層的牆體下緣再往下埋 `wallOverlap`，最頂層牆體上緣往上埋 `wallOverlap`，
   * 因此瓦面與白牆永遠是交疊的實體，360 度側視都不會出現透光縫隙。
   */
  wallOverlap: 0.15,
  /** 飛簷的外展量與瓦面厚度。 */
  eaveOverhang: 0.17,
  eaveThickness: 0.04,
  trimThickness: 0.016,
  /** 連子窓：每層幾扇、每扇幾根格柵。 */
  windowsPerTier: 2,
  windowSlats: 4,
  windowHeight: 0.12,
  windowWidth: 0.26,
} as const;

/** 大入母屋（最頂層）屋脊與鯱鉾。 */
export const HIMEJI_KEEP_TOP = {
  /** 屋脊（大棟）的高度與長度，兩端各立一隻鯱。 */
  ridgeLength: 1.24,
  ridgeHeight: 0.07,
  roofHeight: 0.34,
  eaveWidth: 1.86,
  eaveDepth: 1.62,
  /** 鯱鉾的水滴形魚身：頭朝內、尾向上外翻。 */
  shachihokoScale: 1,
} as const;

/** 左右連立式小天守（渡櫓＋小天守）。 */
export const HIMEJI_SMALL_KEEPS = {
  /** 渡櫓（白漆喰長廊）由大天守側面接到小天守。 */
  corridor: { length: 0.62, height: 0.3, depth: 0.46, x: 1.2, z: -0.42 },
  /** 小天守的兩層量體。 */
  tower: { width: 0.62, depth: 0.6, lowerHeight: 0.46, upperWidth: 0.48, upperDepth: 0.46, upperHeight: 0.3, x: 1.5, z: -0.42 },
  /**
   * 上層塔身牆體往屋瓦裡埋的深度（公尺）。
   * 塔身比四坡錐窄，屋瓦只能略壓過牆頂，壓得更低牆角反而會穿出瓦面，
   * 所以這裡取 0.03m：屋瓦下緣仍低於牆頂，層間同樣零縫隙。
   */
  roofOverlap: 0.03,
  roofColor: '#26292E',
  wallColor: '#F5F3EE',
  trimColor: '#FFFFFF',
} as const;

/** 城垣旁點綴的粉白櫻花樹（姬路島本地座標，繞在護城河外圈草地上）。 */
export const HIMEJI_CASTLE_SAKURA: ReadonlyArray<{ x: number; z: number; scale: number }> = [
  { x: -5.6, z: 1.5, scale: 0.9 },
  { x: 5.6, z: 1.5, scale: 0.82 },
  { x: -5.2, z: -3.1, scale: 0.76 },
  // 原本站在 (5.2, -3.1) 的櫻花正好壓在特產店・白鷺土產所的攤位上（樹冠嵌進紅柱與櫃檯），
  // 改種到護城河外圈東側草地，與攤位包圍盒保持 1.5m 以上淨距。
  { x: 6.8, z: -0.2, scale: 0.86 },
];

/** 粉白櫻花（姬路島的春天色）。 */
export const HIMEJI_SAKURA_COLOR = '#F6D8E4';
