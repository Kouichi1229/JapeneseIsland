/**
 * 荻町城跡展望台的木棧雪階（純計算）。
 *
 * 紅線：階梯一律長在展望台圓柱的「正面」，也就是直接朝向分區 1 巴士總站與
 * 玩家出生點（+z）的那一側，玩家從巴士站往前走就會看到階梯並直接走上去。
 * 3D 元件（`zones/BusObservatoryZone.tsx`）、走面（`shirakawaWalkSurface.ts`）
 * 與守門測試共用這份座標，禁止在元件內另算一套。本檔禁止 three／React。
 */
import { SHIRAKAWA_OBSERVATORY } from '../../../data/shirakawa/zones';

/** 展望台正面＝往 +z（巴士總站方向）。 */
export const SHIRAKAWA_OBSERVATORY_STAIR = {
  steps: 8,
  width: SHIRAKAWA_OBSERVATORY.stairWidth,
  /** 階梯腳（雪地端）與階梯頂（平台邊緣）的世界 z。 */
  footZ: SHIRAKAWA_OBSERVATORY.stairFromZ,
  topZ: SHIRAKAWA_OBSERVATORY.stairToZ,
  /** 平台邊緣 z：階梯頂必須貼齊這個位置。 */
  platformEdgeZ: SHIRAKAWA_OBSERVATORY.z + SHIRAKAWA_OBSERVATORY.radius,
  /** 每階高度與深度。 */
  rise: SHIRAKAWA_OBSERVATORY.height / 8,
  run: (SHIRAKAWA_OBSERVATORY.stairFromZ - SHIRAKAWA_OBSERVATORY.stairToZ) / 8,
  /** 踏面覆雪的厚度。 */
  snowThickness: 0.06,
} as const;

export interface ShirakawaObservatoryStep {
  index: number;
  /** 世界座標 x／z（階梯中心）。 */
  x: number;
  z: number;
  /** 這一階的踏面高度（頂端）。 */
  y: number;
  /** 木棧階梯方塊的高度（從地面量起）。 */
  height: number;
  /** 踏面深度（含 10cm 交疊，階與階之間不留縫）。 */
  depth: number;
}

/** 八階木棧雪階的世界座標：由巴士站側的階梯腳一路爬到平台邊緣。 */
export function observatoryStairSteps(): ShirakawaObservatoryStep[] {
  const { steps, run, rise } = SHIRAKAWA_OBSERVATORY_STAIR;
  return Array.from({ length: steps }, (_, index) => {
    const height = rise * (index + 1);
    return {
      index,
      x: SHIRAKAWA_OBSERVATORY.x,
      z: SHIRAKAWA_OBSERVATORY_STAIR.footZ - run * (index + 0.5),
      y: height,
      height,
      depth: run + 0.1,
    };
  });
}

/** 階梯是不是真的長在正面：階梯腳比平台中心更靠近巴士站（z 更大）。 */
export function observatoryStairFacesBusStop(): boolean {
  const { footZ, topZ } = SHIRAKAWA_OBSERVATORY_STAIR;
  return footZ > SHIRAKAWA_OBSERVATORY.z
    && topZ > SHIRAKAWA_OBSERVATORY.z
    && Math.abs(topZ - SHIRAKAWA_OBSERVATORY_STAIR.platformEdgeZ) < 1e-6;
}

/** 走上展望台的兩個路徑點：先到階梯腳，再沿雪階爬到平台中心。 */
export function observatoryClimbWaypoints(): { x: number; z: number }[] {
  return [
    { x: SHIRAKAWA_OBSERVATORY.x, z: SHIRAKAWA_OBSERVATORY_STAIR.footZ + 0.7 },
    { x: SHIRAKAWA_OBSERVATORY.x, z: SHIRAKAWA_OBSERVATORY.z },
  ];
}

/** 這個位置是否踩在木棧雪階的踏面上（走面用它判斷斜坡）。 */
export function observatoryStairCovers(x: number, z: number): boolean {
  const { width, footZ, topZ } = SHIRAKAWA_OBSERVATORY_STAIR;
  return Math.abs(x - SHIRAKAWA_OBSERVATORY.x) <= width / 2 && z <= footZ && z >= topZ;
}

/** 雪階斜坡高度：階梯腳 0、階梯頂等於平台高度，中間線性爬升。 */
export function observatoryStairHeight(z: number): number {
  const { footZ, topZ } = SHIRAKAWA_OBSERVATORY_STAIR;
  const t = (footZ - z) / (footZ - topZ);
  return SHIRAKAWA_OBSERVATORY.height * Math.min(1, Math.max(0, t));
}
