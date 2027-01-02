import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import {
  ACTOR_RADIUS,
  islandGroundHeight,
  islandNpcPosition,
  islandObstacles,
  islandSpawnPoint,
} from '@/components/world/islandLayout';
import {
  EASTER_EGG_MAX_NPCS,
  buildEasterEggSpawnPlan,
  islandEasterEggSpawnPlan,
  seededRandomFrom,
} from '@/components/world/easterEggSpawnPlan';
import { NPC_BODY_RADIUS } from '@/features/world/engine/npcCollision';
import {
  SAFE_SPAWN_COAST_INSET,
  SAFE_SPAWN_NPC_RADIUS,
  SAFE_SPAWN_RESERVED_GAP,
} from '@/features/world/engine/npcSafeSpawn';

const SCALE = 1.5;
const island = islands.find((entry) => entry.id === 'adjective-island')!;
const RADIUS = island.radius ?? 3.5;
const EPS = 1e-6;

describe('彩蛋 NPC 動態站位・全站島嶼', () => {
  it('每座島都生得出兩個安全生成點，且全部落在陸地內縮範圍內', () => {
    for (const entry of islands) {
      const radius = entry.radius ?? 3.5;
      const plan = islandEasterEggSpawnPlan(entry, SCALE);
      assert.equal(plan.points.length, EASTER_EGG_MAX_NPCS, `${entry.id} 生不出彩蛋站位`);
      for (const point of plan.points) {
        const localX = point.x / SCALE;
        const localZ = point.z / SCALE;
        assert.ok(
          Math.hypot(localX, localZ) <= radius - SAFE_SPAWN_COAST_INSET + EPS,
          `${entry.id} 的生成點超出海岸安全線`,
        );
      }
    }
  });

  it('生成點與島上任何建築／山體／樹木碰撞圓零重疊（防活埋）', () => {
    for (const entry of islands) {
      const obstacles = islandObstacles(entry, true);
      for (const point of islandEasterEggSpawnPlan(entry, SCALE).points) {
        for (const obstacle of obstacles) {
          const gap = Math.hypot(point.x / SCALE - obstacle.x, point.z / SCALE - obstacle.z);
          assert.ok(
            gap >= obstacle.radius + SAFE_SPAWN_NPC_RADIUS - EPS,
            `${entry.id} 的彩蛋角色被壓進障礙物（${gap.toFixed(2)}）`,
          );
        }
      }
    }
  });

  it('腳底高度即時貼齊地形（斜坡、階梯與木棧橋都算得出來）', () => {
    for (const entry of islands) {
      for (const point of islandEasterEggSpawnPlan(entry, SCALE).points) {
        const surface = islandGroundHeight(entry, point.x / SCALE, point.z / SCALE) * SCALE;
        assert.ok(Math.abs(point.y - surface) < EPS, `${entry.id} 的生成點沒有貼齊地面`);
      }
    }
  });

  it('與玩家出生點、固定導覽 NPC 保持 2.5 單位以上間距', () => {
    for (const entry of islands) {
      const radius = entry.radius ?? 3.5;
      const [spawnX, spawnZ] = islandSpawnPoint(radius);
      const [guideX, guideZ] = islandNpcPosition(radius, entry);
      for (const point of islandEasterEggSpawnPlan(entry, SCALE).points) {
        const toSpawn = Math.hypot(point.x / SCALE - spawnX, point.z / SCALE - spawnZ);
        const toGuide = Math.hypot(point.x / SCALE - guideX, point.z / SCALE - guideZ);
        assert.ok(toSpawn >= SAFE_SPAWN_RESERVED_GAP + ACTOR_RADIUS - EPS, `${entry.id} 生成點擋在出生點上`);
        assert.ok(toGuide >= SAFE_SPAWN_RESERVED_GAP + NPC_BODY_RADIUS - EPS, `${entry.id} 生成點撞到導覽 NPC`);
      }
    }
  });

  it('同一座島重複計算得到同一組站位（不會每次重繪亂跳）', () => {
    const first = islandEasterEggSpawnPlan(island, SCALE);
    const second = islandEasterEggSpawnPlan(island, SCALE);
    assert.deepEqual(first.points, second.points);
    assert.equal(first.fallback, second.fallback);
  });

  it('島上臨時加蓋新建築後，彩蛋角色會自動換位置避開（不再被活埋）', () => {
    const [spawnX, spawnZ] = islandSpawnPoint(RADIUS);
    const [guideX, guideZ] = islandNpcPosition(RADIUS, island);
    const base = islandEasterEggSpawnPlan(island, 1);
    const walled = base.points[0];
    const obstacles = [
      ...islandObstacles(island, true),
      // 直接把一棟大木屋蓋在原本的生成點上。
      { x: walled.x, z: walled.z, radius: 2.4 },
    ];
    const plan = buildEasterEggSpawnPlan({
      landRadius: RADIUS,
      obstacles,
      heightAt: (x, z) => islandGroundHeight(island, x, z),
      entrance: { x: spawnX, z: spawnZ },
      reserved: [
        { x: spawnX, z: spawnZ, radius: ACTOR_RADIUS },
        { x: guideX, z: guideZ, radius: NPC_BODY_RADIUS },
      ],
      count: EASTER_EGG_MAX_NPCS,
      random: seededRandomFrom(island.id),
    });
    assert.equal(plan.points.length, EASTER_EGG_MAX_NPCS);
    for (const point of plan.points) {
      const gap = Math.hypot(point.x - walled.x, point.z - walled.z);
      assert.ok(gap >= 2.4 + SAFE_SPAWN_NPC_RADIUS - EPS, `新建築仍然壓住彩蛋角色（${gap.toFixed(2)}）`);
    }
  });
});
