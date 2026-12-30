/**
 * 金城町石疊道的斜坡高度與弧長投影（純計算）。
 *
 * 步道沿中心線緩緩爬升，在轉角形成低矮圓形石台後再緩降回草地；
 * 高度只依弧長變化，因此整條鋪面連續、沒有突然的階差。
 * 3D 石板、石燈籠、小石塊與行走高度共用這一組投影。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { KINJO_STONE_PATH } from '../../../data/okinawa/kinjoStonePath';

export interface KinjoStonePathFrame {
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  length: number;
  yaw: number;
  startS: number;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge1 <= edge0) return value >= edge1 ? 1 : 0;
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export const KINJO_STONE_PATH_RUN_FRAMES: readonly KinjoStonePathFrame[] = (() => {
  const frames: KinjoStonePathFrame[] = [];
  let cursor = 0;
  for (const run of KINJO_STONE_PATH.runs) {
    for (let index = 0; index < run.length - 1; index += 1) {
      const from = run[index];
      const to = run[index + 1];
      const length = Math.hypot(to.x - from.x, to.z - from.z);
      frames.push({
        fromX: from.x,
        fromZ: from.z,
        toX: to.x,
        toZ: to.z,
        length,
        yaw: Math.atan2(to.x - from.x, to.z - from.z),
        startS: cursor,
      });
      cursor += length;
    }
  }
  return frames;
})();

export const KINJO_STONE_PATH_LENGTH = KINJO_STONE_PATH_RUN_FRAMES.reduce(
  (total, frame) => total + frame.length,
  0,
);

/** 第一段結束（L 型轉角）的弧長。 */
export const KINJO_STONE_PATH_TURN_S = KINJO_STONE_PATH_RUN_FRAMES[0]?.length ?? 0;

/** 可站立半寬：石板鋪滿 3.0m，收邊石在外側形成自然的落差護欄。 */
export const KINJO_STONE_PATH_HALF_WIDTH = KINJO_STONE_PATH.width / 2;

/** 沿弧長 `s` 的斜坡頂面高度（不含板面薄層）。 */
export function kinjoStonePathProfileAtS(s: number): number {
  const total = KINJO_STONE_PATH_LENGTH;
  const plateauStart = KINJO_STONE_PATH_TURN_S - KINJO_STONE_PATH.turnFlatHalf;
  const plateauEnd = KINJO_STONE_PATH_TURN_S + KINJO_STONE_PATH.turnFlatHalf;
  if (s <= plateauStart) return KINJO_STONE_PATH.rise * smoothstep(0, plateauStart, s);
  if (s >= plateauEnd) return KINJO_STONE_PATH.rise * (1 - smoothstep(plateauEnd, total, s));
  return KINJO_STONE_PATH.rise;
}

/** 沿弧長 `s` 的板面高度（玩家雙腳踩的位置）。 */
export function kinjoStonePathSurfaceAtS(s: number): number {
  return kinjoStonePathProfileAtS(s) + KINJO_STONE_PATH.topLift;
}

export interface KinjoStonePathProjection {
  /** 投影點到中心線的距離。 */
  distance: number;
  /** 最近的弧長位置。 */
  s: number;
  x: number;
  z: number;
  yaw: number;
}

/** 把世界座標投影到步道中心線（取最近的線段，端點會自然形成圓角）。 */
export function projectOntoKinjoStonePath(x: number, z: number): KinjoStonePathProjection {
  let best: KinjoStonePathProjection = {
    distance: Infinity,
    s: 0,
    x: KINJO_STONE_PATH_RUN_FRAMES[0]?.fromX ?? 0,
    z: KINJO_STONE_PATH_RUN_FRAMES[0]?.fromZ ?? 0,
    yaw: KINJO_STONE_PATH_RUN_FRAMES[0]?.yaw ?? 0,
  };
  for (const frame of KINJO_STONE_PATH_RUN_FRAMES) {
    const dx = frame.toX - frame.fromX;
    const dz = frame.toZ - frame.fromZ;
    const lengthSquared = dx * dx + dz * dz;
    const t = lengthSquared < 1e-9
      ? 0
      : clamp01(((x - frame.fromX) * dx + (z - frame.fromZ) * dz) / lengthSquared);
    const px = frame.fromX + dx * t;
    const pz = frame.fromZ + dz * t;
    const distance = Math.hypot(x - px, z - pz);
    if (distance < best.distance) {
      best = { distance, s: frame.startS + frame.length * t, x: px, z: pz, yaw: frame.yaw };
    }
  }
  return best;
}

/**
 * 步道板面的可站立高度；中心線兩側各 1.5m 以外回傳 0（草地）。
 * 起點、終點與轉角都沿用同一條弧長曲線，因此沒有缺角或浮空。
 */
export function kinjoStonePathHeightAt(x: number, z: number): number {
  const projection = projectOntoKinjoStonePath(x, z);
  if (projection.distance <= KINJO_STONE_PATH_HALF_WIDTH) {
    return kinjoStonePathSurfaceAtS(projection.s);
  }
  for (const landing of KINJO_STONE_PATH_LANDINGS) {
    if (Math.hypot(x - landing.x, z - landing.z) <= landing.radius) return landing.y;
  }
  return 0;
}

/** 沿中心線 `s` 的世界座標與前進方向；3D 石基座與收邊石共用。 */
export function kinjoStonePathPointAtS(s: number): { x: number; z: number; yaw: number } {
  const clamped = Math.min(KINJO_STONE_PATH_LENGTH, Math.max(0, s));
  const frames = KINJO_STONE_PATH_RUN_FRAMES;
  for (let index = 0; index < frames.length; index += 1) {
    const frame = frames[index];
    if (clamped <= frame.startS + frame.length || index === frames.length - 1) {
      const t = frame.length < 1e-9 ? 0 : clamp01((clamped - frame.startS) / frame.length);
      return {
        x: frame.fromX + (frame.toX - frame.fromX) * t,
        z: frame.fromZ + (frame.toZ - frame.fromZ) * t,
        yaw: frame.yaw,
      };
    }
  }
  return { x: 0, z: 0, yaw: 0 };
}

function landing(id: string, s: number) {
  const point = kinjoStonePathPointAtS(s);
  return { id, x: point.x, z: point.z, radius: KINJO_STONE_PATH.turnRadius, y: kinjoStonePathSurfaceAtS(s) };
}

/** 起點、轉角與終點三座圓形石台（與可站立半徑同寬，收住圓角）。 */
export const KINJO_STONE_PATH_LANDINGS = [
  landing('start', 0),
  landing('turn', KINJO_STONE_PATH_TURN_S),
  landing('end', KINJO_STONE_PATH_LENGTH),
] as const;

/** 步道起點與終點（世界座標與前進方向）。 */
export const KINJO_STONE_PATH_START = kinjoStonePathPointAtS(0);
export const KINJO_STONE_PATH_END = kinjoStonePathPointAtS(KINJO_STONE_PATH_LENGTH);
