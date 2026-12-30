/**
 * 瀬長島（ウミカジテラス）度假區的地面高度與廣場散步遊客軌跡（純計算）。
 *
 * 度假區只有一層平地：整片中央淺暖色方形大廣場與外圍草地的高度嚴格恆等於 y = 0，
 * 唯一合法的高度是左側白色露台建築群本身的石階與山頂木棧台（見 `okinawaSenagaTerrace`）。
 * 舊版把整座沙盒的五區地形都套進度假區，廣場東北角因此疊到首里丘陵與首里城正殿，
 * 玩家走過去會踩到看不見的 1～3m 斜坡而浮空；本檔只回傳露台高度，其餘一律 0。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  SENAGA_CLUSTER,
  SENAGA_DECK,
  SENAGA_TOTAL_DEPTH,
} from '../../../data/okinawa/senagaTerrace';
import type { SenagaPlazaTourist } from '../../../data/okinawa/senagaPlaza';
import { senagaClusterHeightAt } from './okinawaSenagaTerrace';
import { taketomiBridgeHeightAt } from './okinawaWalkSurface';

export const SENAGA_RESORT_GROUND_Y = 0;

/** 白色露台建築群（含三層平台、石階與山頂木棧台）的平面外框。 */
export const SENAGA_TERRACE_FOOTPRINT = {
  minX: SENAGA_CLUSTER.centerX - SENAGA_CLUSTER.halfWidth,
  maxX: SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth,
  minZ: SENAGA_CLUSTER.frontZ - SENAGA_TOTAL_DEPTH - SENAGA_DECK.depth,
  maxZ: SENAGA_CLUSTER.frontZ,
} as const;

/** 是否落在露台建築群的平面外框內（`margin` 為額外容許的外擴距離）。 */
export function isInsideSenagaTerraceFootprint(x: number, z: number, margin = 0): boolean {
  return x >= SENAGA_TERRACE_FOOTPRINT.minX - margin
    && x <= SENAGA_TERRACE_FOOTPRINT.maxX + margin
    && z >= SENAGA_TERRACE_FOOTPRINT.minZ - margin
    && z <= SENAGA_TERRACE_FOOTPRINT.maxZ + margin;
}

/**
 * 度假區走面高度：草地與廣場嚴格為 0，只有白色露台的石階與木棧台、
 * 以及通往星砂沙洲的跨海木橋保留合法高度。
 * 首里丘陵、首里城正殿與單軌月台都不屬於這座島，一律不計入。
 */
export function senagaResortHeightAt(x: number, z: number): number {
  return Math.max(SENAGA_RESORT_GROUND_Y, senagaClusterHeightAt(x, z), taketomiBridgeHeightAt(x, z));
}

export interface SenagaPlazaWalkPoint {
  x: number;
  z: number;
  yaw: number;
}

/**
 * 廣場散步遊客在 `elapsedSeconds` 時的位置與面向：`from` ↔ `to` 以 ping-pong 來回，
 * `periodSeconds = 0` 代表站定看海。3D 人物與靠近問候的感應圈共用同一個函式。
 */
export function senagaPlazaTouristPoint(
  tourist: SenagaPlazaTourist,
  elapsedSeconds: number,
): SenagaPlazaWalkPoint {
  if (tourist.periodSeconds <= 0) {
    return { x: tourist.from.x, z: tourist.from.z, yaw: tourist.facing };
  }
  const elapsed = Number.isFinite(elapsedSeconds) ? Math.max(0, elapsedSeconds) : 0;
  const t = (elapsed % tourist.periodSeconds) / tourist.periodSeconds;
  const pingPong = t < 0.5 ? t * 2 : (1 - t) * 2;
  const direction = Math.atan2(tourist.to.x - tourist.from.x, tourist.to.z - tourist.from.z);
  return {
    x: tourist.from.x + (tourist.to.x - tourist.from.x) * pingPong,
    z: tourist.from.z + (tourist.to.z - tourist.from.z) * pingPong,
    yaw: t < 0.5 ? direction : direction + Math.PI,
  };
}
