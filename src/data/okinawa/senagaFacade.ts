/**
 * 瀬長島白色露台建築群的希臘風立面裝飾（純資料層）。
 *
 * 三層純白露台的側牆與頂樓觀景平台的海側背牆原本是整片光禿白牆，
 * 這裡集中登記拱形百葉窗、腰線裝飾條、壁掛暖光壁燈與牆角花圃的座標；
 * 3D 組裝在 `components/islands/okinawa/zones/senaga/SenagaFacade.tsx`，
 * 植物淨空掃描（`okinawaSenagaPlantClearance`）也讀同一份花圃座標。
 */
import { SENAGA_CLUSTER, SENAGA_DECK, senagaLevelY } from './senagaTerrace';

const WEST_FACE_X = SENAGA_CLUSTER.centerX - SENAGA_CLUSTER.halfWidth;
const EAST_FACE_X = SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth;
const SEA_FACE_Z = SENAGA_DECK.z - SENAGA_DECK.depth / 2;

/** 第 `level` 層平台的深度中心 z。 */
function platformCenterZ(level: 1 | 2 | 3): number {
  const upperZ = SENAGA_CLUSTER.frontZ
    - SENAGA_CLUSTER.stairRun * level
    - SENAGA_CLUSTER.platformDepth * (level - 1);
  return upperZ - SENAGA_CLUSTER.platformDepth / 2;
}

/** 第 `level` 層平台靠階梯一側的 z（壁燈掛在這一角）。 */
function platformFrontZ(level: 1 | 2 | 3): number {
  return SENAGA_CLUSTER.frontZ
    - SENAGA_CLUSTER.stairRun * level
    - SENAGA_CLUSTER.platformDepth * (level - 1);
}

/** 窗框模型以 local +z 為正面；牆面法線朝西／朝東／朝海。 */
export const SENAGA_FACADE_YAW = {
  west: -Math.PI / 2,
  east: Math.PI / 2,
  sea: Math.PI,
} as const;

export interface SenagaArchWindow {
  id: string;
  /** 窗框下緣的世界高度。 */
  sillY: number;
  x: number;
  z: number;
  width: number;
  height: number;
  yaw: number;
}

/**
 * 每層側牆上可開窗的高度區間：平台量體從地面長到該層頂，
 * 窗戶必須整片落在牆面內、且不能跨到同層的藍色腰線上。
 */
const SIDE_WINDOW_ROWS = [
  { level: 2 as const, width: 0.58, height: 0.86, sillY: 0.26 },
  { level: 3 as const, width: 0.66, height: 1.3, sillY: 0.42 },
];

/** 同一面牆上左右對稱的兩扇窗，離平台中心的距離。 */
const SIDE_WINDOW_OFFSET = 0.62;

/**
 * 愛琴海藍白拱形百葉窗：西側、東側各兩層樓、每層兩扇對稱窗，
 * 頂樓海側背牆再一對對稱窗，四面牆都看得到細節，不會再有整面空白牆。
 */
export const SENAGA_FACADE_WINDOWS: readonly SenagaArchWindow[] = SIDE_WINDOW_ROWS.flatMap<SenagaArchWindow>(
  (row) => ([-1, 1] as const).flatMap((side) => ([-1, 1] as const).map((offset) => ({
    id: `facade-window-level${row.level}-${side < 0 ? 'west' : 'east'}-${offset < 0 ? 'near' : 'far'}`,
    sillY: row.sillY,
    x: side < 0 ? WEST_FACE_X : EAST_FACE_X,
    z: platformCenterZ(row.level) + offset * SIDE_WINDOW_OFFSET,
    width: row.width,
    height: row.height,
    yaw: side < 0 ? SENAGA_FACADE_YAW.west : SENAGA_FACADE_YAW.east,
  }))),
).concat([-1, 1].map((side) => ({
  id: `facade-window-sea-${side < 0 ? 'west' : 'east'}`,
  sillY: 0.42,
  x: SENAGA_CLUSTER.centerX + side * 1.45,
  z: SEA_FACE_Z,
  width: 0.68,
  height: 1.3,
  yaw: SENAGA_FACADE_YAW.sea,
})));

export interface SenagaFacadeBand {
  id: string;
  x: number;
  y: number;
  z: number;
  /** 沿牆面的長度。 */
  length: number;
  yaw: number;
}

/** 每層側牆與海側背牆的愛琴海藍腰線裝飾條。 */
export const SENAGA_FACADE_BANDS: readonly SenagaFacadeBand[] = ([1, 2, 3] as const).flatMap<SenagaFacadeBand>((level) => {
  const y = senagaLevelY(level) - 0.06;
  return ([-1, 1] as const).map((side) => ({
    id: `facade-band-level${level}-${side < 0 ? 'west' : 'east'}`,
    x: side < 0 ? WEST_FACE_X : EAST_FACE_X,
    y,
    z: platformCenterZ(level),
    length: SENAGA_CLUSTER.platformDepth,
    yaw: side < 0 ? SENAGA_FACADE_YAW.west : SENAGA_FACADE_YAW.east,
  }));
}).concat([
  {
    id: 'facade-band-sea',
    x: SENAGA_CLUSTER.centerX,
    y: SENAGA_DECK.y - 0.06,
    z: SEA_FACE_Z,
    length: SENAGA_DECK.halfWidth * 2,
    yaw: SENAGA_FACADE_YAW.sea,
  },
]);

export interface SenagaWallLamp {
  id: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
}

/** 壁掛暖光壁燈：每層側牆靠階梯一角，以及頂樓海側背牆中央。 */
export const SENAGA_FACADE_LAMPS: readonly SenagaWallLamp[] = ([1, 2, 3] as const).flatMap<SenagaWallLamp>((level) => {
  const y = senagaLevelY(level) - 0.34;
  const z = platformFrontZ(level) - 0.42;
  return ([-1, 1] as const).map((side) => ({
    id: `facade-lamp-level${level}-${side < 0 ? 'west' : 'east'}`,
    x: side < 0 ? WEST_FACE_X : EAST_FACE_X,
    y,
    z,
    yaw: side < 0 ? SENAGA_FACADE_YAW.west : SENAGA_FACADE_YAW.east,
  }));
}).concat([
  {
    id: 'facade-lamp-sea',
    x: SENAGA_CLUSTER.centerX,
    y: SENAGA_DECK.y - 0.34,
    z: SEA_FACE_Z,
    yaw: SENAGA_FACADE_YAW.sea,
  },
]);

export interface SenagaTerraceGarden {
  id: string;
  x: number;
  z: number;
  radius: number;
  bedHeight: number;
  palmScale: number;
}

/**
 * 牆角地面的花圃：白圈花台＋貼牆棕櫚樹。
 * 兩座花圃都在建築外框之外、離牆面 0.8m 以上，棕櫚樹種在地面而不是屋頂。
 */
export const SENAGA_TERRACE_GARDENS: readonly SenagaTerraceGarden[] = [
  { id: 'senaga-garden-west', x: WEST_FACE_X - 1.0, z: platformCenterZ(1) - 0.9, radius: 0.9, bedHeight: 0.24, palmScale: 1.02 },
  { id: 'senaga-garden-east', x: EAST_FACE_X + 1.0, z: platformCenterZ(2), radius: 0.8, bedHeight: 0.22, palmScale: 0.94 },
];
