/**
 * 古剎「下一步 →」沿參道自動走位的純數學（不含 three／React）。
 *
 * 舊版步行控制器在每一幀只往「下一個轉角」走一小段，遇到轉角、被石階護欄
 * 擋一下或轉角清單用完就停下來，玩家得連按兩三次「下一步 →」才到得了下一站。
 * 這裡把整段走位抽成一個純函式：只要目標還沒進入 `TEMPLE_ARRIVE_DISTANCE`
 * 就會一直往定點移動（路徑點用完就回報 `needsReplan`，由呼叫端重算參道路徑），
 * 中途沒有任何時間或步數上限，真正站進定點才回報 `arrived`。
 *
 * 3D 步行控制器與守門測試共用這一份邏輯，兩邊不會各寫一套。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  templeIslandHeightAt,
  templeIslandWalkable,
  templeStepAllowed,
} from './templeIslandWalk';
import { templeApproachRoute } from './templeWalkRoute';

/** 抵達定點的判定距離（公尺）：走進這個圈才算真正站定。 */
export const TEMPLE_ARRIVE_DISTANCE = 0.25;

/** 轉角節點的通過距離（公尺）。 */
export const TEMPLE_WAYPOINT_DISTANCE = 0.12;

/** 自動走位速度（公尺／秒）。 */
export const TEMPLE_AUTO_WALK_SPEED = 6.2;

/**
 * 單幀最多前進的距離（公尺）。
 *
 * 低幀率（背景分頁、內顯、手機過熱）時 `delta` 會突然變大，若照速度換算
 * 一步就會跨過定點，角色便在定點兩側來回彈跳、永遠判定不到抵達。
 * 上限比定點半徑大一點點，配合「不越過轉角」的位移，走位一定收斂。
 */
export const TEMPLE_MAX_STEP = 0.35;

export interface TempleWalkPose {
  x: number;
  z: number;
}

export interface TempleAutoWalkState {
  x: number;
  z: number;
  /** 這趟走位的目的地（該站感應圈落點）。 */
  targetX: number;
  targetZ: number;
  /** 還沒通過的參道轉角（最後一個點就是目的地）。 */
  waypoints: readonly TempleWalkPose[];
}

export interface TempleAutoWalkResult {
  x: number;
  z: number;
  waypoints: TempleWalkPose[];
  /** 真的走進定點半徑才算抵達。 */
  arrived: boolean;
  /** 這一幀有沒有往前移動（false 代表被建築或護欄擋住）。 */
  moved: boolean;
  /** 路徑點用完但還沒抵達：呼叫端要用目前位置重算參道路徑。 */
  needsReplan: boolean;
  /** 角色面向（弧度，`atan2(dx, dz)`）。 */
  heading: number;
}

/** 起點到定點的參道路徑（會繞過常香爐、鐘樓石階與大本堂基壇）。 */
export function templeAutoWalkRoute(from: TempleWalkPose, to: TempleWalkPose): TempleWalkPose[] {
  return templeApproachRoute(from, to).points.map((point) => ({ x: point.x, z: point.z }));
}

/** 一步位移：先看終點是否可站立，被擋住就沿單軸滑動或沿切線滑開，絕不穿牆。 */
function slide(
  x: number,
  z: number,
  moveX: number,
  moveZ: number,
  stepLength: number,
  aimX: number,
  aimZ: number,
): { x: number; z: number; steered: boolean } | null {
  const fromY = templeIslandHeightAt(x, z);
  const canStand = (nextX: number, nextZ: number) => (
    templeIslandWalkable(nextX, nextZ)
    && templeStepAllowed(fromY, templeIslandHeightAt(nextX, nextZ))
  );
  const minProgress = stepLength * 0.35;
  const nextX = x + moveX * stepLength;
  const nextZ = z + moveZ * stepLength;
  const tangent = [1, -1]
    .map((side) => ({
      x: x + -moveZ * side * stepLength,
      z: z + moveX * side * stepLength,
      steered: true,
    }))
    .sort((a, b) => Math.hypot(a.x - aimX, a.z - aimZ) - Math.hypot(b.x - aimX, b.z - aimZ));
  const moves = [
    { x: nextX, z: nextZ, steered: false },
    { x, z: nextZ, steered: false },
    { x: nextX, z, steered: false },
    ...tangent,
  ];
  for (const move of moves) {
    // 貼著量體邊緣時只剩「幾乎沒動」的滑動可用，這種情況要改走切線才走得開。
    if (Math.hypot(move.x - x, move.z - z) < minProgress) continue;
    if (canStand(move.x, move.z)) return move;
  }
  return null;
}

/**
 * 沿參道走一步。
 *
 * 回傳的 `arrived` 只有在角色真的站進目的地半徑 `TEMPLE_ARRIVE_DISTANCE` 時
 * 才會是 true；`waypoints` 用完時改回報 `needsReplan`，呼叫端重算一次路徑
 * 就會繼續前進，因此按一次「下一步 →」一定走得到定點。
 */
export function templeAutoWalkStep(
  state: TempleAutoWalkState,
  delta: number,
  speed = TEMPLE_AUTO_WALK_SPEED,
): TempleAutoWalkResult {
  const headingToTarget = Math.atan2(state.targetX - state.x, state.targetZ - state.z) || Math.PI / 2;
  const remaining = Math.hypot(state.targetX - state.x, state.targetZ - state.z);
  if (remaining <= TEMPLE_ARRIVE_DISTANCE) {
    return {
      x: state.x,
      z: state.z,
      waypoints: [],
      arrived: true,
      moved: false,
      needsReplan: false,
      heading: headingToTarget,
    };
  }

  let index = 0;
  // 最後一個點就是目的地：永遠保留，讓角色能真的走進定點半徑才停下。
  while (index < state.waypoints.length - 1) {
    const waypoint = state.waypoints[index];
    if (Math.hypot(waypoint.x - state.x, waypoint.z - state.z) > TEMPLE_WAYPOINT_DISTANCE) break;
    index += 1;
  }
  const waypoints = state.waypoints.slice(index);

  if (waypoints.length === 0) {
    return {
      x: state.x,
      z: state.z,
      waypoints,
      arrived: false,
      moved: false,
      needsReplan: true,
      heading: headingToTarget,
    };
  }

  const waypoint = waypoints[0];
  const deltaX = waypoint.x - state.x;
  const deltaZ = waypoint.z - state.z;
  const distance = Math.max(0.0001, Math.hypot(deltaX, deltaZ));
  // 一步不會越過轉角（也不會因為低幀率跨過定點），角色因此不會在定點兩側彈跳。
  const stepLength = Math.min(speed * delta, distance, TEMPLE_MAX_STEP);
  const next = slide(state.x, state.z, deltaX / distance, deltaZ / distance, stepLength, waypoint.x, waypoint.z);
  const heading = Math.atan2(deltaX / distance, deltaZ / distance);

  if (!next) {
    return {
      x: state.x,
      z: state.z,
      waypoints,
      arrived: false,
      moved: false,
      needsReplan: true,
      heading,
    };
  }
  return {
    x: next.x,
    z: next.z,
    waypoints,
    arrived: false,
    moved: true,
    needsReplan: next.steered,
    heading,
  };
}
