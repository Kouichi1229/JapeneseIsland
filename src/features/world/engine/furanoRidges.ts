/**
 * 北海道・富良野島後方「十勝岳連峰」的稜線資料（純計算）。
 *
 * 這裡不是一排等距排列的單峰圓錐，而是三條彼此相連的山脈稜線：
 * 每條稜線由 3 個高低錯落的控制點組成，相鄰控制點的山腳互相重疊，
 * 稜線與稜線之間也在鞍部咬合，形成一整片連綿的北海道連峰。
 *
 * 殘雪不再對稱平切白帽：每一峰只覆蓋山頭上部一小片，並且沿背風側
 * 水平偏移＋傾斜，比例逐峰不同（`FURANO_RIDGE_SNOW.ratios`）。
 *
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

export type FuranoRidgePoint = {
  x: number;
  z: number;
  height: number;
  baseRadius: number;
};

export type FuranoRidge = {
  id: string;
  name: string;
  points: readonly FuranoRidgePoint[];
};

type RidgeSpec = {
  id: string;
  name: string;
  /** 稜線控制點的方位角（度，0 = +X，逆時針）。 */
  angles: readonly number[];
  radii: readonly number[];
  heights: readonly number[];
  bases: readonly number[];
};

const RIDGE_SPECS: readonly RidgeSpec[] = [
  { id: 'tokachi', name: '十勝岳', angles: [202, 216, 230], radii: [8.3, 8.65, 8.5], heights: [3.3, 4.2, 3.5], bases: [1.15, 1.3, 1.2] },
  { id: 'biei', name: '美瑛岳', angles: [240, 253, 266], radii: [8.7, 8.4, 8.9], heights: [2.9, 3.8, 3.1], bases: [1.05, 1.25, 1.1] },
  { id: 'furano', name: '富良野岳', angles: [274, 283, 291], radii: [8.5, 8.9, 8.4], heights: [2.5, 3.2, 2.7], bases: [1.0, 1.15, 1.05] },
];

function toPoint(angle: number, radius: number, height: number, baseRadius: number): FuranoRidgePoint {
  const radians = (angle * Math.PI) / 180;
  return {
    x: Math.cos(radians) * radius,
    z: Math.sin(radians) * radius,
    height,
    baseRadius,
  };
}

/** 三條連峰稜線（座標為島嶼本地座標，山腳貼在草地上）。 */
export const FURANO_RIDGES: readonly FuranoRidge[] = RIDGE_SPECS.map((spec) => ({
  id: spec.id,
  name: spec.name,
  points: spec.angles.map((angle, index) => toPoint(angle, spec.radii[index], spec.heights[index], spec.bases[index])),
}));

/** 所有稜線控制點攤平（碰撞、樹木迴避與守門測試共用）。 */
export const FURANO_RIDGE_PEAKS: readonly FuranoRidgePoint[] = FURANO_RIDGES.flatMap((ridge) => ridge.points);

/** 山腳丘陵、岩面與殘雪的色票。 */
export const FURANO_RIDGE = {
  /** 山腳丘陵比峰頂寬 1.35 倍，鋪成一整片連續的山體而不是一根根圓錐。 */
  footScale: 1.35,
  footHeight: 0.62,
  rockColor: '#5A6472',
  footColor: '#6C7583',
  snowColor: '#F5F3EE',
  /** 相鄰控制點的山腳必須重疊，才算「山脊彼此相連」。 */
  connectRatio: 1,
} as const;

/** 殘雪設定：逐峰不同的覆蓋比例、背風側偏移與傾角。 */
export const FURANO_RIDGE_SNOW = {
  /** 9 個控制點各自的殘雪比例（刻意不相等，避免對稱平切白帽）。 */
  ratios: [0.34, 0.43, 0.3, 0.37, 0.31, 0.45, 0.28, 0.35, 0.32] as readonly number[],
  /** 殘雪沿背風側滑落的水平偏移（乘上山腳半徑）。 */
  driftRatio: 0.28,
  /** 殘雪片的傾角（弧度）。 */
  tilt: 0.32,
  /** 雪冠比岩面略大 4%，避免與岩錐共面閃爍。 */
  overlap: 1.04,
} as const;

export type FuranoRidgeSnowPlacement = {
  /** 相對島面高度的雪冠底部高度。 */
  y: number;
  x: number;
  z: number;
  width: number;
  height: number;
  tilt: number;
  yaw: number;
  ratio: number;
};

/**
 * 殘雪片的位置：每一峰只蓋住山頭上部的一小片，並沿背風側偏移＋傾斜。
 * 偏移方向逐峰交錯（`driftRatio` 乘上角度），因此左右不對稱。
 */
export function furanoRidgeSnowPlacements(): FuranoRidgeSnowPlacement[] {
  return FURANO_RIDGE_PEAKS.map((peak, index) => {
    const ratio = FURANO_RIDGE_SNOW.ratios[index % FURANO_RIDGE_SNOW.ratios.length];
    const yaw = (index * 2.399963) % (Math.PI * 2);
    const drift = peak.baseRadius * FURANO_RIDGE_SNOW.driftRatio;
    return {
      y: peak.height - peak.height * ratio,
      x: peak.x + Math.cos(yaw) * drift,
      z: peak.z + Math.sin(yaw) * drift,
      width: peak.baseRadius * ratio * FURANO_RIDGE_SNOW.overlap,
      height: peak.height * ratio,
      tilt: FURANO_RIDGE_SNOW.tilt * (index % 2 === 0 ? 1 : -0.8),
      yaw,
      ratio,
    };
  });
}

/** 兩座相鄰峰的山腳是否重疊（同一條稜線與跨稜線都要連得起來）。 */
export function furanoRidgePointsConnected(a: FuranoRidgePoint, b: FuranoRidgePoint): boolean {
  const gap = Math.hypot(a.x - b.x, a.z - b.z);
  return gap < (a.baseRadius + b.baseRadius) * FURANO_RIDGE.connectRatio;
}
