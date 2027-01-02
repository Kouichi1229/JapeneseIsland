/**
 * 御台場海濱公園＆台場公園沙盒的地形高度與水陸判定（純數學，禁 three／React）。
 *
 * 所有玩家走得到的水平面（木棧道、碼頭棧橋、斜坡、弧形沙灘、連接陸橋、
 * 石垣平台與連續石階）都在 `getTerrainHeight` 註冊，幾何與行走高度讀同一份尺寸表，
 * 因此角色踩在木板上不會陷地、走上高台也不會穿牆。
 * 建築與護欄的碰撞包圍盒另放在 `odaibaParkCollision`，本檔只負責高度與水陸。
 */
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PLAZA,
  ODAIBA_PARK_PROMENADE,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { getOdaibaSkywalkAccessHeight, getOdaibaSkywalkDeckHeight } from './odaibaParkSkywalkPlan';

/** 玩家碰撞半徑（與觀光場景的 `ACTOR_RADIUS` 相同）。 */
export const ODAIBA_PARK_PLAYER_RADIUS = 0.28;
/** 岸線往陸側的安全內縮：玩家可以踩到淺水邊緣，但不會一腳走進海裡。 */
export const ODAIBA_PARK_WATER_MARGIN = 0.35;

export type ParkRect = { minX: number; maxX: number; minZ: number; maxZ: number };

export const parkInRect = (rect: ParkRect, x: number, z: number) =>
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

/** 石階方向：從半島中心指向連接陸橋的落點。 */
export function odaibaParkFortStairAxis(): readonly [number, number] {
  const fort = ODAIBA_PARK_FORT;
  const dx = ODAIBA_PARK_BRIDGE.to[0] - fort.center[0];
  const dz = ODAIBA_PARK_BRIDGE.to[1] - fort.center[1];
  const length = Math.hypot(dx, dz);
  return [dx / length, dz / length] as const;
}

/**
 * 分區③：整片弧形金沙灘都是可行走面（回傳 null 代表不在沙灘範圍）。
 * 沙面由陸側 Y=0 平緩微降到水際線 Y=-0.04，沒有生硬的水泥斷層或懸空斜板。
 */
export function odaibaParkBeachHeight(x: number, z: number): number | null {
  const beach = ODAIBA_PARK_BEACH;
  if (x < beach.minX || x > beach.maxX) return null;
  const shore = odaibaParkShoreZ(x);
  if (z < shore || z > shore + beach.width) return null;
  const t = (z - shore) / beach.width;
  return ODAIBA_PARK_SURFACE.beach + (ODAIBA_PARK_SURFACE.ground - ODAIBA_PARK_SURFACE.beach) * t;
}

/** 分區⑤：六角半島（石垣平台、草坡土壘、石階、高台）；不在半島上回傳 null。 */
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

/** 分區⑤：跨海陸橋的走面（從海堤步道爬升到石垣平台）。 */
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

/** 玩家離上層橋面多近才算「站在橋上」；低於這個高度就從橋下穿過去。 */
export const ODAIBA_PARK_UNDERPASS_CLEARANCE = 0.45;

/**
 * 沙盒地表高度：木棧道、碼頭棧橋、弧形沙灘、陸橋、台場公園高台全部註冊。
 * 由高而低依序判定，最高處優先，避免高台被下方的沙灘高度蓋掉。
 *
 * `currentY` 是玩家目前雙腳高度：低於上層橋面時會忽略橋面、從橋下穿過；
 * 站在橋上時則回傳橋面高度，因此上層 Sky Walk 不會把整座公園切成兩半。
 */
export function getOdaibaParkTerrainHeight(x: number, z: number, currentY?: number): number {
  const upperDeck = getOdaibaSkywalkDeckHeight(x, z);
  if (upperDeck !== null && (currentY === undefined || currentY >= upperDeck - ODAIBA_PARK_UNDERPASS_CLEARANCE)) return upperDeck;
  const access = getOdaibaSkywalkAccessHeight(x, z);
  // 石階／緩坡只從「低處往上」或「高處往下」銜接；從側面鑽進階梯下方時不憑空站上斜坡。
  if (access !== null && (currentY === undefined || access <= currentY + ODAIBA_PARK_UNDERPASS_CLEARANCE)) return access;
  const fort = odaibaParkFortHeight(x, z);
  if (fort !== null) return fort;
  const bridge = odaibaParkBridgeHeight(x, z);
  if (bridge !== null) return bridge;

  const pier = ODAIBA_PARK_PIER;
  if (parkInRect(pier, x, z)) return ODAIBA_PARK_SURFACE.pier;
  if (parkInRect(pier.ramp, x, z)) {
    const t = (pier.ramp.maxZ - z) / (pier.ramp.maxZ - pier.ramp.minZ);
    return ODAIBA_PARK_SURFACE.ground
      + (ODAIBA_PARK_SURFACE.pier - ODAIBA_PARK_SURFACE.ground) * Math.min(1, Math.max(0, t));
  }

  const deck = ODAIBA_PARK_DECK;
  if (parkInRect(deck, x, z)) return ODAIBA_PARK_SURFACE.deck;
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
  if (parkInRect(deck, x, z)) return false;
  const pier = ODAIBA_PARK_PIER;
  if (parkInRect(pier, x, z) || parkInRect(pier.ramp, x, z)) return false;
  if (odaibaParkBridgeHeight(x, z) !== null) return false;
  if (odaibaParkHexRadius(x, z) <= ODAIBA_PARK_FORT.wallRadius) return false;
  return true;
}

/** 五大分區識別碼（HUD 提示與守門測試共用）。 */
export type OdaibaParkDistrict = 'west' | 'pier' | 'beach' | 'south' | 'fort';

/** 目前所在分區（HUD 提示用）。 */
export function odaibaParkDistrictAt(x: number, z: number): OdaibaParkDistrict {
  if (odaibaParkHexRadius(x, z) <= ODAIBA_PARK_FORT.wallRadius + 0.6) return 'fort';
  const pier = ODAIBA_PARK_PIER;
  if (parkInRect(pier, x, z) || parkInRect(pier.ramp, x, z)) return 'pier';
  const plaza = ODAIBA_PARK_PLAZA;
  const inPlaza = x >= plaza.x - plaza.width / 2 && x <= plaza.x + plaza.width / 2
    && z >= plaza.z - plaza.depth / 2 && z <= plaza.z + plaza.depth / 2;
  if (z >= ODAIBA_PARK_PROMENADE.minZ || inPlaza) return 'south';
  if (x <= ODAIBA_PARK_DECK.rampMaxX) return 'west';
  if (x >= ODAIBA_PARK_BEACH.minX) return 'beach';
  return 'pier';
}
