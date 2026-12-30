/**
 * 金城町石疊道的石板排列與周邊配置（純計算）。
 *
 * 每一列沿步道前進方向鋪 3～4 塊不等寬的石板，列與列、石與石之間保留
 * 極窄的接縫，底下由連續石基座撐住，因此整條鋪面沒有破洞或浮空。
 * 石燈籠分立在兩段步道的左右側，轉角兩座刻意錯開，不黏連也不擋住中央。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { KINJO_STONE_PATH } from '../../../data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_LANDINGS,
  KINJO_STONE_PATH_LENGTH,
  KINJO_STONE_PATH_RUN_FRAMES,
  KINJO_STONE_PATH_TURN_S,
  kinjoStonePathPointAtS,
  kinjoStonePathProfileAtS,
  kinjoStonePathSurfaceAtS,
  projectOntoKinjoStonePath,
} from './kinjoStonePathProfile';

export interface KinjoStoneSlab {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  topY: number;
  yaw: number;
  tone: number;
  /** 扁平石板的厚度（0.04～0.08）；頂面貼齊行走高度。 */
  thickness: number;
  /** 低多邊形扁石板的面數（5～7）。 */
  sides: number;
  /** 石板頂面的不規則多邊形（以石板中心為原點，沿步道座標）。 */
  outline: readonly { x: number; z: number }[];
}

export interface KinjoStoneBase {
  x: number;
  z: number;
  width: number;
  depth: number;
  topY: number;
  yaw: number;
}

export interface KinjoStoneCurb {
  x: number;
  z: number;
  width: number;
  length: number;
  topY: number;
  yaw: number;
}

export interface KinjoStoneRock {
  x: number;
  z: number;
  scale: number;
  yaw: number;
}

export interface KinjoStoneLantern {
  x: number;
  z: number;
  side: number;
}

export interface KinjoStonePathLayout {
  slabs: KinjoStoneSlab[];
  bases: KinjoStoneBase[];
  curbs: KinjoStoneCurb[];
  rocks: KinjoStoneRock[];
  lanterns: KinjoStoneLantern[];
}

function hash(a: number, b: number): number {
  let value = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) >>> 0;
  value = Math.imul(value ^ (value >>> 13), 1274126177) >>> 0;
  return value >>> 0;
}

function unit(a: number, b: number): number {
  return (hash(a, b) % 10000) / 10000;
}

function across(point: { x: number; z: number; yaw: number }, offset: number) {
  return {
    x: point.x + Math.cos(point.yaw) * offset,
    z: point.z - Math.sin(point.yaw) * offset,
  };
}

function slabOutline(width: number, depth: number, seed: number, sides: number): { x: number; z: number }[] {
  const halfWidth = Math.max(0.16, width / 2 - 0.008);
  const halfDepth = Math.max(0.16, depth / 2 - 0.008);
  const twist = (unit(seed, 91) - 0.5) * 0.5;
  return Array.from({ length: sides }, (_, index) => {
    const angle = twist + (index / sides) * Math.PI * 2;
    const wobble = 0.9 + unit(seed, index + 3) * 0.1;
    return {
      x: Math.cos(angle) * halfWidth * wobble,
      z: Math.sin(angle) * halfDepth * wobble,
    };
  });
}

/** 石板邊緣的板縫退讓：石板之間因此露出深苔綠底板，不是整齊的棋盤格。 */
function jointGap(seedA: number, seedB: number): number {
  const { min, max } = KINJO_STONE_PATH.jointJitter;
  return min + unit(seedA, seedB) * (max - min);
}

function buildSlabs(): KinjoStoneSlab[] {
  const slabs: KinjoStoneSlab[] = [];
  KINJO_STONE_PATH_RUN_FRAMES.forEach((frame, runIndex) => {
    const rows = Math.max(1, Math.round(frame.length / KINJO_STONE_PATH.rowDepth));
    const rowDepth = frame.length / rows;
    for (let row = 0; row < rows; row += 1) {
      const rowS = frame.startS + rowDepth * (row + 0.5);
      const count = 3 + (hash(runIndex * 97 + row, 5) % 2);
      const weights = Array.from(
        { length: count },
        (_, index) => 0.72 + unit(runIndex * 71 + row, index + 11) * 0.62,
      );
      const weightSum = weights.reduce((total, weight) => total + weight, 0);
      const totalWidth = KINJO_STONE_PATH.width + KINJO_STONE_PATH.edgeMargin * 2;
      const scale = totalWidth / weightSum;
      let cursor = -totalWidth / 2;
      for (let index = 0; index < count; index += 1) {
        const rawWidth = weights[index] * scale;
        const center = cursor + rawWidth / 2;
        const stoneS = rowS + (unit(runIndex * 313 + row, index + 41) - 0.5) * 0.16;
        const point = kinjoStonePathPointAtS(stoneS);
        const position = across(point, center);
        const width = Math.max(0.32, rawWidth - jointGap(runIndex * 613 + row, index + 71));
        const depth = rowDepth + KINJO_STONE_PATH.rowOverlap
          + (unit(runIndex * 457 + row, index + 53) - 0.5) * 0.04;
        const sides = 5 + (hash(runIndex * 1499 + row * 37, index * 13 + 7) % 3);
        const thickness = KINJO_STONE_PATH.minStoneThickness
          + unit(runIndex * 733 + row, index + 97)
          * (KINJO_STONE_PATH.maxStoneThickness - KINJO_STONE_PATH.minStoneThickness);
        slabs.push({
          id: `kinjo-slab-${runIndex}-${row}-${index}`,
          x: position.x,
          z: position.z,
          width,
          depth,
          topY: kinjoStonePathSurfaceAtS(stoneS),
          yaw: frame.yaw + (unit(runIndex * 211 + row, index + 31) - 0.5) * 0.08,
          tone: hash(runIndex * 997 + row * 31, index * 7 + 1) % KINJO_STONE_PATH.tones,
          thickness,
          sides,
          outline: slabOutline(width, depth, runIndex * 1237 + row * 101 + index, sides),
        });
        cursor += rawWidth;
      }
    }
  });
  return slabs;
}

function buildBases(): KinjoStoneBase[] {
  const bases: KinjoStoneBase[] = [];
  for (const frame of KINJO_STONE_PATH_RUN_FRAMES) {
    const steps = Math.max(1, Math.ceil(frame.length / 0.4));
    const stepLength = frame.length / steps;
    for (let index = 0; index < steps; index += 1) {
      const s = frame.startS + stepLength * (index + 0.5);
      const point = kinjoStonePathPointAtS(s);
      bases.push({
        x: point.x,
        z: point.z,
        width: KINJO_STONE_PATH.width + 0.12,
        depth: stepLength + 0.08,
        topY: kinjoStonePathProfileAtS(s) + KINJO_STONE_PATH.topLift - 0.03,
        yaw: frame.yaw,
      });
    }
  }
  return bases;
}

/**
 * 路緣石是否會壓到對向步道的鋪面。
 *
 * L 型轉角的內側，兩段步道的路緣石往轉角延長後會沿著另一段步道的中心線
 * 橫向切過石板路，形成兩條直角交叉線。偵測方式是取路緣石中心與兩端點，
 * 只要有一點落在步道可站立半寬內，就代表這塊路緣石會橫跨石板，必須刪除。
 */
function curbCrossesPavement(x: number, z: number, yaw: number, halfLength: number): boolean {
  const tangentX = Math.sin(yaw);
  const tangentZ = Math.cos(yaw);
  const reach = halfLength + 0.02;
  const samples = [
    [x, z],
    [x + tangentX * reach, z + tangentZ * reach],
    [x - tangentX * reach, z - tangentZ * reach],
  ] as const;
  return samples.some(([px, pz]) => (
    projectOntoKinjoStonePath(px, pz).distance < KINJO_STONE_PATH.width / 2
  ));
}

function buildRunCurbs(): KinjoStoneCurb[] {
  const curbs: KinjoStoneCurb[] = [];
  const offset = KINJO_STONE_PATH.width / 2 + KINJO_STONE_PATH.curb.offset;
  for (const frame of KINJO_STONE_PATH_RUN_FRAMES) {
    const steps = Math.max(1, Math.ceil(frame.length / KINJO_STONE_PATH.curb.segment));
    const stepLength = frame.length / steps;
    for (let index = 0; index < steps; index += 1) {
      const s = frame.startS + stepLength * (index + 0.5);
      const point = kinjoStonePathPointAtS(s);
      for (const side of [-1, 1] as const) {
        const position = across(point, side * offset);
        if (curbCrossesPavement(position.x, position.z, frame.yaw, (stepLength + 0.02) / 2)) continue;
        const rise = KINJO_STONE_PATH.curb.height
          + (unit(index, side > 0 ? 59 : 67) - 0.5) * KINJO_STONE_PATH.curb.heightJitter * 2;
        curbs.push({
          x: position.x,
          z: position.z,
          width: KINJO_STONE_PATH.curb.width,
          length: stepLength + 0.02,
          topY: kinjoStonePathSurfaceAtS(s) + Math.max(0.03, rise),
          yaw: frame.yaw,
        });
      }
    }
  }
  return curbs;
}

/**
 * 轉彎外側圓弧的收邊路緣石。
 *
 * 兩段外側路緣石在轉角圓台上各停在外緣（約 1.58m 半徑、-60° 與 -150°），
 * 中間 90° 的深綠色圓弧缺口沒有任何收邊。這裡沿著同一半徑補上一圈連續的
 * 灰色路緣石，讓石疊道左右外框完整閉合。
 */
function buildTurnArcCurbs(): KinjoStoneCurb[] {
  const curbs: KinjoStoneCurb[] = [];
  const center = kinjoStonePathPointAtS(KINJO_STONE_PATH_TURN_S);
  const radius = KINJO_STONE_PATH.width / 2 + KINJO_STONE_PATH.curb.offset;
  const startAngle = (-150 * Math.PI) / 180;
  const endAngle = (-60 * Math.PI) / 180;
  const segments = 8;
  const step = (endAngle - startAngle) / segments;
  const chord = 2 * radius * Math.sin(step / 2) + 0.05;
  const baseY = kinjoStonePathSurfaceAtS(KINJO_STONE_PATH_TURN_S);
  for (let index = 0; index < segments; index += 1) {
    const angle = startAngle + step * (index + 0.5);
    const rise = KINJO_STONE_PATH.curb.height
      + (unit(index, 37) - 0.5) * KINJO_STONE_PATH.curb.heightJitter * 2;
    curbs.push({
      x: center.x + Math.cos(angle) * radius,
      z: center.z + Math.sin(angle) * radius,
      width: KINJO_STONE_PATH.curb.width,
      length: chord,
      topY: baseY + Math.max(0.03, rise),
      yaw: -angle,
    });
  }
  return curbs;
}

function buildRocks(): KinjoStoneRock[] {
  const rocks: KinjoStoneRock[] = [];
  const count = Math.floor(KINJO_STONE_PATH_LENGTH / KINJO_STONE_PATH.rocks.spacing);
  for (let index = 0; index < count; index += 1) {
    const s = (index + 0.5) * KINJO_STONE_PATH.rocks.spacing;
    const point = kinjoStonePathPointAtS(s);
    const side = index % 2 === 0 ? -1 : 1;
    const offset = KINJO_STONE_PATH.width / 2 + KINJO_STONE_PATH.rocks.offset + (index % 3) * 0.11;
    const position = across(point, side * offset);
    const scale = KINJO_STONE_PATH.rocks.minScale
      + unit(index, 23) * (KINJO_STONE_PATH.rocks.maxScale - KINJO_STONE_PATH.rocks.minScale);
    const clearance = projectOntoKinjoStonePath(position.x, position.z).distance;
    const clearsLanding = KINJO_STONE_PATH_LANDINGS.every(
      (landing) => Math.hypot(position.x - landing.x, position.z - landing.z) > landing.radius + scale + 0.05,
    );
    if (clearance >= KINJO_STONE_PATH.width / 2 + scale + 0.08 && clearsLanding) {
      rocks.push({
        x: position.x,
        z: position.z,
        scale,
        yaw: unit(index, 29) * Math.PI * 2,
      });
    }
  }
  return rocks;
}

function buildLanterns(): KinjoStoneLantern[] {
  const offset = KINJO_STONE_PATH.width / 2 + KINJO_STONE_PATH.lanterns.offset;
  const candidates: KinjoStoneLantern[] = [];
  KINJO_STONE_PATH_RUN_FRAMES.forEach((frame, runIndex) => {
    const config = KINJO_STONE_PATH.lanterns.perRun[runIndex];
    if (!config) return;
    config.stations.forEach((station, index) => {
      const point = kinjoStonePathPointAtS(frame.startS + frame.length * station);
      const side = config.sides[index] ?? 1;
      const position = across(point, side * offset);
      candidates.push({ x: position.x, z: position.z, side });
    });
  });
  return candidates.filter((candidate, index) => (
    candidates.slice(0, index).every((other) => (
      Math.hypot(candidate.x - other.x, candidate.z - other.z) >= KINJO_STONE_PATH.lanterns.minSeparation
    ))
  ));
}

export const KINJO_STONE_PATH_LAYOUT: KinjoStonePathLayout = {
  slabs: buildSlabs(),
  bases: buildBases(),
  curbs: [...buildRunCurbs(), ...buildTurnArcCurbs()],
  rocks: buildRocks(),
  lanterns: buildLanterns(),
};

/** 轉角空曠深綠色底板上的補鋪石板（不屬於兩段步道的規則列，只做局部點綴）。 */
export interface KinjoTurnFillSlab {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  topY: number;
  yaw: number;
  tone: number;
  thickness: number;
  sides: number;
}

const TURN_FILL_SPECS = [
  { angle: -135, radius: 1.02, width: 0.46, depth: 0.4, yaw: -0.5, tone: 0, sides: 6 },
  { angle: -120, radius: 1.05, width: 0.56, depth: 0.48, yaw: 0.8, tone: 2, sides: 7 },
  { angle: -105, radius: 1.1, width: 0.5, depth: 0.44, yaw: 0.3, tone: 1, sides: 5 },
  { angle: -90, radius: 1.05, width: 0.46, depth: 0.4, yaw: -0.5, tone: 0, sides: 6 },
  { angle: -75, radius: 1.05, width: 0.46, depth: 0.4, yaw: -0.5, tone: 2, sides: 5 },
] as const;

export const KINJO_STONE_PATH_TURN_FILL_SLABS: readonly KinjoTurnFillSlab[] = (() => {
  const center = kinjoStonePathPointAtS(KINJO_STONE_PATH_TURN_S);
  const surface = kinjoStonePathSurfaceAtS(KINJO_STONE_PATH_TURN_S);
  return TURN_FILL_SPECS.map((spec, index) => {
    const angle = (spec.angle * Math.PI) / 180;
    return {
      id: `kinjo-turn-fill-${index}`,
      x: center.x + Math.cos(angle) * spec.radius,
      z: center.z + Math.sin(angle) * spec.radius,
      width: spec.width,
      depth: spec.depth,
      topY: surface + 0.006 + index * 0.0008,
      yaw: spec.yaw,
      tone: spec.tone,
      thickness: 0.06,
      sides: spec.sides,
    };
  });
})();

/** 點到步道中心線的距離；周邊設施用它避開鋪面。 */
export function distanceToKinjoStonePath(x: number, z: number): number {
  return projectOntoKinjoStonePath(x, z).distance;
}
