/**
 * 瀬長島海邊石板廣場的觀光設施與漫步遊客配置（純資料層）。
 *
 * 廣場位於三層白色露台正前方的沙岸平台，所有座標都落在主島可走圓盤內，
 * 且避開導覽雷達的傳送點（-14, 14.8）與露台階梯入口。
 * 3D 組裝在 `components/islands/okinawa/zones/senaga/SenagaPlaza.tsx`。
 */
import { SENAGA_CLUSTER } from './senagaTerrace';

export interface SenagaPlazaProp {
  x: number;
  z: number;
  rotation: number;
}

/** 廣場中央的石板鋪面（疊在沙地之上，不影響可走高度）。 */
export const SENAGA_PLAZA_PAVING = {
  x: SENAGA_CLUSTER.centerX,
  z: SENAGA_CLUSTER.frontZ + 2.2,
  radius: 4.6,
  ringRadius: 5.1,
} as const;

/**
 * 露台建築群「右側（東側）」的整片海濱觀景大廣場：
 * 以 30m × 24m 的完整方正淺暖沙色石材鋪面取代原本零碎的斜交窄石板，
 * 中央設太陽花鐘噴水池，四周以緣石與花圃收邊。
 * `radius` 供巡邏與測試換算，實際鋪面是 `width × depth` 的矩形廣場。
 *
 * 整座廣場只鋪這一層石材：往西延伸到露台前緣，讓下車落點也踩在同一片平地上；
 * 舊版的圓形疊層、斜交灰石板條與內縮飾板全部移除，不再有 Z-fighting 閃爍。
 */
export const SENAGA_PLAZA_EAST_PLAIN = {
  x: -1,
  z: 6,
  width: 30,
  depth: 24,
  radius: 18.5,
  ringRadius: 18.9,
} as const;

/**
 * 廣場 3D 鋪面的有機橢圓外框（取代原本 30×24m 的灰色矩形地板）。
 * 中央設施、遮陽傘、攤車與長椅都落在這個橢圓內，外緣以漸層色帶
 * 過渡到沙地與草地；南側木棧道與星砂海灘入口恢復成自然草地。
 */
export const SENAGA_PLAZA_ORGANIC = {
  centerX: 0,
  centerZ: 11.5,
  radiusX: 14,
  radiusZ: 8,
  blendSteps: 6,
  blendInnerRatio: 0.8,
} as const;

/** 是否落在瀬長島廣場的單層石板鋪面內（供 3D 與引擎共用）。 */
export function isInsideSenagaPlazaFloor(x: number, z: number, margin = 0): boolean {
  return Math.abs(x - SENAGA_PLAZA_EAST_PLAIN.x) <= SENAGA_PLAZA_EAST_PLAIN.width / 2 + margin
    && Math.abs(z - SENAGA_PLAZA_EAST_PLAIN.z) <= SENAGA_PLAZA_EAST_PLAIN.depth / 2 + margin;
}

/** 廣場海側的藍白矮欄杆：觀光客站在這裡看海、拍飛機（東側留給接駁巴士缺口）。 */
export const SENAGA_PLAZA_EAST_RAILING = {
  z: 17.5,
  minX: -9.4,
  maxX: 4.6,
  height: 0.95,
} as const;

/** 藍白遮陽傘木桌椅組：沿石板廣場兩側排開，中央動線保持淨空。 */
export const SENAGA_PLAZA_PARASOLS: readonly SenagaPlazaProp[] = [
  { x: -6.0, z: 12.8, rotation: 0.12 },
  { x: 6.0, z: 12.8, rotation: -0.16 },
];

/** 南國冷飲餐車：停在廣場路口旁，外帶窗口與招牌朝向廣場動線。 */
export const SENAGA_PLAZA_TRUCK: SenagaPlazaProp = { x: 2.9, z: 16.1, rotation: Math.PI };

/**
 * 「かき氷・冷たいジュース」攤位的互動點：站在餐車外帶窗口前的沙岸平台，
 * 靠近即亮起放大版購買提示。半徑與 3D 提示共用同一組數字。
 */
export const SENAGA_SHAVED_ICE_STAND = {
  x: SENAGA_PLAZA_TRUCK.x,
  z: SENAGA_PLAZA_TRUCK.z,
  /** 外帶窗口前的最後站立點（餐車碰撞箱之外）。 */
  service: { x: 2.9, z: 14.85 },
  nearRadius: 1.9,
} as const;

/** 面向大海的投幣式觀景望遠鏡。 */
export const SENAGA_PLAZA_BINOCULARS: readonly SenagaPlazaProp[] = [
  { x: -12.0, z: 16.6, rotation: 0 },
];

/** 海邊木長椅：貼著右側大廣場的海側矮欄杆，椅背朝內陸、正面迎向海風。 */
export const SENAGA_PLAZA_BENCHES: readonly (SenagaPlazaProp & { id: string })[] = [
  { id: 'senaga-seaside-bench-west', x: -8.6, z: 16.7, rotation: 0 },
  { id: 'senaga-seaside-bench-east', x: 6.2, z: 16.7, rotation: 0 },
];

/**
 * 右側石板平原入口的藍白橫幅「瀬長島 ビーチテラス」。
 *
 * 不再掛在木棧舞台正上方遮住街頭藝人，改立在石板平原東側入口的兩根木柱上，
 * 牌面朝向平原動線，遊客從島內走進來就看得到。
 */
export const SENAGA_PLAZA_SIGN = {
  x: 2.2,
  z: 13.6,
  y: 1.8,
  rotation: Math.PI,
  width: 1.55,
  height: 0.34,
  postOffsetX: 0.86,
  postHeight: 1.98,
  postSize: 0.1,
} as const;

/** 餐車、海側矮欄杆與橫幅立柱的碰撞箱：實體車輛與欄杆會阻擋玩家。 */
export const SENAGA_PLAZA_OBSTACLE_BOXES = [
  {
    id: 'senaga-plaza-truck',
    minX: SENAGA_PLAZA_TRUCK.x - 1.3,
    maxX: SENAGA_PLAZA_TRUCK.x + 1.3,
    minZ: SENAGA_PLAZA_TRUCK.z - 0.7,
    maxZ: SENAGA_PLAZA_TRUCK.z + 0.7,
  },
  {
    id: 'senaga-plaza-east-railing',
    minX: SENAGA_PLAZA_EAST_RAILING.minX,
    maxX: SENAGA_PLAZA_EAST_RAILING.maxX,
    minZ: SENAGA_PLAZA_EAST_RAILING.z - 0.15,
    maxZ: SENAGA_PLAZA_EAST_RAILING.z + 0.15,
  },
  ...[-1, 1].map((side) => {
    const half = SENAGA_PLAZA_SIGN.postSize / 2;
    const x = SENAGA_PLAZA_SIGN.x + side * SENAGA_PLAZA_SIGN.postOffsetX;
    return {
      id: `senaga-plaza-sign-post-${side > 0 ? 'east' : 'west'}`,
      minX: x - half,
      maxX: x + half,
      minZ: SENAGA_PLAZA_SIGN.z - half,
      maxZ: SENAGA_PLAZA_SIGN.z + half,
    };
  }),
] as const;

export interface SenagaPlazaTourist {
  id: string;
  /** 決定外觀的固定種子：同一位遊客每次進島都長一樣。 */
  seed: number;
  /** 散步／站立的位置；`to` 與 `from` 相同代表站定看海。 */
  from: { x: number; z: number };
  to: { x: number; z: number };
  /** 來回一趟的秒數；0 代表站定不動。 */
  periodSeconds: number;
  /** 站立時的面向（弧度）；散步時會自動面向行進方向。 */
  facing: number;
}

/** 2 位沿右側石板平原悠閒散步的觀光客＋1 位站在海側欄杆旁看海拍照的遊客。 */
export const SENAGA_PLAZA_TOURISTS: readonly SenagaPlazaTourist[] = [
  {
    id: 'senaga-stroller-a',
    seed: 137,
    from: { x: -6.0, z: 11.4 },
    to: { x: 6.0, z: 10.2 },
    periodSeconds: 18,
    facing: Math.PI,
  },
  {
    id: 'senaga-stroller-b',
    seed: 251,
    from: { x: 11.6, z: 12.0 },
    to: { x: 11.6, z: 14.6 },
    periodSeconds: 20,
    facing: Math.PI / 2,
  },
  {
    id: 'senaga-photographer',
    seed: 419,
    from: { x: 0.0, z: 14.8 },
    to: { x: 0.0, z: 14.8 },
    periodSeconds: 0,
    facing: 0,
  },
];
