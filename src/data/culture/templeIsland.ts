/**
 * 神社・寺院文化島「右側古寺領土」的俯視佈局、配色與道具清單（純資料）。
 *
 * 左區（X < 0）維持既有神社參道；右區在海峽對岸擴建一座圓角和風島台，
 * 兩座島台之間以「和風石板連通橋」銜接。3D 元件、步行碰撞與守門測試
 * 一律讀這份座標，不得各自硬寫尺寸。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */
import type { ChibiNpcFace, ChibiNpcWardrobe } from '../character/chibiNpcRig';

/** 古寺區配色（低多邊形工藝風）。 */
export const TEMPLE_PALETTE = {
  stonePath: '#8C9094',
  stonePathAlt: '#9AA0A4',
  gravel: '#E8E4DC',
  islandDeck: '#C6C0B2',
  islandRim: '#9E978A',
  islandCliff: '#7C7568',
  bridgeDeck: '#B7B2A6',
  bridgeRail: '#B83228',
  bridgeRailWood: '#4A3525',
  sea: '#5E97B4',
  vermilion: '#B83228',
  vermilionDark: '#8A221A',
  tileRoof: '#26292E',
  tileRoofRidge: '#1B1E22',
  bronzeBase: '#3A4A42',
  bronze: '#4A5D52',
  bronzeShine: '#7E9284',
  darkWood: '#3B2820',
  roofBeam: '#4A3525',
  wood: '#8B5E3C',
  lightWood: '#C9A273',
  plaster: '#F0E7D6',
  lanternPaper: '#C8321F',
  lanternInk: '#2A1810',
  lanternGlow: '#FFB765',
  smoke: '#F4F1EA',
  hemp: '#EDE6D2',
  bannerRed: '#B83228',
  bannerGold: '#D4A94A',
  moss: '#7C9A6E',
  treeDeep: '#2F5A3D',
  treeMid: '#3F7349',
  treeLight: '#5C9160',
} as const;

export interface TempleRect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** 左區神社島台的地坪：右緣縮到海峽西岸，讓古寺島台獨立成島。 */
export const SHRINE_PLATEAU = {
  minX: -20,
  maxX: 11,
  minZ: -29,
  maxZ: 25,
  centerX: -4.5,
  centerZ: -2,
  width: 31,
  depth: 54,
} as const;

/** 左區神社島台外框（矩形形式）。 */
export const SHRINE_PLATEAU_RECT: TempleRect = {
  x0: SHRINE_PLATEAU.minX,
  x1: SHRINE_PLATEAU.maxX,
  z0: SHRINE_PLATEAU.minZ,
  z1: SHRINE_PLATEAU.maxZ,
};

/** 左右島台之間的海峽（X 向），只靠連通橋跨過。 */
export const TEMPLE_SEA_CHANNEL = { x0: 10.8, x1: 15.8, z0: -14, z1: 14, surfaceY: -0.02 } as const;

/** 右區古寺島台：圓角和風島台，地坪與神社同高（Y = 0）。 */
export const TEMPLE_ISLAND = {
  minX: 15.5,
  maxX: 40.5,
  minZ: -13,
  maxZ: 13,
  cornerRadius: 5,
  deckY: 0,
  centerX: 28,
  centerZ: 0,
} as const;

/** 古寺島台外框（步行範圍與稽核共用的矩形形式）。 */
export const TEMPLE_ISLAND_RECT: TempleRect = {
  x0: TEMPLE_ISLAND.minX,
  x1: TEMPLE_ISLAND.maxX,
  z0: TEMPLE_ISLAND.minZ,
  z1: TEMPLE_ISLAND.maxZ,
};

/** 和風石板連通橋：橋面 0.1m，兩端 0.9m 緩坡，兩側低矮朱紅／木造護欄。 */
export const TEMPLE_BRIDGE = {
  x0: 10.2,
  x1: 16.6,
  centerZ: 5,
  deckHalfWidth: 1.5,
  /** 步行淨寬（護欄內側再留角色半徑）。 */
  walkHalfWidth: 0.95,
  deckY: 0.1,
  rampLength: 0.9,
  railingOffset: 1.38,
  railingThickness: 0.14,
  railingHeight: 0.62,
  postCount: 7,
} as const;

/** 神社島東側引道：從中央參道橫向接上連通橋。 */
export const TEMPLE_APPROACH = {
  walk: { x0: 6, x1: 10.9, z0: 4.05, z1: 5.95 } as TempleRect,
  /** 石板鋪面（比走廊再寬一點，兩側鋪枯山水白砂礫）。 */
  paving: { x0: 6.4, x1: 10.1, z0: 3.4, z1: 6.6 } as TempleRect,
} as const;

/** 古寺島上的中央石板參道。 */
export const TEMPLE_MAIN_PATH = { x0: 15.8, x1: 31.4, z0: 3, z1: 7 } as const;

/** 參道兩側的枯山水白砂礫（Z 向區間，X 向沿用參道寬度），中間夾著石板參道。 */
export const TEMPLE_GARDEN_STRIPS: ReadonlyArray<readonly [number, number]> = [[1.2, 2.9], [7.1, 8.8]];

/** ① 風雷山門：雙柱朱紅木構＋煙燻黑瓦歇山頂＋巨型朱紅和紙燈籠。 */
export const TEMPLE_SANMON = {
  x: 19.5,
  z: 5,
  pillarZ: 2.1,
  pillarRadius: 0.34,
  pillarHeight: 4.3,
  baseRadius: 0.46,
  baseHeight: 0.26,
  lintelY: 3.25,
  lintelLength: 5,
  beamY: 4.2,
  beamLength: 5.7,
  roofY: 4.62,
  /** 巨型和紙燈籠中心高度（吊在虹梁下方）。 */
  lanternY: 3.4,
  lanternRadius: 0.48,
  lanternHeight: 1.12,
  /** 巨型和紙燈籠上的毛筆字（由 CanvasTexture 繪製）。 */
  lanternText: '風雷門',
} as const;

/** ② 常香爐：八角青銅底座＋雙耳香爐鼎，持續飄出半透明白煙。 */
export const TEMPLE_CENSER = {
  x: 24.5,
  z: 5,
  baseRadius: 1.02,
  baseHeight: 0.5,
  potRadius: 0.74,
  potHeight: 0.56,
  lidHeight: 0.3,
  collisionRadius: 0.95,
  smokeCount: 7,
  smokeTopY: 3.6,
} as const;

/** ③ 弁天山鐘樓：高台＋正面石階＋兩側實體扶手，屋樑懸吊青銅大梵鐘與撞木。 */
export const TEMPLE_BELL_TOWER = {
  platform: { x0: 20.5, x1: 26.5, z0: 8.6, z1: 12.6, height: 0.9 } as TempleRect & { height: number },
  stairs: { x0: 23.3, x1: 25.3, zTop: 8.6, zBottom: 6.6, steps: 4 } as const,
  stairRail: { thickness: 0.14, height: 0.86 } as const,
  /** 石階步行淨寬（兩側扶手之間）。 */
  stairWalk: { x0: 23.5, x1: 25.1, z0: 6.5, z1: 8.6 } as TempleRect,
  pillarInset: 0.55,
  pillarSection: 0.34,
  pillarHeight: 3.9,
  /** 青銅大梵鐘：鐘口離高台地板 1.86m，玩家在台下走動不會撞到鐘口。 */
  bell: { x: 23.5, z: 10.6, height: 1.26, mouthRadius: 0.6 } as const,
  /** 撞木：吊在鐘身北側、離鐘面 0.01m，鐘與撞木各自繞屋樑擺動。 */
  striker: { x: 23.5, z: 11.5, y: 3.15, length: 0.58, radius: 0.13 } as const,
  roofY: 4.8,
} as const;

/** ④ 大本堂：石階平台＋深棕木格柵拉門＋大跨度黑瓦屋頂＋賽錢箱與紅布幔。 */
export const TEMPLE_HONDO = {
  podium: { x0: 31.2, x1: 36.8, z0: 1.2, z1: 8.8, height: 0.45 } as TempleRect & { height: number },
  body: { x0: 32.3, x1: 36.8, z0: 1.8, z1: 8.2 } as TempleRect,
  stairs: { x0: 29.9, x1: 31.2, z0: 3, z1: 7, steps: 3 } as TempleRect & { steps: number },
  stairRail: { thickness: 0.14, height: 0.86 } as const,
  /** 石階步行淨寬（兩側扶手之間）。 */
  stairWalk: { x0: 29.9, x1: 31.2, z0: 3.15, z1: 6.85 } as TempleRect,
  wallHeight: 2.4,
  roofY: 2.95,
  offeringBox: { x0: 31.9, x1: 32.3, z0: 4.25, z1: 5.75 } as TempleRect,
  banner: { x: 32, y: 2.58, height: 0.52, width: 5.2 } as const,
  /** 格柵拉門數量與每扇淨寬。 */
  doorCount: 3,
  doorWidth: 1.6,
} as const;

/** ⑤ 納經所：大本堂左側的和風木造櫃檯與「納経所」木牌，駐守一位僧侶。 */
export const TEMPLE_NOKYOSHO = {
  body: { x0: 30.6, x1: 34.2, z0: -2.8, z1: 0.4 } as TempleRect,
  counterHeight: 0.88,
  counterDepth: 0.46,
  roofY: 2.42,
  monk: { x: 32.4, z: -0.62 } as const,
  sign: { x: 29.6, z: 1.6, height: 2.06, width: 1.5 } as const,
} as const;

/** 木牌（站牌）與牌面尺寸：立柱頂端一律鎖在牌框下緣。 */
export const TEMPLE_SIGN = {
  boardHeight: 0.62,
  boardPadding: 0.1,
  postThickness: 0.1,
  postInset: 0.16,
  textureHeight: 0.54,
  topMargin: 0.03,
} as const;

export type TempleLabelKey =
  | 'sanmon'
  | 'censer'
  | 'bellTower'
  | 'hondo'
  | 'nokyosho'
  | 'bridge'
  | 'monk'
  | 'island';

export type TemplePropKind = 'tree' | 'shrub' | 'lantern' | 'sign';

export interface TempleProp {
  id: string;
  kind: TemplePropKind;
  x: number;
  z: number;
  /** 水平碰撞半徑（公尺）：植物＝樹冠／灌木，石燈籠＝底座，木牌＝牌面。 */
  radius: number;
  scale?: number;
  /** 木牌專用：牌面文字、總高、牌寬與面向（弧度）。 */
  labelKey?: TempleLabelKey;
  height?: number;
  width?: number;
  facing?: number;
}

/** 古寺區的植物、石燈籠與木牌：一律由這份清單驅動 3D 與碰撞排除區稽核。 */
export const TEMPLE_PROPS: TempleProp[] = [
  // 石燈籠：參道兩側成對，全部落在參道走廊（z 3～7）之外。
  { id: 'lantern-1a', kind: 'lantern', x: 17.4, z: 2.4, radius: 0.42 },
  { id: 'lantern-1b', kind: 'lantern', x: 17.4, z: 7.6, radius: 0.42 },
  { id: 'lantern-2a', kind: 'lantern', x: 21.6, z: 2.4, radius: 0.42 },
  { id: 'lantern-2b', kind: 'lantern', x: 21.6, z: 7.6, radius: 0.42 },
  { id: 'lantern-3a', kind: 'lantern', x: 27.6, z: 2.4, radius: 0.42 },
  { id: 'lantern-3b', kind: 'lantern', x: 27.6, z: 7.6, radius: 0.42 },
  { id: 'lantern-4a', kind: 'lantern', x: 29.8, z: 2.4, radius: 0.42 },
  { id: 'lantern-4b', kind: 'lantern', x: 29.8, z: 7.6, radius: 0.42 },
  // 松樹與灌木：只種在島台邊角，不碰建築、不進參道。
  { id: 'tree-1', kind: 'tree', x: 18.2, z: -4.8, radius: 0.95, scale: 1.05 },
  { id: 'tree-2', kind: 'tree', x: 22.2, z: -6.6, radius: 0.95, scale: 1.15 },
  { id: 'tree-3', kind: 'tree', x: 27.2, z: -6.2, radius: 0.95, scale: 1 },
  { id: 'tree-4', kind: 'tree', x: 31.4, z: -7.6, radius: 0.95, scale: 1.1 },
  { id: 'tree-5', kind: 'tree', x: 37.6, z: -4.2, radius: 0.95, scale: 1.05 },
  { id: 'tree-6', kind: 'tree', x: 38.2, z: 2.2, radius: 0.95, scale: 0.95 },
  { id: 'tree-7', kind: 'tree', x: 36.6, z: 10.6, radius: 0.95, scale: 1.05 },
  { id: 'tree-8', kind: 'tree', x: 18.6, z: 11, radius: 0.95, scale: 1 },
  { id: 'tree-9', kind: 'tree', x: 32.6, z: 11.8, radius: 0.95, scale: 0.95 },
  { id: 'shrub-1', kind: 'shrub', x: 16.6, z: 0.2, radius: 0.55, scale: 0.9 },
  { id: 'shrub-2', kind: 'shrub', x: 20.2, z: 0.6, radius: 0.55, scale: 1 },
  { id: 'shrub-3', kind: 'shrub', x: 25.2, z: 1.9, radius: 0.55, scale: 0.95 },
  { id: 'shrub-4', kind: 'shrub', x: 28.6, z: -3.6, radius: 0.55, scale: 1.05 },
  { id: 'shrub-5', kind: 'shrub', x: 35.6, z: 0.2, radius: 0.55, scale: 0.9 },
  { id: 'shrub-6', kind: 'shrub', x: 39.2, z: 6.4, radius: 0.55, scale: 1 },
  { id: 'shrub-7', kind: 'shrub', x: 27.4, z: 7.9, radius: 0.55, scale: 0.9 },
  // 木牌：入口總覽、鐘樓與納經所。
  { id: 'sign-island', kind: 'sign', x: 16.6, z: 1.8, radius: 0.42, labelKey: 'island', height: 2.1, width: 1.5 },
  { id: 'sign-bell', kind: 'sign', x: 26.9, z: 7.6, radius: 0.42, labelKey: 'bellTower', height: 1.98, width: 1.4, facing: Math.PI },
  { id: 'sign-nokyosho', kind: 'sign', x: 29.6, z: 1.6, radius: 0.42, labelKey: 'nokyosho', height: 2.06, width: 1.5 },
];

export type TempleBlockKind = 'building' | 'pillar' | 'railing' | 'counter' | 'censer';

export interface TempleBlock {
  id: string;
  kind: TempleBlockKind;
  rect: TempleRect;
}

const { pillarRadius, pillarZ, x: SANMON_X, z: SANMON_Z } = TEMPLE_SANMON;
const { collisionRadius: CENSER_R } = TEMPLE_CENSER;

/** 古寺區所有不可穿越的量體（建築牆體、山門立柱、石階扶手、櫃檯與常香爐）。 */
export const TEMPLE_BLOCKS: TempleBlock[] = [
  { id: 'sanmon-pillar-a', kind: 'pillar', rect: {
    x0: SANMON_X - pillarRadius, x1: SANMON_X + pillarRadius,
    z0: SANMON_Z - pillarZ - pillarRadius, z1: SANMON_Z - pillarZ + pillarRadius,
  } },
  { id: 'sanmon-pillar-b', kind: 'pillar', rect: {
    x0: SANMON_X - pillarRadius, x1: SANMON_X + pillarRadius,
    z0: SANMON_Z + pillarZ - pillarRadius, z1: SANMON_Z + pillarZ + pillarRadius,
  } },
  { id: 'censer', kind: 'censer', rect: {
    x0: TEMPLE_CENSER.x - CENSER_R, x1: TEMPLE_CENSER.x + CENSER_R,
    z0: TEMPLE_CENSER.z - CENSER_R, z1: TEMPLE_CENSER.z + CENSER_R,
  } },
  { id: 'bell-stair-rail-west', kind: 'railing', rect: {
    x0: TEMPLE_BELL_TOWER.stairs.x0 - TEMPLE_BELL_TOWER.stairRail.thickness,
    x1: TEMPLE_BELL_TOWER.stairs.x0,
    z0: TEMPLE_BELL_TOWER.stairs.zBottom,
    z1: TEMPLE_BELL_TOWER.stairs.zTop,
  } },
  { id: 'bell-stair-rail-east', kind: 'railing', rect: {
    x0: TEMPLE_BELL_TOWER.stairs.x1,
    x1: TEMPLE_BELL_TOWER.stairs.x1 + TEMPLE_BELL_TOWER.stairRail.thickness,
    z0: TEMPLE_BELL_TOWER.stairs.zBottom,
    z1: TEMPLE_BELL_TOWER.stairs.zTop,
  } },
  { id: 'hondo-stair-rail-south', kind: 'railing', rect: {
    x0: TEMPLE_HONDO.stairs.x0,
    x1: TEMPLE_HONDO.stairs.x1,
    z0: TEMPLE_HONDO.stairs.z0 - TEMPLE_HONDO.stairRail.thickness,
    z1: TEMPLE_HONDO.stairs.z0,
  } },
  { id: 'hondo-stair-rail-north', kind: 'railing', rect: {
    x0: TEMPLE_HONDO.stairs.x0,
    x1: TEMPLE_HONDO.stairs.x1,
    z0: TEMPLE_HONDO.stairs.z1,
    z1: TEMPLE_HONDO.stairs.z1 + TEMPLE_HONDO.stairRail.thickness,
  } },
  { id: 'hondo-body', kind: 'building', rect: TEMPLE_HONDO.body },
  { id: 'hondo-offering-box', kind: 'counter', rect: TEMPLE_HONDO.offeringBox },
  { id: 'nokyosho-body', kind: 'building', rect: TEMPLE_NOKYOSHO.body },
  ...[-1, 1].flatMap((side) => {
    const railZ = TEMPLE_BRIDGE.centerZ + side * TEMPLE_BRIDGE.railingOffset;
    const half = TEMPLE_BRIDGE.railingThickness / 2;
    return [{ id: `bridge-rail-${side > 0 ? 'north' : 'south'}`, kind: 'railing' as const, rect: {
      x0: TEMPLE_BRIDGE.x0,
      x1: TEMPLE_BRIDGE.x1,
      z0: railZ - half,
      z1: railZ + half,
    } }];
  }),
];

/** 會把玩家推開的量體種類：古寺區全部量體都算障礙物。 */
export const TEMPLE_SOLID_KINDS: readonly TempleBlockKind[] = ['building', 'pillar', 'railing', 'counter', 'censer'];

/** 寺廟僧侶 NPC：灰色僧衣＋光頭（頭殼膚色覆蓋髮絲）＋斗笠。 */
export const TEMPLE_MONK = {
  look: {
    style: 'kimono',
    skin: '#E9C9A8',
    coat: '#6E6A62',
    trim: '#4A463F',
    trousers: '#5E5A52',
    skirt: '#63605A',
    obi: '#463F36',
    collar: '#F4EFE2',
    boots: '#3A3630',
    arms: 'hold',
  } satisfies ChibiNpcWardrobe,
  face: { hairStyle: 'short', eyeStyle: 2, eyebrowStyle: 2, mouthStyle: 1 } satisfies Partial<ChibiNpcFace>,
  /** 光頭：`ChibiHead` 沒有光頭選項，用頭殼膚色當髮色，看起來就是剃度的僧人。 */
  baldColor: '#E9C9A8',
  kasa: { radius: 0.6, height: 0.24, y: 0.36, color: '#C9A273', band: '#8B5E3C' },
  /** 面向 +Z（納經所櫃檯方向）。 */
  facing: 0,
  bowPeriodSeconds: 6.5,
} as const;
