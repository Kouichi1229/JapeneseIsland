/**
 * 戀愛心動島「NPC 位置雷達」的落地點（純座標計算，不碰 React／three）。
 *
 * 雷達的原則是「傳送到角色面前、而不是角色身上」：落地點必須是可站立空地，
 * 且角色面向目標。星光舞台的落地點固定在舞台正前方觀眾席入口，
 * 避開舞台背板、音箱與三層觀眾長椅的碰撞箱。
 */
import { LOVE_NPC_BY_ID } from '../../../data/love/npcs';
import { LOVE_STAGE_PLATFORM } from '../../../data/love/island';
import type { LoveNpcId } from '../types';

export type LoveTeleportTarget = { x: number; z: number; yaw: number };

/** 玩家與 NPC 保持的落地距離。 */
export const LOVE_NPC_TELEPORT_GAP = 1.6;
/** 舞台前沿外側的觀眾席空地：距台面邊緣 2.9m，正面對舞台上的 Reina。 */
export const LOVE_STAGE_FRONT_TARGET: LoveTeleportTarget = {
  x: LOVE_STAGE_PLATFORM.x,
  z: LOVE_STAGE_PLATFORM.z + LOVE_STAGE_PLATFORM.radius + 2.9,
  yaw: Math.PI,
};

function frontOf(x: number, z: number, rotation: number, gap: number): LoveTeleportTarget {
  return {
    x: x + Math.sin(rotation) * gap,
    z: z + Math.cos(rotation) * gap,
    yaw: rotation + Math.PI,
  };
}

/**
 * 點擊 NPC 的落地點：站在角色正前方 `LOVE_NPC_TELEPORT_GAP` 公尺，
 * 並回頭面向該角色。Haru 與 Reina 使用各自的安全站位。
 */
export function loveNpcTeleportTarget(npcId: string): LoveTeleportTarget | null {
  const npc = LOVE_NPC_BY_ID.get(npcId as LoveNpcId);
  if (!npc) return null;
  if (npc.id === 'reina') return LOVE_STAGE_FRONT_TARGET;
  if (npc.id === 'haru') return frontOf(npc.position[0], npc.position[1], npc.rotation, LOVE_NPC_TELEPORT_GAP);
  // 其他角色沿用原本「站在角色前方 2.2m」的習慣，但同樣面向角色。
  return frontOf(npc.position[0], npc.position[1], 0, 2.2);
}
