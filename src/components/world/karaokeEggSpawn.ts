/**
 * 卡拉 OK 島（室內舞池）的彩蛋 NPC 站位：依當下的舞台、喇叭、沙發與固定 NPC 動態採樣。
 *
 * 房間地板是平的（`ROOM_FLOOR_Y`），但舞台、喇叭、沙發都是實體量體，
 * 彩蛋角色只會落在舞池外圈沒有障礙的空地上，不會卡進舞台或撞到駐唱 NPC。
 */
import { ACTOR_RADIUS } from './islandLayout';
import { NPC_BODY_RADIUS } from '../../features/world/engine/npcCollision';
import type { SpawnCircle } from '../../features/world/engine/npcSafeSpawn';
import { buildEasterEggSpawnPlan, seededRandomFrom, type EasterEggSpawnPlan } from './easterEggSpawnPlan';

const ROOM_FLOOR_Y = 0.06;
/** 可走半徑（與 `KaraokeLoungeScene` 的 `WALK_RADIUS` 一致）。 */
const ROOM_WALK_RADIUS = 10.6;
/** 玩家出生點。 */
const LOUNGE_SPAWN = { x: 0, z: 7.4 };
/** 舞台（z = -7.2）與兩側喇叭。 */
const STAGE = { x: 0, z: -7.2, radius: 4.2 };
const SPEAKERS = [{ x: -3.6, z: -6.6 }, { x: 3.6, z: -6.6 }];
/** 角落沙發。 */
const SOFA = { x: 6.4, z: 4.2, radius: 1.25 };
/** 四位駐唱 NPC 的固定站位。 */
const LOUNGE_NPC_SPOTS = [{ x: -4.4, z: 1.6 }, { x: 4.6, z: 2.2 }, { x: -5.2, z: -1.6 }, { x: 5.4, z: -1.2 }];

function loungeObstacles(): SpawnCircle[] {
  return [
    STAGE,
    ...SPEAKERS.map((speaker) => ({ x: speaker.x, z: speaker.z, radius: 0.7 })),
    SOFA,
  ];
}

export function karaokeEasterEggSpawnPlan(): EasterEggSpawnPlan {
  return buildEasterEggSpawnPlan({
    landRadius: ROOM_WALK_RADIUS + 1.5,
    obstacles: loungeObstacles(),
    heightAt: () => ROOM_FLOOR_Y,
    entrance: LOUNGE_SPAWN,
    reserved: [
      { x: LOUNGE_SPAWN.x, z: LOUNGE_SPAWN.z, radius: ACTOR_RADIUS },
      ...LOUNGE_NPC_SPOTS.map((spot) => ({ x: spot.x, z: spot.z, radius: NPC_BODY_RADIUS })),
    ],
    preferred: [{ x: -8.4, z: -3.4 }, { x: 8.4, z: -3.4 }, { x: 0, z: 5.4 }],
    count: 2,
    random: seededRandomFrom('karaoke-lounge'),
  });
}
