/**
 * 瀬長島右側海濱觀景廣場的鋪面與遮陽傘配置（純資料層）。
 *
 * 原本散落在草地上的斜交窄石板條與內陸側矮花圃分隔帶已全部移除：
 * 這些多層鋪面會和廣場主石材平面打架而閃爍，矮花圃也會讓下車落點浮空。
 * 現在整座廣場只由單一層淺暖色石材構成（見 `senagaPlaza.ts` 的
 * `SENAGA_PLAZA_EAST_PLAIN`），3D 組裝在 `SenagaPlaza.tsx`。
 */
import type { SenagaPlazaProp } from './senagaPlaza';

/** 海風中央大道：從露台前圓形廣場一路接到右側大廣場。 */
export const SENAGA_PLAZA_AVENUE = {
  x: -3.6,
  z: 15.1,
  width: 21.2,
  depth: 3.2,
  /** 兩側緣石寬度。 */
  curb: 0.16,
} as const;

/** 廣場兩側對稱的海風遮陽傘露天座（中央動線保持淨空）。 */
export const SENAGA_PLAZA_AVENUE_PARASOLS: readonly SenagaPlazaProp[] = [
  { x: -6.2, z: 15.0, rotation: 0.14 },
  { x: 6.2, z: 15.0, rotation: -0.18 },
];

/**
 * 通往跨海木橋的海岸木棧道（x／z 控制點）。
 *
 * 從廣場南緣的沙岸出發，沿沙灘一路鋪向星砂海灘：整條路線都在廣場石板鋪面
 * 與白色露台建築群之外，舊版斜切進露台底部、還橫越廣場的紅磚步道已刪除。
 */
export const SENAGA_COAST_BOARDWALK: readonly (readonly [number, number])[] = [
  [-17.9, -2.8],
  [-17.317, -5.506],
  [-16.418, -8.125],
  [-15.217, -10.619],
  [-13.729, -12.954],
  [-11.976, -15.097],
  [-9.982, -17.019],
  [-7.776, -18.691],
  [-5.387, -20.091],
  [-2.85, -21.199],
  [-0.2, -22.0],
];

/** 木棧道寬度（公尺）；3D 木板、植物淨空與測試共用。 */
export const SENAGA_COAST_BOARDWALK_WIDTH = 1.55;

/** 木棧道板面頂端高度；入口斜坡與每一片木板的頂面都對齊這個高度。 */
export const SENAGA_COAST_BOARDWALK_DECK_TOP_Y = 0.045;

/**
 * 木棧道入口：從海岸草地走上板面的短斜坡、兩側木樁與跨在步道上的木牌。
 * `heading` 與第一段路線同向，斜坡沿前進方向抬升到 `deckTopY`。
 */
const BOARDWALK_ENTRY_FROM = SENAGA_COAST_BOARDWALK[0];
const BOARDWALK_ENTRY_TO = SENAGA_COAST_BOARDWALK[1];
export const SENAGA_COAST_BOARDWALK_ENTRANCE = {
  x: BOARDWALK_ENTRY_FROM[0],
  z: BOARDWALK_ENTRY_FROM[1],
  heading: Math.atan2(BOARDWALK_ENTRY_TO[0] - BOARDWALK_ENTRY_FROM[0], BOARDWALK_ENTRY_TO[1] - BOARDWALK_ENTRY_FROM[1]),
  width: SENAGA_COAST_BOARDWALK_WIDTH + 0.34,
  rampLength: 1.65,
  rampStartY: -0.012,
  rampEndY: SENAGA_COAST_BOARDWALK_DECK_TOP_Y,
  /**
   * 牌樓立柱高度：橫樑下緣必須 >= 2.8m，玩家走過時頭頂留有充足淨空。
   * 立柱頂端 = 橫樑下緣，兩根柱子一起把牌樓抬到 2.86m。
   */
  postHeight: 2.86,
  /** 牌樓橫樑厚度；橫樑中心 = postHeight + beamThickness / 2。 */
  beamThickness: 0.09,
  /** 牌面高度：掛在橫樑上緣之上，不擋住通行淨空。 */
  signY: 3.19,
  signWidth: 1.48,
  signHeight: 0.3,
  labelJa: '海へぬける木道',
  labelZh: '通往海邊的木棧道',
  labelEn: 'Coastal boardwalk',
} as const;

/** 牌樓橫樑中心高度：立柱頂端再往上半根橫樑。 */
export const SENAGA_COAST_BOARDWALK_GATE_BEAM_Y =
  SENAGA_COAST_BOARDWALK_ENTRANCE.postHeight + SENAGA_COAST_BOARDWALK_ENTRANCE.beamThickness / 2;

/** 橫樑下緣的淨空高度（測試守門：>= 2.8m）。 */
export const SENAGA_COAST_BOARDWALK_GATE_CLEARANCE_Y =
  SENAGA_COAST_BOARDWALK_GATE_BEAM_Y - SENAGA_COAST_BOARDWALK_ENTRANCE.beamThickness / 2;

/** 木棧道板面兩側不可長出花草或擺放道具的淨空帶。 */
export const SENAGA_COAST_BOARDWALK_CLEARANCE = 1.05;

/** 花草與草叢要再退開的距離：板面半寬＋1.8m 以上，木板表面與兩側邊緣 100% 乾淨。 */
export const SENAGA_COAST_BOARDWALK_PLANT_CLEARANCE = 1.8;

/** 木棧道轉彎處的休息長椅：面向外海，座面同一高度。 */
export const SENAGA_COAST_BOARDWALK_BENCHES = [
  { id: 'senaga-boardwalk-bend-bench-a', x: -16.92, z: -11.57, rotation: -2.08, width: 1.5 },
  { id: 'senaga-boardwalk-bend-bench-b', x: -10.56, z: -19.07, rotation: -2.47, width: 1.5 },
] as const;

/** 轉彎處長椅後方的兩棵棕櫚：樹幹與樹冠都退到板面淨空帶之外（離中心線 2.6m）。 */
export const SENAGA_COAST_BOARDWALK_PALMS = [
  { x: -16.68, z: -13.3, scale: 0.94 },
  { x: -9.87, z: -20.44, scale: 0.9 },
] as const;
