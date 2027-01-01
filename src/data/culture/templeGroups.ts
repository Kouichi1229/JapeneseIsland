/**
 * 四座古剎「整座建築群」的純資料與分派（施工單：獨立建築切換）。
 *
 * 古剎島的島台、走面與五步感應圈是四座古剎共用的參拜動線；建築群則依
 * `selectedTempleId` 整組替換，**彼此不共用雷門、仲見世通或寶藏門**。
 * 這裡只放「與淺草中軸線不同」的三座古剎量體尺寸；每一組量體都刻意落在
 * 既有碰撞分區（山門柱位／參道店鋪／寶藏門柱位／鐘樓高台／大本堂基壇）上，
 * 所以切換古剎時走面與碰撞完全不必重算，玩家也不會撞到看不見的牆。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */
import type { TempleGoshuinId } from './templeGoshuin';

/** 四大古剎的建築群 ID（與御朱印 ID 一一對應，不含除夜鐘紀念印）。 */
export type TempleBuildingGroupId = Exclude<TempleGoshuinId, 'joya-108-bell'>;

export const TEMPLE_BUILDING_GROUP_IDS: readonly TempleBuildingGroupId[] = [
  'asakusa-kinryu',
  'kyoto-otowa',
  'nara-daibutsu',
  'kamakura-hase',
];

/** 目前選中的古剎 → 要掛哪一組建築群（未知 ID 一律回淺草，不拋錯）。 */
export function templeBuildingGroup(templeId?: string): TempleBuildingGroupId {
  return (TEMPLE_BUILDING_GROUP_IDS as readonly string[]).includes(templeId ?? '')
    ? (templeId as TempleBuildingGroupId)
    : 'asakusa-kinryu';
}

/** 參道鋪面：淺草／京都是石板，奈良是寬闊碎石，鎌倉是石階紋理。 */
export type TemplePaving = 'stone' | 'gravel' | 'stone-steps';

export function templePaving(group: TempleBuildingGroupId): TemplePaving {
  if (group === 'nara-daibutsu') return 'gravel';
  if (group === 'kamakura-hase') return 'stone-steps';
  return 'stone';
}

/**
 * 京都・音羽古寺：山坡綠林參道 → 朱紅仁王門（無巨型燈籠）→ 懸空清水舞台
 * ＋音羽三泉＋楓樹林。沒有雷門、仲見世通與寶藏門。
 */
export const KYOTO_TEMPLE_LAYOUT = {
  /** 仁王門：朱紅雙柱、黑瓦屋頂，屋簷下不掛巨型燈籠。 */
  gate: {
    x: 18.8,
    z: 5,
    pillarZ: 2.4,
    baseRadius: 0.46,
    baseHeight: 0.3,
    pillarRadius: 0.3,
    pillarHeight: 4.0,
    lintelY: 3.5,
    beamY: 3.95,
    roofY: 4.2,
    roofDepth: 3.5,
    roofLength: 6.6,
    /** 仁王像高度與站在門柱內側的偏移。 */
    nioHeight: 1.7,
    nioInset: 0.62,
  },
  /** 參道兩側的青銅燈籠（原寶藏門柱位，這座古剎沒有寶藏門）。 */
  lanterns: [
    { x: 27.2, z: 2.6, height: 2.5 },
    { x: 27.2, z: 7.4, height: 2.5 },
  ],
  /** 楓樹林：沿參道兩側排開（落在仲見世店鋪的舊量體位置，這座古剎沒有仲見世通）。 */
  maples: [
    { x: 21.6, z: 1.5, scale: 1.15 },
    { x: 25.2, z: 1.5, scale: 1.02 },
    { x: 21.6, z: 8.5, scale: 1.08 },
    { x: 25.2, z: 8.5, scale: 1.2 },
    { x: 23.4, z: 0.5, scale: 0.94 },
    { x: 23.4, z: 9.5, scale: 1.0 },
    { x: 19.9, z: 1.1, scale: 0.9 },
    { x: 19.9, z: 8.9, scale: 1.04 },
  ],
  /** 本堂：白壁、深焦茶木柱列、單重深出簷黑瓦。 */
  hall: {
    wallHeight: 2.5,
    columnSection: 0.22,
    columnHeight: 2.45,
    columnCount: 5,
    eaveOverhang: 0.85,
    eaveThickness: 0.22,
    roofRise: 0.62,
  },
} as const;

/**
 * 奈良・大佛古寺：寬闊碎石參道 → 宏偉木造南大門 → 金銅八角燈籠 →
 * 重簷盧舍那大佛殿（敞開大窗可見殿內青銅大佛坐像）＋大佛鼻孔木柱。
 */
export const NARA_TEMPLE_LAYOUT = {
  /** 南大門：粗壯木柱、巨大門額，兩側仁王像鎮守。 */
  gate: {
    x: 18.8,
    z: 5,
    pillarZ: 2.7,
    baseRadius: 0.52,
    baseHeight: 0.34,
    pillarRadius: 0.38,
    pillarHeight: 4.7,
    lintelY: 4.05,
    beamY: 4.6,
    roofY: 4.95,
    roofDepth: 4.6,
    roofLength: 7.8,
    statueHeight: 2.0,
    statueInset: 0.7,
  },
  /** 金銅八角燈籠：立在參道中段（這座古剎沒有寶藏門）。 */
  lantern: { x: 27.2, z: 5, baseRadius: 0.7, height: 3.3 },
  /** 八角燈籠兩側的石燈籠（原寶藏門柱位）。 */
  sideLanterns: [
    { x: 27.2, z: 2.6 },
    { x: 27.2, z: 7.4 },
  ],
  /** 大佛殿：重簷、正面敞開的大窗，殿內可見青銅大佛坐像。 */
  hall: {
    wallHeight: 3.5,
    columnSection: 0.3,
    columnHeight: 3.3,
    columnCount: 6,
    eaveOverhang: 1.0,
    eaveThickness: 0.26,
    upperStoreyHeight: 1.15,
    roofRise: 0.85,
    /** 正面大窗：窗寬與窗頂高度（窗下留矮牆，玩家從參道看進殿內）。 */
    windowHalfWidth: 1.6,
    windowTopY: 2.85,
    windowSillY: 0.75,
  },
  /** 殿內青銅大佛坐像（蓮華座＋佛身＋光背）。 */
  buddha: { x: 34.55, z: 5, height: 3.3, baseRadius: 1.1 },
  /** 大佛鼻孔木柱：柱身開洞，鑽過去祈求平安。 */
  pillar: { x: 30.3, z: 1.45, radius: 0.24, height: 1.75 },
} as const;

/**
 * 鎌倉・長谷古寺：石階參道兩側盛開藍紫色紫陽花叢 →
 * 盡頭露天石台端坐宏偉露天青銅大佛像（無屋頂遮蔽）。
 */
export const KAMAKURA_TEMPLE_LAYOUT = {
  /** 山門：質樸的灰木山門（這座古剎沒有雷門與寶藏門）。 */
  gate: {
    x: 18.8,
    z: 5,
    pillarZ: 2.4,
    baseRadius: 0.44,
    baseHeight: 0.28,
    pillarRadius: 0.28,
    pillarHeight: 3.6,
    lintelY: 3.15,
    beamY: 3.5,
    roofY: 3.72,
    roofDepth: 3.4,
    roofLength: 6.2,
  },
  /** 露天青銅大佛像：端坐在鐘樓石台（y = 0.9m）上，頭頂沒有任何屋頂。 */
  buddha: { x: 29.0, z: 11.1, height: 4.0, baseHalfWidth: 1.2, baseHalfDepth: 0.95 },
  /** 石台四角的石柱（沿用鐘樓四根木柱的碰撞位）。 */
  terracePost: { section: 0.34, height: 2.1 },
  /** 觀音堂：小型木造本堂，石台與石階沿用共用走面。 */
  hall: {
    wallHeight: 2.3,
    columnSection: 0.2,
    columnHeight: 2.2,
    columnCount: 4,
    eaveOverhang: 0.7,
    eaveThickness: 0.2,
    roofRise: 0.5,
  },
} as const;

/** 三座古剎各自的花木主色（楓紅／杉綠／紫陽花藍紫）。 */
export const TEMPLE_GROUP_FOLIAGE = {
  kyoto: { trunk: '#5B4130', crownDeep: '#B5442C', crownMid: '#D0703A', crownLight: '#E09A4C' },
  nara: { trunk: '#54402E', crownDeep: '#2F5A3D', crownMid: '#3F7349', crownLight: '#5C9160' },
  kamakura: { trunk: '#5B4130', crownDeep: '#2F5A3D', crownMid: '#3F7349', crownLight: '#5C9160' },
} as const;

export interface TempleTreeSpot {
  x: number;
  z: number;
  scale: number;
}

/** 島台外環的林木落點：三座古剎共用同一組環島林位，只是樹種與配色不同。 */
export const TEMPLE_RIM_FOREST: readonly TempleTreeSpot[] = [
  { x: 17.2, z: -3.4, scale: 1.05 },
  { x: 19.6, z: -7.8, scale: 1.15 },
  { x: 23.4, z: -9.4, scale: 1.1 },
  { x: 27.6, z: -9.8, scale: 1 },
  { x: 31.8, z: -10.0, scale: 1.12 },
  { x: 36.0, z: -9.6, scale: 1.05 },
  { x: 39.0, z: -7.2, scale: 1 },
  { x: 39.6, z: -2.2, scale: 1.08 },
  { x: 39.6, z: 2.4, scale: 1 },
  { x: 38.8, z: 7.6, scale: 1.06 },
  { x: 36.6, z: 11.2, scale: 1.1 },
  { x: 33.4, z: 12.4, scale: 1 },
  { x: 24.0, z: 12.4, scale: 1.12 },
  { x: 19.0, z: 11.4, scale: 1.05 },
  { x: 16.4, z: 8.6, scale: 1 },
  { x: 16.9, z: 0.2, scale: 1.02 },
];
