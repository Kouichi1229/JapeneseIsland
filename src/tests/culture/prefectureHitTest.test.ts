import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PREFECTURE_SHAPES } from "@/data/culture/prefectureShapes";
import {
  distanceToRings,
  isPointInRings,
  pickPrefectureAt,
  ringsFromPaths,
  type PrefectureHitCandidate,
} from "@/features/culture/svg/prefectureHitTest";

function square(id: string, x: number, y: number, size = 1): PrefectureHitCandidate {
  return {
    id,
    rings: [[
      { x, y },
      { x: x + size, y },
      { x: x + size, y: y + size },
      { x, y: y + size },
    ]],
  };
}

const MAP_CANDIDATES: PrefectureHitCandidate[] = PREFECTURE_SHAPES.map((shape) => ({
  id: shape.prefectureId,
  rings: ringsFromPaths(shape.svgPaths),
}));

const CANDIDATE_BY_ID = new Map(MAP_CANDIDATES.map((candidate) => [candidate.id, candidate]));

/** 以固定步長掃描縣市外接框，取出所有確定落在輪廓內的點。 */
function interiorPoints(id: string, steps = 48): Array<{ x: number; y: number }> {
  const candidate = CANDIDATE_BY_ID.get(id);
  assert.ok(candidate, `缺少 ${id} 輪廓`);
  const points = candidate.rings.flat();
  const minX = Math.min(...points.map((point) => point.x));
  const maxX = Math.max(...points.map((point) => point.x));
  const minY = Math.min(...points.map((point) => point.y));
  const maxY = Math.max(...points.map((point) => point.y));
  const found: Array<{ x: number; y: number }> = [];
  for (let row = 1; row < steps; row += 1) {
    for (let column = 1; column < steps; column += 1) {
      const point = {
        x: minX + ((maxX - minX) * column) / steps,
        y: minY + ((maxY - minY) * row) / steps,
      };
      if (isPointInRings(point, candidate.rings)) found.push(point);
    }
  }
  assert.ok(found.length > 0, `${id} 找不到輪廓內的取樣點`);
  return found;
}

function interiorPoint(id: string): { x: number; y: number } {
  return interiorPoints(id)[0];
}

describe("地圖點擊判定（有號距離）", () => {
  it("點在輪廓內必定命中該縣市，鄰縣的容錯區不得搶走", () => {
    for (const id of ["kagawa", "tokushima", "tokyo", "kanagawa", "osaka", "nara", "okinawa"]) {
      const point = interiorPoint(id);
      const hit = pickPrefectureAt(point, MAP_CANDIDATES, 0.4);
      assert.equal(hit?.id, id, `${id} 的輪廓內取樣點被判成 ${hit?.id}`);
    }
  });

  it("47 縣市任一輪廓內取樣點都只命中自己", () => {
    for (const candidate of MAP_CANDIDATES) {
      const point = interiorPoint(candidate.id);
      const hit = pickPrefectureAt(point, MAP_CANDIDATES, 0.4);
      assert.equal(hit?.id, candidate.id, `${candidate.id} 的輪廓內取樣點被判成 ${hit?.id}`);
      assert.equal(hit?.inside, true);
    }
  });

  it("貼近鄰縣邊界的輪廓內點仍判給自己（回歸：點德島被判成香川）", () => {
    for (const [id, neighbourId] of [["tokushima", "kagawa"], ["kagawa", "tokushima"], ["tokushima", "ehime"], ["tokyo", "kanagawa"]] as const) {
      const neighbour = CANDIDATE_BY_ID.get(neighbourId);
      assert.ok(neighbour, `缺少 ${neighbourId} 輪廓`);
      let closest: { x: number; y: number } | null = null;
      let closestDistance = Infinity;
      for (const point of interiorPoints(id)) {
        const distance = distanceToRings(point, neighbour.rings);
        if (distance < closestDistance) {
          closestDistance = distance;
          closest = point;
        }
      }
      assert.ok(closest, `${id} 找不到輪廓內的取樣點`);
      const hit = pickPrefectureAt(closest, MAP_CANDIDATES, 0.4);
      assert.equal(hit?.id, id, `${id} 貼近 ${neighbourId} 的點被判成 ${hit?.id}`);
    }
  });

  it("輪廓外只在 tolerance 內放寬到最近的縣市", () => {
    const candidates = [square("left", 0, 0), square("right", 2, 0)];
    assert.equal(pickPrefectureAt({ x: 0.5, y: 0.5 }, candidates, 0)?.id, "left");
    assert.equal(pickPrefectureAt({ x: 1.05, y: 0.5 }, candidates, 0.1)?.id, "left");
    assert.equal(pickPrefectureAt({ x: 1.05, y: 0.5 }, candidates, 0.01), null);
    assert.equal(pickPrefectureAt({ x: 2.05, y: 0.5 }, candidates, 0.1)?.id, "right");
  });

  it("相鄰縣市邊界外側仍判給較近的一側", () => {
    const candidates = [square("left", 0, 0), square("right", 1, 0)];
    assert.equal(pickPrefectureAt({ x: 0.9, y: 0.5 }, candidates, 0.2)?.id, "left");
    assert.equal(pickPrefectureAt({ x: 1.1, y: 0.5 }, candidates, 0.2)?.id, "right");
  });

  it("距離量測與奇偶規則可處理多環與孔洞", () => {
    const outer = [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }];
    const hole = [{ x: 0.5, y: 0.5 }, { x: 1.5, y: 0.5 }, { x: 1.5, y: 1.5 }, { x: 0.5, y: 1.5 }];
    assert.equal(isPointInRings({ x: 0.25, y: 0.25 }, [outer]), true);
    assert.equal(isPointInRings({ x: 0.25, y: 0.25 }, [outer, hole]), true);
    assert.equal(isPointInRings({ x: 1, y: 1 }, [outer, hole]), false);
    assert.equal(distanceToRings({ x: 3, y: 1 }, [outer]), 1);
  });
});
