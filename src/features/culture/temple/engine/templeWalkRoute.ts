/**
 * 古剎五步「沿參道自動走位」的純路徑計算。
 *
 * 「下一步 →」與右側動線快捷跳轉都會呼叫 `templeApproachRoute`：
 * 起點與目標之間如果被常香爐、大本堂基壇或石階護欄擋住，就經由
 * `data/culture/templeWalkNodes` 的轉角節點繞過去，玩家看到的是
 * 角色沿著石板參道走到下一站，而不是直線穿牆。
 *
 * 兩點之間是否可走，判定與 `useTempleWalker` 完全一致：
 * 1. `templeIslandWalkable`（島台內、不在建築或護欄裡）。
 * 2. `templeStepAllowed`（一步高低差不得超過 `TEMPLE_STEP_LIMIT`，
 *    所以鐘樓高台只能走正面石階）。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TEMPLE_WALK_NODES } from '../../../../data/culture/templeWalkNodes';
import {
  TEMPLE_STEP_LIMIT,
  templeIslandHeightAt,
  templeIslandWalkable,
} from './templeIslandWalk';

export interface TempleRoutePoint {
  x: number;
  z: number;
}

export interface TempleRoute {
  /** 不含起點、終點在最後的路徑節點。 */
  points: TempleRoutePoint[];
  /** 是否找到一條全程走得過去的路徑。 */
  ok: boolean;
}

/** 取樣間距：比角色一步位移還細，石階斜坡才不會被誤判成斷崖。 */
const SAMPLE_STEP = 0.12;

/** 兩點之間的直線是否全程走得過去（含高低差限制）。 */
export function templeRouteClear(from: TempleRoutePoint, to: TempleRoutePoint): boolean {
  const distance = Math.hypot(to.x - from.x, to.z - from.z);
  const samples = Math.max(1, Math.ceil(distance / SAMPLE_STEP));
  let previousY = templeIslandHeightAt(from.x, from.z);
  for (let index = 1; index <= samples; index += 1) {
    const t = index / samples;
    const x = from.x + (to.x - from.x) * t;
    const z = from.z + (to.z - from.z) * t;
    if (!templeIslandWalkable(x, z)) return false;
    const y = templeIslandHeightAt(x, z);
    if (Math.abs(y - previousY) > TEMPLE_STEP_LIMIT) return false;
    previousY = y;
  }
  return true;
}

interface RouteNode extends TempleRoutePoint {
  id: string;
}

function toNode(point: TempleRoutePoint, id: string): RouteNode {
  return { id, x: point.x, z: point.z };
}

/**
 * 找出「沿參道走到目標」的路徑。
 *
 * 直線走得過去就直接回傳終點；否則把轉角節點與起終點連成路網，
 * 以 Dijkstra 取最短（歐氏距離）的一條。找不到路徑時 `ok` 為 false，
 * 呼叫端可以退回直線走位。
 */
export function templeApproachRoute(from: TempleRoutePoint, to: TempleRoutePoint): TempleRoute {
  if (templeRouteClear(from, to)) return { points: [{ x: to.x, z: to.z }], ok: true };

  const nodes: RouteNode[] = [
    toNode(from, '__from'),
    toNode(to, '__to'),
    ...TEMPLE_WALK_NODES.map((node) => toNode(node, node.id)),
  ];
  const count = nodes.length;
  const cost = new Array<number>(count).fill(Number.POSITIVE_INFINITY);
  const previous = new Array<number>(count).fill(-1);
  const settled = new Array<boolean>(count).fill(false);
  cost[0] = 0;

  for (let iteration = 0; iteration < count; iteration += 1) {
    let current = -1;
    let best = Number.POSITIVE_INFINITY;
    for (let index = 0; index < count; index += 1) {
      if (settled[index] || cost[index] >= best) continue;
      current = index;
      best = cost[index];
    }
    if (current < 0) break;
    settled[current] = true;
    if (current === 1) break;
    for (let next = 0; next < count; next += 1) {
      if (next === current || settled[next]) continue;
      if (!templeRouteClear(nodes[current], nodes[next])) continue;
      const step = Math.hypot(nodes[next].x - nodes[current].x, nodes[next].z - nodes[current].z);
      if (cost[current] + step >= cost[next]) continue;
      cost[next] = cost[current] + step;
      previous[next] = current;
    }
  }

  if (previous[1] < 0) return { points: [{ x: to.x, z: to.z }], ok: false };

  const path: TempleRoutePoint[] = [];
  let cursor = 1;
  while (cursor > 0) {
    path.push({ x: nodes[cursor].x, z: nodes[cursor].z });
    cursor = previous[cursor];
  }
  path.reverse();
  return { points: path, ok: true };
}
