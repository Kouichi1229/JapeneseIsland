import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { OKINAWA_SCENE_LAYOUT, OKINAWA_NPC_OBSTACLES } from "@/data/okinawaSceneLayout";
import {
  OKINAWA_BEACH_ARC,
  OKINAWA_BEACH_CENTER_ANGLE,
  OKINAWA_BEACH_HALF_ARC,
  OKINAWA_BEACH_SAND_INNER,
  OKINAWA_BEACH_SAND_OUTER,
  OKINAWA_BEACH_SURF_INNER,
  OKINAWA_BEACH_SURF_OUTER,
  OKINAWA_COAST_RAIL_RADIUS,
  OKINAWA_TERRACE_ARC,
  TWO_PI,
  angleInArc,
  beachFacing,
  beachPoint,
  coastRailArcs,
  coastRailGapAt,
} from "@/features/okinawa/engine/okinawaCoast";
import { OKINAWA_SANDBOX_RADIUS } from "@/features/okinawa/engine/okinawaWalkSurface";
import { createOkinawaSceneWalkSurface } from "@/features/okinawa/engine/okinawaSceneMaps";

/** 沙灘位於瀬長島度假區地圖，用該地圖的走面驗證（只擋 senaga／taketomi 的設施）。 */
const RESORT_SURFACE = createOkinawaSceneWalkSurface('senaga-resort');

describe("竹富島沙灘扇區", () => {
  it("沙灘中心就落在星砂海灘的 layout 座標上", () => {
    const [layoutX, , layoutZ] = OKINAWA_SCENE_LAYOUT.starSandSpot;
    const radius = Math.hypot(layoutX, layoutZ);
    const [x, z] = beachPoint(0, radius);
    assert.ok(Math.hypot(x - layoutX, z - layoutZ) < 1e-6);
    assert.equal(angleInArc(OKINAWA_BEACH_CENTER_ANGLE, OKINAWA_BEACH_ARC), true);
  });

  it("白沙延伸到海岸砂圈，浪花帶在外側層層收邊", () => {
    assert.ok(OKINAWA_BEACH_SAND_OUTER <= OKINAWA_SANDBOX_RADIUS);
    assert.ok(OKINAWA_BEACH_SAND_INNER < OKINAWA_BEACH_SURF_INNER);
    assert.ok(OKINAWA_BEACH_SURF_INNER < OKINAWA_BEACH_SAND_OUTER);
    assert.ok(OKINAWA_BEACH_SURF_OUTER > OKINAWA_BEACH_SAND_OUTER);
  });

  it("沙灘缺口不與瀨長島露台缺口重疊", () => {
    const terraceMiddle = (OKINAWA_TERRACE_ARC.from + OKINAWA_TERRACE_ARC.to) / 2;
    assert.equal(angleInArc(terraceMiddle, OKINAWA_BEACH_ARC), false);
    assert.equal(angleInArc(OKINAWA_BEACH_CENTER_ANGLE, OKINAWA_TERRACE_ARC), false);
  });

  it("面向外海的旋轉讓 local +z 指向沙灘外側", () => {
    const facing = beachFacing(0);
    const [x, z] = beachPoint(0, 1);
    assert.ok(Math.abs(Math.sin(facing) - x) < 1e-9);
    assert.ok(Math.abs(Math.cos(facing) - z) < 1e-9);
  });
});

describe("海堤護欄缺口", () => {
  it("沙灘與露台正前方都不立木樁", () => {
    assert.equal(coastRailGapAt(OKINAWA_BEACH_CENTER_ANGLE), true);
    assert.equal(coastRailGapAt((OKINAWA_TERRACE_ARC.from + OKINAWA_TERRACE_ARC.to) / 2), true);
    assert.equal(coastRailGapAt(0), false);
  });

  it("麻繩只鋪在缺口以外，總長等於圓周扣掉兩個缺口", () => {
    const arcs = coastRailArcs();
    const total = arcs.reduce((sum, arc) => sum + (arc.to - arc.from), 0);
    const gaps = OKINAWA_BEACH_HALF_ARC * 2 + (OKINAWA_TERRACE_ARC.to - OKINAWA_TERRACE_ARC.from);
    assert.ok(Math.abs(total - (TWO_PI - gaps)) < 1e-9);
    for (const arc of arcs) {
      assert.ok(arc.to > arc.from, "弧段必須由小到大");
      assert.equal(coastRailGapAt((arc.from + arc.to) / 2), false);
    }
  });

  it("護欄半徑貼著海岸砂圈，仍在可走邊界內", () => {
    assert.ok(OKINAWA_COAST_RAIL_RADIUS > OKINAWA_BEACH_SAND_OUTER);
    assert.ok(OKINAWA_COAST_RAIL_RADIUS <= OKINAWA_SANDBOX_RADIUS);
  });
});

describe("沙灘造景不卡住玩家", () => {
  it("沙灘範圍內每一點都能直接走過去，不會被投影回岸邊", () => {
    for (let step = 0; step <= 8; step += 1) {
      const offset = (step / 8 - 0.5) * 2 * OKINAWA_BEACH_HALF_ARC;
      for (const radius of [OKINAWA_BEACH_SAND_INNER, 8, 9.5, OKINAWA_BEACH_SAND_OUTER]) {
        const [x, z] = beachPoint(offset, radius);
        const moved = RESORT_SURFACE.resolve(x - 0.2, z, x, z);
        assert.ok(
          Math.abs(moved.x - x) < 1e-9 && Math.abs(moved.z - z) < 1e-9,
          `沙灘座標 (${x.toFixed(2)}, ${z.toFixed(2)}) 走不進去`,
        );
        assert.equal(RESORT_SURFACE.heightAt(x, z), 0);
      }
    }
  });

  it("石獅子只剩入口一對門柱，沙灘新造景都列入障礙物清單", () => {
    assert.equal("shisaPair" in OKINAWA_SCENE_LAYOUT, false);
    const ids = OKINAWA_NPC_OBSTACLES.map((obstacle) => obstacle.id);
    assert.equal(ids.includes("shisa-pair"), false);
    for (const id of ["entrance-shisa-gate", "entrance-shisa-west", "entrance-shisa-east", "taketomi-beach", "taketomi-buffalo-cart"]) {
      assert.ok(ids.includes(id), `${id} 未列入障礙物清單`);
    }
  });
});
