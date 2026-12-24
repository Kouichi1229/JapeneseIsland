/**
 * 心動劇場約會站位的貼地與碰撞檢查（純邏輯）。
 *
 * 角色與玩家座標來自 `data/love/heartEventStages.ts`，實際高度一律由
 * 呼叫端注入的 `groundHeight`（場景的 `getLoveGroundHeight`）現場計算，
 * 並用 `isBlocked`（`isLoveBlocked`）確認兩人都站在可站立處。
 * 不能寫死 Y 值，否則紅橋拱面、沙灘與舞台木地板會出現穿模。
 */
import { LOVE_DATE_SPOTS } from '../../../data/love/heartEventStages';
import type { LoveNpcId } from '../types';

export type LoveDateStance = { x: number; z: number; y: number };

export type LoveDateStaging = {
  npc: LoveDateStance;
  player: LoveDateStance;
  /** 兩人面對面距離（世界單位）。 */
  gap: number;
  /** 任一站點落在碰撞體或水面內。 */
  blocked: boolean;
  /** 兩人腳底高度差是否小於 1cm。 */
  level: boolean;
};

export function loveDateStaging(
  npcId: LoveNpcId,
  groundHeight: (x: number, z: number) => number,
  isBlocked: (x: number, z: number) => boolean,
): LoveDateStaging | null {
  const spot = LOVE_DATE_SPOTS[npcId];
  if (!spot) return null;
  const npc = { x: spot.x, z: spot.z, y: groundHeight(spot.x, spot.z) };
  const player = { x: spot.player.x, z: spot.player.z, y: groundHeight(spot.player.x, spot.player.z) };
  return {
    npc,
    player,
    gap: Math.hypot(player.x - npc.x, player.z - npc.z),
    blocked: isBlocked(npc.x, npc.z) || isBlocked(player.x, player.z),
    level: Math.abs(npc.y - player.y) < 0.01,
  };
}
