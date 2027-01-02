/**
 * 御台場沙盒「海岸木棧道路燈」的純幾何稽核（純數學，禁 three／React）。
 *
 * 施工單要求：海岸木棧道上原本有兩組路燈（咖啡木柱＋黑鐵柱）疊在一起，
 * 必須統一成**單一款式復古黑路燈**，沿棧道保持 `≥ 6.0m` 等距整齊排列。
 *
 * 這裡把「棧道上到底有幾盞燈、彼此多遠、有沒有重複」算成一份稽核，
 * 3D 幾何（`odaibaParkWestGreenParts`）與守門測試都讀同一份資料。
 */
import { ODAIBA_PARK_DECK, ODAIBA_PARK_LAMPS } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_WEST_GREEN as GREEN } from '../../../data/world/odaibaParkWestLayout';

/** 兩盞路燈的最小淨距（公尺）：小於這個値就算「疊在一起」。 */
export const LAMP_MIN_GAP = 1.5;

/** 海岸木棧道上的復古黑路燈（世界座標）。 */
export function odaibaParkBoardwalkLamps(): Array<{ x: number; z: number }> {
  return GREEN.waterfrontLamps.map((x) => ({ x, z: GREEN.waterfrontRail.z + 0.55 }));
}

/**
 * 親水欄杆的兩段線段：中間讓開 `beachAccess` 的寬度，玩家從女神像正前方
 * 直接走下金色沙灘（欄杆不再是封死的牆）。
 */
export function odaibaParkWaterfrontRailRuns(): Array<{ fromX: number; toX: number }> {
  const rail = GREEN.waterfrontRail;
  const half = GREEN.beachAccess.width / 2;
  return [
    { fromX: rail.fromX, toX: GREEN.beachAccess.x - half },
    { fromX: GREEN.beachAccess.x + half, toX: rail.toX },
  ];
}

/** 海濱大道上的和風路燈（木柱款式，與棧道燈是兩個不同分區）。 */
export function odaibaParkPromenadeLamps(): Array<{ x: number; z: number }> {
  return ODAIBA_PARK_LAMPS.map(([x, z]) => ({ x, z }));
}

/**
 * 路燈稽核（守門測試要求空陣列）：
 * ① 全場沒有兩盞燈疊在一起（淨距 ≥ `LAMP_MIN_GAP`）；
 * ② 棧道燈沿 X 等距排列、相鄰間距 ≥ `waterfrontLampSpacing`（6.0m）；
 * ③ 棧道燈全部落在親水木棧道的範圍內；
 * ④ 海濱大道的木柱路燈不得跑到木棧道上（兩款燈不重疊）。
 */
export function odaibaParkLampAudit(): string[] {
  const problems: string[] = [];
  const boardwalk = odaibaParkBoardwalkLamps();
  const promenade = odaibaParkPromenadeLamps();
  const all = [...boardwalk, ...promenade];
  for (let a = 0; a < all.length; a += 1) {
    for (let b = a + 1; b < all.length; b += 1) {
      if (Math.hypot(all[a].x - all[b].x, all[a].z - all[b].z) < LAMP_MIN_GAP) {
        problems.push(`路燈（${all[a].x}, ${all[a].z}）與（${all[b].x}, ${all[b].z}）疊在一起`);
      }
    }
  }
  const xs = boardwalk.map((lamp) => lamp.x).sort((a, b) => a - b);
  for (let index = 1; index < xs.length; index += 1) {
    if (xs[index] - xs[index - 1] < GREEN.waterfrontLampSpacing - 1e-9) {
      problems.push(`棧道路燈間距只有 ${(xs[index] - xs[index - 1]).toFixed(2)}m，不足 ${GREEN.waterfrontLampSpacing}m`);
    }
  }
  for (const lamp of boardwalk) {
    if (lamp.x < ODAIBA_PARK_DECK.minX || lamp.x > ODAIBA_PARK_DECK.maxX
      || lamp.z < ODAIBA_PARK_DECK.minZ || lamp.z > ODAIBA_PARK_DECK.maxZ) {
      problems.push(`棧道路燈（${lamp.x}, ${lamp.z}）不在親水木棧道上`);
    }
  }
  // 下沙灘缺口正中央不得有路燈擋路。
  for (const lamp of all) {
    if (Math.abs(lamp.x - GREEN.beachAccess.x) < GREEN.beachAccess.width / 2
      && Math.abs(lamp.z - GREEN.waterfrontRail.z) < 1.2) {
      problems.push(`路燈（${lamp.x}, ${lamp.z}）擋住下沙灘缺口`);
    }
  }
  for (const lamp of promenade) {
    if (lamp.x >= ODAIBA_PARK_DECK.minX && lamp.x <= ODAIBA_PARK_DECK.maxX
      && lamp.z >= ODAIBA_PARK_DECK.minZ && lamp.z <= ODAIBA_PARK_DECK.maxZ) {
      problems.push(`木柱路燈（${lamp.x}, ${lamp.z}）跑到木棧道上，與復古黑路燈重疊`);
    }
  }
  return problems;
}
