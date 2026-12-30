/**
 * 登島漫遊（單島箱庭）的瀬長島白色露台欄杆碰撞（純計算）。
 *
 * 沙盒地圖的露台由高度差擋住側面；單島箱庭沒有逐階高度限制，
 * 因此改由石階兩側欄杆、平台女兒牆與後側欄杆圍出唯一入口，
 * 玩家只能從正面石階走上露台，不會從側面穿牆登頂。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  OKINAWA_WALK_TERRACE_ORIGIN,
  SENAGA_TERRACE,
  SENAGA_TERRACE_BACK_Z,
  SENAGA_TERRACE_STAIRS_DEPTH,
} from './okinawaWalkSurface';

export interface OkinawaWalkTerraceObstacle {
  x: number;
  z: number;
  radius: number;
}

/** 欄杆取樣間距與碰撞半徑（玩家半徑 0.32 另計）。 */
const SAMPLE_STEP = 0.35;
const RAIL_RADIUS = 0.16;

function railLine(fromX: number, fromZ: number, toX: number, toZ: number): OkinawaWalkTerraceObstacle[] {
  const length = Math.hypot(toX - fromX, toZ - fromZ);
  const count = Math.max(1, Math.ceil(length / SAMPLE_STEP));
  return Array.from({ length: count + 1 }, (_, index) => {
    const t = index / count;
    return {
      x: fromX + (toX - fromX) * t,
      z: fromZ + (toZ - fromZ) * t,
      radius: RAIL_RADIUS,
    };
  });
}

/** 露台本地座標（第一階前緣 z = 0，往 -z 逐階升高）轉島嶼本地座標。 */
function localToIsland(x: number, z: number): { x: number; z: number } {
  return { x: OKINAWA_WALK_TERRACE_ORIGIN.x + x, z: OKINAWA_WALK_TERRACE_ORIGIN.z + z };
}

const STAIR_RAIL_X = SENAGA_TERRACE.halfWidth - SENAGA_TERRACE.railThickness / 2 + 0.06;
const PLATFORM_RAIL_X = SENAGA_TERRACE.halfWidth - SENAGA_TERRACE.railThickness / 2;
const BACK_LOCAL_Z = SENAGA_TERRACE_BACK_Z - SENAGA_TERRACE.z;
const BACK_RAIL_Z = BACK_LOCAL_Z + SENAGA_TERRACE.railThickness / 2;

export const OKINAWA_WALK_TERRACE_RAIL_OBSTACLES: readonly OkinawaWalkTerraceObstacle[] = (() => {
  const obstacles: OkinawaWalkTerraceObstacle[] = [];
  for (const side of [-1, 1] as const) {
    const stairFrom = localToIsland(side * STAIR_RAIL_X, 0);
    const stairTo = localToIsland(side * STAIR_RAIL_X, -SENAGA_TERRACE_STAIRS_DEPTH);
    obstacles.push(...railLine(stairFrom.x, stairFrom.z, stairTo.x, stairTo.z));

    const platformFrom = localToIsland(side * PLATFORM_RAIL_X, -SENAGA_TERRACE_STAIRS_DEPTH);
    const platformTo = localToIsland(side * PLATFORM_RAIL_X, BACK_LOCAL_Z);
    obstacles.push(...railLine(platformFrom.x, platformFrom.z, platformTo.x, platformTo.z));
  }
  const backFrom = localToIsland(-SENAGA_TERRACE.halfWidth, BACK_RAIL_Z);
  const backTo = localToIsland(SENAGA_TERRACE.halfWidth, BACK_RAIL_Z);
  obstacles.push(...railLine(backFrom.x, backFrom.z, backTo.x, backTo.z));
  return obstacles;
})();
