/**
 * 運河長島的彩蛋 NPC 站位：依當下的雙層河堤走面、運河水面與攤位碰撞動態採樣。
 *
 * 這座島不是圓形，改用 `landTest` 描述「哪一步算陸地」：運河水面（含 1.5 內縮）
 * 一律不可站立，河堤與上層大道才走得到；攤位、樹列與玩家出生點都列入碰撞與保留點。
 */
import { ACTOR_RADIUS, CANAL_HALF_LENGTH, CANAL_UPPER_OUTER, CANAL_WATER_HALF, getCanalTerrainHeight } from '../islandLayout';
import { NPC_BODY_RADIUS } from '../../../features/world/engine/npcCollision';
import type { SpawnCircle } from '../../../features/world/engine/npcSafeSpawn';
import { buildEasterEggSpawnPlan, seededRandomFrom, type EasterEggSpawnPlan } from '../easterEggSpawnPlan';
import { SPAWN, TREE_LINE_X } from './canalSceneConfig';
import { YATAI } from './canalYatai';

const LAND_INSET = 1.5;
const WALK_LIMIT_Z = CANAL_HALF_LENGTH - 2;

function canalObstacles(): SpawnCircle[] {
  const obstacles: SpawnCircle[] = [];
  for (const stall of YATAI) obstacles.push({ x: stall.x, z: stall.z, radius: 1.05 });
  // 上層大道兩側的四季樹列：每 4 單位一棵，樹幹不可穿越。
  for (let z = -CANAL_HALF_LENGTH + 4; z <= CANAL_HALF_LENGTH - 4; z += 4) {
    for (const side of [-1, 1]) obstacles.push({ x: side * TREE_LINE_X, z, radius: 0.45 });
  }
  return obstacles;
}

export function canalEasterEggSpawnPlan(): EasterEggSpawnPlan {
  const walkInner = CANAL_WATER_HALF + LAND_INSET;
  return buildEasterEggSpawnPlan({
    landRadius: CANAL_UPPER_OUTER,
    landTest: (x, z) => Math.abs(x) >= walkInner
      && Math.abs(x) <= CANAL_UPPER_OUTER
      && Math.abs(z) <= WALK_LIMIT_Z,
    bounds: { minX: -CANAL_UPPER_OUTER, maxX: CANAL_UPPER_OUTER, minZ: -WALK_LIMIT_Z, maxZ: WALK_LIMIT_Z },
    obstacles: canalObstacles(),
    heightAt: getCanalTerrainHeight,
    entrance: SPAWN,
    reserved: [{ x: SPAWN.x, z: SPAWN.z, radius: ACTOR_RADIUS + NPC_BODY_RADIUS }],
    preferred: [
      { x: 14.4, z: 30 },
      { x: -14.4, z: 12 },
      { x: 14.4, z: -20 },
    ],
    count: 2,
    coastInset: LAND_INSET,
    random: seededRandomFrom('canal-island'),
  });
}
