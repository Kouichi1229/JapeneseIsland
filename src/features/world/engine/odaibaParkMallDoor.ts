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
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';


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
  const doorTopY = DOOR.y + DOOR.height;
  const canopy = {
    minX: DOOR.x - DOOR.canopy.width / 2,
    maxX: DOOR.x + DOOR.canopy.width / 2,
    minZ: frontZ - DOOR.canopy.depth,
    maxZ: frontZ + 0.02,
    topY: doorTopY + DOOR.canopy.lift + DOOR.canopy.thickness,
    bottomY: doorTopY + DOOR.canopy.lift,
  };
  return {
    frontZ,
    minX,
    maxX,
    centerX: DOOR.x,
    bottomY: DOOR.y,
    topY: doorTopY,
    clearWidth,
    threshold,
    /** 兩片玻璃門扇滑開後的中心（左右各一片）。 */
    leaves: [minX + DOOR.frame + DOOR.leafOpen / 2, maxX - DOOR.frame - DOOR.leafOpen / 2] as [number, number],
    /** 門楣雨庇（招牌就掛在它的正上方）。 */
    canopy,
    /**
     * 二樓連通口唯一的整合主招牌「AQUA CITY ODAIBA / アクアシティお台場」：
     * 貼在門楣雨庇正上方、門心正中央，前後不再疊第二塊牌。
     */
    sign: {
      id: 'aquaCity' as const,
      position: [DOOR.x, canopy.topY + DOOR.sign.gap + DOOR.sign.height / 2, frontZ - DOOR.sign.thickness / 2] as [number, number, number],
      yaw: Math.PI,
      width: DOOR.sign.width,
      height: DOOR.sign.height,
      thickness: DOOR.sign.thickness,
    },
    terrace: {
      minX: TERRACE.minX,
      maxX: TERRACE.maxX,
      minZ: TERRACE.minZ,
      maxZ: TERRACE.maxZ,
      deckY: TERRACE.deckY,
    },
  } as const;
}

/**
 * 二樓木甲板露台南側護欄必須讓開的區間（自動門正前方）。
 *
 * 舊版南側護欄橫著跨過整片露台，扶手正好橫切在自動門前面、碰撞圓也把門擋住，
 * 玩家根本走不進二樓連絡口。這裡把門口左右各再讓 0.2m，護欄只留在兩側。
 */
export function odaibaParkMallTerraceGap(): { minX: number; maxX: number } {
  return {
    minX: DOOR.x - DOOR.width / 2 - 0.2,
    maxX: DOOR.x + DOOR.width / 2 + 0.2,
  };
}

/**
 * 玻璃自動門正前方的乾淨通行帶（門心淨寬 × 連通踏板深度）。
 *
 * 玩家（含碰撞半徑）就是從這一條帶子走進商場，帶子裡不得有任何橫桿、燈條或欄杆。
 */
export function odaibaParkMallDoorWalkLane() {
  const frame = odaibaParkMallDoorFrame();
  return {
    minX: frame.minX + DOOR.frame,
    maxX: frame.maxX - DOOR.frame,
    minZ: frame.threshold.minZ,
    maxZ: frame.threshold.maxZ,
    topY: frame.threshold.topY,
  } as const;
}

/**
 * 連通踏板外緣的青色導盲燈條：只在門心左右兩側各留一條，
 * 正對玻璃門的通行帶完全沒有橫桿擋路。
 */
export function odaibaParkMallThresholdLips(): Array<{ minX: number; maxX: number }> {
  const frame = odaibaParkMallDoorFrame();
  const lane = odaibaParkMallDoorWalkLane();
  const lips: Array<{ minX: number; maxX: number }> = [];
  if (lane.minX - frame.threshold.minX > 0.1) lips.push({ minX: frame.threshold.minX, maxX: lane.minX });
  if (frame.threshold.maxX - lane.maxX > 0.1) lips.push({ minX: lane.maxX, maxX: frame.threshold.maxX });
  return lips;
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

/**
 * AQUA CITY 立面逐層陽台的橫向青藍色扶手線段。
 *
 * 二樓陽台的兩道半透明扶手原本是一整條 `AQUA.width × 0.94` 的長桿，橫著穿過
 * 玻璃自動門正前方（像門口拉了兩條警戒線）。這裡改成**依門口開口左右分段**：
 * 門心（含門框左右各外擴 0.2m）之內完全沒有橫線，玩家走進商場零阻擋。
 */
export function odaibaParkMallHandrails() {
  const floorHeight = AQUA.height / AQUA.floors;
  const minX = AQUA.x - AQUA.width * 0.47;
  const maxX = AQUA.x + AQUA.width * 0.47;
  const runs: Array<{ minX: number; maxX: number; y: number; z: number }> = [];
  for (let floor = 1; floor < AQUA.floors; floor += 1) {
    // 與 `odaibaParkMallFacadeParts` 的陽台欄杆同高（直欄杆中心 +0.32、扶手再 +0.58）。
    const y = ODAIBA_PARK_SURFACE.ground + floor * floorHeight + 0.32 + 0.58;
    for (const band of odaibaParkMallFacadeBand(minX, maxX, y - 0.58)) {
      runs.push({ minX: band.minX, maxX: band.maxX, y, z: ODAIBA_PARK_MALL_FRONT_Z - 0.82 });
    }
  }
  return runs;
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
  // 白色連通踏板的走面高度必須註冊進 `getTerrainHeight`（玩家雙腳不會陷進台階）。
  const lane = odaibaParkMallDoorWalkLane();
  const laneHeight = odaibaParkMallDoorHeightAt((lane.minX + lane.maxX) / 2, (lane.minZ + lane.maxZ) / 2);
  if (laneHeight === null || Math.abs(laneHeight - frame.threshold.topY) > 1e-9) problems.push('白色連通踏板沒有註冊行走高度（玩家會陷進台階）');
  // 玻璃門正前方不得有任何橫桿：導盲燈條只留在門心左右兩側。
  for (const lip of odaibaParkMallThresholdLips()) {
    if (lip.maxX > lane.minX + 1e-9 && lip.minX < lane.maxX - 1e-9) problems.push('玻璃大門正前方被橫桿擋住');
  }
  // 二樓陽台的青藍色橫向扶手同樣必須在門心（含左右各 0.2m）之內徹底斷開。
  const railGap = odaibaParkMallFacadeGap();
  const rails = odaibaParkMallHandrails();
  const doorLevelRails = rails.filter((rail) => rail.y >= railGap.minY && rail.y <= railGap.maxY);
  if (doorLevelRails.length < 2) problems.push('二樓陽台扶手沒有左右分段（門口被一條長桿橫切）');
  for (const rail of doorLevelRails) {
    if (rail.maxX > railGap.minX + 1e-9 && rail.minX < railGap.maxX - 1e-9) {
      problems.push(`二樓陽台扶手（${rail.minX.toFixed(2)}～${rail.maxX.toFixed(2)}）橫穿玻璃大門正前方`);
    }
  }
  // 二樓那道扶手必須落在二樓走面上方約 0.9m（與陽台直欄杆同一組）。
  if (!rails.some((rail) => Math.abs(rail.y - (frame.bottomY + 0.9)) <= 0.25)) {
    problems.push('二樓陽台扶手沒有接在二樓護欄的直欄杆上');
  }
  // 門框不能穿出商場正面（含外凸的門套）。
  if (frame.frontZ < terrace.maxZ - 0.02) problems.push('門框縮進商場內部，玩家看不到出入口');
  if (frame.topY > AQUA.height) problems.push('二樓門框高過商場量體');
  // 門楣雨庇：比門框寬、比門框厚，招牌才有地方掛。
  if (frame.canopy.maxX - frame.canopy.minX <= frame.maxX - frame.minX) problems.push('門楣雨庇沒有比門框寬');
  if (frame.canopy.bottomY - frame.topY < 0.1) problems.push('門楣雨庇壓在門框上（沒有淨空）');
  // 主招牌：只有一塊、比門心寬、貼在雨庇正上方，而且不壓到門口。
  if (frame.sign.width <= frame.clearWidth) problems.push('主招牌比門心還窄');
  if (frame.sign.width > AQUA.width * 0.5) problems.push('主招牌寬度超出商場立面');
  if (frame.sign.position[1] - frame.sign.height / 2 < frame.canopy.topY) problems.push('主招牌壓在門楣雨庇上');
  if (frame.sign.position[1] + frame.sign.height / 2 > AQUA.height - 1) problems.push('主招牌高過商場天際線');
  return problems;
}
