import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LOVE_BEACH_SHORELINE_X,
  LOVE_BOARDWALK_SURFACE_Y,
  LOVE_HIGHLAND,
  LOVE_SAND_SURFACE_Y,
  LOVE_SHRINE_LAWN,
  LOVE_STAGE_STAIR,
  LOVE_STAGE,
} from "@/data/love/island";
import {
  LOVE_BOUNDS,
  LOVE_SPAWN,
  getLoveGroundHeight,
  isLoveBlocked,
  resolveLoveWalk,
} from "@/components/world/love/loveLayout";
import {
  isLoveBayBlocked,
  isLoveBeachBlocked,
  isLoveHighlandWallBlocked,
  loveBoardwalkHeight,
  loveShrineLawnHeight,
  loveStageStairHeight,
} from "@/features/love/selectors/loveTerrainRules";

describe("海風木棧道甲板：雙腳踩在木板表面，不陷進甲板", () => {
  it("甲板範圍回傳木板頂面高度，沙灘回傳沙面高度", () => {
    assert.equal(loveBoardwalkHeight(-37, 15), LOVE_BOARDWALK_SURFACE_Y);
    assert.equal(getLoveGroundHeight(-37, 15), LOVE_BOARDWALK_SURFACE_Y);
    assert.equal(getLoveGroundHeight(-40.05, 2), LOVE_BOARDWALK_SURFACE_Y);
    assert.equal(getLoveGroundHeight(-33.95, 36), LOVE_BOARDWALK_SURFACE_Y);
    assert.equal(getLoveGroundHeight(-45, 15), LOVE_SAND_SURFACE_Y);
    assert.equal(getLoveGroundHeight(-50, 6), LOVE_SAND_SURFACE_Y);
  });

  it("甲板外緣之外（沙灘與海域）不再誤回傳甲板高度", () => {
    assert.equal(loveBoardwalkHeight(-41, 15), null);
    assert.equal(loveBoardwalkHeight(-33, 15), null);
    assert.equal(loveBoardwalkHeight(-37, 40), null);
    assert.ok(getLoveGroundHeight(-41, 15) < LOVE_BOARDWALK_SURFACE_Y);
  });

  it("甲板高度比沙灘高，玩家從沙灘走上木棧道是一階緩坡而非浮空", () => {
    assert.ok(LOVE_BOARDWALK_SURFACE_Y > LOVE_SAND_SURFACE_Y);
    assert.equal(
      Math.round((LOVE_BOARDWALK_SURFACE_Y - LOVE_SAND_SURFACE_Y) * 100) / 100,
      0.58,
    );
    assert.equal(isLoveBlocked(-37, 15), false);
  });
});

describe("左側沙灘海岸線與海域邊界阻擋", () => {
  it("沙灘可走，越過海岸線就是海域", () => {
    assert.equal(isLoveBeachBlocked(-50), false);
    assert.equal(isLoveBeachBlocked(LOVE_BEACH_SHORELINE_X - 0.2), true);
    assert.equal(isLoveBlocked(-52, 12), false);
    assert.equal(isLoveBlocked(-58, 12), true);
    assert.equal(isLoveBlocked(-63, 20), true);
  });

  it("走向海面會被 resolveLoveWalk 擋在原地，不會穿模入海", () => {
    const next = resolveLoveWalk(-54, 15, -57, 15);
    assert.equal(next.x, -54);
    assert.equal(next.z, 15);
  });

  it("星光舞台後方的海灣同樣阻擋，避免從長椅縫隙走進海裡", () => {
    assert.equal(isLoveBayBlocked(38, -45), true);
    assert.equal(isLoveBayBlocked(38, -30), false);
    assert.equal(isLoveBlocked(38, -45), true);
  });
});

describe("中央神社山丘山壁碰撞：嚴禁穿模瞬間彈上高台", () => {
  it("外圈山壁一律阻擋，中央石階仍是唯一南側開口", () => {
    assert.equal(isLoveHighlandWallBlocked(23.5, -30), true);
    assert.equal(isLoveHighlandWallBlocked(-23.5, -30), true);
    assert.equal(isLoveHighlandWallBlocked(0, -50), true);
    assert.equal(isLoveHighlandWallBlocked(0, -30), false);
    assert.equal(isLoveHighlandWallBlocked(0, -18), false);
    assert.equal(isLoveBlocked(23.5, -30), true);
    assert.equal(isLoveBlocked(-23.5, -34), true);
    assert.equal(isLoveBlocked(0, -30), false);
  });

  it("從側面撞山壁時不會瞬移到 6m 高台", () => {
    const before = getLoveGroundHeight(26, -30);
    const next = resolveLoveWalk(26, -30, 23, -30);
    assert.equal(next.x, 26);
    assert.equal(next.z, -30);
    assert.equal(getLoveGroundHeight(next.x, next.z), before);
    assert.ok(getLoveGroundHeight(23, -30) - getLoveGroundHeight(26, -30) > 5);
  });

  it("高地可站立範圍與資料定義一致", () => {
    assert.equal(LOVE_HIGHLAND.maxX, 24);
    assert.equal(LOVE_HIGHLAND.minZ, -51);
  });
});

describe("星光舞台側新設木質登山小階梯", () => {
  const midX = (LOVE_STAGE_STAIR.minX + LOVE_STAGE_STAIR.maxX) / 2;

  it("從舞台鋪面 0.5m 線性爬升到高地 6.0m", () => {
    assert.equal(loveStageStairHeight(midX, LOVE_STAGE_STAIR.bottomZ), LOVE_STAGE_STAIR.bottomY);
    assert.equal(loveStageStairHeight(midX, LOVE_STAGE_STAIR.topZ), LOVE_STAGE_STAIR.topY);
    assert.equal(loveStageStairHeight(midX, LOVE_STAGE_STAIR.landingMinZ), LOVE_STAGE_STAIR.topY);
    assert.equal(loveStageStairHeight(midX, LOVE_STAGE_STAIR.landingMaxZ), LOVE_STAGE_STAIR.topY);
    assert.equal(getLoveGroundHeight(midX, LOVE_STAGE_STAIR.topZ), LOVE_STAGE_STAIR.topY);
    assert.equal(getLoveGroundHeight(midX, LOVE_STAGE_STAIR.bottomZ), LOVE_STAGE_STAIR.bottomY);
  });

  it("高度沿 -Z 方向單調上升，沒有反向台階或斷差", () => {
    let previous = getLoveGroundHeight(midX, LOVE_STAGE_STAIR.bottomZ);
    for (let step = 1; step <= 24; step++) {
      const z = LOVE_STAGE_STAIR.bottomZ - (step / 24) * (LOVE_STAGE_STAIR.bottomZ - LOVE_STAGE_STAIR.topZ);
      const height = getLoveGroundHeight(midX, z);
      assert.ok(height >= previous - 1e-6, `z=${z} 高度倒退`);
      assert.ok(height - previous < 0.6, `z=${z} 出現過大斷差`);
      previous = height;
    }
  });

  it("階梯走道與頂端平台可以行走，扶手與護欄會擋住側邊", () => {
    assert.equal(isLoveBlocked(midX, -18), false);
    assert.equal(isLoveBlocked(midX, -26), false);
    assert.equal(isLoveBlocked(midX, -28), false);
    assert.equal(isLoveBlocked(LOVE_STAGE_STAIR.maxX + 0.2, -22), true);
    assert.equal(isLoveBlocked(midX, LOVE_STAGE_STAIR.landingMinZ - 0.2), true);
    assert.equal(resolveLoveWalk(LOVE_STAGE_STAIR.maxX - 0.05, -22, LOVE_STAGE_STAIR.maxX + 0.2, -22).x, LOVE_STAGE_STAIR.maxX - 0.05);
  });

  it("頂端平台與高地草皮等高，走完階梯可直接進神社", () => {
    assert.equal(isLoveHighlandWallBlocked(23.5, -28), false);
    assert.equal(isLoveBlocked(23.5, -28), false);
    assert.ok(Math.abs(getLoveGroundHeight(23.5, -28) - LOVE_STAGE_STAIR.topY) < 0.01);
  });
});

describe("紅結神社拜殿後方草坪", () => {
  it("草坪貼地高度與高地草皮一致，不陷地也不浮空", () => {
    assert.equal(loveShrineLawnHeight(0, -47), LOVE_SHRINE_LAWN.y);
    assert.equal(getLoveGroundHeight(0, -47), LOVE_SHRINE_LAWN.y);
    assert.equal(getLoveGroundHeight(-12, -48), LOVE_SHRINE_LAWN.y);
    assert.ok(LOVE_SHRINE_LAWN.y > 6);
    assert.ok(LOVE_SHRINE_LAWN.y - 6 < 0.05);
  });

  it("外圍木柵欄與斷崖碰撞讓角色留在草坪內", () => {
    assert.equal(isLoveBlocked(0, -47), false);
    assert.equal(isLoveBlocked(0, -49.5), false);
    assert.equal(isLoveBlocked(0, -50.6), true);
    assert.equal(isLoveBlocked(0, -51.4), true);
    assert.equal(isLoveBlocked(-18.9, -47), true);
    assert.equal(isLoveBlocked(18.9, -47), true);
    assert.equal(resolveLoveWalk(0, -48, 0, -51).z, -48);
  });
});

describe("全島地形契約：沒有瞬間彈起，所有區塊仍相連", () => {
  const STEP = 0.5;
  const columns = Math.round((LOVE_BOUNDS.maxX - LOVE_BOUNDS.minX) / STEP);
  const rows = Math.round((LOVE_BOUNDS.maxZ - LOVE_BOUNDS.minZ) / STEP);
  const coordX = (column: number) => LOVE_BOUNDS.minX + column * STEP;
  const coordZ = (row: number) => LOVE_BOUNDS.minZ + row * STEP;
  const walkable = (column: number, row: number) => {
    if (column < 0 || row < 0 || column > columns || row > rows) return false;
    return !isLoveBlocked(coordX(column), coordZ(row));
  };

  it("相鄰可站立格的高度差一律小於 0.8m（不會穿山壁彈上高台）", () => {
    const jumps: string[] = [];
    for (let column = 0; column <= columns; column++) {
      for (let row = 0; row <= rows; row++) {
        if (!walkable(column, row)) continue;
        const height = getLoveGroundHeight(coordX(column), coordZ(row));
        for (const [dc, dr] of [[1, 0], [0, 1]] as const) {
          if (!walkable(column + dc, row + dr)) continue;
          const next = getLoveGroundHeight(coordX(column + dc), coordZ(row + dr));
          if (Math.abs(next - height) > 0.8) {
            jumps.push(`(${coordX(column)},${coordZ(row)}) ${height.toFixed(2)} → ${next.toFixed(2)}`);
          }
        }
      }
    }
    assert.deepEqual(jumps, []);
  });

  it("從登島碼頭可走到五個區塊、舞台側木階梯頂端與神社後方草坪", () => {
    const startColumn = Math.round((LOVE_SPAWN[0] - LOVE_BOUNDS.minX) / STEP);
    const startRow = Math.round((LOVE_SPAWN[1] - LOVE_BOUNDS.minZ) / STEP);
    const seen = new Set<number>([startColumn * 1000 + startRow]);
    const queue: [number, number][] = [[startColumn, startRow]];
    while (queue.length) {
      const [column, row] = queue.pop()!;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nextColumn = column + dc;
        const nextRow = row + dr;
        const id = nextColumn * 1000 + nextRow;
        if (seen.has(id) || !walkable(nextColumn, nextRow)) continue;
        seen.add(id);
        queue.push([nextColumn, nextRow]);
      }
    }
    const targets: [string, number, number][] = [
      ["舞台側木階梯頂端", 25.8, -28],
      ["神社後方草坪", 0, -47],
      ["神社高地", 0, -31],
      ["海風木棧道", -37, 15],
      ["沙灘", -50, 15],
      ["星光舞台", 38, -27],
      ["運河商店街", 43, 12],
      ["碼頭末端", 0, 51],
    ];
    for (const [label, x, z] of targets) {
      const column = Math.round((x - LOVE_BOUNDS.minX) / STEP);
      const row = Math.round((z - LOVE_BOUNDS.minZ) / STEP);
      assert.ok(seen.has(column * 1000 + row), `${label} 無法從登島碼頭走到`);
    }
  });
});
