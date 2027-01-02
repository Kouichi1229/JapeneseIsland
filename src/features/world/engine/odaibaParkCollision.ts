/**
 * 御台場海濱公園＆台場公園沙盒的全部實體碰撞（純數學，禁 three／React）。
 *
 * 建築、石座、長椅、礁岩、船體、商場、電子看板與所有護欄的包圍盒都集中在這裡，
 * 由 `resolveOdaibaParkPosition` 把玩家推出障礙物；撞到海面就退回上一個安全位置。
 * 走面高度一律向 `odaibaParkTerrain` 查詢，碰撞與地形不會各寫一套。
 */
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_BENCH,
  ODAIBA_PARK_BOUNDS,
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_CANOPY,
  ODAIBA_PARK_DECKS,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_DIGITAL_BOARD,
  ODAIBA_PARK_FORT_SIGN,
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_LAMPS,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_MALL_TERRACE,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_CANOPY,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_REEF,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SIGN,
  ODAIBA_PARK_SPAWN,
  ODAIBA_PARK_WAITING_ROOM,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_PLAYER_RADIUS,
  ODAIBA_PARK_WATER_MARGIN,
  getOdaibaParkTerrainHeight,
  isOdaibaParkWater,
  odaibaParkShoreZ,
  type ParkRect,
} from './odaibaParkTerrain';
import { ODAIBA_PARK_SKYWALK, ODAIBA_PARK_WEST_GREEN as GREEN } from '../../../data/world/odaibaParkWestLayout';
import { odaibaParkForestColliders } from './odaibaParkForest';
import { odaibaParkBoardShedFrame, odaibaParkBoardShedFurniture } from './odaibaParkBoardShedPlan';
import { odaibaParkWaterfrontRailRuns } from './odaibaParkLamps';
import { fortParapetColliders } from './odaibaParkRoads';
import { odaibaParkOfficeRailRuns } from './odaibaParkOfficeStair';
import { skywalkRailingRuns } from './odaibaParkSkywalkPlan';
import { odaibaParkPierRailRuns } from './odaibaParkGangway';
import { odaibaParkPierCanopyPosts } from './odaibaParkPierCanopyParts';

/**
 * 一步允許的最大高低差。
 *
 * 高架木棧橋（1.5m）與下層甲板（0.45m）之間只隔一道欄杆與一層橋板：
 * 玩家想直接跨上橋面、或從橋上跳回甲板，這一步都會超過 0.45m，
 * 一律退回上一個安全位置。平緩斜坡（每步約 0.015m）與連續木階梯
 * （每階 0.15m）全都在門檻之內，因此可以自由上下。
 */
export const ODAIBA_PARK_STEP_LIMIT = 0.45;

export type ParkObstacle =
  | { kind: 'circle'; x: number; z: number; radius: number }
  | ({ kind: 'rect' } & ParkRect);

/** 沿線段鋪護欄碰撞圓（碼頭與陸橋的兩側，角色只能走中央）。 */
function railCircles(from: readonly [number, number], to: readonly [number, number], radius = 0.16): ParkObstacle[] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const steps = Math.max(1, Math.ceil(length / 0.55));
  return Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    return {
      kind: 'circle' as const,
      x: from[0] + (to[0] - from[0]) * t,
      z: from[1] + (to[1] - from[1]) * t,
      radius,
    };
  });
}

/** 建築與造景的軸向包圍盒（`pad` 為外牆厚度的保守值）。 */
function footprint(spec: { x: number; z: number; width: number; depth: number }, pad = 0): ParkObstacle {
  return {
    kind: 'rect',
    minX: spec.x - spec.width / 2 - pad,
    maxX: spec.x + spec.width / 2 + pad,
    minZ: spec.z - spec.depth / 2 - pad,
    maxZ: spec.z + spec.depth / 2 + pad,
  };
}

/** 沙盒全部實體碰撞：建築、石座、長椅、礁岩、船、商場、遺跡與所有護欄（靜態，只建一次）。 */
let cachedObstacles: ParkObstacle[] | null = null;

export function odaibaParkObstacles(): ParkObstacle[] {
  cachedObstacles ??= buildOdaibaParkObstacles();
  return cachedObstacles;
}

function buildOdaibaParkObstacles(): ParkObstacle[] {
  const boardShed = odaibaParkBoardShedFrame();
  const pier = ODAIBA_PARK_PIER;
  const bridge = ODAIBA_PARK_BRIDGE;
  const deck = ODAIBA_PARK_DECK;
  const liberty = ODAIBA_PARK_LIBERTY;
  const obstacles: ParkObstacle[] = [
    // 分區①：自由女神像雙層石座與雙人長椅
    {
      kind: 'rect',
      minX: liberty.x - liberty.plinth.lowerSize / 2,
      maxX: liberty.x + liberty.plinth.lowerSize / 2,
      minZ: liberty.z - liberty.plinth.lowerSize / 2,
      maxZ: liberty.z + liberty.plinth.lowerSize / 2,
    },
    footprint({ x: ODAIBA_PARK_BENCH.x, z: ODAIBA_PARK_BENCH.z, width: ODAIBA_PARK_BENCH.width, depth: ODAIBA_PARK_BENCH.depth }),
    // 分區②：候船室、管理事務所、船體與雙柱導覽牌
    footprint(ODAIBA_PARK_WAITING_ROOM),
    footprint(ODAIBA_PARK_OFFICE),
    footprint({ x: ODAIBA_PARK_SEA_BUS.x, z: ODAIBA_PARK_SEA_BUS.z, width: ODAIBA_PARK_SEA_BUS.width, depth: ODAIBA_PARK_SEA_BUS.length }),
    // 分區③：艇庫改成敞開式水上用具租借店——只擋三面實心牆、櫃檯、板架與掛架，
    // 正面留出一整道大門，玩家可以走進店內看衝浪板與 SUP 陳列。
    ...Object.values(boardShed.walls).map((wall) => ({ kind: 'rect' as const, ...wall })),
    ...odaibaParkBoardShedFurniture().map((furniture) => ({ kind: 'rect' as const, ...furniture })),
    footprint(ODAIBA_PARK_MARINE_HOUSE),
    // 分區④：兩座大型海濱商場與電子看板的雙柱
    footprint(ODAIBA_PARK_AQUA_CITY),
    footprint(ODAIBA_PARK_DECKS),
    // 分區⑤：四大史跡的實體基座
    footprint(ODAIBA_PARK_RELICS.cannon),
    footprint(ODAIBA_PARK_RELICS.magazine),
    footprint(ODAIBA_PARK_RELICS.jinya),
    footprint(ODAIBA_PARK_RELICS.kamado),
  ];
  for (const [x, z] of ODAIBA_PARK_LAMPS) obstacles.push({ kind: 'circle', x, z, radius: 0.16 });
  for (const [x, z, radius] of ODAIBA_PARK_REEF) obstacles.push({ kind: 'circle', x, z, radius: radius * 0.8 });
  for (const post of [ODAIBA_PARK_SIGN, ODAIBA_PARK_BEACH_SIGN, ODAIBA_PARK_PIER_SIGN, ODAIBA_PARK_FORT_SIGN, ODAIBA_PARK_DIGITAL_BOARD]) {
    for (const side of [-1, 1]) {
      obstacles.push({
        kind: 'circle',
        x: post.x + Math.cos(post.yaw) * (side * post.postSpan) / 2,
        z: post.z - Math.sin(post.yaw) * (side * post.postSpan) / 2,
        radius: post.postSize * 1.2,
      });
    }
  }
  // 分區①：多層次綠樹與灌木（整片林蔭的樹幹碰撞）、橘棕色木長椅、花崗岩矮牆、親水欄杆與復古路燈
  obstacles.push(...odaibaParkForestColliders());
  for (const x of GREEN.benchRow.xs) {
    obstacles.push(footprint({ x, z: GREEN.benchRow.z, width: GREEN.benchRow.width, depth: GREEN.benchRow.depth }));
  }
  obstacles.push({
    kind: 'rect',
    minX: GREEN.graniteWall.fromX,
    maxX: GREEN.graniteWall.toX,
    minZ: GREEN.graniteWall.z - GREEN.graniteWall.depth / 2,
    maxZ: GREEN.graniteWall.z + GREEN.graniteWall.depth / 2,
  });
  // 親水欄杆在自由女神像正前方讓開一道缺口，玩家直接走下金色沙灘。
  for (const segment of odaibaParkWaterfrontRailRuns()) {
    obstacles.push(...railCircles([segment.fromX, GREEN.waterfrontRail.z], [segment.toX, GREEN.waterfrontRail.z], 0.1));
  }
  for (const x of GREEN.waterfrontLamps) {
    obstacles.push({ kind: 'circle', x, z: GREEN.waterfrontRail.z + 0.55, radius: 0.16 });
  }
  // 分區②：白色弧形頂棚候船長廊的兩排立柱、水藍色龍門架的兩根立柱。
  const canopyPosts = Math.max(2, Math.round(ODAIBA_PARK_CANOPY.length / ODAIBA_PARK_CANOPY.postSpacing) + 1);
  for (let index = 0; index < canopyPosts; index += 1) {
    const z = ODAIBA_PARK_CANOPY.z - ODAIBA_PARK_CANOPY.length / 2
      + (ODAIBA_PARK_CANOPY.length * index) / (canopyPosts - 1);
    for (const side of [-1, 1]) {
      obstacles.push({
        kind: 'circle',
        x: ODAIBA_PARK_CANOPY.x + side * (ODAIBA_PARK_CANOPY.width / 2 - ODAIBA_PARK_CANOPY.postSize / 2),
        z,
        radius: ODAIBA_PARK_CANOPY.postSize,
      });
    }
  }
  for (const side of [-1, 1]) {
    obstacles.push({
      kind: 'circle',
      x: ODAIBA_PARK_GANTRY.x + side * (ODAIBA_PARK_GANTRY.span / 2),
      z: ODAIBA_PARK_GANTRY.z,
      radius: ODAIBA_PARK_GANTRY.legSize,
    });
  }
  // 分區④：AQUA CITY 二樓木甲板露台的圓柱橋墩（露台下方仍可穿越）。
  const terrace = ODAIBA_PARK_MALL_TERRACE;
  for (const x of [terrace.minX + 0.4, (terrace.minX + terrace.maxX) / 2, terrace.maxX - 0.4]) {
    for (const z of [terrace.minZ + 0.4, terrace.maxZ - 0.4]) {
      obstacles.push({ kind: 'circle', x, z, radius: terrace.pierRadius + 0.1 });
    }
  }
  // 分區②：管理事務所外梯與 2F 陽台的實體護欄（梯側、陽台正面與兩側）。
  for (const run of odaibaParkOfficeRailRuns()) {
    obstacles.push(...railCircles([run.from[0], run.from[1]], [run.to[0], run.to[1]], 0.13));
  }
  // 親水木棧道只封西端；靠海側由深棕金屬欄杆負責，陸側整段敞開銜接海濱大道。
  obstacles.push(...railCircles([deck.minX, deck.minZ], [deck.minX, deck.maxZ]));
  // 碼頭棧橋的三面護欄（東側靠船面留出登船口缺口）與雨棚立柱
  for (const rail of odaibaParkPierRailRuns()) {
    obstacles.push(...railCircles([rail.from[0], rail.from[1]], [rail.to[0], rail.to[1]]));
  }
  for (const post of odaibaParkPierCanopyPosts()) {
    obstacles.push({ kind: 'circle', x: post.x, z: post.z, radius: ODAIBA_PARK_PIER_CANOPY.postSize });
  }
  // Sky Walk 全線（露台、主橋段、西端石階／緩坡與東段下橋石階）兩側護欄：
  // 每一段扶手都鋪上連續碰撞圓，玩家不可能穿過任何一段金屬欄杆。
  for (const run of skywalkRailingRuns()) {
    obstacles.push(...railCircles([run.from[0], run.from[1]], [run.to[0], run.to[1]], 0.12));
  }
  const bridgeDx = bridge.to[0] - bridge.from[0];
  const bridgeDz = bridge.to[1] - bridge.from[1];
  const bridgeLen = Math.hypot(bridgeDx, bridgeDz);
  const nx = (bridgeDz / bridgeLen) * (bridge.width / 2);
  const nz = (-bridgeDx / bridgeLen) * (bridge.width / 2);
  obstacles.push(...railCircles([bridge.from[0] + nx, bridge.from[1] + nz], [bridge.to[0] + nx, bridge.to[1] + nz], 0.14));
  obstacles.push(...railCircles([bridge.from[0] - nx, bridge.from[1] - nz], [bridge.to[0] - nx, bridge.to[1] - nz], 0.14));
  // 台場公園砲台半島後緣與外海側的石砌胸牆：玩家最遠只能走到砲台區，
  // 唯一的豁口正對石階軸線（陸橋 → 石階 → 砲台高台）。
  for (const wall of fortParapetColliders()) {
    obstacles.push({ kind: 'circle', x: wall.x, z: wall.z, radius: wall.radius });
  }
  return obstacles;
}

/** 把座標推出所有碰撞箱；撞到海面就退回上一個安全位置。 */
export function resolveOdaibaParkPosition(
  x: number,
  z: number,
  previous?: readonly [number, number],
  footY?: number,
): readonly [number, number] {
  const radius = ODAIBA_PARK_PLAYER_RADIUS;
  let px = Math.min(ODAIBA_PARK_BOUNDS.maxX, Math.max(ODAIBA_PARK_BOUNDS.minX, x));
  let pz = Math.min(ODAIBA_PARK_BOUNDS.maxZ, Math.max(ODAIBA_PARK_BOUNDS.minZ, z));
  for (let pass = 0; pass < 2; pass += 1) {
    for (const obstacle of odaibaParkObstacles()) {
      if (obstacle.kind === 'circle') {
        const dx = px - obstacle.x;
        const dz = pz - obstacle.z;
        const distance = Math.hypot(dx, dz);
        const minimum = obstacle.radius + radius;
        if (distance < minimum) {
          if (distance < 1e-5) { px = obstacle.x + minimum; } else {
            px = obstacle.x + (dx / distance) * minimum;
            pz = obstacle.z + (dz / distance) * minimum;
          }
        }
        continue;
      }
      const minX = obstacle.minX - radius;
      const maxX = obstacle.maxX + radius;
      const minZ = obstacle.minZ - radius;
      const maxZ = obstacle.maxZ + radius;
      if (px <= minX || px >= maxX || pz <= minZ || pz >= maxZ) continue;
      const left = px - minX;
      const right = maxX - px;
      const back = pz - minZ;
      const front = maxZ - pz;
      const shortest = Math.min(left, right, back, front);
      if (shortest === left) px = minX;
      else if (shortest === right) px = maxX;
      else if (shortest === back) pz = minZ;
      else pz = maxZ;
    }
  }
  if (previous) {
    // 高架木棧橋的欄杆／橋板側緣：一步高低差超過門檻就退回上一個安全位置
    // （走不上半空中的橋面，也不會從橋邊掉到下層甲板）。
    const fromY = footY ?? getOdaibaParkTerrainHeight(previous[0], previous[1]);
    const toY = getOdaibaParkTerrainHeight(px, pz, fromY);
    if (Math.abs(toY - fromY) > ODAIBA_PARK_STEP_LIMIT) {
      if (Math.hypot(previous[0] - px, previous[1] - pz) > 1e-4) return previous;
    }
  }
  if (isOdaibaParkWater(px, pz)) {
    if (previous) return previous;
    return [px, odaibaParkShoreZ(px) + ODAIBA_PARK_WATER_MARGIN + 0.05] as const;
  }
  return [px, pz] as const;
}

/** 高架木棧橋的護欄碰撞（僅供測試核對欄杆位置；實際走面由高度差門檻把關）。 */
export function odaibaParkSkywalkRailY() {
  return ODAIBA_PARK_SKYWALK.deckY;
}

/** 玩家進入沙盒的落點（已套用碰撞，落在木棧道甲板上）。 */
export function odaibaParkSpawnPoint(): readonly [number, number] {
  return resolveOdaibaParkPosition(ODAIBA_PARK_SPAWN[0], ODAIBA_PARK_SPAWN[1]);
}
