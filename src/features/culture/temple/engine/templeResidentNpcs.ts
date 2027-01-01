/**
 * 古剎島駐守 NPC 的實體碰撞圓（純資料＋純計算）。
 *
 * 納經所的僧侶站在櫃檯後方，四座古剎共用同一個站位；玩家走到納經所前
 * 領印時不會穿進僧侶身體。半徑與路人 NPC 共用 `NPC_BODY_RADIUS`，
 * 玩家端的推出由 `features/world/engine/npcCollision` 的
 * `pushActorOutOfCircles` 統一處理。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TEMPLE_NOKYOSHO } from '../../../../data/culture/templeIsland';
import { NPC_BODY_RADIUS, type NpcCircle } from '../../../world/engine/npcCollision';

/** 僧侶站位（世界座標、腳底貼著島台地坪）。 */
export const TEMPLE_RESIDENT_NPCS: readonly NpcCircle[] = [
  { x: TEMPLE_NOKYOSHO.monk.x, z: TEMPLE_NOKYOSHO.monk.z, radius: NPC_BODY_RADIUS },
];

export function templeResidentNpcCircles(): readonly NpcCircle[] {
  return TEMPLE_RESIDENT_NPCS;
}
