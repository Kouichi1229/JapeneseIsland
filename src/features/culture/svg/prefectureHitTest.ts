/**
 * 都道府縣點擊判定（純函式，不含 React / 瀏覽器 API）。
 *
 * 地圖測驗的縣市面積差距極大（香川、東京、大阪等狹長或細小），單純用外接圓
 * 放寬感應區會讓圓形覆蓋到鄰縣（例如點德島卻命中香川）。這裡改用「有號距離」：
 * 點在輪廓內為負、在輪廓外為正，取最小者，因此
 *   1. 點在縣市輪廓內必定命中該縣市，不會被鄰縣的容錯區搶走；
 *   2. 只有點在輪廓外（海面或空隙）時，才以 tolerance 放寬到最近的縣市。
 */
import { parsePathRings, type SvgPoint } from "./prefectureGeometry";

export interface PrefectureHitCandidate<Id extends string = string> {
  id: Id;
  rings: SvgPoint[][];
}

export interface PrefectureHit<Id extends string = string> {
  id: Id;
  distance: number;
  inside: boolean;
}

/** 把 `svgPaths` 轉成可判定的封閉環（多島嶼縣市會有多個環）。 */
export function ringsFromPaths(paths: readonly string[]): SvgPoint[][] {
  return paths.flatMap((path) => parsePathRings(path));
}

function isPointInRing(point: SvgPoint, ring: SvgPoint[]): boolean {
  let inside = false;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    const current = ring[index];
    const last = ring[previous];
    if ((current.y > point.y) === (last.y > point.y)) continue;
    const crossX = ((last.x - current.x) * (point.y - current.y)) / (last.y - current.y) + current.x;
    if (point.x < crossX) inside = !inside;
  }
  return inside;
}

/** 奇偶規則：任一島命中即視為在縣市內，同時正確處理帶孔洞的環。 */
export function isPointInRings(point: SvgPoint, rings: readonly SvgPoint[][]): boolean {
  let inside = false;
  for (const ring of rings) {
    if (isPointInRing(point, ring)) inside = !inside;
  }
  return inside;
}

function distanceToSegment(point: SvgPoint, start: SvgPoint, end: SvgPoint): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSq = dx * dx + dy * dy;
  const ratio = lengthSq > 0 ? ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSq : 0;
  const clamped = Math.min(1, Math.max(0, ratio));
  return Math.hypot(point.x - (start.x + clamped * dx), point.y - (start.y + clamped * dy));
}

/** 點到縣市輪廓（所有邊）的最短距離。 */
export function distanceToRings(point: SvgPoint, rings: readonly SvgPoint[][]): number {
  let shortest = Infinity;
  for (const ring of rings) {
    for (let index = 0; index < ring.length; index += 1) {
      const distance = distanceToSegment(point, ring[index], ring[(index + 1) % ring.length]);
      if (distance < shortest) shortest = distance;
    }
  }
  return shortest;
}

/**
 * 依「有號距離」挑出點擊的縣市。
 * tolerance 僅用於輪廓外的點（單位與地圖座標一致），輪廓內永遠以命中縣市為準；
 * 同分時（例如正好落在兩縣共用的邊界上）優先採用「輪廓內」的縣市。
 */
export function pickPrefectureAt<Id extends string>(
  point: SvgPoint,
  candidates: readonly PrefectureHitCandidate<Id>[],
  tolerance = 0,
): PrefectureHit<Id> | null {
  let best: PrefectureHit<Id> | null = null;
  let bestScore = Infinity;
  for (const candidate of candidates) {
    if (candidate.rings.length === 0) continue;
    const inside = isPointInRings(point, candidate.rings);
    const distance = distanceToRings(point, candidate.rings);
    const score = inside ? -distance : distance;
    if (best && best.inside !== inside) {
      if (!inside) continue;
    } else if (score >= bestScore) {
      continue;
    }
    bestScore = score;
    best = { id: candidate.id, distance, inside };
  }
  if (!best) return null;
  if (!best.inside && best.distance > tolerance) return null;
  return best;
}
