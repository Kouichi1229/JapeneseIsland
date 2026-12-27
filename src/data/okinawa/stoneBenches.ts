/**
 * 沖繩旅行島的白色石長椅座標（純資料層）。
 *
 * 海邊石椅沿用 `senagaPlaza` 的 `SENAGA_PLAZA_BENCHES`（3D 已改為白色石椅），
 * 這裡再補上中央太陽花鐘噴水池外圍的一圈石砌長椅，以及星砂の浜沙灘石椅；
 * 三組都會併入 `benchSpots` 的坐下清冊。不得引入 Three.js／React。
 */
import type { OkinawaTourZoneId } from './tourZones';
import { SENAGA_PLAZA_REST_ISLAND } from './senagaPlazaDecor';

export interface OkinawaStoneBenchDef {
  id: string;
  zoneId: OkinawaTourZoneId;
  x: number;
  z: number;
  /** 0 = 椅面朝 +z；沿徑向朝外。 */
  rotation: number;
  width: number;
  seatTop: number;
  /** true = 沒有椅背的長條石凳（海邊步道、沙灘休憩用）。 */
  backless?: boolean;
}

/** 石椅椅面高度：與木長椅相同，角色 `pose="sit"` 直接對齊。 */
export const OKINAWA_STONE_BENCH_SEAT_TOP = 0.46;

/** 中央噴水池外圍的石砌長椅：座面貼著花圃矮牆，面向外側廣場（南側留給花圃分隔帶）。 */
const FOUNTAIN_SEAT_RADIUS = SENAGA_PLAZA_REST_ISLAND.radius + 0.3;
const FOUNTAIN_SEAT_ANGLES = [0, Math.PI / 3, -Math.PI / 3, (2 * Math.PI) / 3, (-2 * Math.PI) / 3] as const;

export const SENAGA_FOUNTAIN_STONE_BENCHES: readonly OkinawaStoneBenchDef[] = FOUNTAIN_SEAT_ANGLES.map(
  (angle, index) => ({
    id: `senaga-fountain-bench-${index}`,
    zoneId: 'senagajima' as const,
    x: SENAGA_PLAZA_REST_ISLAND.x + Math.sin(angle) * FOUNTAIN_SEAT_RADIUS,
    z: SENAGA_PLAZA_REST_ISLAND.z + Math.cos(angle) * FOUNTAIN_SEAT_RADIUS,
    rotation: angle,
    width: 1.2,
    seatTop: OKINAWA_STONE_BENCH_SEAT_TOP,
  }),
);

/** 星砂の浜沙灘石椅：面向外海，與唯一一組水牛車木牌保持安全距離。 */
export const TAKETOMI_BEACH_STONE_BENCHES: readonly OkinawaStoneBenchDef[] = [
  {
    id: 'taketomi-beach-stone-bench',
    zoneId: 'taketomi-beach',
    x: -3.2,
    z: -31.8,
    rotation: Math.PI,
    width: 1.5,
    seatTop: OKINAWA_STONE_BENCH_SEAT_TOP,
  },
  {
    // 星砂沙洲南側的無椅背長條石凳：面向外海，讓玩沙的旅客可以並肩休息。
    id: 'taketomi-flat-stone-bench',
    zoneId: 'taketomi-beach',
    x: 3.4,
    z: -35.4,
    rotation: Math.PI,
    width: 1.6,
    seatTop: OKINAWA_STONE_BENCH_SEAT_TOP,
    backless: true,
  },
];

/**
 * 瀬長島海邊步道的無椅背長條石凳：沿著通往星砂海灘的木棧道兩側擺放，
 * 座面高度與其他石椅一致，全部註冊進 `benchSpots` 的可坐清冊。
 */
export const SENAGA_BOARDWALK_STONE_BENCHES: readonly OkinawaStoneBenchDef[] = [
  {
    id: 'senaga-boardwalk-flat-bench-north',
    zoneId: 'senagajima',
    x: -9.0,
    z: -3.0,
    rotation: Math.PI / 2,
    width: 1.6,
    seatTop: OKINAWA_STONE_BENCH_SEAT_TOP,
    backless: true,
  },
  {
    id: 'senaga-boardwalk-flat-bench-south',
    zoneId: 'senagajima',
    x: -9.2,
    z: -8.0,
    rotation: Math.PI / 2,
    width: 1.6,
    seatTop: OKINAWA_STONE_BENCH_SEAT_TOP,
    backless: true,
  },
];

export const OKINAWA_FOUNTAIN_BENCH_COUNT = SENAGA_FOUNTAIN_STONE_BENCHES.length;
