/**
 * 首里赤瓦古民家民宿「美ら島の宿」的建築尺度與緣側座位（純資料層）。
 *
 * 建築搬到首里站東側的寬闊綠地，正面朝向 +z 的庭院：
 * 四面斜降的寄棟造赤瓦屋頂、左右對稱的屋脊風獅爺、可坐的開放式木緣側，
 * 以及懸在屋簷下的木質招牌。3D 組裝在
 * `components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx`。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { OkinawaTourZoneId } from './tourZones';

export const SHURI_MINSHUKU = {
  /** 建築中心（世界座標）；位於首里站東南側的平地綠地。 */
  x: 16.0,
  z: 5.8,
  /** 主體牆面寬度與進深（不含緣側與屋簷）。 */
  bodyWidth: 10.4,
  bodyDepth: 6.8,
  bodyHeight: 2.5,
  /** 榻榻米與緣側木地板的踏面高度。 */
  floorY: 0.42,
  /** 正面開放式木緣側的進深。 */
  engawaDepth: 1.0,
  /** 屋簷外伸量與屋頂坡度高度（略收低讓赤瓦屋頂更輕巧）。 */
  roofOverhang: 1.0,
  roofRise: 1.0,
  /** 屋脊半長；兩端各安座一尊風獅爺。 */
  ridgeHalf: 3.2,
  roofEaveY: 2.55,
  /** 木匾中心高度與距離正面的外推量。 */
  signY: 2.24,
  signZ: 0.54,
} as const;

/** 建築正面（緣側外緣）的世界 z。 */
export const SHURI_MINSHUKU_FRONT_Z = SHURI_MINSHUKU.z + SHURI_MINSHUKU.bodyDepth / 2;

/** 赤瓦屋頂外緣的水平投影（含四面出簷）：高架軌道淨空與測試共用。 */
export const SHURI_MINSHUKU_ROOF_FOOTPRINT = {
  minX: SHURI_MINSHUKU.x - SHURI_MINSHUKU.bodyWidth / 2 - SHURI_MINSHUKU.roofOverhang,
  maxX: SHURI_MINSHUKU.x + SHURI_MINSHUKU.bodyWidth / 2 + SHURI_MINSHUKU.roofOverhang,
  minZ: SHURI_MINSHUKU.z - SHURI_MINSHUKU.bodyDepth / 2 - SHURI_MINSHUKU.roofOverhang,
  maxZ: SHURI_MINSHUKU.z + SHURI_MINSHUKU.bodyDepth / 2 + SHURI_MINSHUKU.roofOverhang,
} as const;

/** 實體牆面的碰撞箱（緣側保持敞開可走，不列入碰撞）。 */
export const SHURI_MINSHUKU_OBSTACLE = {
  minX: SHURI_MINSHUKU.x - SHURI_MINSHUKU.bodyWidth / 2 - 0.16,
  maxX: SHURI_MINSHUKU.x + SHURI_MINSHUKU.bodyWidth / 2 + 0.16,
  minZ: SHURI_MINSHUKU.z - SHURI_MINSHUKU.bodyDepth / 2 - 0.16,
  maxZ: SHURI_MINSHUKU_FRONT_Z,
} as const;

export interface ShuriEngawaBenchDef {
  id: string;
  zoneId: OkinawaTourZoneId;
  x: number;
  z: number;
  rotation: number;
  width: number;
  seatTop: number;
}

const ENGAWA_SEAT_Z = SHURI_MINSHUKU_FRONT_Z + 0.42;

/**
 * 緣側只有左右兩側各一張長椅：中央留給「入住古民家」的門牆點擊熱區，
 * 坐下互動點與拉門熱區互不重疊（見 art-fix 熱區測試）。
 */
export const SHURI_ENGAWA_BENCHES: readonly ShuriEngawaBenchDef[] = [
  {
    id: 'shuri-engawa-bench-west',
    zoneId: 'shuri-street',
    x: 13.0,
    z: ENGAWA_SEAT_Z,
    rotation: 0,
    width: 2,
    seatTop: SHURI_MINSHUKU.floorY,
  },
  {
    id: 'shuri-engawa-bench-east',
    zoneId: 'shuri-street',
    x: 19.9,
    z: ENGAWA_SEAT_Z,
    rotation: 0,
    width: 2,
    seatTop: SHURI_MINSHUKU.floorY,
  },
];

/** 庭院木桌的座標：長椅與大樹分居左右，中央保留散步動線。 */
export const SHURI_MINSHUKU_GARDEN = {
  table: { x: SHURI_MINSHUKU.x + 1.0, z: SHURI_MINSHUKU_FRONT_Z + 3.2 },
  tree: { x: SHURI_MINSHUKU.x - 4.4, z: SHURI_MINSHUKU_FRONT_Z + 2.4, scale: 1.25 },
  /** 南北長椅離桌心的距離、座面高度與座寬（3D 與可坐清冊共用）。 */
  benchOffset: 0.82,
  benchSeatTop: 0.35,
  benchWidth: 1.5,
} as const;

/** 古民家正前方的無椅背白石凳（緣側石階）：3D 幾何與坐下互動點共用同一組數字。 */
export const SHURI_MINSHUKU_FRONT_STOOL = {
  x: SHURI_MINSHUKU.x,
  z: SHURI_MINSHUKU.z + 4.85,
  width: 2.4,
  depth: 0.5,
  seatTop: SHURI_MINSHUKU.floorY,
} as const;
