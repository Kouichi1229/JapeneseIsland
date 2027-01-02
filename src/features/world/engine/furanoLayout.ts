/**
 * 北海道・富良野島（形容詞花園島）的景觀佈局、走面高度與碰撞資料（純 TypeScript）。
 *
 * 施工單四大招牌：波浪緩坡彩虹花海 ＋ 十勝岳連峰、森林精靈露台、美瑛白金青池、
 * 紅頂圓筒穀倉與牧草捲。這裡是唯一的尺寸來源，3D 幾何（`furanoParts`／
 * `furanoClusterParts`）、步行高度（`islandLayout.islandGroundHeight`）、
 * 碰撞（`islandLayout.islandObstacles`）與幾何守門測試全部讀同一份數字。
 *
 * 群島是盆景尺度：1 場景單位 ≈ 1.82m（`FURANO_UNITS_PER_METRE`），
 * 施工單的公尺數字換算後直接寫成場景單位，測試再換回公尺驗收。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

import {
  FURANO_BOARDWALK,
  FURANO_CABINS,
  FURANO_CONIFERS,
  FURANO_FARM,
  FURANO_HILLTOP,
  cabinMetrics,
} from './furanoClusters';

export { FURANO_BOARDWALK, FURANO_CABINS, FURANO_CONIFERS, FURANO_FARM, FURANO_HILLTOP, cabinMetrics };

export type Vec2 = [number, number];
export type Circle = { x: number; z: number; radius: number };

/** 島台草地高度（＝`components/world/islandLayout` 的 `ISLAND_SURFACE_Y`）。 */
export const FURANO_LAWN_Y = 0.56;
/** 場景單位／公尺換算：1 單位 ≈ 1.82m（與小木屋、角色身高同一尺度）。 */
export const FURANO_UNITS_PER_METRE = 0.55;

/** 三個打卡點位置：花丘山頂、森林精靈露台、風景牧場。 */
export const FURANO_SPOT_OFFSETS: Record<string, Vec2> = {
  'adj-spot-1': [0, -4.8],
  'adj-spot-2': [-6, 4.35],
  'adj-spot-3': [5.4, -0.4],
};

/** 特產店退到入口廣場右側，避開青池與十勝岳山腳。 */
export const FURANO_SHOP_POSITION: Vec2 = [3.6, 6.7];
/** 導覽 NPC 站在入口廣場與花丘之間的石板路上。 */
export const FURANO_GUIDE_POSITION: Vec2 = [0, 5.25];

/* ------------------------------------------------------------ 波浪彩虹花丘 */

export type FuranoMound = {
  x: number;
  z: number;
  bottomRadius: number;
  topRadius: number;
  height: number;
};

/** 拼布之路緩坡：主丘（山頂平台放展望台）＋ 後方肩丘，兩座疊出自然起伏 0～1.6m。 */
export const FURANO_HILL_MOUNDS: readonly FuranoMound[] = [
  { x: 0, z: -4.8, bottomRadius: 4.4, topRadius: 1.6, height: 1.6 },
  { x: -2.8, z: -7.4, bottomRadius: 2.4, topRadius: 0.5, height: 0.9 },
];

export const FURANO_RAINBOW = {
  /** 施工單六色，薰衣草在頭尾收邊，鋪成 7 道連綿花毯。 */
  colors: ['#7B4B94', '#E8B838', '#E06D3B', '#E58A9B', '#F5F3EE', '#5C8A4E', '#7B4B94'] as readonly string[],
  /** 花毯覆蓋的正面圓弧（度），以 +Z 入口方向為中心。 */
  arcDegrees: 200,
  steps: 4,
  flowersPerStep: 6,
  bandLift: 0.03,
  flowerLift: 0.1,
} as const;

export function moundHeight(mound: FuranoMound, x: number, z: number): number {
  const distance = Math.hypot(x - mound.x, z - mound.z);
  if (distance >= mound.bottomRadius) return 0;
  if (distance <= mound.topRadius) return mound.height;
  return mound.height * ((mound.bottomRadius - distance) / (mound.bottomRadius - mound.topRadius));
}

export function furanoHillHeight(x: number, z: number): number {
  return FURANO_HILL_MOUNDS.reduce((max, mound) => Math.max(max, moundHeight(mound, x, z)), 0);
}

/* -------------------------------------------------------------- 十勝岳連峰 */

/** 山稜沿島嶼後方圓弧排列：山腳全部落在島緣內，山頭覆蓋殘雪。 */
export const FURANO_RIDGE = {
  radius: 9,
  startDegrees: 212,
  endDegrees: 328,
  baseLift: 0.1,
  snowRatio: 0.42,
  heights: [2.5, 3.2, 3.9, 3.3, 3.6, 4, 3, 2.4],
  baseRadii: [1.05, 1.2, 1.25, 1.1, 1.15, 1.25, 1.1, 1],
  rockColor: '#5A6472',
  snowColor: '#F5F3EE',
} as const;

export type FuranoPeak = { x: number; z: number; height: number; baseRadius: number };

export const FURANO_RIDGE_PEAKS: readonly FuranoPeak[] = FURANO_RIDGE.heights.map((height, index) => {
  const degrees = FURANO_RIDGE.startDegrees
    + ((FURANO_RIDGE.endDegrees - FURANO_RIDGE.startDegrees) * index) / (FURANO_RIDGE.heights.length - 1);
  const angle = (degrees * Math.PI) / 180;
  return {
    x: Math.cos(angle) * FURANO_RIDGE.radius,
    z: Math.sin(angle) * FURANO_RIDGE.radius,
    height,
    baseRadius: FURANO_RIDGE.baseRadii[index],
  };
});

/* ------------------------------------------------------ 美瑛・白金青池 */

/** 池畔白樺林、池中枯木與觀景石步道（座標以池心為原點）。 */
export const FURANO_POND = {
  x: 6,
  z: 4.5,
  radius: 2,
  waterY: FURANO_LAWN_Y + 0.02,
  stoneY: FURANO_LAWN_Y + 0.035,
  waterColor: '#2E9BB8',
  deepColor: '#1F7C97',
  rippleColor: '#BFE8EF',
  bankColor: '#9E978A',
  stoneColor: '#B3AA99',
  /** 池中筆直矗立的銀白枯木樹幹（半徑 < 1.7 才站得住水裡）。 */
  deadTrunks: [
    { x: -0.55, z: 0.35, height: 2.4, tilt: 0.05 },
    { x: 0.2, z: 0.9, height: 2, tilt: -0.06 },
    { x: 0.85, z: 0.15, height: 2.6, tilt: 0.03 },
    { x: -0.15, z: -0.6, height: 2.2, tilt: -0.04 },
    { x: -1.05, z: -0.2, height: 1.9, tilt: 0.07 },
    { x: 0.55, z: -1, height: 2.3, tilt: -0.03 },
    { x: -0.7, z: 1, height: 1.7, tilt: 0.08 },
    { x: 1.15, z: 0.8, height: 2.1, tilt: -0.05 },
    { x: -1.3, z: 0.7, height: 1.6, tilt: 0.04 },
    { x: 0, z: 1.35, height: 1.8, tilt: -0.07 },
    { x: 1.35, z: -0.5, height: 2, tilt: 0.06 },
    { x: -0.95, z: -1.05, height: 1.75, tilt: -0.05 },
    { x: 0.35, z: 0.2, height: 2.7, tilt: 0.02 },
    { x: -0.35, z: 0.75, height: 2.5, tilt: -0.03 },
  ],
  /** 池畔白樺樹林（含樹冠），與水體保持 0.3m 淨距。 */
  grove: [
    { x: 2.3, z: -0.2, scale: 1 },
    { x: -2.5, z: 0.6, scale: 0.9 },
    { x: -1.4, z: -2.2, scale: 1.05 },
    { x: -1.2, z: 2.6, scale: 0.95 },
    { x: 0.2, z: -2.6, scale: 1.1 },
    { x: 2.4, z: -1.6, scale: 0.85 },
    { x: -2.2, z: -1.8, scale: 1 },
    { x: 0.4, z: 2.4, scale: 0.8 },
  ],
  /** 觀景石步道：沿池西側排成一圈的踩石。 */
  stones: [196, 216, 236, 256, 276, 296].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return { x: Math.cos(angle) * 2.32, z: Math.sin(angle) * 2.32 };
  }),
} as const;

/* ------------------------------------------------------------ 環島石板路 */

/** 入口廣場通往花丘、森林、牧場與青池的四條碎石路（折線座標）。 */
export const FURANO_PATHS: readonly (readonly Vec2[])[] = [
  [[0, 6.2], [0, 3.4], [0.3, 0.6], [0, -0.6]],
  [[-0.6, 5.6], [-2.6, 6.6], [-4.4, 7.2], [-5.9, 7.5]],
  [[1.4, 4.9], [2.8, 3.2], [4.2, 1.6], [5.2, 0.4]],
  [[2.4, 6], [3.1, 5.6], [3.6, 5.2]],
] as const;

/* --------------------------------------------------------------- 走面高度 */

export function onBoardwalk(x: number, z: number): boolean {
  return Math.abs(x - FURANO_BOARDWALK.x) <= FURANO_BOARDWALK.halfWidth
    && z >= FURANO_BOARDWALK.zStart
    && z <= FURANO_BOARDWALK.zEnd;
}

/** 走面高度：草地 → 彩虹花丘緩坡 → 架高木棧道（玩家與路人 NPC 共用）。 */
export function furanoTerrainHeight(x: number, z: number): number {
  const ground = FURANO_LAWN_Y + furanoHillHeight(x, z);
  if (!onBoardwalk(x, z)) return ground;
  return Math.max(ground, FURANO_LAWN_Y + FURANO_BOARDWALK.deckRise);
}

/** 打卡點所在走面高度（街區群組的 groundY）。 */
export function furanoSpotGroundY(spotId: string): number {
  const offset = FURANO_SPOT_OFFSETS[spotId];
  return offset ? furanoTerrainHeight(offset[0], offset[1]) : FURANO_LAWN_Y;
}

/* ----------------------------------------------------------------- 碰撞 */

const BOARDWALK_POSTS = (() => {
  const posts: Circle[] = [];
  const step = 0.72;
  for (let z = FURANO_BOARDWALK.zStart; z <= FURANO_BOARDWALK.zEnd + 1e-6; z += step) {
    for (const side of [-1, 1]) posts.push({ x: FURANO_BOARDWALK.x + side * FURANO_BOARDWALK.railOffset, z, radius: 0.17 });
  }
  return posts;
})();

const FARM_FENCE_POSTS = (() => {
  const { minX, maxX, minZ, maxZ, gateHalfWidth, postSpacing } = FURANO_FARM.fence;
  const posts: Circle[] = [];
  const gateX = (minX + maxX) / 2;
  for (let x = minX; x <= maxX + 1e-6; x += postSpacing) {
    posts.push({ x, z: minZ, radius: 0.1 });
    if (Math.abs(x - gateX) > gateHalfWidth) posts.push({ x, z: maxZ, radius: 0.1 });
  }
  for (let z = minZ; z <= maxZ + 1e-6; z += postSpacing) {
    posts.push({ x: minX, z, radius: 0.1 });
    posts.push({ x: maxX, z, radius: 0.1 });
  }
  return posts;
})();

/**
 * 島上所有實體碰撞（圓形）：山稜、青池水體、針葉樹幹、小木屋、棧道護欄、
 * 穀倉、牛舍、牧草捲、乳牛、圍欄與山頂展望台。玩家與路人 NPC 共用。
 */
export function furanoIslandObstacles(): Circle[] {
  const obstacles: Circle[] = [];
  for (const peak of FURANO_RIDGE_PEAKS) obstacles.push({ x: peak.x, z: peak.z, radius: peak.baseRadius * 0.78 });
  // 白金青池：水體不可踏入，只能沿池畔石步道觀景。
  obstacles.push({ x: FURANO_POND.x, z: FURANO_POND.z, radius: FURANO_POND.radius + 0.05 });
  for (const trunk of FURANO_POND.grove) {
    obstacles.push({ x: FURANO_POND.x + trunk.x, z: FURANO_POND.z + trunk.z, radius: 0.2 });
  }
  for (const conifer of FURANO_CONIFERS) obstacles.push({ x: conifer.x, z: conifer.z, radius: 0.26 });
  for (const cabin of FURANO_CABINS) {
    const metrics = cabinMetrics(cabin);
    obstacles.push({ x: cabin.x, z: cabin.z, radius: metrics.footprintRadius + 0.12 });
  }
  obstacles.push(...BOARDWALK_POSTS);
  const { silo, barn, hayBales, cows } = FURANO_FARM;
  obstacles.push({ x: silo.x, z: silo.z, radius: silo.radius + 0.14 });
  obstacles.push({ x: barn.x, z: barn.z, radius: cabinMetrics(barn).footprintRadius + 0.12 });
  for (const bale of hayBales) obstacles.push({ x: bale.x, z: bale.z, radius: 0.52 });
  for (const cow of cows) obstacles.push({ x: cow.x, z: cow.z, radius: 0.55 });
  obstacles.push(...FARM_FENCE_POSTS);
  const hut = FURANO_HILLTOP.hut;
  obstacles.push({ x: hut.x, z: hut.z, radius: cabinMetrics(hut).footprintRadius + 0.1 });
  return obstacles;
}

/* ------------------------------------------------ 通用造景迴避圈（樹木／花草） */

/**
 * 通用環島樹木與地面花草的迴避圈：北海道針葉林、花丘、山稜、青池、牧場與
 * 廣場各自淨空，避免落葉喬木與小花穿模在雪稜、池水或木屋上。
 */
export const FURANO_LANDSCAPE_AVOID: Circle[] = [
  ...FURANO_HILL_MOUNDS.map((mound) => ({ x: mound.x, z: mound.z, radius: mound.bottomRadius + 0.5 })),
  ...FURANO_RIDGE_PEAKS.map((peak) => ({ x: peak.x, z: peak.z, radius: peak.baseRadius + 0.9 })),
  { x: FURANO_POND.x, z: FURANO_POND.z, radius: 3.3 },
  { x: -6, z: 4.3, radius: 3.9 },
  { x: FURANO_FARM.barn.x, z: FURANO_FARM.barn.z, radius: 2.6 },
  { x: FURANO_FARM.silo.x, z: FURANO_FARM.silo.z, radius: 2.1 },
  { x: FURANO_SHOP_POSITION[0], z: FURANO_SHOP_POSITION[1], radius: 1.4 },
  { x: 0, z: 6.5, radius: 3.6 },
];
