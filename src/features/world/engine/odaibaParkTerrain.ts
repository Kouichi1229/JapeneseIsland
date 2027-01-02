/**
 * 御台場海濱公園＆台場公園沙盒的地形高度與碰撞（純數學，禁 three／React）。
 *
 * 所有玩家走得到的水平面（木棧道、碼頭棧橋、斜坡、弧形沙灘、連接陸橋、
 * 石垣平台與石階）都在 `getTerrainHeight` 註冊，幾何與行走高度讀同一份尺寸表，
 * 因此角色踩在木板上不會陷地、走上高台也不會穿牆。
 */
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BENCH,
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_BOUNDS,
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_GUIDE_SIGN,
  ODAIBA_PARK_LAMPS,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_REEF,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SIGN,
  ODAIBA_PARK_SPAWN,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_WAITING_ROOM,
} from '../../../data/world/odaibaParkLayout';

/** 玩家碰撞半徑（與觀光場景的 `ACTOR_RADIUS` 相同）。 */
export const ODAIBA_PARK_PLAYER_RADIUS = 0.28;
/** 岸線往陸側的安全內縮：玩家不會一腳踩進海裡。 */
export const ODAIBA_PARK_WATER_MARGIN = 0.3;

export type ParkRect = { minX: number; maxX: number; minZ: number; maxZ: number };
export type ParkObstacle =
  | { kind: 'circle'; x: number; z: number; radius: number }
  | ({ kind: 'rect' } & ParkRect);

const inRect = (rect: ParkRect, x: number, z: number) =>
  x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;

/** 弧形沙灘的岸線：中央往陸側內凹，兩端回到直線岸壁。 */
export function odaibaParkShoreZ(x: number): number {
  const beach = ODAIBA_PARK_BEACH;
  if (x <= beach.minX || x >= beach.maxX) return ODAIBA_PARK_SHORE_Z;
  const t = (x - beach.minX) / (beach.maxX - beach.minX);
  const wave = Math.sin(Math.PI * t);
  return ODAIBA_PARK_SHORE_Z + beach.inset * wave * wave;
}

/**
 * 六角星形半島的軸向半徑：三組邊法線的最大投影再換算回外接圓尺度，
 * 與 `CylinderGeometry`（6 段）產生的六角稜柱完全吻合，土壘草坡不會高低差。
 */
export function odaibaParkHexRadius(x: number, z: number): number {
  const fort = ODAIBA_PARK_FORT;
  const dx = x - fort.center[0];
  const dz = z - fort.center[1];
  let reach = 0;
  for (let axis = 0; axis < 3; axis += 1) {
    const angle = fort.rotation + Math.PI / 6 + (axis * Math.PI) / 3;
    reach = Math.max(reach, Math.abs(dx * Math.cos(angle) + dz * Math.sin(angle)));
  }
  return reach / Math.cos(Math.PI / 6);
}

/** 石階方向：從半島中心指向連接陸橋的落點（正南偏西）。 */
export function odaibaParkFortStairAxis(): readonly [number, number] {
  const fort = ODAIBA_PARK_FORT;
  const dx = ODAIBA_PARK_BRIDGE.to[0] - fort.center[0];
  const dz = ODAIBA_PARK_BRIDGE.to[1] - fort.center[1];
  const length = Math.hypot(dx, dz);
  return [dx / length, dz / length] as const;
}

/** 分區③：弧形沙灘與上岸斜坡（回傳 null 代表不在沙灘範圍）。 */
export function odaibaParkBeachHeight(x: number, z: number): number | null {
  const beach = ODAIBA_PARK_BEACH;
  if (x < beach.minX || x > beach.maxX) return null;
  const shore = odaibaParkShoreZ(x);
  if (z < shore) return null;
  if (z <= shore + beach.width) return ODAIBA_PARK_SURFACE.beach;
  if (z <= shore + beach.width + beach.rampWidth) {
    const t = (z - shore - beach.width) / beach.rampWidth;
    return ODAIBA_PARK_SURFACE.beach + (ODAIBA_PARK_SURFACE.ground - ODAIBA_PARK_SURFACE.beach) * t;
  }
  return null;
}

/** 分區④：六角半島（石垣平台、草坡土壘、石階、高台）；不在半島上回傳 null。 */
export function odaibaParkFortHeight(x: number, z: number): number | null {
  const fort = ODAIBA_PARK_FORT;
  const radius = odaibaParkHexRadius(x, z);
  if (radius > fort.wallRadius) return null;
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const along = (x - fort.center[0]) * axisX + (z - fort.center[1]) * axisZ;
  const across = Math.abs((x - fort.center[0]) * axisZ - (z - fort.center[1]) * axisX);
  if (across <= fort.stair.width / 2 && along >= fort.plateauRadius && along <= fort.terraceRadius) {
    // 石階是「鋪在草坡上」的實心石板：每階頂面比草坡再高 0.02，玩家踩在石板上不會陷進草裡。
    const run = (fort.terraceRadius - fort.plateauRadius) / fort.stair.steps;
    const step = Math.min(fort.stair.steps - 1, Math.max(0, Math.floor((along - fort.plateauRadius) / run)));
    const innerRadius = fort.plateauRadius + (step + 1) * run;
    const slope = ODAIBA_PARK_SURFACE.terrace
      + (ODAIBA_PARK_SURFACE.plateau - ODAIBA_PARK_SURFACE.terrace)
      * ((fort.terraceRadius - innerRadius) / (fort.terraceRadius - fort.plateauRadius));
    return slope + 0.02;
  }
  if (radius <= fort.plateauRadius) return ODAIBA_PARK_SURFACE.plateau;
  if (radius <= fort.terraceRadius) {
    const t = (fort.terraceRadius - radius) / (fort.terraceRadius - fort.plateauRadius);
    return ODAIBA_PARK_SURFACE.terrace + (ODAIBA_PARK_SURFACE.plateau - ODAIBA_PARK_SURFACE.terrace) * t;
  }
  return ODAIBA_PARK_SURFACE.terrace;
}

/** 分區④：跨海陸橋的走面（從海堤步道爬升到石垣平台）。 */
export function odaibaParkBridgeHeight(x: number, z: number): number | null {
  const bridge = ODAIBA_PARK_BRIDGE;
  const dx = bridge.to[0] - bridge.from[0];
  const dz = bridge.to[1] - bridge.from[1];
  const length = Math.hypot(dx, dz);
  const unitX = dx / length;
  const unitZ = dz / length;
  const px = x - bridge.from[0];
  const pz = z - bridge.from[1];
  const along = px * unitX + pz * unitZ;
  const across = Math.abs(px * unitZ - pz * unitX);
  if (across > bridge.width / 2 || along < 0 || along > length) return null;
  const t = along / length;
  return ODAIBA_PARK_SURFACE.ground
    + (ODAIBA_PARK_SURFACE.terrace - ODAIBA_PARK_SURFACE.ground) * t;
}

/**
 * 沙盒地表高度：木棧道、碼頭棧橋、弧形沙灘、陸橋、台場公園高台全部註冊。
 * 由高而低依序判定，最高處優先，避免高台被下方的沙灘高度蓋掉。
 */
export function getOdaibaParkTerrainHeight(x: number, z: number): number {
  const fort = odaibaParkFortHeight(x, z);
  if (fort !== null) return fort;
  const bridge = odaibaParkBridgeHeight(x, z);
  if (bridge !== null) return bridge;

  const pier = ODAIBA_PARK_PIER;
  if (inRect({ minX: pier.minX, maxX: pier.maxX, minZ: pier.minZ, maxZ: pier.maxZ }, x, z)) {
    return ODAIBA_PARK_SURFACE.pier;
  }
  if (inRect(pier.ramp, x, z)) {
    const t = (pier.ramp.maxZ - z) / (pier.ramp.maxZ - pier.ramp.minZ);
    return ODAIBA_PARK_SURFACE.ground
      + (ODAIBA_PARK_SURFACE.pier - ODAIBA_PARK_SURFACE.ground) * Math.min(1, Math.max(0, t));
  }

  const deck = ODAIBA_PARK_DECK;
  if (inRect(deck, x, z)) return ODAIBA_PARK_SURFACE.deck;
  if (x >= deck.maxX && x <= deck.rampMaxX && z >= deck.minZ && z <= deck.maxZ) {
    const t = (deck.rampMaxX - x) / (deck.rampMaxX - deck.maxX);
    return ODAIBA_PARK_SURFACE.ground
      + (ODAIBA_PARK_SURFACE.deck - ODAIBA_PARK_SURFACE.ground) * Math.min(1, Math.max(0, t));
  }

  const beach = odaibaParkBeachHeight(x, z);
  if (beach !== null) return beach;
  return ODAIBA_PARK_SURFACE.ground;
}

/** 施工單指定的查詢名稱：所有可行走面都註冊在這個函式裡。 */
export { getOdaibaParkTerrainHeight as getTerrainHeight };

/** 這個座標是不是海面（陸地、棧橋、陸橋、半島以外的低處）。 */
export function isOdaibaParkWater(x: number, z: number): boolean {
  if (z >= odaibaParkShoreZ(x) + ODAIBA_PARK_WATER_MARGIN) return false;
  const deck = ODAIBA_PARK_DECK;
  if (inRect(deck, x, z)) return false;
  const pier = ODAIBA_PARK_PIER;
  if (inRect(pier, x, z) || inRect(pier.ramp, x, z)) return false;
  if (odaibaParkBridgeHeight(x, z) !== null) return false;
  if (odaibaParkHexRadius(x, z) <= ODAIBA_PARK_FORT.wallRadius) return false;
  return true;
}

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

/** 沙盒全部實體碰撞：建築、石座、長椅、礁岩、船、遺跡與所有護欄（靜態，只建一次）。 */
let cachedObstacles: ParkObstacle[] | null = null;

export function odaibaParkObstacles(): ParkObstacle[] {
  cachedObstacles ??= buildOdaibaParkObstacles();
  return cachedObstacles;
}

function buildOdaibaParkObstacles(): ParkObstacle[] {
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
    // 分區③：艇庫、Marine House、沙灘木牌
    footprint(ODAIBA_PARK_BOARD_SHED),
    footprint(ODAIBA_PARK_MARINE_HOUSE),
    // 分區④：四大史跡的實體基座
    footprint(ODAIBA_PARK_RELICS.cannon),
    footprint(ODAIBA_PARK_RELICS.magazine),
    footprint(ODAIBA_PARK_RELICS.jinya),
    footprint(ODAIBA_PARK_RELICS.kamado),
  ];
  for (const [x, z] of ODAIBA_PARK_LAMPS) obstacles.push({ kind: 'circle', x, z, radius: 0.16 });
  for (const [x, z, radius] of ODAIBA_PARK_REEF) obstacles.push({ kind: 'circle', x, z, radius: radius * 0.8 });
  for (const post of [ODAIBA_PARK_SIGN, ODAIBA_PARK_GUIDE_SIGN, ODAIBA_PARK_BEACH_SIGN]) {
    for (const side of [-1, 1]) {
      obstacles.push({
        kind: 'circle',
        x: post.x + Math.cos(post.yaw) * (side * post.postSpan) / 2,
        z: post.z - Math.sin(post.yaw) * (side * post.postSpan) / 2,
        radius: post.postSize * 1.2,
      });
    }
  }
  // 木棧道三面護欄（東側整段是下坡道，留空給玩家走進廣場）
  obstacles.push(...railCircles([deck.minX, deck.minZ], [deck.minX, deck.maxZ]));
  obstacles.push(...railCircles([deck.minX, deck.maxZ], [deck.rampMaxX, deck.maxZ]));
  obstacles.push(...railCircles([deck.minX, deck.minZ], [deck.rampMaxX, deck.minZ]));
  // 碼頭棧橋與陸橋兩側護欄
  obstacles.push(...railCircles([pier.minX, pier.minZ], [pier.minX, pier.maxZ]));
  obstacles.push(...railCircles([pier.maxX, pier.minZ], [pier.maxX, pier.maxZ]));
  obstacles.push(...railCircles([pier.minX, pier.minZ], [pier.maxX, pier.minZ]));
  const bridgeDx = bridge.to[0] - bridge.from[0];
  const bridgeDz = bridge.to[1] - bridge.from[1];
  const bridgeLen = Math.hypot(bridgeDx, bridgeDz);
  const nx = (bridgeDz / bridgeLen) * (bridge.width / 2);
  const nz = (-bridgeDx / bridgeLen) * (bridge.width / 2);
  obstacles.push(...railCircles([bridge.from[0] + nx, bridge.from[1] + nz], [bridge.to[0] + nx, bridge.to[1] + nz], 0.14));
  obstacles.push(...railCircles([bridge.from[0] - nx, bridge.from[1] - nz], [bridge.to[0] - nx, bridge.to[1] - nz], 0.14));
  return obstacles;
}

/** 把座標推出所有碰撞箱；撞到海面就退回上一個安全位置。 */
export function resolveOdaibaParkPosition(
  x: number,
  z: number,
  previous?: readonly [number, number],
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
  if (isOdaibaParkWater(px, pz)) {
    if (previous) return previous;
    return [px, odaibaParkShoreZ(px) + ODAIBA_PARK_WATER_MARGIN + 0.05] as const;
  }
  return [px, pz] as const;
}

/** 玩家進入沙盒的落點（已套用碰撞，落在木棧道甲板上）。 */
export function odaibaParkSpawnPoint(): readonly [number, number] {
  return resolveOdaibaParkPosition(ODAIBA_PARK_SPAWN[0], ODAIBA_PARK_SPAWN[1]);
}

/** 四大分區識別碼（HUD 提示與守門測試共用）。 */
export type OdaibaParkDistrict = 'west' | 'pier' | 'beach' | 'fort';

/** 目前所在分區（HUD 提示用）。 */
export function odaibaParkDistrictAt(x: number, z: number): OdaibaParkDistrict {
  if (odaibaParkHexRadius(x, z) <= ODAIBA_PARK_FORT.wallRadius + 0.6) return 'fort';
  const pier = ODAIBA_PARK_PIER;
  if (inRect(pier, x, z) || inRect(pier.ramp, x, z)) return 'pier';
  if (x <= ODAIBA_PARK_DECK.rampMaxX) return 'west';
  if (x >= ODAIBA_PARK_BEACH.minX) return 'beach';
  return 'pier';
}
