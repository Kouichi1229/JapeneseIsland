/**
 * 「🏯 古剎・除夜鐘島」的島台、中軸線走面契約、碰撞量體與道具清單（純資料）。
 *
 * 島上是一條淺草寺式的筆直中軸線：西端登島 → 雷門（`TEMPLE_SANMON`）→
 * 仲見世通石板參道（兩側紅白棚架店鋪與石燈籠）→ 寶藏門（`SENSOJI_HOZOMON`）→
 * 廣場中央的八角常香爐（`TEMPLE_CENSER`）→ 大本堂（`TEMPLE_HONDO`）＋納經所；
 * 大本堂右前方是弁天山鐘樓（`TEMPLE_BELL_TOWER`），左後方是朱紅五重塔
 * （`SENSOJI_PAGODA`），四周由 `SENSOJI_PINES` 的圓潤松樹林環繞。
 *
 * 建築尺寸的另一半（仲見世店鋪、寶藏門、五重塔、大本堂屋頂剖面、松樹林）
 * 集中在 `templeSensojiPlan.ts`；3D 元件、步行碰撞與守門測試一律讀這兩份資料，
 * 不得各自硬寫尺寸。所有量體底部都深嵌地面 Y = 0。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */
import type { ChibiNpcFace, ChibiNpcWardrobe } from '../character/chibiNpcRig';
import {
  SENSOJI_HOZOMON,
  SENSOJI_LANTERNS,
  SENSOJI_NAKAMISE_SHOPS,
  SENSOJI_PAGODA,
  SENSOJI_PINES,
  SENSOJI_SHRUBS,
} from './templeSensojiPlan';

/** 古寺區配色（低多邊形工藝風）。 */
export const TEMPLE_PALETTE = {
  stonePath: '#8C9094',
  stonePathAlt: '#9AA0A4',
  gravel: '#E8E4DC',
  islandDeck: '#C6C0B2',
  islandRim: '#9E978A',
  islandCliff: '#7C7568',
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

/** 古剎島台：圓角和風島台，地坪 Y = 0（與海平面同高）。 */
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

/** 古剎島台外框（步行範圍與稽核共用的矩形形式）。 */
export const TEMPLE_ISLAND_RECT: TempleRect = {
  x0: TEMPLE_ISLAND.minX,
  x1: TEMPLE_ISLAND.maxX,
  z0: TEMPLE_ISLAND.minZ,
  z1: TEMPLE_ISLAND.maxZ,
};

/** 登島落點：島台西端的石板參道口，面向 +X（雷門方向）。 */
export const TEMPLE_ISLAND_ARRIVAL = { x: 17.4, z: 5, facing: Math.PI / 2 } as const;

/** 仲見世通石板參道：從登島口筆直鋪到大本堂石階前（不與石階重疊）。 */
export const TEMPLE_MAIN_PATH = { x0: 15.8, x1: 29.9, z0: 3, z1: 7 } as const;

/** 參道兩側的枯山水白砂礫（Z 向區間，X 向沿用參道寬度），中間夾著石板參道。 */
export const TEMPLE_GARDEN_STRIPS: ReadonlyArray<readonly [number, number]> = [[1.0, 2.9], [7.1, 9.0]];

/**
 * ① 雷門：雙柱朱紅山門立在石基座上，屋簷下正中央緊密懸掛巨型朱紅大燈籠。
 *
 * 燈籠頂端 `lanternTopY` 等於門楣（貫）下緣，吊桿直接吃進門楣，絕不懸空；
 * 燈籠下緣高於角色身高，玩家從門下穿過不會撞到燈籠。
 */
export const TEMPLE_SANMON = {
  x: 18.8,
  z: 5,
  pillarZ: 2.4,
  pillarRadius: 0.34,
  /** 柱腳坐在 0.3m 石基座上，柱頂剛好撐住虹梁與屋頂（不穿出屋簷）。 */
  pillarHeight: 4.0,
  baseRadius: 0.48,
  baseHeight: 0.3,
  /** 門楣（貫）中心高度與斷面高度：巨型燈籠吊在它的下緣。 */
  lintelY: 3.6,
  lintelHeight: 0.26,
  lintelLength: 5.2,
  beamY: 4.12,
  beamLength: 5.8,
  roofY: 4.38,
  /** 巨型和紙燈籠：頂端緊貼門楣下緣。 */
  lanternHeight: 1.3,
  lanternRadius: 0.5,
  lanternTopY: 3.6 - 0.13,
  /** 巨型和紙燈籠上的毛筆字（由 CanvasTexture 繪製）。 */
  lanternText: '雷門',
} as const;

/** ② 常香爐：八角青銅底座＋雙耳香爐鼎，持續飄出半透明白煙。 */
export const TEMPLE_CENSER = {
  x: 29.0,
  z: 5,
  baseRadius: 0.86,
  baseHeight: 0.48,
  potRadius: 0.58,
  potHeight: 0.46,
  lidHeight: 0.26,
  collisionRadius: 0.8,
  smokeCount: 7,
  smokeTopY: 3.1,
} as const;

/** ③ 弁天山鐘樓：大本堂右前方的高台＋正面石階＋兩側實體扶手，屋樑懸吊青銅大梵鐘。 */
export const TEMPLE_BELL_TOWER = {
  platform: { x0: 27.0, x1: 31.0, z0: 9.0, z1: 12.8, height: 0.9 } as TempleRect & { height: number },
  stairs: { x0: 28.5, x1: 29.5, zTop: 9.0, zBottom: 7.0, steps: 4 } as const,
  stairRail: { thickness: 0.14, height: 0.86 } as const,
  /** 石階步行淨寬（兩側扶手之間）。 */
  stairWalk: { x0: 28.9, x1: 29.1, z0: 6.9, z1: 9.0 } as TempleRect,
  pillarInset: 0.55,
  pillarSection: 0.34,
  pillarHeight: 3.9,
  /** 青銅大梵鐘：鐘口離高台地板 1.86m，玩家在台下走動不會撞到鐘口。 */
  bell: { x: 29.0, z: 11.2, height: 1.26, mouthRadius: 0.6 } as const,
  /** 撞木：吊在鐘身北側、離鐘面 0.01m，鐘與撞木各自繞屋樑擺動。 */
  striker: { x: 29.0, z: 12.1, y: 3.15, length: 0.58, radius: 0.13 } as const,
  /** 屋簷出挑：屋頂只比高台多出這麼多，避免和隔壁大本堂的飛簷打架。 */
  eaveOverhangX: 0.6,
  eaveOverhangZ: 0.1,
  roofY: 4.8,
} as const;

/** ④ 大本堂（觀音堂）：石階平台＋深焦茶木柱列＋雙層黑瓦飛簷＋賽錢箱。 */
export const TEMPLE_HONDO = {
  podium: { x0: 31.2, x1: 36.8, z0: 1.2, z1: 8.8, height: 0.45 } as TempleRect & { height: number },
  body: { x0: 32.3, x1: 36.8, z0: 1.8, z1: 8.2 } as TempleRect,
  stairs: { x0: 29.9, x1: 31.2, z0: 3, z1: 7, steps: 3 } as TempleRect & { steps: number },
  stairRail: { thickness: 0.14, height: 0.86 } as const,
  /** 石階步行淨寬（兩側扶手之間）。 */
  stairWalk: { x0: 29.9, x1: 31.2, z0: 3.15, z1: 6.85 } as TempleRect,
  wallHeight: 2.4,
  roofY: 3.05,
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
  // 松樹林與灌木：只種在島台外環，不碰建築、不進參道。
  ...SENSOJI_PINES.map((pine, index) => ({
    id: `pine-${index + 1}`,
    kind: 'tree' as const,
    x: pine.x,
    z: pine.z,
    radius: pine.radius,
    scale: pine.scale,
  })),
  ...SENSOJI_SHRUBS.map(([x, z, radius], index) => ({
    id: `shrub-${index + 1}`,
    kind: 'shrub' as const,
    x,
    z,
    radius,
    scale: 1,
  })),
  // 仲見世通參道兩側的石燈籠（成對，落在參道走廊之外）。
  ...SENSOJI_LANTERNS.map(([x, z], index) => ({
    id: `lantern-${index + 1}`,
    kind: 'lantern' as const,
    x,
    z,
    radius: 0.42,
  })),
  // 木牌：入口總覽、鐘樓與納經所。
  { id: 'sign-island', kind: 'sign', x: 16.4, z: 2.2, radius: 0.42, labelKey: 'island', height: 2.1, width: 1.5 },
  { id: 'sign-bell', kind: 'sign', x: 27.0, z: 8.6, radius: 0.42, labelKey: 'bellTower', height: 1.98, width: 1.4, facing: Math.PI },
  { id: 'sign-nokyosho', kind: 'sign', x: 29.6, z: 1.6, radius: 0.42, labelKey: 'nokyosho', height: 2.06, width: 1.5 },
];

export type TempleBlockKind = 'building' | 'pillar' | 'railing' | 'counter' | 'censer';

export interface TempleBlock {
  id: string;
  kind: TempleBlockKind;
  rect: TempleRect;
}

/** 玩家碰撞半徑：鐘樓木柱與石階護欄的碰撞盒都要再加這一圈，角色才不會貼著柱子穿模。 */
export const TEMPLE_PLAYER_RADIUS = 0.4;

const { pillarRadius, pillarZ, x: SANMON_X, z: SANMON_Z } = TEMPLE_SANMON;
const { collisionRadius: CENSER_R } = TEMPLE_CENSER;

/** 鐘樓四根木柱的柱心（高台四角內縮 `pillarInset`）。 */
const BELL_PILLAR_X = [
  TEMPLE_BELL_TOWER.platform.x0 + TEMPLE_BELL_TOWER.pillarInset,
  TEMPLE_BELL_TOWER.platform.x1 - TEMPLE_BELL_TOWER.pillarInset,
] as const;
const BELL_PILLAR_Z = [
  TEMPLE_BELL_TOWER.platform.z0 + TEMPLE_BELL_TOWER.pillarInset,
  TEMPLE_BELL_TOWER.platform.z1 - TEMPLE_BELL_TOWER.pillarInset,
] as const;
/** 木柱碰撞盒半徑：柱身半寬＋玩家半徑。 */
const BELL_PILLAR_HALF = TEMPLE_BELL_TOWER.pillarSection / 2 + TEMPLE_PLAYER_RADIUS;

/** 城門（雷門／寶藏門）兩根門柱的碰撞盒。 */
function gatePillarBlocks(prefix: string, x: number, z: number, offset: number, radius: number): TempleBlock[] {
  return [-1, 1].map((side) => ({
    id: `${prefix}-pillar-${side > 0 ? 'b' : 'a'}`,
    kind: 'pillar' as const,
    rect: {
      x0: x - radius, x1: x + radius,
      z0: z + side * offset - radius, z1: z + side * offset + radius,
    },
  }));
}

/** 古寺區所有不可穿越的量體（建築牆體、門柱、石階扶手、櫃檯、常香爐與五重塔）。 */
export const TEMPLE_BLOCKS: TempleBlock[] = [
  ...gatePillarBlocks('sanmon', SANMON_X, SANMON_Z, pillarZ, pillarRadius),
  ...gatePillarBlocks('hozomon', SENSOJI_HOZOMON.x, SENSOJI_HOZOMON.z, SENSOJI_HOZOMON.pillarZ, SENSOJI_HOZOMON.pillarRadius),
  { id: 'censer', kind: 'censer', rect: {
    x0: TEMPLE_CENSER.x - CENSER_R, x1: TEMPLE_CENSER.x + CENSER_R,
    z0: TEMPLE_CENSER.z - CENSER_R, z1: TEMPLE_CENSER.z + CENSER_R,
  } },
  { id: 'pagoda', kind: 'building', rect: {
    x0: SENSOJI_PAGODA.x - SENSOJI_PAGODA.plinthHalf, x1: SENSOJI_PAGODA.x + SENSOJI_PAGODA.plinthHalf,
    z0: SENSOJI_PAGODA.z - SENSOJI_PAGODA.plinthHalf, z1: SENSOJI_PAGODA.z + SENSOJI_PAGODA.plinthHalf,
  } },
  ...SENSOJI_NAKAMISE_SHOPS.map((shop) => ({
    id: shop.id,
    kind: 'building' as const,
    rect: {
      x0: shop.x - shop.width / 2, x1: shop.x + shop.width / 2,
      z0: shop.z - shop.depth / 2, z1: shop.z + shop.depth / 2,
    },
  })),
  { id: 'bell-stair-rail-west', kind: 'railing', rect: {
    x0: TEMPLE_BELL_TOWER.stairs.x0 - TEMPLE_BELL_TOWER.stairRail.thickness,
    x1: TEMPLE_BELL_TOWER.stairs.x0 + TEMPLE_PLAYER_RADIUS,
    z0: TEMPLE_BELL_TOWER.stairs.zBottom,
    z1: TEMPLE_BELL_TOWER.stairs.zTop,
  } },
  { id: 'bell-stair-rail-east', kind: 'railing', rect: {
    x0: TEMPLE_BELL_TOWER.stairs.x1 - TEMPLE_PLAYER_RADIUS,
    x1: TEMPLE_BELL_TOWER.stairs.x1 + TEMPLE_BELL_TOWER.stairRail.thickness,
    z0: TEMPLE_BELL_TOWER.stairs.zBottom,
    z1: TEMPLE_BELL_TOWER.stairs.zTop,
  } },
  // 弁天山鐘樓四根粗木柱：柱心加上玩家半徑緩衝，走到鐘下也不會卡進柱子。
  ...BELL_PILLAR_X.flatMap((pillarX, column) => BELL_PILLAR_Z.map((bellZ, row) => ({
    id: `bell-tower-pillar-${column}${row}`,
    kind: 'pillar' as const,
    rect: {
      x0: pillarX - BELL_PILLAR_HALF, x1: pillarX + BELL_PILLAR_HALF,
      z0: bellZ - BELL_PILLAR_HALF, z1: bellZ + BELL_PILLAR_HALF,
    },
  }))),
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
