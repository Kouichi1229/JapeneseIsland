/**
 * 御台場沙盒「AQUA CITY 二樓連通出入口」的走面與稽核（純數學，禁 three／React）。
 *
 * Sky Walk 的南側護欄在二樓木甲板露台（x 9～19）留了一道出入口，
 * 露台南端接著 AQUA CITY 的正面（z＝13.9）。這裡把「雙開玻璃自動門」
 * 換算成門框、門扇、燈箱與連通踏板的共同座標：
 * ・門檻踏板只比木甲板高 7mm，玩家可以平順走進門內；
 * ・門心淨空 1.96m，兩片玻璃門向左右滑開；
 * ・門框、踏板與燈箱的尺寸全部讀 `ODAIBA_PARK_MALL_DOOR`。
 */
import {
  ODAIBA_PARK_AQUA_CITY as AQUA,
  ODAIBA_PARK_MALL_DOOR as DOOR,
  ODAIBA_PARK_MALL_TERRACE as TERRACE,
} from '../../../data/world/odaibaParkLayout';
import { skywalkMallTerrace } from './odaibaParkSkywalkPlan';

/** 商場正面的 Z 座標（面向海灣 −Z）。 */
export const ODAIBA_PARK_MALL_FRONT_Z = AQUA.z - AQUA.depth / 2;

/** 二樓自動門的完整座標（3D 幾何、走面與守門測試共用）。 */
export function odaibaParkMallDoorFrame() {
  const frontZ = ODAIBA_PARK_MALL_FRONT_Z;
  const minX = DOOR.x - DOOR.width / 2;
  const maxX = DOOR.x + DOOR.width / 2;
  const clearWidth = DOOR.width - DOOR.frame * 2;
  const threshold = {
    minX: minX - DOOR.threshold.extraWidth / 2,
    maxX: maxX + DOOR.threshold.extraWidth / 2,
    minZ: frontZ - DOOR.threshold.depth,
    maxZ: frontZ + 0.06,
    topY: DOOR.y + DOOR.threshold.lift,
  };
  return {
    frontZ,
    minX,
    maxX,
    centerX: DOOR.x,
    bottomY: DOOR.y,
    topY: DOOR.y + DOOR.height,
    clearWidth,
    threshold,
    /** 兩片玻璃門扇滑開後的中心（左右各一片）。 */
    leaves: [minX + DOOR.frame + DOOR.leafOpen / 2, maxX - DOOR.frame - DOOR.leafOpen / 2] as [number, number],
    /** 燈箱門牌的姿態（貼在門楣上方，往外推 ≥0.03）。 */
    sign: {
      position: [DOOR.x, DOOR.y + DOOR.height + DOOR.sign.height / 2 + 0.08, frontZ - DOOR.sign.lift] as [number, number, number],
      yaw: Math.PI,
      width: DOOR.sign.width,
      height: DOOR.sign.height,
    },
    terrace: { ...skywalkMallTerrace(), deckY: TERRACE.deckY },
  } as const;
}

/** 踏板走面高度：站在連通踏板上時比木甲板高 7mm（平滑、不會陷進門檻）。 */
export function odaibaParkMallDoorHeightAt(x: number, z: number): number | null {
  const { threshold } = odaibaParkMallDoorFrame();
  const inside = x >= threshold.minX && x <= threshold.maxX && z >= threshold.minZ && z <= threshold.maxZ;
  return inside ? threshold.topY : null;
}

/**
 * 二樓自動門的「立面開口」：門扇與門楣佔用的 X 區間（左右各再讓 0.2m）。
 * 商場的逐層陽台與遮陽雨庇遇到這段就要左右分段，不能橫著切過門口。
 */
export function odaibaParkMallFacadeGap() {
  const frame = odaibaParkMallDoorFrame();
  return {
    minX: frame.minX - 0.2,
    maxX: frame.maxX + 0.2,
    minY: DOOR.y - 0.3,
    maxY: frame.topY + 0.4,
  } as const;
}

/**
 * 把一條水平立面腰帶（陽台板／雨庇／欄杆）依門口位置切成最多兩段；
 * 腰帶高度低於門楣＋0.4m 時才會被切開，門口上方的樓層維持整條。
 */
export function odaibaParkMallFacadeBand(minX: number, maxX: number, y: number): Array<{ minX: number; maxX: number }> {
  const gap = odaibaParkMallFacadeGap();
  if (y >= gap.maxY || y + 0.12 < gap.minY) return [{ minX, maxX }];
  const bands: Array<{ minX: number; maxX: number }> = [];
  if (gap.minX > minX + 0.1) bands.push({ minX, maxX: gap.minX });
  if (gap.maxX < maxX - 0.1) bands.push({ minX: gap.maxX, maxX });
  return bands;
}

/** 立面腰帶是否落在門口左／右兩側之外（用來過濾欄杆立柱）。 */
export function odaibaParkMallFacadeClear(x: number, y: number): boolean {
  const gap = odaibaParkMallFacadeGap();
  if (y >= gap.maxY || y + 0.12 < gap.minY) return true;
  return x <= gap.minX || x >= gap.maxX;
}

/** 出入口稽核（守門測試要求空陣列）。 */
export function odaibaParkMallDoorAudit(): string[] {
  const problems: string[] = [];
  const frame = odaibaParkMallDoorFrame();
  const terrace = frame.terrace;
  // 二樓高度必須與 Sky Walk／木甲板同高（Y＝2.2）。
  if (Math.abs(frame.bottomY - TERRACE.deckY) > 1e-9) problems.push(`二樓出入口不在 Y=${TERRACE.deckY}`);
  // 門框必須完整落在露台的寬度之內，玩家才走得到。
  if (frame.minX < terrace.minX + 0.4 || frame.maxX > terrace.maxX - 0.4) problems.push('二樓出入口沒有落在木甲板露台的寬度內');
  // 踏板必須咬進露台（不是飄在商場裡面），而且只比甲板高 7mm。
  if (frame.threshold.minZ > terrace.maxZ - 0.5) problems.push('連通踏板沒有咬住木甲板露台');
  if (Math.abs(frame.threshold.topY - TERRACE.deckY - DOOR.threshold.lift) > 1e-9) problems.push('連通踏板的抬升高度錯誤');
  if (DOOR.threshold.lift <= 0 || DOOR.threshold.lift >= 0.02) problems.push('連通踏板的高低差不是平滑可走的 7mm');
  // 門心淨空要讓玩家（含碰撞半徑）走得進去。
  if (frame.clearWidth < 1.8) problems.push(`門心淨空只有 ${frame.clearWidth.toFixed(2)}m`);
  // 門扇滑開後不得擋住門心。
  const clearMin = frame.minX + DOOR.frame + DOOR.leafOpen;
  const clearMax = frame.maxX - DOOR.frame - DOOR.leafOpen;
  if (clearMax - clearMin < 1.7) problems.push('兩片玻璃門滑開後仍然擋住門心');
  // 門框不能穿出商場正面（含外凸的門套）。
  if (frame.frontZ < terrace.maxZ - 0.02) problems.push('門框縮進商場內部，玩家看不到出入口');
  if (frame.topY > AQUA.height) problems.push('二樓門框高過商場量體');
  return problems;
}
