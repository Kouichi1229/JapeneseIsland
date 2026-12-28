/**
 * 瀬長島度假區草地花草的散佈避讓圈（純計算）。
 *
 * 廣場石板、白色露台、跨海木橋、星砂沙洲與海岸木棧道都不可長出花草：
 * 木棧道沿弧線取樣成一連串圓圈，連板面與兩側淨空帶一起清空，
 * 3D 草地散佈與測試共用同一份清單。本檔禁止引入 three／React。
 */
import {
  SENAGA_COAST_BOARDWALK_CLEARANCE,
  SENAGA_COAST_BOARDWALK_WIDTH,
} from '../../../data/okinawa/senagaPlazaAvenue';
import type { MeadowAvoidCircle } from './okinawaGroundBlend';
import { senagaBoardwalkAvoidCircles } from './okinawaSenagaBoardwalk';

/** 木棧道沿線要清空的半徑：板面半寬＋兩側淨空帶。 */
export const SENAGA_BOARDWALK_MEADOW_CLEAR_RADIUS =
  SENAGA_COAST_BOARDWALK_WIDTH / 2 + SENAGA_COAST_BOARDWALK_CLEARANCE;

/** 度假區開放主島空地的花草避讓圈。 */
export const RESORT_MEADOW_AVOID: readonly MeadowAvoidCircle[] = [
  { x: 0, z: 11.5, radius: 15 },
  { x: -14, z: 6, radius: 9 },
  { x: 0, z: -22, radius: 4 },
  { x: 0, z: -31, radius: 9 },
  ...senagaBoardwalkAvoidCircles(SENAGA_BOARDWALK_MEADOW_CLEAR_RADIUS),
];
