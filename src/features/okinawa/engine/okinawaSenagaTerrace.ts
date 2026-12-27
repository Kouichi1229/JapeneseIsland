/**
 * 瀬長島藍白階梯露台的高度與碰撞（純計算）。
 *
 * 三層露台沿山坡由南往北抬升，每層前緣接 4 階石階；
 * 露台外緣是 1m 高的落差，引擎的「一階可跨越高度」會自然形成護欄，
 * 因此玩家只能沿中央石階一層層走上山頂木棧觀景台。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  SENAGA_BACK_Z,
  SENAGA_CLUSTER,
  SENAGA_CLUSTER_SHOP_BOXES,
  SENAGA_DECK,
  SENAGA_TOTAL_DEPTH,
  senagaLevelY,
} from '../../../data/okinawa/senagaTerrace';

const PERIOD = SENAGA_CLUSTER.stairRun + SENAGA_CLUSTER.platformDepth;
const STEP_DEPTH = SENAGA_CLUSTER.stairRun / SENAGA_CLUSTER.stairSteps;

/** 木棧觀景台的深度（從第三層後緣再往外延伸）。 */
export const SENAGA_DECK_DEPTH = SENAGA_DECK.depth;
export const SENAGA_DECK_CENTER_Z = SENAGA_BACK_Z - SENAGA_DECK_DEPTH / 2;

/** 露台本地（世界座標）的可站立高度；露台以外一律回傳 0。 */
export function senagaClusterHeightAt(x: number, z: number): number {
  const { centerX, halfWidth, frontZ, levels, levelRise } = SENAGA_CLUSTER;
  if (Math.abs(x - centerX) > halfWidth) return 0;
  if (z > frontZ || z < SENAGA_BACK_Z - SENAGA_DECK_DEPTH) return 0;
  const depth = frontZ - z;
  if (depth > SENAGA_TOTAL_DEPTH) {
    // 第三層後方的木棧觀景台與山頂同高。
    return Math.abs(x - centerX) <= SENAGA_DECK.halfWidth ? SENAGA_DECK.y : 0;
  }
  const segment = Math.min(levels - 1, Math.floor(depth / PERIOD));
  const within = depth - segment * PERIOD;
  if (within <= SENAGA_CLUSTER.stairRun) {
    const step = Math.min(
      SENAGA_CLUSTER.stairSteps,
      Math.floor(within / STEP_DEPTH) + 1,
    );
    return segment * levelRise + (step * levelRise) / SENAGA_CLUSTER.stairSteps;
  }
  return (segment + 1) * levelRise;
}

/** 第 `index` 階（0～11）踏面中心的世界座標；測試與 3D 石階共用。 */
export function senagaStepCenter(index: number): { x: number; z: number } {
  const flight = Math.floor(index / SENAGA_CLUSTER.stairSteps);
  const step = index % SENAGA_CLUSTER.stairSteps;
  return {
    x: SENAGA_CLUSTER.centerX,
    z: SENAGA_CLUSTER.frontZ - flight * PERIOD - (step + 0.5) * STEP_DEPTH,
  };
}

/** 某一層露台正中央的站立點。 */
export function senagaLevelCenterPoint(level: 1 | 2 | 3): { x: number; z: number; y: number } {
  const upperZ = SENAGA_CLUSTER.frontZ - SENAGA_CLUSTER.stairRun * level - SENAGA_CLUSTER.platformDepth * (level - 1);
  return {
    x: SENAGA_CLUSTER.centerX,
    z: upperZ - SENAGA_CLUSTER.platformDepth / 2,
    y: senagaLevelY(level),
  };
}

/** 第一階前緣的沙廣場（安全出生點）。 */
export function senagaApproachPoint(distance = 1.8): { x: number; z: number } {
  return { x: SENAGA_CLUSTER.centerX, z: SENAGA_CLUSTER.frontZ + distance };
}

/** 山頂木棧觀景台中心。 */
export const SENAGA_DECK_CENTER = {
  x: SENAGA_CLUSTER.centerX,
  z: SENAGA_DECK_CENTER_Z,
  y: SENAGA_DECK.y,
} as const;

/** 小店櫃檯的碰撞箱（資料層產生，3D 量體與碰撞判定共用）。 */
export const SENAGA_CLUSTER_OBSTACLE_BOXES = SENAGA_CLUSTER_SHOP_BOXES;

/** 露台外緣的藍白矮牆：擋住玩家從側面直接走上高台。 */
export const SENAGA_CLUSTER_EDGE_X = {
  west: SENAGA_CLUSTER.centerX - SENAGA_CLUSTER.halfWidth,
  east: SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth,
} as const;
