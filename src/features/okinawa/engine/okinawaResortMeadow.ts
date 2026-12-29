/**
 * 瀬長島度假區草地花草的散佈避讓圈（純計算）。
 *
 * 廣場石板、白色露台、跨海木橋、星砂沙洲與海岸木棧道都不可長出花草：
 * 木棧道沿弧線取樣成一連串圓圈，連板面與兩側淨空帶一起清空；
 * 每一張椅子（木椅、石椅、桌椅組）外圈也各留一個避讓圈，
 * 花草不會再從椅面或桌腳長出來。3D 草地散佈與測試共用同一份清單。
 * 本檔禁止引入 three／React。
 */
import {
  SENAGA_COAST_BOARDWALK_PLANT_CLEARANCE,
  SENAGA_COAST_BOARDWALK_WIDTH,
} from '../../../data/okinawa/senagaPlazaAvenue';
import { OKINAWA_STATIC_BENCH_SPOTS } from '../../../data/okinawa/benchSpots';
import type { MeadowAvoidCircle } from './okinawaGroundBlend';
import { senagaBoardwalkAvoidCircles } from './okinawaSenagaBoardwalk';

/** 木棧道沿線要清空的半徑：板面半寬＋花草專用的淨空帶（1.2m 以上）。 */
export const SENAGA_BOARDWALK_MEADOW_CLEAR_RADIUS =
  SENAGA_COAST_BOARDWALK_WIDTH / 2 + SENAGA_COAST_BOARDWALK_PLANT_CLEARANCE;

/** 椅子外圈的避讓半徑：比 2.2m 的座椅淨空再多留 0.1m 給花草本身的尺寸。 */
export const SENAGA_SEAT_MEADOW_CLEAR_RADIUS = 2.3;

/** 度假區裡每一張可坐椅子的避讓圈（含木棧道轉彎的無椅背石凳）。 */
export const SENAGA_SEAT_MEADOW_AVOID: readonly MeadowAvoidCircle[] =
  OKINAWA_STATIC_BENCH_SPOTS
    .filter((seat) => seat.zoneId === 'senagajima')
    .map((seat) => ({ x: seat.x, z: seat.z, radius: SENAGA_SEAT_MEADOW_CLEAR_RADIUS }));

/** 度假區開放主島空地的花草避讓圈。 */
export const RESORT_MEADOW_AVOID: readonly MeadowAvoidCircle[] = [
  { x: 0, z: 11.5, radius: 15 },
  { x: -14, z: 6, radius: 9 },
  { x: 0, z: -22, radius: 4 },
  { x: 0, z: -31, radius: 9 },
  ...senagaBoardwalkAvoidCircles(SENAGA_BOARDWALK_MEADOW_CLEAR_RADIUS),
  ...SENAGA_SEAT_MEADOW_AVOID,
];
