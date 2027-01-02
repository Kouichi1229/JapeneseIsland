/**
 * 北海道・富良野島（形容詞花園島）的景觀佈局、走面高度與碰撞資料（純 TypeScript）。
 *
 * 施工單四大招牌：波浪緩坡彩虹花海 ＋ 十勝岳連峰、森林精靈露台、美瑛白金青池、
 * 紅頂圓筒穀倉與牧草捲，以及富田農場的荷蘭風車。這裡是唯一的尺寸來源，
 * 3D 幾何（`furanoParts`／`furanoClusterParts`）、步行高度
 * （`islandLayout.islandGroundHeight`）、碰撞（`islandLayout.islandObstacles`）
 * 與幾何守門測試全部讀同一份數字。
 *
 * 群島是盆景尺度：1 場景單位 ≈ 1.82m（`FURANO_UNITS_PER_METRE`），
 * 施工單的公尺數字換算後直接寫成場景單位，測試再換回公尺驗收。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

import {
  FURANO_BOARDWALK,
  FURANO_CABIN_MAX_HEIGHT,
  FURANO_CABINS,
  FURANO_CONIFERS,
  FURANO_FARM,
  FURANO_WINDMILL,
  boardwalkRiseAt,
  cabinMetrics,
} from './furanoClusters';
import { FURANO_RIDGE, FURANO_RIDGE_PEAKS, FURANO_RIDGES } from './furanoRidges';

export {
  FURANO_BOARDWALK,
  FURANO_CABIN_MAX_HEIGHT,
  FURANO_CABINS,
  FURANO_CONIFERS,
  FURANO_FARM,
  FURANO_RIDGE,
  FURANO_RIDGE_PEAKS,
  FURANO_RIDGES,
  FURANO_WINDMILL,
  boardwalkRiseAt,
  cabinMetrics,
};

export type Vec2 = [number, number];
export type Circle = { x: number; z: number; radius: number };

/** 島台草地高度（＝`components/world/islandLayout` 的 `ISLAND_SURFACE_Y`）。 */
export const FURANO_LAWN_Y = 0.56;

/**
 * 木棧橋橋面（木板頂面）的世界高度。
 * 走面高度、橋板幾何與到島高度查詢全部讀這一個常數，
 * 玩家踩上橋時雙腳剛好站在木板上，不會半身陷進橋面。
 */
export const FURANO_BOARDWALK_TOP_Y = FURANO_LAWN_Y + FURANO_BOARDWALK.deckRise;
/** 場景單位／公尺換算：1 單位 ≈ 1.82m（與小木屋、角色身高同一尺度）。 */
export const FURANO_UNITS_PER_METRE = 0.55;

/**
 * 三個打卡點位置：花丘山頂、森林精靈露台、風景牧場。
 * 風景牧場的打卡點退到牧場圍欄左前方的空地，玩家隔著圍欄看乳牛與穀倉。
 */
export const FURANO_SPOT_OFFSETS: Record<string, Vec2> = {
  'adj-spot-1': [0, -4.8],
  'adj-spot-2': [-6, 4.35],
  'adj-spot-3': [4.4, 1.6],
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

/** 拼布之路緩坡：主丘（山頂平台平坦可站）＋ 後方肩丘，兩座疊出自然起伏 0～1.6m。 */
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
  /** 花毯從山頂平台一路鋪到山腳，山頂不再有小木屋或木平台擋住花帶。 */
  crestInset: 0.25,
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

/* ------------------------------------------------------ 美瑛・白金青池 */

/**
 * 池畔白樺與岸邊灰白岩石（座標以池心為原點）。
 * 青池整座向內陸微調，不再壓在島嶼外圈的岸線／環島水帶上；
 * 池中央的銀白枯木長桿全部移除，只留乾淨的乳白寶石藍水面。
 */
export const FURANO_POND = {
  x: 5.6,
  z: 4.2,
  radius: 1.6,
  waterY: FURANO_LAWN_Y + 0.02,
  stoneY: FURANO_LAWN_Y + 0.035,
  waterColor: '#2E9BB8',
  deepColor: '#1F7C97',
  rippleColor: '#BFE8EF',
  bankColor: '#9E978A',
  stoneColor: '#B3AA99',
  /** 岸邊 2 棵完整樹冠的白樺（水線外 0.3 以上）。 */
  grove: [
    { x: -2.15, z: -1.2, scale: 1 },
    { x: 1.6, z: 1.35, scale: 0.92 },
  ],
  /** 池畔 3 塊灰白岩石，全部貼在岸邊水線上。 */
  stones: [
    { x: -1.35, z: 0.55, scale: 1 },
    { x: 1.28, z: 0.72, scale: 0.85 },
    { x: 0.2, z: -1.5, scale: 0.9 },
  ],
} as const;

/* ------------------------------------------------------------ 環島石板路 */

/** 入口廣場通往花丘、森林、牧場與青池的四條碎石路（折線座標）。 */
export const FURANO_PATHS: readonly (readonly Vec2[])[] = [
  [[0, 6.2], [0, 3.4], [0.3, 0.6], [0, -0.6]],
  [[-0.6, 5.6], [-2.6, 6.6], [-4.4, 7.2], [-5.9, 7.5]],
  [[1.4, 4.9], [2.4, 3.6], [3.4, 2.6], [4.2, 1.8]],
  [[2.4, 6], [3.1, 5.6], [3.6, 5.2]],
] as const;

/* --------------------------------------------------------------- 走面高度 */

export function onBoardwalk(x: number, z: number): boolean {
  const { zStart, zEnd, ramp, halfWidth } = FURANO_BOARDWALK;
  return Math.abs(x - FURANO_BOARDWALK.x) <= halfWidth
    && z >= zStart - ramp
    && z <= zEnd + ramp;
}

/** 地表高度（不含架高木棧橋）：草地 ＋ 彩虹花丘緩坡。 */
export function furanoGroundHeight(x: number, z: number): number {
  return FURANO_LAWN_Y + furanoHillHeight(x, z);
}

/** 走面高度：草地 → 彩虹花丘緩坡 → 架高木棧道（含兩端斜坡，玩家與路人 NPC 共用）。 */
export function furanoTerrainHeight(x: number, z: number): number {
  const ground = furanoGroundHeight(x, z);
  if (!onBoardwalk(x, z)) return ground;
  return Math.max(ground, FURANO_LAWN_Y + boardwalkRiseAt(z));
}

/**
 * 打卡點街區群組的 groundY。
 * 一律取「地表高度」而不是走面高度：架高木棧橋是街區自己畫的量體，
 * 若把它算進群組高度就會重複抬高一次（木屋浮空、玩家反而陷進橋板）。
 */
export function furanoSpotGroundY(spotId: string): number {
  const offset = FURANO_SPOT_OFFSETS[spotId];
  return offset ? furanoGroundHeight(offset[0], offset[1]) : FURANO_LAWN_Y;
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

/** 牧場圍欄的柱位（幾何與碰撞共用）。 */
export function furanoFarmFencePosts(): Circle[] {
  return FARM_FENCE_POSTS;
}

/**
 * 島上所有實體碰撞（圓形）：十勝岳連峰山腳、青池水體、針葉樹幹、小木屋、棧道護欄、
 * 圓筒穀倉、牛舍、牧草捲、乳牛、圍欄、荷蘭風車。玩家與路人 NPC 共用。
 */
export function furanoIslandObstacles(): Circle[] {
  const obstacles: Circle[] = [];
  for (const peak of FURANO_RIDGE_PEAKS) obstacles.push({ x: peak.x, z: peak.z, radius: peak.baseRadius * 0.78 });
  // 白金青池：水體不可踏入，只能沿池畔觀景。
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
  obstacles.push({ x: FURANO_WINDMILL.x, z: FURANO_WINDMILL.z, radius: FURANO_WINDMILL.footprintRadius });
  return obstacles;
}

/* ------------------------------------------------ 通用造景迴避圈（樹木／花草） */

/**
 * 通用環島樹木與地面花草的迴避圈：北海道針葉林、花丘、十勝岳連峰、青池、
 * 牧場、風車與廣場各自淨空，避免落葉喬木與小花穿模在山體、池水或木屋上。
 */
export const FURANO_LANDSCAPE_AVOID: Circle[] = [
  ...FURANO_HILL_MOUNDS.map((mound) => ({ x: mound.x, z: mound.z, radius: mound.bottomRadius + 0.5 })),
  ...FURANO_RIDGE_PEAKS.map((peak) => ({ x: peak.x, z: peak.z, radius: peak.baseRadius + 0.9 })),
  { x: FURANO_POND.x, z: FURANO_POND.z, radius: 4 },
  { x: -6, z: 4.3, radius: 3.9 },
  { x: FURANO_FARM.barn.x, z: FURANO_FARM.barn.z, radius: 2.6 },
  { x: FURANO_FARM.silo.x, z: FURANO_FARM.silo.z, radius: 2.1 },
  { x: 7, z: -1.6, radius: 4.2 },
  { x: FURANO_WINDMILL.x, z: FURANO_WINDMILL.z, radius: 1.8 },
  { x: FURANO_SHOP_POSITION[0], z: FURANO_SHOP_POSITION[1], radius: 1.4 },
  { x: 0, z: 6.5, radius: 3.6 },
];

/** 十勝岳連峰的整體山體覆蓋半徑（給樹木迴避與測試檢查用）。 */
export const FURANO_RIDGE_REACH = Math.max(
  ...FURANO_RIDGE_PEAKS.map((peak) => Math.hypot(peak.x, peak.z) + peak.baseRadius * FURANO_RIDGE.footScale),
);
