import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as THREE from "three";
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
  KNOWLEDGE_GATE,
  KNOWLEDGE_HALL,
  KNOWLEDGE_POND,
  KNOWLEDGE_SPOT_OFFSETS,
  KNOWLEDGE_SURFACE_Y,
  getKnowledgeTerrainHeight,
  knowledgeCameraOcclusionT,
  knowledgeIslandObstacles,
} from "@/components/world/knowledgeIslandLayout";
import { resolveIslandPosition } from "@/components/world/islandLayout";
import {
  applyKnowledgeCameraOcclusion,
  createKnowledgeCameraState,
} from "@/components/world/scenes/knowledgeCamera";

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
    assert.ok(getKnowledgeTerrainHeight(0, KNOWLEDGE_GATE.z) > KNOWLEDGE_SURFACE_Y, "樓門基壇應讓玩家踩上去");
    assert.equal(getKnowledgeTerrainHeight(0, KNOWLEDGE_GATE.z + KNOWLEDGE_GATE.depth / 2 + 1.4), KNOWLEDGE_SURFACE_Y);
    const obstacles = knowledgeIslandObstacles();
    assert.ok(obstacles.length >= 10);
    assert.ok(obstacles.some((obstacle) => obstacle.radius > 3), "主殿應有大型碰撞箱");
  });

  it("樓門中央通道保持淨空，兩側基壇與柱列不可穿越", () => {
    const passage = resolveIslandPosition(knowledge, 0, KNOWLEDGE_GATE.z);
    assert.ok(Math.abs(passage.x) < 0.05, "中央通道不應被障礙物推離");
    assert.ok(Math.abs(passage.z - KNOWLEDGE_GATE.z) < 0.05);
    const sideBay = resolveIslandPosition(knowledge, KNOWLEDGE_GATE.x + 2.6, KNOWLEDGE_GATE.z);
    assert.ok(Math.hypot(sideBay.x - (KNOWLEDGE_GATE.x + 2.6), sideBay.z - KNOWLEDGE_GATE.z) > 0.8, "樓門基壇應把玩家推開");
  });

  it("主殿四角與基壇都不可走進實體範圍", () => {
    const probes: [number, number][] = [
      [KNOWLEDGE_HALL.x + 3.2, KNOWLEDGE_HALL.z + 2.4],
      [KNOWLEDGE_HALL.x - 3.2, KNOWLEDGE_HALL.z + 2.4],
      [KNOWLEDGE_HALL.x + 3.2, KNOWLEDGE_HALL.z - 2.4],
      [KNOWLEDGE_HALL.x - 3.2, KNOWLEDGE_HALL.z - 2.4],
      [KNOWLEDGE_HALL.x, KNOWLEDGE_HALL.z],
    ];
    for (const [x, z] of probes) {
      const resolved = resolveIslandPosition(knowledge, x, z);
      const inside = Math.abs(resolved.x - KNOWLEDGE_HALL.x) < 3.4 && Math.abs(resolved.z - KNOWLEDGE_HALL.z) < 2.6;
      assert.equal(inside, false, `主殿 (${x}, ${z}) 的碰撞沒有生效`);
    }
  });

  it("太鼓橋橋面可通行，橋側池水不可踏入", () => {
    const deck = resolveIslandPosition(knowledge, KNOWLEDGE_BRIDGE.x, KNOWLEDGE_BRIDGE.z);
    assert.ok(Math.abs(deck.x - KNOWLEDGE_BRIDGE.x) < 0.05, "橋面中央應保持可通行");
    assert.ok(Math.abs(deck.z - KNOWLEDGE_BRIDGE.z) < 0.05);
    const water = resolveIslandPosition(knowledge, KNOWLEDGE_POND.x + 1.8, KNOWLEDGE_POND.z);
    assert.ok(water.x > KNOWLEDGE_POND.x + 1.8, "池水應把玩家推回岸邊");
  });

  it("賽錢箱是實體，正面參拜空間不會穿過木箱", () => {
    const boxZ = KNOWLEDGE_HALL.z + KNOWLEDGE_HALL.depth + 1.55;
    const resolved = resolveIslandPosition(knowledge, KNOWLEDGE_HALL.x, boxZ);
    assert.ok(resolved.z > boxZ + 0.9, "玩家應被賽錢箱推到箱前");
  });

  it("鏡頭視線被樓門與主殿遮擋時會回報遮擋位置", () => {
    const gateHit = knowledgeCameraOcclusionT(
      { x: 0, y: 1.6, z: -1.0 },
      { x: 0, y: 7.6, z: 11.0 },
    );
    assert.ok(gateHit !== null && gateHit > 0 && gateHit < 1, "主殿前回望時樓門應遮擋視線");
    const passage = knowledgeCameraOcclusionT(
      { x: 0, y: 1.6, z: KNOWLEDGE_GATE.z },
      { x: 0, y: 7.6, z: KNOWLEDGE_GATE.z + 12 },
    );
    assert.equal(passage, null, "站在樓門中央通道時鏡頭不應被門體遮擋");
  });

  it("鏡頭被樓門遮擋時會穩定停在門前，不會來回跳動", () => {
    const target = new THREE.Vector3(0, 1.89, 2.25);
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(0, 7.74, 15.42);
    const state = createKnowledgeCameraState();
    const positions: number[] = [];
    for (let frame = 0; frame < 12; frame += 1) {
      applyKnowledgeCameraOcclusion(camera, target, state, 0.2, 1.5);
      positions.push(camera.position.z);
    }
    assert.ok(positions[0] < 12, "第一幀就應把鏡頭拉近");
    assert.ok(positions.slice(3).every((z) => z < 8), "鏡頭應停在樓門北側");
    const tail = positions.slice(-3);
    assert.ok(tail.every((z) => Math.abs(z - tail[0]) < 0.02), "鏡頭不應在門前與原位間跳動");
    assert.equal(state.occluded, true);
  });
});
