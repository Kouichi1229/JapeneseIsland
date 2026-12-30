/**
 * 壺屋燒（やちむん）陶器的旋轉體輪廓（純資料／純計算）。
 *
 * 陶甕、花瓶、湯吞、深盤與碗的側面都由 `[半徑, 高度]` 點列描述，
 * 3D 場景只負責把這些點餵給 `THREE.LatheGeometry` 車削成形，
 * 因此每件陶器都有真正的手拉坯曲線，而不是球體或方塊堆疊。
 */

export type PotteryProfilePoint = readonly [radius: number, height: number];

export type PotteryProfileName = 'wideJar' | 'narrowVase' | 'yachimunCup' | 'deepPlate' | 'bowl';

export const POTTERY_PROFILE_NAMES: readonly PotteryProfileName[] = [
  'wideJar',
  'narrowVase',
  'yachimunCup',
  'deepPlate',
  'bowl',
];

/** 寬口大陶甕：鼓腹、短頸、外翻厚唇。 */
const WIDE_JAR: PotteryProfilePoint[] = [
  [0, 0],
  [0.13, 0],
  [0.17, 0.02],
  [0.21, 0.07],
  [0.235, 0.15],
  [0.245, 0.25],
  [0.24, 0.35],
  [0.225, 0.44],
  [0.2, 0.5],
  [0.175, 0.53],
  [0.185, 0.56],
  [0.21, 0.6],
  [0.215, 0.62],
];

/** 細頸花瓶：低矮鼓腹一路收成細頸，頸口再微微外翻。 */
const NARROW_VASE: PotteryProfilePoint[] = [
  [0, 0],
  [0.08, 0],
  [0.105, 0.02],
  [0.125, 0.07],
  [0.13, 0.14],
  [0.12, 0.21],
  [0.095, 0.28],
  [0.065, 0.34],
  [0.048, 0.4],
  [0.042, 0.46],
  [0.048, 0.5],
  [0.068, 0.54],
  [0.072, 0.56],
];

/** 沖繩湯吞茶杯：略帶腰身的直筒杯，杯口微張方便就口。 */
const YACHIMUN_CUP: PotteryProfilePoint[] = [
  [0, 0],
  [0.058, 0],
  [0.066, 0.015],
  [0.07, 0.04],
  [0.073, 0.09],
  [0.079, 0.15],
  [0.086, 0.21],
  [0.094, 0.25],
  [0.1, 0.28],
];

/** 深盤：淺圈足、斜腹、寬口，帶一點陶土厚唇。 */
const DEEP_PLATE: PotteryProfilePoint[] = [
  [0, 0],
  [0.058, 0],
  [0.07, 0.015],
  [0.068, 0.03],
  [0.1, 0.05],
  [0.145, 0.09],
  [0.185, 0.13],
  [0.215, 0.16],
  [0.215, 0.175],
];

/** 飯碗／茶碗：小圈足、飽滿碗腹、收口。 */
const BOWL: PotteryProfilePoint[] = [
  [0, 0],
  [0.055, 0],
  [0.062, 0.012],
  [0.06, 0.028],
  [0.085, 0.05],
  [0.125, 0.09],
  [0.16, 0.14],
  [0.175, 0.2],
  [0.16, 0.24],
];

const PROFILES: Record<PotteryProfileName, PotteryProfilePoint[]> = {
  wideJar: WIDE_JAR,
  narrowVase: NARROW_VASE,
  yachimunCup: YACHIMUN_CUP,
  deepPlate: DEEP_PLATE,
  bowl: BOWL,
};

export function potteryProfile(name: PotteryProfileName): PotteryProfilePoint[] {
  return PROFILES[name].map(([radius, height]) => [radius, height] as const);
}

/**
 * 拉坯機轉輪上的濕潤紅褐陶土坯體：半成形的窄口小罐，
 * 半徑沿高度做正弦起伏，模擬手指一圈圈往上捏出的指痕層次。
 */
export function wetClayBodyProfile({
  height = 0.26,
  baseRadius = 0.085,
  ridgeCount = 6,
  ridgeDepth = 0.007,
  segments = 20,
}: {
  height?: number;
  baseRadius?: number;
  ridgeCount?: number;
  ridgeDepth?: number;
  segments?: number;
} = {}): PotteryProfilePoint[] {
  const points: PotteryProfilePoint[] = [[0, 0]];
  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const wall = baseRadius * (1 - 0.18 * t * t) + 0.05 * Math.sin(Math.PI * t);
    const ripple = Math.sin(t * Math.PI * 2 * ridgeCount) * ridgeDepth;
    points.push([Math.max(0.02, wall + ripple), t * height]);
  }
  points.push([baseRadius * 0.9, height + 0.012]);
  return points;
}

export function potteryProfileBounds(points: readonly PotteryProfilePoint[]): {
  height: number;
  maxRadius: number;
  baseRadius: number;
  mouthRadius: number;
} {
  const last = points[points.length - 1];
  return {
    height: last[1],
    maxRadius: Math.max(...points.map(([radius]) => radius)),
    baseRadius: points[0][0],
    mouthRadius: last[0],
  };
}

/** 以縮放比例堆疊碗盤時，讓上層碗底剛好坐在下層碗口內緣。 */
export function stackedBowlOffset(points: readonly PotteryProfilePoint[], scale: number): number {
  return potteryProfileBounds(points).height * scale * 0.62;
}
