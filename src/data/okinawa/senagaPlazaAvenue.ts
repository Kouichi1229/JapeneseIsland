/**
 * 瀬長島右側海濱觀景廣場的鋪面與花圃分隔帶（純資料層）。
 *
 * 原本散落在草地上的斜交窄石板條已全部移除，改以一條筆直的「海風中央大道」
 * 連接白色露台商店街與右側方正的淺暖色石材大廣場；大道兩側有緣石收邊，
 * 廣場內陸側以低矮花圃分隔帶收邊，消除零碎的三角形草皮。
 * 3D 鋪面在 `components/islands/okinawa/zones/senaga/SenagaPlazaPaving.tsx`。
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

/** 廣場內陸側的花圃分隔帶：低矮石牆＋扶桑花，把廣場與草皮整齊切開。 */
export const SENAGA_PLAZA_PLANTER_BANDS = [
  { id: 'senaga-planter-inland', x: -1.5, z: 9.35, width: 14.2, depth: 0.8, wallHeight: 0.32 },
] as const;

/** 廣場兩側對稱的海風遮陽傘露天座（中央動線保持淨空）。 */
export const SENAGA_PLAZA_AVENUE_PARASOLS: readonly SenagaPlazaProp[] = [
  { x: -8.4, z: 17.7, rotation: 0.14 },
  { x: 5.2, z: 17.6, rotation: -0.18 },
];
