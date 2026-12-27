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
