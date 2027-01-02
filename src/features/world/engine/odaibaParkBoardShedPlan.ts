/**
 * 分區③「艇庫（ボード保管庫）敞開式水上用具租借店」的內部配置（純數學，禁 three／React）。
 *
 * 舊版正面封著一整片深咖啡色大木板，玩家看不到店內；這一版把正面整片拆掉，
 * 只留三面實心木牆與門楣橫樑，室內地板、木質租借櫃檯、直立式衝浪板架、
 * 立槳 SUP、船槳與救生衣掛架全部往店內延伸，站在門口一眼就能看見。
 *
 * 這一份同時被 3D 幾何（`odaibaParkBoardShedParts`）、走面高度
 * （`odaibaParkTerrain`）與實體碰撞（`odaibaParkCollision`）讀取，
 * 櫃檯與板架的位置不會各寫一套。
 */
import {
  ODAIBA_PARK_BOARD_SHED as SHED,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';

export type ShedRect = { minX: number; maxX: number; minZ: number; maxZ: number };

/** 牆厚、室內木地板抬升高度（≥0.015 才不會與地面共面閃爍）與門楣橫樑高度。 */
export const BOARD_SHED_WALL = 0.18;
export const BOARD_SHED_FLOOR_LIFT = 0.02;
export const BOARD_SHED_LINTEL_HEIGHT = 0.34;

/** 艇庫的牆體、地板、櫃檯、板架與救生衣掛架座標（3D、走面、碰撞共用）。 */
export function odaibaParkBoardShedFrame() {
  const baseY = ODAIBA_PARK_SURFACE.ground;
  const frontZ = SHED.z - SHED.depth / 2;
  const backZ = SHED.z + SHED.depth / 2;
  const wall = BOARD_SHED_WALL;
  const wallTopY = baseY + SHED.wallHeight;
  const floorTopY = baseY + BOARD_SHED_FLOOR_LIFT;
  const westCenterX = SHED.x - SHED.width / 2 + wall / 2;
  const eastCenterX = SHED.x + SHED.width / 2 - wall / 2;
  const innerMinX = westCenterX + wall / 2;
  const innerMaxX = eastCenterX - wall / 2;
  const innerBackZ = backZ - wall;
  return {
    shed: SHED,
    baseY,
    frontZ,
    backZ,
    wall,
    wallTopY,
    floorTopY,
    /** 敞開式門口的淨高（從地板到門楣下緣）。 */
    openingTopY: wallTopY - BOARD_SHED_LINTEL_HEIGHT,
    lintelHeight: BOARD_SHED_LINTEL_HEIGHT,
    inner: { minX: innerMinX, maxX: innerMaxX, minZ: frontZ, maxZ: innerBackZ } as ShedRect,
    /** 三面實心牆（正面完全敞開，沒有任何一片封死的木板）。 */
    walls: {
      back: { minX: SHED.x - SHED.width / 2, maxX: SHED.x + SHED.width / 2, minZ: innerBackZ, maxZ: backZ } as ShedRect,
      west: { minX: westCenterX - wall / 2, maxX: westCenterX + wall / 2, minZ: frontZ + wall, maxZ: innerBackZ } as ShedRect,
      east: { minX: eastCenterX - wall / 2, maxX: eastCenterX + wall / 2, minZ: frontZ + wall, maxZ: innerBackZ } as ShedRect,
    },
    /** 木質租借櫃檯：貼著後牆往店內延伸，檯面高 0.92m。 */
    counter: {
      minX: innerMinX + 0.04,
      maxX: innerMinX + 1.99,
      minZ: innerBackZ - 0.6,
      maxZ: innerBackZ,
      topY: floorTopY + 0.92,
    },
    /** 直立式衝浪板架：貼著後牆、板面正對大門。 */
    rack: {
      minX: innerMaxX - 1.79,
      maxX: innerMaxX - 0.04,
      minZ: innerBackZ - 0.78,
      maxZ: innerBackZ - 0.18,
    },
    /** 救生衣掛架：貼著西側牆、靠近門口（進門就看得到）。 */
    jacketRail: {
      minX: innerMinX,
      maxX: innerMinX + 0.22,
      minZ: frontZ + 0.35,
      maxZ: frontZ + 1.75,
    },
  } as const;
}

/** 站在店內木地板上時的走面高度（店外仍是一般地面）。 */
export function odaibaParkBoardShedFloorHeightAt(x: number, z: number): number | null {
  const frame = odaibaParkBoardShedFrame();
  const { inner } = frame;
  return x >= inner.minX && x <= inner.maxX && z >= inner.minZ && z <= inner.maxZ ? frame.floorTopY : null;
}

/** 櫃檯、板架與掛架等「進不去的室內家具」實體範圍（碰撞用）。 */
export function odaibaParkBoardShedFurniture(): ShedRect[] {
  const frame = odaibaParkBoardShedFrame();
  return [frame.counter, frame.rack, frame.jacketRail];
}

/** 艇庫外觀稽核（守門測試要求空陣列）：正面敞開、內部有櫃檯與陳列空間。 */
export function odaibaParkBoardShedAudit(): string[] {
  const problems: string[] = [];
  const frame = odaibaParkBoardShedFrame();
  const { inner, counter, rack, jacketRail } = frame;
  // 正面完全敞開：門口的淨高必須讓人跟視線都進得去。
  if (frame.openingTopY - frame.floorTopY < 2) problems.push(`艇庫門口的淨高只有 ${(frame.openingTopY - frame.floorTopY).toFixed(2)}m`);
  if (frame.walls.back.minZ - frame.walls.back.maxZ >= 0) problems.push('艇庫後牆厚度錯誤');
  // 櫃檯與板架都必須完整落在店內，不會凸出門口。
  for (const [name, rect] of [['櫃檯', counter], ['板架', rack], ['救生衣掛架', jacketRail]] as const) {
    if (rect.minX < inner.minX - 1e-9 || rect.maxX > inner.maxX + 1e-9) problems.push(`${name}凸出店內左右邊界`);
    if (rect.minZ < inner.minZ - 1e-9 || rect.maxZ > inner.maxZ + 1e-9) problems.push(`${name}凸出店內前後邊界`);
  }
  // 櫃檯與板架不得互相穿模，中間要留出讓玩家走進櫃檯前的走道。
  const gapX = Math.max(0, rack.minX - counter.maxX);
  if (gapX < 0.2) problems.push(`櫃檯與板架只隔 ${gapX.toFixed(2)}m`);
  // 木地板比地面高 ≥0.015（不與地面共面閃爍），而且仍可直接走上。
  if (frame.floorTopY - frame.baseY < 0.015) problems.push('店內木地板與地面共面（會 Z-Fighting）');
  if (frame.floorTopY - frame.baseY > 0.22) problems.push('店內木地板太高，玩家跨不進去');
  return problems;
}
