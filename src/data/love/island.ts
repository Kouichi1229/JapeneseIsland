/**
 * 戀愛心動島（ときめき恋の島）的純資料定義。
 *
 * 島嶼本體 140m × 110m，五個區塊的座標皆以沙盒原點 (0, 0) 為中心；
 * 場景幾何、高度與碰撞計算放在 components/world/love/loveLayout.ts。
 */
import type { Island } from '../../types';

export const LOVE_ISLAND_ID = 'love-island';

export type LoveZoneId = 'dock' | 'coast' | 'shrine' | 'market' | 'stage';

export type LoveZone = {
  id: LoveZoneId;
  name: string;
  eyebrow: string;
  center: [number, number];
  size: [number, number];
  baseY: number;
  tint: string;
};

export const LOVE_ZONES: LoveZone[] = [
  { id: 'dock', name: '登島碼頭＆心動廣場', eyebrow: '中央起點', center: [0, 35], size: [44, 44], baseY: 0, tint: '#f3d9c3' },
  { id: 'coast', name: '海風木棧道＆露天咖啡廳', eyebrow: '左翼海岸', center: [-42, 15], size: [40, 45], baseY: 0, tint: '#e8d3b6' },
  { id: 'shrine', name: '櫻花階梯＆結緣神社', eyebrow: '中央北側高地', center: [0, -32], size: [48, 38], baseY: 6, tint: '#f3c6d2' },
  { id: 'market', name: '運河商店街＆祭典燈籠廣場', eyebrow: '右翼市集', center: [42, 12], size: [42, 48], baseY: 0, tint: '#e7b7a0' },
  { id: 'stage', name: '夜海星光舞台', eyebrow: '東南角海灣', center: [38, -28], size: [30, 28], baseY: 0.5, tint: '#b9c6e6' },
];

export const LOVE_ZONE_BY_ID = new Map(LOVE_ZONES.map((zone) => [zone.id, zone]));

/** 主要走道至少 5m：中央十字大道與環狀外環的參考寬度。 */
export const LOVE_WALKWAY_WIDTH = 5;
/** 中央廣場半徑（登島碼頭＆心動廣場）。 */
export const LOVE_PLAZA_RADIUS = 22;
/** 木棧道碼頭由廣場北端延伸到 Z:52。 */
export const LOVE_DOCK_END_Z = 52;
/** 連結廣場與神社高地的石階：18 階、寬 6m、總升高 6m。 */
export const LOVE_STAIR = { halfWidth: 3, startZ: -13, endZ: -23, steps: 18, height: 6 } as const;
/** 右翼運河：寬 6m，彎曲穿過商店街。 */
export const LOVE_CANAL = { width: 6, halfWidth: 3 } as const;
export const LOVE_CANAL_PATH: [number, number][] = [
  [30, 34], [35, 26], [33, 18], [37, 10], [34, 2], [39, -6], [37, -14],
];
/** 兩座紅色太鼓小拱橋的運河參數位置（0～1）。 */
export const LOVE_BRIDGES = [0.3, 0.72] as const;

/** 左翼海岸五個發光「語錄漂流瓶」互動錨點。 */
export const LOVE_BOTTLE_QUOTES: { id: string; x: number; z: number; text: string }[] = [
  { id: 'bottle-1', x: -48, z: 6, text: '喜歡不是終點，是想和你看同一片海的起點。' },
  { id: 'bottle-2', x: -52, z: 16, text: '今天的海風有點甜，大概是因為你也在這裡。' },
  { id: 'bottle-3', x: -45, z: 27, text: '把想說的話寫進瓶子，海浪會替你送到。' },
  { id: 'bottle-4', x: -55, z: 31, text: '心動的聲音，比浪花還輕，卻比潮汐更長。' },
  { id: 'bottle-5', x: -38, z: 34, text: '願每一次回頭，都剛好看見你在笑。' },
];

export const LOVE_ISLAND: Island = {
  id: LOVE_ISLAND_ID,
  name: '戀愛心動島',
  region: 'culture',
  subtitle: 'ときめき恋の島・大型環狀箱庭',
  description:
    '奶茶米晴日與夜海燈籠交錯的心動環狀沙盒：登島碼頭、海風咖啡廳、結緣神社、運河祭典街與星光舞台，沿著 5m 主走道一路心動到底。',
  themeColor: '#f2a9bd',
  radius: 70,
  position: [0, 0, 0],
  landmarkType: 'love-island',
  landmarkName: 'ときめき恋の島・心動灣',
  season: 'spring',
  prefecture: '戀之島・心動灣',
  spots: [
    { id: 'love-spot-dock', name: '登島碼頭＆心動廣場', description: '木棧道碼頭、雙層噴水池與戀愛公告欄，是整座島的起點。', offset: [0, 35], kind: 'market' },
    { id: 'love-spot-coast', name: '海風木棧道＆露天咖啡廳', description: '奶茶色復古咖啡餐車、條紋陽傘與心型貝殼拱門的拍照海岸。', offset: [-42, 15], kind: 'lake' },
    { id: 'love-spot-shrine', name: '櫻花階梯＆結緣神社', description: '18 階紅欄杆石階通往三連鳥居、繪馬牆與櫻花神木茶席。', offset: [0, -32], kind: 'shrine' },
    { id: 'love-spot-market', name: '運河商店街＆祭典燈籠廣場', description: '彎曲小運河、紅色太鼓橋、四座屋台與紅白燈籠天幕。', offset: [42, 12], kind: 'market' },
    { id: 'love-spot-stage', name: '夜海星光舞台', description: '面向海灣的半圓木舞台、串燈背景牆與三層觀眾長椅。', offset: [38, -28], kind: 'tower' },
  ],
};
