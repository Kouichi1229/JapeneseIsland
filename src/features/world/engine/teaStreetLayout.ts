/**
 * 金澤・東茶屋街實境體驗的純幾何布局：街道尺寸、町家排屋、護岸、
 * 站點、碰撞與植物掃描全部集中在這裡。場景元件只讀取，不得另寫尺寸。
 */

export type TeaStreetBox = { minX: number; maxX: number; minZ: number; maxZ: number };
export type TeaStreetCircle = { x: number; z: number; radius: number };
export type TeaStreetPoint = [number, number];

/** 河岸佈告欄（第五站）所在的 z；空氣牆以它為基準往前推 3m。 */
export const TEA_STREET_BOARD_Z = -18;

/** 空氣牆：佈告欄再往前 3m，玩家走不到攝影棚遠景布景的交界。 */
export const TEA_STREET_AIR_WALL_Z = TEA_STREET_BOARD_Z - 3;

export const TEA_STREET = {
  /** 全長 50m（z = +18 ～ -32），含兩端收邊。 */
  startZ: 18,
  endZ: -32,
  length: 50,
  /** 街道淨寬 5m（x = -2.5 ～ +2.5）。 */
  width: 5,
  halfWidth: 2.5,
  surfaceY: 0,
  riverY: -1.8,
  /** 可行走石板範圍：避開右側排水溝與左側護岸。 */
  walkMinX: -1.85,
  walkMaxX: 1.85,
  /** 北端空氣牆：河岸佈告欄再往前 3m（見 `TEA_STREET_AIR_WALL_Z`）。 */
  walkMinZ: TEA_STREET_AIR_WALL_Z,
  walkMaxZ: 16.8,
} as const;

/** 町家立面線（規格書 X=+2.2），屋身向東延伸 6m、屋脊高 7m。 */
export const MACHIYA_ROW = {
  facadeX: 2.2,
  backX: 8.2,
  depth: 6,
  ridgeX: 5.2,
  ridgeHeight: 7,
  roofEaveY: 4.55,
  unitWidth: 5,
  centers: [17, 12, 7, 2, -3, -8, -13, -18, -23, -28],
  stoneBaseHeight: 0.6,
  firstFloorTop: 2.45,
  smallEaveY: 2.62,
  secondFloorBottom: 3.05,
  secondFloorTop: 4.35,
} as const;

/** 左側石砌護岸（內側 x=-2.2），岸外為低一階的植栽帶與淺野川。 */
export const REVETMENT = {
  innerX: -2.2,
  outerX: -2.8,
  topY: 0.95,
  railX: -2.45,
  railLowY: 1.28,
  railHighY: 1.52,
} as const;

/** 河岸植栽帶位於護岸外側，低於街道；水面再低一階。 */
export const RIVER_BANK = {
  minX: -5.4,
  maxX: -2.8,
  topY: -0.18,
  waterEdgeX: -5.4,
} as const;

export const TEA_STREET_SPAWN: TeaStreetPoint = [0, 14.2];
export const TEA_STREET_RETURN_PORTAL: TeaStreetPoint = [0, 16.3];

export type TeaStreetStationId = 'wagashi' | 'tea-house' | 'inn' | 'meeting' | 'board';

export const TEA_STREET_STATIONS: {
  id: TeaStreetStationId;
  z: number;
  marker: TeaStreetPoint;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  nameRomaji: string;
}[] = [
  { id: 'wagashi', z: 12, marker: [1.55, 12.9], nameJa: '和菓子処', nameZh: '和菓子店', nameEn: 'Wagashi Shop', nameRomaji: 'Wagashi' },
  { id: 'tea-house', z: 4, marker: [1.3, 4.1], nameJa: 'お茶屋', nameZh: '茶屋', nameEn: 'Tea House', nameRomaji: 'Ochaya' },
  { id: 'inn', z: -4, marker: [1.5, -3.2], nameJa: '町家の宿', nameZh: '町家旅館入口', nameEn: 'Machiya Inn', nameRomaji: 'Machiya no Yado' },
  { id: 'meeting', z: -12, marker: [1.55, -10.9], nameJa: '老舗の客間', nameZh: '老舖會客席', nameEn: 'Merchant Salon', nameRomaji: 'Shinise no Kyakuma' },
  { id: 'board', z: TEA_STREET_BOARD_Z, marker: [-1.45, -18], nameJa: '川岸の掲示板', nameZh: '河岸佈告板', nameEn: 'Riverside Board', nameRomaji: 'Kawagishi Keijiban' },
];

/** 店家開格透暖光的四間店面（站點 1～4）。 */
export const OPEN_SHOP_Z = [12, 4, -4, -12];

/** 暗綠鑄鐵路燈：護岸頂每 12m 一盞。 */
export const TEA_STREET_LAMPS: { x: number; z: number }[] = [
  { x: -2.32, z: 12 },
  { x: -2.32, z: 0 },
  { x: -2.32, z: -12 },
  { x: -2.32, z: -24 },
];

/** 護岸外側的楓／櫻樹：樹冠碰撞盒必須完全落在街道走廊 +0.5m 之外。 */
export const TEA_STREET_TREES: {
  x: number;
  z: number;
  species: 'maple' | 'cherry';
  scale: number;
  canopyRadius: number;
}[] = [
  { x: -4.2, z: 14, species: 'cherry', scale: 1.05, canopyRadius: 1.1 },
  { x: -4.25, z: 3, species: 'maple', scale: 1.1, canopyRadius: 1.12 },
  { x: -4.18, z: -9, species: 'cherry', scale: 0.95, canopyRadius: 1.05 },
  { x: -4.28, z: -21, species: 'maple', scale: 1.05, canopyRadius: 1.1 },
  { x: -4.2, z: -27, species: 'maple', scale: 0.9, canopyRadius: 1.0 },
];

/** 建築量體（植物掃描用）。 */
export const TEA_STREET_BUILDINGS: TeaStreetBox[] = [
  { minX: MACHIYA_ROW.facadeX, maxX: MACHIYA_ROW.backX, minZ: TEA_STREET.endZ - 0.4, maxZ: TEA_STREET.startZ + 0.4 },
  { minX: -12, maxX: 12, minZ: -37.6, maxZ: -34.4 },
];

/** 街道上僅存的實體障礙：路燈與河岸佈告板（店面擺設全部收進室內）。 */
export const TEA_STREET_OBSTACLES: TeaStreetCircle[] = [
  { x: -1.55, z: -18, radius: 0.5 },
  ...TEA_STREET_LAMPS.map((lamp) => ({ x: lamp.x, z: lamp.z, radius: 0.16 })),
];

/** 前四間町家店面：街上只留招牌、暖簾與拉門，店員與擺設一律在室內。 */
export const TEA_STREET_SHOP_STATIONS = TEA_STREET_STATIONS.filter(
  (station) => station.id !== 'board',
);

export function teaStreetStationAtZ(z: number, tolerance = 2.5): TeaStreetStationId | null {
  const hit = TEA_STREET_STATIONS.find((station) => Math.abs(station.z - z) <= tolerance);
  return hit ? hit.id : null;
}

export function plantBox(
  tree: (typeof TEA_STREET_TREES)[number],
): TeaStreetBox {
  const radius = tree.canopyRadius * tree.scale;
  return {
    minX: tree.x - radius,
    maxX: tree.x + radius,
    minZ: tree.z - radius,
    maxZ: tree.z + radius,
  };
}

export function boxesIntersect(a: TeaStreetBox, b: TeaStreetBox): boolean {
  return a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
}

/** 植物 vs 建築的交集掃描：回傳所有重疊對，正常應為空陣列。 */
export function plantBuildingIntersections(): { treeIndex: number; buildingIndex: number }[] {
  const hits: { treeIndex: number; buildingIndex: number }[] = [];
  TEA_STREET_TREES.forEach((tree, treeIndex) => {
    const box = plantBox(tree);
    TEA_STREET_BUILDINGS.forEach((building, buildingIndex) => {
      if (boxesIntersect(box, building)) hits.push({ treeIndex, buildingIndex });
    });
  });
  return hits;
}

/** 街道走廊（含兩側各 0.5m）內不得有植物。 */
export function plantsInWalkCorridor(): number[] {
  const corridor: TeaStreetBox = {
    minX: TEA_STREET.walkMinX - 1.15,
    maxX: TEA_STREET.walkMaxX + 1.15,
    minZ: TEA_STREET.endZ,
    maxZ: TEA_STREET.startZ,
  };
  return TEA_STREET_TREES
    .map((tree, index) => (boxesIntersect(plantBox(tree), corridor) ? index : -1))
    .filter((index) => index >= 0);
}

export function clampTeaStreet(x: number, z: number): TeaStreetPoint {
  return [
    Math.min(TEA_STREET.walkMaxX, Math.max(TEA_STREET.walkMinX, x)),
    Math.min(TEA_STREET.walkMaxZ, Math.max(TEA_STREET.walkMinZ, z)),
  ];
}

/** 把玩家推出站點道具與路燈，再夾回石板走廊。 */
export function resolveTeaStreetPosition(x: number, z: number): TeaStreetPoint {
  let nextX = x;
  let nextZ = z;
  for (let pass = 0; pass < 2; pass += 1) {
    for (const obstacle of TEA_STREET_OBSTACLES) {
      const dx = nextX - obstacle.x;
      const dz = nextZ - obstacle.z;
      const distance = Math.hypot(dx, dz);
      if (distance >= obstacle.radius) continue;
      const safe = Math.max(0.0001, distance);
      nextX = obstacle.x + (dx / safe) * obstacle.radius;
      nextZ = obstacle.z + (dz / safe) * obstacle.radius;
    }
    [nextX, nextZ] = clampTeaStreet(nextX, nextZ);
  }
  return [nextX, nextZ];
}

export function teaStreetHeightAt(): number {
  return TEA_STREET.surfaceY;
}

export type TeaStreetCameraView =
  | 'panorama'
  | 'facade'
  | 'station1'
  | 'station2'
  | 'station3'
  | 'station4'
  | 'station5'
  | 'backdrop'
  | 'top'
  /** 店面室內截圖機位（shop1～shop4）：實際鏡頭由室內舞台擺位。 */
  | 'shop1'
  | 'shop2'
  | 'shop3'
  | 'shop4';

export const TEA_STREET_CAMERA_VIEWS: TeaStreetCameraView[] = [
  'panorama',
  'facade',
  'station1',
  'station2',
  'station3',
  'station4',
  'station5',
  'backdrop',
  'top',
  'shop1',
  'shop2',
  'shop3',
  'shop4',
];

export function parseTeaStreetCameraView(value: string | null | undefined): TeaStreetCameraView | null {
  return TEA_STREET_CAMERA_VIEWS.includes(value as TeaStreetCameraView)
    ? (value as TeaStreetCameraView)
    : null;
}

/** 截圖用相機機位：不穿牆、不裁切主體。 */
export function teaStreetCameraSetup(view: TeaStreetCameraView): {
  position: [number, number, number];
  target: [number, number, number];
} {
  switch (view) {
    case 'facade':
      return { position: [-3.4, 2.6, 10.5], target: [2.4, 2.5, -4] };
    case 'station1':
      return { position: [-1.25, 1.95, 15.6], target: [2.15, 1.25, 12] };
    case 'station2':
      return { position: [-1.35, 2.05, 7.5], target: [1.85, 1.0, 4.1] };
    case 'station3':
      return { position: [-0.85, 2.05, -1.1], target: [2.15, 1.45, -4] };
    case 'station4':
      return { position: [-1.4, 2.15, -9.1], target: [1.05, 0.9, -12] };
    case 'station5':
      return { position: [0.65, 2.35, -15.5], target: [-1.6, 1.6, -18] };
    case 'backdrop':
      // 站在河岸佈告欄前，往北看向延伸 24m 的町家與河堤遠景。
      return { position: [-1.1, 2.1, -14.5], target: [1.4, 2.6, -46] };
    case 'top':
      return { position: [0, 68, 30], target: [0, 0, -7] };
    case 'shop1':
    case 'shop2':
    case 'shop3':
    case 'shop4':
      // 室內鏡頭由 ShopInteriorStage 依店面資料擺位，這裡只留一個安全的遠景後備值。
      return { position: [2.78, 2.5, 4], target: [5.75, 1.02, 0] };
    case 'panorama':
    default:
      return { position: [0, 4.9, 19.5], target: [0, 1.5, -9] };
  }
}
