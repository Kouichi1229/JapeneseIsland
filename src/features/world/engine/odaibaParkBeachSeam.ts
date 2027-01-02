/**
 * 分區③：沙灘與鋪面交界「零漏水接縫」與外海平滑浪花（純數學，禁 three／React）。
 *
 * 問題：沙灘沿著弧形水際線切成旋轉沙段，斜切箱體的內陸角會往內縮，
 * 石磚大道（z＝−7.6、寬 3.6）與親水木棧道的交界就露出一整排
 * 鋸齒狀三角形海水縫，底下直接透出 −0.08 的海水平面。
 *
 * 解法：沙段只負責水際線；內陸側改由 `odaibaParkBeachSkirt()` 的三片
 * **不旋轉平直沙台**壓進鋪面正下方（水平重疊 ≥1.0m、頂面比鋪面低 0.02），
 * 接縫自然 100% 封死，而且每一層都拉開 ≥0.015 不會 Z-Fighting。
 * `odaibaParkFoamRibbon()` 再沿著水際線的切線鋪出兩道連續浪花波紋。
 */
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_SEAM as SEAM,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_FOAM as FOAM,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_ROAD_LAYER, ODAIBA_PARK_TRUNK } from '../../../data/world/odaibaParkRoads';
import { odaibaParkBeachSegments, odaibaParkShoreZ } from './odaibaParkTerrain';

/** 鋪面（石磚大道與親水木棧道）的實際頂面高度。 */
export const ODAIBA_PARK_PAVING_TOP_Y = {
  /** 石磚是 0.016m 厚的薄片，中心在 `brick` 層 → 頂面還要再加半個厚度。 */
  brick: ODAIBA_PARK_ROAD_LAYER.brick + 0.008,
  deck: ODAIBA_PARK_SURFACE.deck,
} as const;

/** 石磚大道的海側邊緣（沙灘內陸側要壓進去的起點）。 */
export const ODAIBA_PARK_TRUNK_SEA_EDGE_Z = ODAIBA_PARK_TRUNK.z - ODAIBA_PARK_TRUNK.width / 2;

export type BeachSkirtStep = {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
  bottomY: number;
};

/**
 * 沙灘內陸側的三階平直沙台（不旋轉、左右不縮、內陸側壓進鋪面）。
 *
 * 第 0 片最低最寬（−0.02）、第 2 片最高最窄（0.02）；三片都往內陸伸到
 * `inlandZ + overlap`（＝−8.3），比石磚大道的海側邊緣（−9.4）再進去 1.1m，
 * 因此旋轉沙段內陸角落往內縮的那一小塊三角形一定會被沙台蓋住。
 */
export function odaibaParkBeachSkirt(): BeachSkirtStep[] {
  const beach = ODAIBA_PARK_BEACH;
  const { steps, stepDepth, topY, lift, overlap, padX } = SEAM;
  const maxZ = beach.inlandZ + overlap;
  return Array.from({ length: steps }, (_, index) => ({
    id: `beachSkirt${index}`,
    minX: beach.minX - padX,
    maxX: beach.maxX + padX,
    minZ: beach.inlandZ - stepDepth * (steps - index),
    maxZ,
    topY: topY - (steps - 1 - index) * lift,
    bottomY: SEAM.bottomY,
  }));
}

/** 沙台最上面那一片（壓在鋪面底下的那一片）。 */
export function odaibaParkBeachSkirtTop(): BeachSkirtStep {
  const skirt = odaibaParkBeachSkirt();
  return skirt.reduce((top, step) => (step.topY > top.topY ? step : top), skirt[0]);
}

export type FoamSegment = {
  x: number;
  z: number;
  length: number;
  yaw: number;
  depth: number;
  y: number;
  opacity: number;
  /** 這一段浪花對應的水際線弦（兩端點）：稽核切線方向與交疊量用。 */
  chord: { x0: number; z0: number; x1: number; z1: number };
};

/**
 * 外海平滑浪花線：沿弧形水際線的**切線方向**鋪旋轉薄板，長度再交疊 16%。
 *
 * 每一段的水際線座標讀 `odaibaParkShoreZ`（與沙段、水陸判定同一份），
 * 因此浪花永遠貼著沙面外緣；旋轉之後相鄰兩段的端點重合，
 * 看起來就是一道連續平滑的弧線波紋，而不是一排鋸齒狀方塊。
 */
export function odaibaParkFoamRibbon(): FoamSegment[] {
  const segments: FoamSegment[] = [];
  const seed = odaibaParkBeachSegments();
  for (let band = 0; band < FOAM.bands; band += 1) {
    const inset = FOAM.inset + band * (FOAM.bandDepth + FOAM.bandGap);
    for (const { x0, x1 } of seed) {
      const midX = (x0 + x1) / 2;
      const z0 = odaibaParkShoreZ(x0);
      const z1 = odaibaParkShoreZ(x1);
      const dx = x1 - x0;
      const dz = z1 - z0;
      const chord = Math.hypot(dx, dz);
      if (chord < 1e-4) continue;
      const yaw = Math.atan2(-dz, dx);
      // 外海方向：切線的法線裡 z 分量較負的那一側（沙灘永遠朝 −Z 面海）。
      const normalX = -dz / chord;
      const normalZ = dx / chord;
      const sign = normalZ <= 0 ? 1 : -1;
      segments.push({
        x: midX + normalX * sign * inset,
        z: (z0 + z1) / 2 + normalZ * sign * inset,
        length: Math.max(FOAM.minLength, chord * FOAM.overlapRatio),
        depth: FOAM.bandDepth,
        yaw,
        y: ODAIBA_PARK_SURFACE.beach + FOAM.lift - band * FOAM.liftStep,
        opacity: 0.74 - band * 0.16,
        chord: { x0, z0, x1, z1 },
      });
    }
  }
  return segments;
}

/**
 * 接縫與浪花的幾何稽核（守門測試要求空陣列）。
 *
 * ① 沙台必須壓進石磚大道 ≥1.0m（水平重疊），左右要蓋滿整片沙灘；
 * ② 沙台頂面必須比石磚與木棧道都低 ≥0.015（防 Z-Fighting），但高於海面；
 * ③ 相鄰沙台高差 ≥0.015，且一路降到沙面之上；
 * ④ 浪花每一段都水平旋轉到切線方向、長度足以交疊、貼在沙面與海水之間。
 */
export function odaibaParkBeachSeamAudit(): string[] {
  const problems: string[] = [];
  const beach = ODAIBA_PARK_BEACH;
  const skirt = odaibaParkBeachSkirt();
  const top = odaibaParkBeachSkirtTop();
  const pavingTop = Math.min(ODAIBA_PARK_PAVING_TOP_Y.brick, ODAIBA_PARK_PAVING_TOP_Y.deck);
  if (top.maxZ < ODAIBA_PARK_TRUNK_SEA_EDGE_Z + 1) {
    problems.push(`沙台只壓進石磚大道 ${(top.maxZ - ODAIBA_PARK_TRUNK_SEA_EDGE_Z).toFixed(2)}m（要求 ≥1.0m）`);
  }
  for (const step of skirt) {
    if (step.minX > beach.minX || step.maxX < beach.maxX) problems.push(`${step.id} 沒有蓋滿整片沙灘的寬度`);
    if (pavingTop - step.topY < 0.015) problems.push(`${step.id} 與鋪面共面（會 Z-Fighting 閃爍）`);
    if (step.topY <= ODAIBA_PARK_SURFACE.water + 0.04) problems.push(`${step.id} 太低，接縫仍會透出海水`);
    if (step.bottomY > ODAIBA_PARK_SURFACE.water) problems.push(`${step.id} 沒有深嵌到水面以下`);
  }
  const widest = skirt.reduce((wide, step) => (step.minZ < wide.minZ ? step : wide), skirt[0]);
  const ordered = [...skirt].sort((a, b) => a.topY - b.topY);
  for (let index = 1; index < ordered.length; index += 1) {
    if (ordered[index].topY - ordered[index - 1].topY < 0.015) problems.push('沙台的層差不足 0.015m');
  }
  if (top.topY - ODAIBA_PARK_SURFACE.beach < 0.015) problems.push('沙台與沙面沒有層差');
  // 親水木棧道（z −11.3～−9.5）與沙台之間必須重量：最寬一片要伸進棧道底下 ≥0.4m。
  if (widest.minZ > ODAIBA_PARK_DECK.minZ + 0.4) problems.push('沙台沒有伸進親水木棧道底下，交界會漏水');
  // 沙段內陸緣一律落在沙台底下（沙台最寬一片的內陸側之外）。
  if (widest.minZ > beach.inlandZ - 0.4) problems.push('沙台沒有往海側延伸，沙段與沙台之間會斷開');
  for (const foam of odaibaParkFoamRibbon()) {
    const { x0, z0, x1, z1 } = foam.chord;
    const chordLength = Math.hypot(x1 - x0, z1 - z0);
    const expectedYaw = Math.atan2(-(z1 - z0), x1 - x0);
    if (Math.abs(Math.atan2(Math.sin(foam.yaw - expectedYaw), Math.cos(foam.yaw - expectedYaw))) > 1e-9) {
      problems.push(`浪花（${foam.x.toFixed(2)}）沒有沿著水際線的切線`);
    }
    // 段與段之間必須交疊（否則又變成一排斷開的方塊）。
    if (foam.length < chordLength * 1.1) problems.push(`浪花（${foam.x.toFixed(2)}）太短，接不起來`);
    if (foam.y <= ODAIBA_PARK_SURFACE.water) problems.push('浪花沉到海面以下');
    if (foam.y >= ODAIBA_PARK_SURFACE.beach + 0.02) problems.push('浪花浮在沙面之上');
  }
  return problems;
}
