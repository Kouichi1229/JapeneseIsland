'use client';

/**
 * 單島漫遊的「玩家 ↔ NPC」圓形碰撞登記表。
 *
 * 駐守 NPC（導覽人偶、致敬角色）的位置由 `islandNpcPosition` 與
 * `easterEggSpawnPlan` 依當下地形動態算出，路人的即時座標由 `TouristNpcs` 每幀寫進
 * `registry`；玩家每一步都以「玩家半徑 + NPC 半徑」把所有 NPC 推開，
 * 因此走近任何一位 NPC 都會自然停在身旁對話，絕不互相重疊穿模。
 * 純推開的數學在 `features/world/engine/npcCollision`。
 */
import { useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import type { Island } from '../../types';
import { getNpcLines } from './scenes/WorldActors';
import { islandNpcPosition } from './islandLayout';
import {
  NPC_BODY_RADIUS,
  pushActorOutOfCircles,
  type NpcCircle,
} from '../../features/world/engine/npcCollision';

export interface IslandNpcCollisionOptions {
  island: Island;
  radius: number;
  /** 致敬角色（彩蛋 NPC）的世界座標落點。 */
  eggSlots: ReadonlyArray<{ x: number; z: number }>;
  locale: 'zh-TW' | 'en';
  /** 世界座標 → 島嶼本地座標的縮放倍率。 */
  scale: number;
  /** 玩家半徑（`ACTOR_RADIUS`）。 */
  playerRadius: number;
}

export interface IslandNpcCollision {
  /** 路人每幀更新的即時座標登記表（島嶼本地座標）。 */
  registry: MutableRefObject<NpcCircle[]>;
  /** 把玩家落點推出所有 NPC。 */
  pushOut: (x: number, z: number) => { x: number; z: number };
}

export function useIslandNpcCircles({
  island,
  radius,
  eggSlots,
  locale,
  scale,
  playerRadius,
}: IslandNpcCollisionOptions): IslandNpcCollision {
  const registry = useRef<NpcCircle[]>([]);
  const residents = useMemo<NpcCircle[]>(() => {
    const circles: NpcCircle[] = [];
    const [guideX, guideZ] = islandNpcPosition(radius, island);
    if (getNpcLines(island.id, locale)?.length) {
      circles.push({ x: guideX, z: guideZ, radius: NPC_BODY_RADIUS });
    }
    for (const slot of eggSlots) {
      circles.push({ x: slot.x / scale, z: slot.z / scale, radius: NPC_BODY_RADIUS });
    }
    return circles;
  }, [eggSlots, island, locale, radius, scale]);

  const pushOut = useMemo(() => (x: number, z: number) => {
    const pushed = pushActorOutOfCircles({ x, z }, [...residents, ...registry.current], playerRadius);
    return pushed.hit ? { x: pushed.x, z: pushed.z } : { x, z };
  }, [playerRadius, residents]);

  return { registry, pushOut };
}
