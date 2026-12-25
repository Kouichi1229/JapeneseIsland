/**
 * 戀愛心動島的地形高度與邊界規則（純幾何，不引入 React／three.js）。
 *
 * `components/world/love/loveLayout.ts` 把這裡的函式組裝進 `getLoveGroundHeight`
 * 與 `isLoveBlocked`，因此木棧道甲板、山壁、舞台側木階梯與神社後方草坪
 * 都能被 `src/tests/` 的單元測試直接驗證。
 */
import {
  LOVE_BEACH_SHORELINE_X,
  LOVE_BOARDWALK_SURFACE_Y,
  LOVE_COAST,
  LOVE_HIGHLAND,
  LOVE_HIGHLAND_WALL_THICKNESS,
  LOVE_SAND_SURFACE_Y,
  LOVE_SHRINE_LAWN,
  LOVE_STAGE_STAIR,
  LOVE_STAIR,
} from '../../../data/love/island';

function insideRect(x: number, z: number, minX: number, maxX: number, minZ: number, maxZ: number) {
  return x >= minX && x <= maxX && z >= minZ && z <= maxZ;
}

/**
 * 海岸木棧道甲板：回傳木板可站立頂面高度，否則 null。
 * 邊界與 LoveTerrain 的甲板 box（中心 x=-37、寬 6.2）完全一致，
 * 玩家與寵物走在木棧道上雙腳會踩在木板上，不會陷進甲板裡。
 */
export function loveBoardwalkHeight(x: number, z: number): number | null {
  if (z < LOVE_COAST.minZ || z > LOVE_COAST.maxZ) return null;
  if (x < LOVE_COAST.boardwalkOuterX || x > LOVE_COAST.boardwalkInnerX) return null;
  return LOVE_BOARDWALK_SURFACE_Y;
}

/** 左翼沙灘海岸線以西是海域，禁止角色走出沙灘穿模入海。 */
export function isLoveBeachBlocked(x: number): boolean {
  return x < LOVE_BEACH_SHORELINE_X;
}

/**
 * 左翼沙灘平面：回傳可站立的沙面高度，否則 null。
 * 邊界與 LoveTerrain 的沙灘 mesh（中心 x=-46、寬 40、深 46）一致，
 * 高度直接沿用 `LOVE_SAND_SURFACE_Y`，確保視覺沙面與碰撞高度是同一個值。
 */
export function loveSandHeight(x: number, z: number): number | null {
  if (z < LOVE_COAST.minZ || z > LOVE_COAST.maxZ) return null;
  if (x >= LOVE_COAST.boardwalkOuterX) return null;
  return LOVE_SAND_SURFACE_Y;
}

/** 星光舞台後方海灣：舞台鋪面以外是海水，避免從長椅縫隙走進海裡。 */
const LOVE_BAY_EDGE_Z = -41.7;

export function isLoveBayBlocked(x: number, z: number): boolean {
  return z < LOVE_BAY_EDGE_Z && x > LOVE_HIGHLAND.maxX;
}

/**
 * 星光舞台旁的木質登山小階梯：從舞台鋪面 0.5m 線性爬升到高地 6.0m，
 * 頂端 landing 區段維持高地高度，讓玩家能無縫走上神社草皮。
 */
export function loveStageStairHeight(x: number, z: number): number | null {
  if (x < LOVE_STAGE_STAIR.minX || x > LOVE_STAGE_STAIR.maxX) return null;
  if (z >= LOVE_STAGE_STAIR.landingMinZ && z <= LOVE_STAGE_STAIR.landingMaxZ) return LOVE_STAGE_STAIR.topY;
  if (z < LOVE_STAGE_STAIR.topZ || z > LOVE_STAGE_STAIR.bottomZ) return null;
  const ratio = (LOVE_STAGE_STAIR.bottomZ - z) / (LOVE_STAGE_STAIR.bottomZ - LOVE_STAGE_STAIR.topZ);
  return LOVE_STAGE_STAIR.bottomY + ratio * (LOVE_STAGE_STAIR.topY - LOVE_STAGE_STAIR.bottomY);
}

/** 木階梯是否落在可通行的走道內（含頂端平台）。 */
export function isInsideLoveStageStair(x: number, z: number): boolean {
  return loveStageStairHeight(x, z) !== null;
}

/**
 * 高地外圈山壁碰撞：中央石階與東南側木階梯是唯一開口，
 * 其餘外圈 1.2m 帶狀區域一律阻擋，玩家無法直接穿進綠色山丘內部再瞬間彈上高台。
 */
export function isLoveHighlandWallBlocked(x: number, z: number): boolean {
  // 高地北側後山也是實體山壁，禁止從外圍繞進山丘內部。
  if (z < LOVE_HIGHLAND.minZ && Math.abs(x) <= LOVE_HIGHLAND.maxX + 0.6) return true;
  if (!insideRect(x, z, LOVE_HIGHLAND.minX, LOVE_HIGHLAND.maxX, LOVE_HIGHLAND.minZ, LOVE_HIGHLAND.maxZ)) return false;
  const onMainStair = Math.abs(x) <= LOVE_STAIR.halfWidth + 0.1 && z >= LOVE_STAIR.endZ;
  if (onMainStair) return false;
  const onStageStairLanding = z >= LOVE_STAGE_STAIR.landingMinZ
    && z <= LOVE_STAGE_STAIR.landingMaxZ
    && x >= LOVE_STAGE_STAIR.minX - 1.8;
  if (onStageStairLanding) return false;
  const band = LOVE_HIGHLAND_WALL_THICKNESS;
  return x < LOVE_HIGHLAND.minX + band
    || x > LOVE_HIGHLAND.maxX - band
    || z < LOVE_HIGHLAND.minZ + band
    || z > LOVE_HIGHLAND.maxZ - band;
}

/** 紅結神社拜殿後方草坪：貼地高度與高地草皮一致，避免角色陷進草坡或懸空。 */
export function loveShrineLawnHeight(x: number, z: number): number | null {
  if (!insideRect(x, z, LOVE_SHRINE_LAWN.minX, LOVE_SHRINE_LAWN.maxX, LOVE_SHRINE_LAWN.minZ, LOVE_SHRINE_LAWN.maxZ)) {
    return null;
  }
  return LOVE_SHRINE_LAWN.y;
}
