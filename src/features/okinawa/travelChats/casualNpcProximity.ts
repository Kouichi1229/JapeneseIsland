/**
 * 自由對話 NPC 的感應圈（純計算）。
 *
 * 一般 NPC 站定不動；慢步老奶奶的位置由巡邏引擎即時算出，
 * 因此玩家真的靠近她走動的位置才會亮起對話提示。3D 場景與玩家感應共用同一份資料。
 */
import {
  OKINAWA_CASUAL_NPCS,
  OKINAWA_GRANDMA_NPC_ID,
  type OkinawaCasualNpc,
} from '../../../data/okinawa/travelCasualChats';
import { okinawaGrandmaPatrolPoint } from '../engine/okinawaGrandmaPatrol';

export const OKINAWA_CASUAL_NEAR_RADIUS = 2.2;
/** 老奶奶走得很慢，感應圈略大，讓玩家不必追著她跑。 */
export const OKINAWA_GRANDMA_NEAR_RADIUS = 2.8;

export function okinawaCasualNpcWorldPoint(
  npc: OkinawaCasualNpc,
  elapsedSeconds: number,
): { x: number; z: number } {
  if (npc.id === OKINAWA_GRANDMA_NPC_ID) {
    const point = okinawaGrandmaPatrolPoint(elapsedSeconds);
    return { x: point.x, z: point.z };
  }
  return { x: npc.position[0], z: npc.position[1] };
}

export function okinawaCasualNpcRadius(npc: OkinawaCasualNpc): number {
  if (npc.nearRadius !== undefined) return npc.nearRadius;
  return npc.id === OKINAWA_GRANDMA_NPC_ID ? OKINAWA_GRANDMA_NEAR_RADIUS : OKINAWA_CASUAL_NEAR_RADIUS;
}

/** 目前感應範圍內最近的自由對話 NPC；沒有則回傳 null。 */
export function nearestOkinawaCasualNpc(
  x: number,
  z: number,
  elapsedSeconds: number,
): string | null {
  let nearestId: string | null = null;
  let nearestDistance = Infinity;
  for (const npc of OKINAWA_CASUAL_NPCS) {
    const point = okinawaCasualNpcWorldPoint(npc, elapsedSeconds);
    const radius = okinawaCasualNpcRadius(npc);
    const distance = Math.hypot(x - point.x, z - point.z);
    if (distance < radius && distance < nearestDistance) {
      nearestId = npc.id;
      nearestDistance = distance;
    }
  }
  return nearestId;
}
