import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { islandBridges, islands } from "@/data/islands";
import {
  ISLAND_REGION_COUNTS,
  ISLAND_REGION_ORDER,
  ISLAND_TOTAL,
  islandCatalogGroups,
  islandCountByRegion,
  islandHasBridge,
  islandsWithoutBridge,
} from "@/features/world/islandCatalog";
import {
  KNOWLEDGE_BRIDGE,
  KNOWLEDGE_SPOT_OFFSETS,
  KNOWLEDGE_SURFACE_Y,
  getKnowledgeTerrainHeight,
  knowledgeIslandObstacles,
} from "@/components/world/knowledgeIslandLayout";

const knowledge = islands.find((island) => island.id === "knowledge-island")!;

describe("島嶼目錄單一來源", () => {
  it("總數與 islands.ts 實際清單一致", () => {
    assert.equal(ISLAND_TOTAL, islands.length);
  });

  it("四個分類加總等於總數，且沒有島嶼落在分類之外", () => {
    const sum = ISLAND_REGION_ORDER.reduce((total, region) => total + islandCountByRegion(region), 0);
    assert.equal(sum, ISLAND_TOTAL);
    assert.equal(Object.values(ISLAND_REGION_COUNTS).reduce((total, count) => total + count, 0), ISLAND_TOTAL);
    for (const island of islands) {
      assert.ok(ISLAND_REGION_ORDER.includes(island.region), `${island.id} 的分類 ${island.region} 不在目錄中`);
    }
  });

  it("快速導覽分組涵蓋所有島嶼且不重複", () => {
    const grouped = islandCatalogGroups().flatMap((group) => group.items.map((island) => island.id));
    assert.equal(grouped.length, ISLAND_TOTAL);
    assert.equal(new Set(grouped).size, ISLAND_TOTAL);
  });

  it("橋樑兩端都是存在的島嶼", () => {
    const ids = new Set(islands.map((island) => island.id));
    for (const [a, b] of islandBridges) {
      assert.ok(ids.has(a), `橋樑端點 ${a} 不存在`);
      assert.ok(ids.has(b), `橋樑端點 ${b} 不存在`);
    }
  });

  it("無橋島嶼清單與橋樑資料一致", () => {
    for (const island of islandsWithoutBridge()) assert.equal(islandHasBridge(island.id), false);
    for (const island of islands) {
      if (!islandsWithoutBridge().some((entry) => entry.id === island.id)) assert.equal(islandHasBridge(island.id), true);
    }
  });
});

describe("知識之島設定", () => {
  it("存在、可傳送進入，且沒有橋樑連接", () => {
    assert.ok(knowledge, "找不到 knowledge-island");
    assert.equal(knowledge.region, "culture");
    assert.equal(knowledge.hidden, true);
    assert.equal(knowledge.alwaysUnlocked, true);
    assert.equal(islandHasBridge("knowledge-island"), false);
    assert.ok(islandsWithoutBridge().some((island) => island.id === "knowledge-island"));
  });

  it("面積比一般文法島稍大，且與其他島保持海上距離", () => {
    const kanaRadius = islands.find((island) => island.id === "kana-island")!.radius ?? 0;
    assert.ok(knowledge.radius! > kanaRadius, "知識之島半徑應大於一般文法島");
    for (const island of islands) {
      if (island.id === knowledge.id) continue;
      const distance = Math.hypot(knowledge.position[0] - island.position[0], knowledge.position[2] - island.position[2]);
      assert.ok(distance >= 10, `${island.id} 與知識之島距離僅 ${distance.toFixed(2)}`);
    }
  });

  it("三個打卡點都有對應的實景座標", () => {
    assert.equal(knowledge.spots.length, 3);
    for (const spot of knowledge.spots) assert.ok(KNOWLEDGE_SPOT_OFFSETS[spot.id], `缺少 ${spot.id} 的座標`);
  });
});

describe("知識之島地形與碰撞", () => {
  it("太鼓橋中央高於草地，兩端貼齊草地", () => {
    const center = getKnowledgeTerrainHeight(KNOWLEDGE_BRIDGE.x, KNOWLEDGE_BRIDGE.z);
    assert.ok(center > KNOWLEDGE_SURFACE_Y + 0.4);
    const start = getKnowledgeTerrainHeight(KNOWLEDGE_BRIDGE.x, KNOWLEDGE_BRIDGE.z - KNOWLEDGE_BRIDGE.halfLength);
    assert.ok(Math.abs(start - KNOWLEDGE_SURFACE_Y) < 1e-9);
  });

  it("樓門中央通道可通行，柱列與主殿有碰撞", () => {
    assert.equal(getKnowledgeTerrainHeight(0, 5.2), KNOWLEDGE_SURFACE_Y);
    const obstacles = knowledgeIslandObstacles();
    assert.ok(obstacles.length >= 10);
    assert.ok(obstacles.some((obstacle) => obstacle.radius > 3), "主殿應有大型碰撞箱");
  });
});
