/**
 * 彩蛋 NPC 的站位計畫：把島嶼當下的地形與碰撞交給
 * `features/world/engine/npcSafeSpawn` 動態採樣，回傳世界座標的安全生成點。
 *
 * 這裡只做「把島嶼資料換成演算法輸入」的轉接，不含任何寫死座標：
 * 島嶼一改地形、換擺設或加建築，站位會自動跟著重算，不會再被活埋。
 */
import type { Island } from '../../types';
import {
  ACTOR_RADIUS,
  islandGroundHeight,
  islandNpcPosition,
  islandObstacles,
  islandSpawnPoint,
  resolveIslandSpots,
} from './islandLayout';
import { NPC_BODY_RADIUS } from '../../features/world/engine/npcCollision';
import {
  SAFE_SPAWN_COAST_INSET,
  SAFE_SPAWN_NPC_RADIUS,
  SAFE_SPAWN_RESERVED_GAP,
  findSafeSpawnPoints,
  type SafeSpawnPoint,
  type SafeSpawnOptions,
  type SpawnCandidate,
  type SpawnCircle,
  type SpawnExclusion,
} from '../../features/world/engine/npcSafeSpawn';
import { tateyamaSnowCorridorExclusions } from '../../features/world/engine/tateyamaSpawnExclusions';

/** 每座島最多同時登場的彩蛋角色數（與 `pickIslandEasterEggs` 的上限一致）。 */
export const EASTER_EGG_MAX_NPCS = 2;
/** 候選站位離景點碰撞圈的額外距離：站到景點旁而不是踩在景點上。 */
const SPOT_OFFSET = 2.3;

export type EasterEggSpawnPlan = {
  /** 世界座標的安全生成點（含腳底高度）。 */
  points: SafeSpawnPoint[];
  /** 是否動用了 Fallback（極端地形隨機採樣未命中）。 */
  fallback: boolean;
};

/** 以字串產生穩定的偽隨機：同一座島每次重繪都得到同一組站位。 */
export function seededRandomFrom(text: string): () => number {
  let state = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    state ^= text.charCodeAt(index);
    state = Math.imul(state, 16777619);
  }
  let value = state >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

/** 景點旁的安全候選點：沿「離島心」方向退到景點碰撞圈之外。 */
function spotCandidates(offsets: readonly (readonly [number, number])[]): SpawnCandidate[] {
  return offsets.map(([x, z]) => {
    const distance = Math.hypot(x, z) || 1;
    return { x: x + (x / distance) * SPOT_OFFSET, z: z + (z / distance) * SPOT_OFFSET };
  });
}

/** 把一份演算法輸入跑成世界座標的站位計畫。 */
export function buildEasterEggSpawnPlan(
  options: SafeSpawnOptions,
  scale = 1,
): EasterEggSpawnPlan {
  const result = findSafeSpawnPoints(options);
  return {
    points: result.points.map((point) => ({ x: point.x * scale, z: point.z * scale, y: point.y * scale })),
    fallback: result.fallback,
  };
}

/**
 * 島上追加的「立體禁止生成區」。
 *
 * 立山黑部的雪之大谷是整座島最窄的峽谷：兩側雪壁之間只剩一條步道，
 * 紅白觀光巴士又停在步道上。這裡把雪壁狹縫與巴士包圍盒（含車頂上方）
 * 明確列為禁止生成區，彩蛋角色永遠不會被生在車頂或卡進雪壁縫裡。
 */
export function islandSpawnExclusions(island: Island): SpawnExclusion[] {
  if (island.landmarkType !== 'snow-corridor') return [];
  const spot = resolveIslandSpots(island).find((entry) => entry.id === 'extent-spot-1');
  if (!spot) return [];
  return tateyamaSnowCorridorExclusions(spot.offset[0], spot.offset[1]);
}

/**
 * 單島漫遊：用島嶼當下的走面高度與全部碰撞圓動態採樣。
 * 玩家出生點與固定導覽 NPC 列為保留點，彩蛋角色至少離它們 2.5 單位。
 */
export function islandEasterEggSpawnPlan(island: Island, scale = 1): EasterEggSpawnPlan {
  const radius = island.radius ?? 3.5;
  const [spawnX, spawnZ] = islandSpawnPoint(radius);
  const [guideX, guideZ] = islandNpcPosition(radius, island);
  const obstacles: SpawnCircle[] = islandObstacles(island, true);
  const reserved: SpawnCircle[] = [
    { x: spawnX, z: spawnZ, radius: ACTOR_RADIUS },
    { x: guideX, z: guideZ, radius: NPC_BODY_RADIUS },
  ];
  return buildEasterEggSpawnPlan({
    landRadius: radius,
    obstacles,
    heightAt: (x, z) => islandGroundHeight(island, x, z),
    entrance: { x: spawnX, z: spawnZ },
    exclusions: islandSpawnExclusions(island),
    reserved,
    preferred: spotCandidates(resolveIslandSpots(island).map((spot) => spot.offset)),
    count: EASTER_EGG_MAX_NPCS,
    coastInset: SAFE_SPAWN_COAST_INSET,
    npcRadius: SAFE_SPAWN_NPC_RADIUS,
    reservedGap: SAFE_SPAWN_RESERVED_GAP,
    random: seededRandomFrom(island.id),
  }, scale);
}
