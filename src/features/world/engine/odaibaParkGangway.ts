/**
 * 分區②：船著場碼頭的「登船口缺口＋登船跳板」純數學（禁 three／React）。
 *
 * 舊版碼頭東、西、北三面全部封死護欄，玩家根本走不到船邊。現在東側靠船面
 * 留出一道明確的登船口缺口（`ODAIBA_PARK_PIER.boarding`），缺口正中央鋪一片
 * 防滑登船跳板跨到船殼，行走高度註冊進 `getTerrainHeight`；
 * 護欄、碰撞與幾何全部讀同一份線段表，缺口寬度不會各寫一套。
 */
import {
  ODAIBA_PARK_GANGWAY as GANGWAY,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';

export type PierRailRun = {
  from: readonly [number, number];
  to: readonly [number, number];
  y: number;
  /** `west`／`northHead` 是安全護欄，`east` 是登船口兩側的短護欄。 */
  id: 'west' | 'northHead' | 'east';
};

/** 碼頭護欄的三段：西側、船頭（北端）與東側（登船口留缺口）。 */
export function odaibaParkPierRailRuns(): PierRailRun[] {
  const pier = ODAIBA_PARK_PIER;
  const y = ODAIBA_PARK_SURFACE.pier;
  const gateMin = pier.boarding.z - pier.boarding.width / 2;
  const gateMax = pier.boarding.z + pier.boarding.width / 2;
  return [
    { id: 'west', from: [pier.minX, pier.minZ], to: [pier.minX, pier.maxZ], y },
    { id: 'northHead', from: [pier.minX, pier.minZ], to: [pier.maxX, pier.minZ], y },
    { id: 'east', from: [pier.maxX, pier.minZ], to: [pier.maxX, gateMin], y },
    { id: 'east', from: [pier.maxX, gateMax], to: [pier.maxX, pier.maxZ], y },
  ];
}

/** 登船口缺口的水平範圍（守門測試與碰撞共用）。 */
export function odaibaParkBoardingGate() {
  const pier = ODAIBA_PARK_PIER;
  return {
    x: pier.maxX,
    minZ: pier.boarding.z - pier.boarding.width / 2,
    maxZ: pier.boarding.z + pier.boarding.width / 2,
    width: pier.boarding.width,
  } as const;
}

/**
 * 登船跳板：從碼頭東緣跨到船殼西側。
 *
 * 前端與碼頭橋面同高（0.16），後端抬到船舷（0.62），坡度 0.24；
 * 玩家走進登船口後可以一路走到船邊（船體碰撞會把人停在船舷前）。
 */
export function odaibaParkGangway() {
  const pier = ODAIBA_PARK_PIER;
  const bus = ODAIBA_PARK_SEA_BUS;
  const hullWest = bus.x - bus.hotaluna.hullBeam - 0.03;
  const minX = pier.maxX - GANGWAY.pierTuck;
  const maxX = hullWest + GANGWAY.hullTuck;
  const z = pier.boarding.z;
  return {
    minX,
    maxX,
    minZ: z - GANGWAY.width / 2,
    maxZ: z + GANGWAY.width / 2,
    z,
    width: GANGWAY.width,
    length: maxX - minX,
    fromY: GANGWAY.fromY,
    toY: GANGWAY.toY,
    slope: (GANGWAY.toY - GANGWAY.fromY) / (maxX - minX),
    railHeight: GANGWAY.railHeight,
    hullWest,
  } as const;
}

/** 登船跳板的行走高度（線性爬升，碼頭端 0.16 → 船舷端 0.62）。 */
export function odaibaParkGangwayHeightAt(x: number, z: number): number | null {
  const gangway = odaibaParkGangway();
  if (x < gangway.minX || x > gangway.maxX || z < gangway.minZ || z > gangway.maxZ) return null;
  const t = (x - gangway.minX) / (gangway.maxX - gangway.minX);
  return gangway.fromY + (gangway.toY - gangway.fromY) * Math.min(1, Math.max(0, t));
}

/**
 * 登船動線稽核（守門測試要求空陣列）。
 *
 * ① 東側護欄必須在登船口留出 ≥1.8m 的缺口（不再三面圍死）；
 * ② 跳板要接上碼頭橋面與船殼、坡度 ≤0.3、寬度足以兩人錯身；
 * ③ 缺口以外的東側護欄仍要連續（玩家不會從別的縫掉進海裡）。
 */
export function odaibaParkBoardingAudit(): string[] {
  const problems: string[] = [];
  const pier = ODAIBA_PARK_PIER;
  const gate = odaibaParkBoardingGate();
  const gangway = odaibaParkGangway();
  if (gate.width < 1.8) problems.push(`登船口缺口只有 ${gate.width.toFixed(2)}m 寬（要求 ≥1.8m）`);
  if (Math.abs(gangway.minX - pier.maxX) > 0.3) problems.push('登船跳板沒有接在碼頭東緣');
  if (Math.abs(gangway.maxX - gangway.hullWest) > 0.5) problems.push('登船跳板沒有跨到船殼');
  if (Math.abs(gangway.fromY - ODAIBA_PARK_SURFACE.pier) > 1e-9) problems.push('登船跳板前端與碼頭橋面不同高');
  if (gangway.slope > 0.3) problems.push(`登船跳板太陡（${gangway.slope.toFixed(2)} > 0.3）`);
  if (gangway.width < 1.1) problems.push('登船跳板太窄');
  if (gangway.length < gate.width) problems.push('登船跳板比登船口還窄');
  const eastRuns = odaibaParkPierRailRuns().filter((run) => run.id === 'east');
  const eastCover = eastRuns.reduce((sum, run) => sum + Math.abs(run.to[1] - run.from[1]), 0);
  const expected = (pier.maxZ - pier.minZ) - gate.width;
  if (Math.abs(eastCover - expected) > 1e-9) problems.push('東側護欄除了登船口以外沒有連續');
  if (eastRuns.some((run) => Math.abs(run.from[0] - pier.maxX) > 1e-9)) problems.push('東側護欄沒有貼在碼頭邊緣');
  // 四段護欄全部落在碼頭範圍內（西側、北端與東側兩段）。
  if (odaibaParkPierRailRuns().length !== 4) problems.push('碼頭護欄段數不對');
  return problems;
}
