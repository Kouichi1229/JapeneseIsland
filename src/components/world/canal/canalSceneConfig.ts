import type { CharacterPose, IslandSpot } from '../../../types';
import {
  CANAL_CORNER_RADIUS,
  CANAL_HALF_LENGTH,
  CANAL_HALF_WIDTH,
  CANAL_LOWER_OUTER,
  CANAL_LOWER_Y,
  CANAL_SLOPE_OUTER,
  CANAL_UPPER_OUTER,
  CANAL_UPPER_Y,
  CANAL_WATER_HALF,
  CANAL_WATER_Y,
  resolveCanalWalkPosition,
} from '../islandLayout';

/** 狹長運河島尺寸（寬 36、長 120） */
export const HALF_WIDTH = CANAL_HALF_WIDTH;
export const HALF_LENGTH = CANAL_HALF_LENGTH;
/** 上層四季樹林大道高度 */
export const WALK_Y = CANAL_UPPER_Y;
/** 下層親水石砌步道高度 */
export const LOWER_Y = CANAL_LOWER_Y;
/** 運河水面高度 */
export const WATER_Y = CANAL_WATER_Y;
/** 河面半寬、下層步道外緣與草坡堤防外緣 */
export const CANAL_HALF = CANAL_WATER_HALF;
export const LOWER_OUTER = CANAL_LOWER_OUTER;
export const SLOPE_OUTER = CANAL_SLOPE_OUTER;
export const UPPER_OUTER = CANAL_UPPER_OUTER;
export const CORNER_RADIUS = CANAL_CORNER_RADIUS;
export const SPAWN = { x: 14.2, z: 44 };
/** 上層大道的四季樹列中心線 */
export const TREE_LINE_X = 15.2;
/** 隨機彩蛋角色的候選站位：沿上層大道與下層親水步道 */
export const CANAL_EGG_SLOTS = [
  { x: 14.4, z: 44.2 },
  { x: -8.1, z: 16.4 },
  { x: 14.4, z: -9.4 },
  { x: -8.1, z: -33.5 },
];

export type CanalPose = CharacterPose;

export type CanalFireworkShape = 'chrysanthemum' | 'willow' | 'heart';
export type CanalFirework = {
  id: number;
  position: [number, number, number];
  palette: string[];
  shape: CanalFireworkShape;
};

export const SPOT_POINTS = [
  { id: 'canal-spot-1', x: 14.2, z: 36 },
  { id: 'canal-spot-2', x: -8.1, z: 8 },
  { id: 'canal-spot-3', x: 14.2, z: -40 },
];

export const SEASON_STRIPS = [
  { key: 'spring', from: 26, to: 52, grass: '#9bbf83', nightGrass: '#3f5a4d' },
  { key: 'summer', from: 0, to: 26, grass: '#69a95d', nightGrass: '#2f5044' },
  { key: 'autumn', from: -26, to: 0, grass: '#c6a75c', nightGrass: '#5a4c37' },
  { key: 'winter', from: -52, to: -26, grass: '#e8f2f5', nightGrass: '#556a78' },
] as const;

/** 把座標限制在雙層河堤、石階梯、親水步道與木橋上（運河中央不可涉水） */
export function resolveCanalPosition(x: number, z: number, previous?: { x: number; z: number }) {
  return resolveCanalWalkPosition(x, z, previous);
}

export type SpotPoint = { id: string; x: number; z: number; spot: IslandSpot };
