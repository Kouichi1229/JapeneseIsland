import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LOVE_ISLAND, LOVE_ZONES, LOVE_STAIR, LOVE_DOCK_END_Z } from "@/data/love/island";
import { LOVE_NPCS, loveNpcsForSchedule } from "@/data/love/npcs";
import {
  LOVE_BRIDGE_POINTS,
  LOVE_BOUNDS,
  LOVE_SPAWN,
  distanceToLoveCanal,
  getLoveGroundHeight,
  isInsideLoveCanal,
  isLoveBlocked,
  loveCanalPointAt,
  loveStairHeight,
  loveZoneAt,
  resolveLoveWalk,
} from "@/components/world/love/loveLayout";

describe("戀愛心動島尺寸與五大區塊", () => {
  it("五個區塊都存在，且總面積對應 140m × 110m 沙盒", () => {
    assert.equal(LOVE_ZONES.length, 5);
    assert.ok(LOVE_BOUNDS.maxX - LOVE_BOUNDS.minX >= 132);
    assert.ok(LOVE_BOUNDS.maxZ - LOVE_BOUNDS.minZ >= 109);
    assert.equal(LOVE_ISLAND.region, "culture");
    assert.equal(LOVE_ISLAND.hidden, undefined);
  });

  it("中央廣場、碼頭、高地、市集與舞台都落在可站立範圍", () => {
    assert.equal(loveZoneAt(0, 35), "dock");
    assert.equal(loveZoneAt(-42, 15), "coast");
    assert.equal(loveZoneAt(0, -32), "shrine");
    assert.equal(loveZoneAt(42, 12), "market");
    assert.equal(loveZoneAt(38, -28), "stage");
    assert.equal(isLoveBlocked(LOVE_SPAWN[0], LOVE_SPAWN[1]), false);
    assert.equal(isLoveBlocked(0, LOVE_DOCK_END_Z), false);
  });

  it("石階從廣場爬升 6m，高地與沙灘高度符合規格", () => {
    assert.equal(LOVE_STAIR.steps, 18);
    assert.equal(LOVE_STAIR.halfWidth * 2, 6);
    assert.equal(loveStairHeight(0, -13), 0);
    assert.equal(loveStairHeight(0, -23), 6);
    assert.equal(getLoveGroundHeight(0, -32), 6);
    assert.ok(getLoveGroundHeight(-42, 15) < 0.3);
    assert.equal(getLoveGroundHeight(38, -28), 0.5);
  });

  it("18 階石階以外的高地斷崖不可直接穿越", () => {
    assert.equal(isLoveBlocked(0, -18), false);
    assert.equal(isLoveBlocked(12, -18), true);
    assert.equal(resolveLoveWalk(12, -14, 12, -18).z, -14);
  });

  it("彎曲運河寬 6m，只能從兩座太鼓橋跨越", () => {
    const mid = loveCanalPointAt(0.5);
    assert.ok(distanceToLoveCanal(mid.x, mid.z) < 0.01);
    assert.equal(isInsideLoveCanal(mid.x, mid.z), true);
    assert.equal(isLoveBlocked(mid.x, mid.z), true);
    assert.equal(LOVE_BRIDGE_POINTS.length, 2);
    for (const bridge of LOVE_BRIDGE_POINTS) {
      assert.equal(isLoveBlocked(bridge.x, bridge.z), false);
      assert.ok(getLoveGroundHeight(bridge.x, bridge.z) > 0.5);
    }
  });
});

describe("六位戀愛 NPC 的出沒時段", () => {
  it("白天三位、夜海三位，總共六位", () => {
    assert.equal(LOVE_NPCS.length, 6);
    assert.deepEqual(loveNpcsForSchedule("day").map((npc) => npc.id), ["haru", "momo", "kotoha"]);
    assert.deepEqual(loveNpcsForSchedule("night").map((npc) => npc.id), ["ren", "shion", "reina"]);
  });

  it("NPC 都站在可站立的地面上，且避開運河與斷崖", () => {
    for (const npc of LOVE_NPCS) {
      assert.equal(isLoveBlocked(npc.position[0], npc.position[1]), false, `${npc.id} 站在不可站立處`);
    }
  });

  it("每位 NPC 都有日文台詞、假名版本與三個測試選項", () => {
    for (const npc of LOVE_NPCS) {
      assert.ok(npc.lineKanji.length > 0);
      assert.ok(npc.lineKana.length > 0);
      assert.equal(npc.options.length, 3);
      assert.ok(npc.options.some((option) => option.affection > 0));
    }
  });
});
