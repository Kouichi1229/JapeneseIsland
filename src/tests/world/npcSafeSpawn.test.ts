import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SAFE_SPAWN_COAST_INSET,
  SAFE_SPAWN_MIN_GAP,
  SAFE_SPAWN_NPC_RADIUS,
  SAFE_SPAWN_RESERVED_GAP,
  buildWalkableField,
  circleOverlaps,
  createSafeSpawnChecker,
  findSafeSpawnPoints,
  type SpawnCircle,
} from '@/features/world/engine/npcSafeSpawn';

/** 固定種子的偽隨機：同一份地形每次跑都得到同一組生成點。 */
function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const FLAT = () => 0.56;
const ISLAND_RADIUS = 8;
const ENTRANCE = { x: 0, z: 5 };
const WALK_LIMIT = ISLAND_RADIUS - SAFE_SPAWN_COAST_INSET;

const near = (points: readonly { x: number; z: number }[], circle: SpawnCircle) => points.some(
  (point) => Math.hypot(point.x - circle.x, point.z - circle.z) < circle.radius,
);

describe('彩蛋 NPC 動態安全生成點・四重過濾', () => {
  it('① 生成點全部留在陸地安全半徑內（距海岸至少 1.5 單位）', () => {
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles: [],
      heightAt: FLAT,
      entrance: ENTRANCE,
      count: 2,
      random: seededRandom(7),
    });
    assert.equal(result.points.length, 2);
    for (const point of result.points) {
      assert.ok(Math.hypot(point.x, point.z) <= WALK_LIMIT + 1e-9, `生成點超出陸地 ${point.x},${point.z}`);
    }
  });

  it('② 建築、山體、樹木的碰撞圓一律不會被 NPC 壓進去（防活埋）', () => {
    const obstacles: SpawnCircle[] = [
      { x: 0, z: -1, radius: 2.2 },
      { x: 3.4, z: 1.6, radius: 1.1 },
      { x: -3.6, z: 0.4, radius: 1.3 },
      { x: 1.2, z: 3.2, radius: 0.6 },
      { x: -1.8, z: -4.2, radius: 0.9 },
    ];
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles,
      heightAt: FLAT,
      entrance: ENTRANCE,
      count: 2,
      random: seededRandom(11),
    });
    assert.equal(result.points.length, 2);
    for (const point of result.points) {
      for (const obstacle of obstacles) {
        const gap = Math.hypot(point.x - obstacle.x, point.z - obstacle.z);
        assert.ok(gap >= obstacle.radius + SAFE_SPAWN_NPC_RADIUS, `與障礙物重疊 ${gap.toFixed(2)}`);
      }
    }
  });

  it('③ Y 座標即時貼齊該座標的地表高度（斜坡與平台都算得出來）', () => {
    const heightAt = (x: number, z: number) => 0.56 + x * 0.05 + z * 0.03;
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles: [{ x: 2, z: 2, radius: 1.4 }],
      heightAt,
      entrance: { x: -1, z: 4 },
      count: 2,
      random: seededRandom(3),
    });
    assert.equal(result.points.length, 2);
    for (const point of result.points) {
      assert.equal(point.y, heightAt(point.x, point.z));
    }
    // 斜坡上的高度確實不是常數，貼地不是寫死的固定值。
    assert.notEqual(result.points[0].y, result.points[1].y);
  });

  it('④ 與玩家出生點、固定 NPC 保持 2.5 單位以上間距', () => {
    const reserved: SpawnCircle[] = [
      { x: 0, z: 5, radius: 0.34 },
      { x: -2, z: 4.4, radius: 0.34 },
    ];
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles: [],
      heightAt: FLAT,
      entrance: ENTRANCE,
      reserved,
      count: 2,
      random: seededRandom(23),
    });
    assert.equal(result.points.length, 2);
    for (const point of result.points) {
      for (const circle of reserved) {
        const gap = Math.hypot(point.x - circle.x, point.z - circle.z);
        assert.ok(gap >= SAFE_SPAWN_RESERVED_GAP + circle.radius - 1e-9, `離保留點太近 ${gap.toFixed(2)}`);
      }
    }
  });

  it('④ 封閉高台與跨不過的陡坡不會生出 NPC（只留在可達區域）', () => {
    // x > 1.5 是比地面高 3 單位的高台，一步跨不上去 → 玩家走不到。
    const heightAt = (x: number) => (x > 1.5 ? 3.56 : 0.56);
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles: [],
      heightAt,
      entrance: { x: -3, z: 4 },
      count: 2,
      random: seededRandom(5),
    });
    assert.equal(result.points.length, 2);
    for (const point of result.points) {
      assert.ok(point.x < 2, `生成點落在走不到的高台上 x=${point.x.toFixed(2)}`);
      assert.equal(point.y, heightAt(point.x));
    }
    const field = buildWalkableField({ landRadius: ISLAND_RADIUS, obstacles: [], heightAt, entrance: { x: -3, z: 4 } });
    assert.equal(field.isWalkable(5, 0), false);
    assert.equal(field.isWalkable(-3, 0), true);
  });

  it('優先候選點只要安全就會被採用（景點旁站位）', () => {
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles: [],
      heightAt: FLAT,
      entrance: ENTRANCE,
      preferred: [{ x: 3, z: -3 }, { x: -4, z: -2.5 }],
      count: 2,
      random: seededRandom(31),
    });
    assert.deepEqual(result.points.map((point) => [point.x, point.z]), [[3, -3], [-4, -2.5]]);
    assert.equal(result.fallback, false);
  });

  it('優先候選點被建築壓住時自動換成安全的採樣點', () => {
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles: [{ x: 3, z: -3, radius: 2 }],
      heightAt: FLAT,
      entrance: ENTRANCE,
      preferred: [{ x: 3, z: -3 }],
      count: 1,
      random: seededRandom(37),
    });
    assert.equal(result.points.length, 1);
    assert.equal(near(result.points, { x: 3, z: -3, radius: 2 }), false);
  });
});

describe('彩蛋 NPC 動態安全生成點・Fallback 保底', () => {
  it('隨機採樣全部落空時退回入口廣場旁最近的可走安全點', () => {
    // 入口四周圍一圈石牆，只剩廣場中央那塊空地站得住。
    const obstacles: SpawnCircle[] = Array.from({ length: 24 }, (_, index) => {
      const angle = (index / 24) * Math.PI * 2;
      return { x: Math.cos(angle) * 4.5, z: 5 + Math.sin(angle) * 4.5, radius: 0.55 };
    });
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles,
      heightAt: FLAT,
      entrance: ENTRANCE,
      count: 2,
      // 每次都抽到島的最外圈（被石牆與海岸擋住），50 次採樣全部落空。
      random: () => 0.999,
    });
    assert.equal(result.fallback, true);
    assert.equal(result.points.length, 2);
    for (const point of result.points) {
      assert.ok(Math.hypot(point.x - ENTRANCE.x, point.z - ENTRANCE.z) < 4.5, 'Fallback 應貼近入口廣場');
      assert.equal(circleOverlaps(obstacles, point.x, point.z, SAFE_SPAWN_NPC_RADIUS), false);
    }
  });

  it('即使指定 0 次隨機採樣，也保證生得出點且彼此不重疊', () => {
    const result = findSafeSpawnPoints({
      landRadius: ISLAND_RADIUS,
      obstacles: [{ x: 0, z: 1, radius: 1.5 }],
      heightAt: FLAT,
      entrance: ENTRANCE,
      count: 2,
      attempts: 0,
      random: seededRandom(43),
    });
    assert.equal(result.fallback, true);
    assert.equal(result.points.length, 2);
    assert.ok(Math.hypot(
      result.points[0].x - result.points[1].x,
      result.points[0].z - result.points[1].z,
    ) >= SAFE_SPAWN_MIN_GAP - 1e-9);
  });

  it('檢查器與生成結果一致：安全判定即為四重過濾的聯集', () => {
    const obstacles: SpawnCircle[] = [{ x: 1, z: 0, radius: 1.2 }];
    const options = {
      landRadius: ISLAND_RADIUS,
      obstacles,
      heightAt: FLAT,
      entrance: ENTRANCE,
      count: 2,
      reserved: [{ x: 0, z: 5, radius: 0.34 }],
      random: seededRandom(47),
    };
    const checker = createSafeSpawnChecker(options);
    const result = findSafeSpawnPoints(options);
    for (const point of result.points) assert.equal(checker.isSafe(point.x, point.z), true);
    // 建築中心、海岸外、保留點上都不安全。
    assert.equal(checker.isSafe(1, 0), false);
    assert.equal(checker.isSafe(ISLAND_RADIUS, 0), false);
    assert.equal(checker.isSafe(0, 5), false);
  });
});
