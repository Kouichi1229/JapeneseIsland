/**
 * 劇場限定場景的切換與返回座標（純邏輯）。
 *
 * - `loveTheaterSceneFor`：判斷該角色是否有專屬劇場場景（只有 haru／ren）。
 * - `loveTheaterStageCenter`：把場景原點放在兩人約會站位的中點，玩家與角色都落在場景內。
 * - `loveTheaterReturnPoint`：劇場結束後要傳回的戀愛島原座標（呼叫端傳入演出前的位置）。
 */
import { LOVE_THEATER_NPC_IDS, LOVE_THEATER_SCENES, type LoveTheaterSceneKind } from '../../../data/love/theaterScenes';
import type { LoveNpcId } from '../types';

export function loveTheaterSceneFor(npcId: string | null | undefined): LoveTheaterSceneKind | null {
  if (!npcId) return null;
  if (!LOVE_THEATER_NPC_IDS.includes(npcId as LoveNpcId)) return null;
  const spec = Object.values(LOVE_THEATER_SCENES).find((scene) => scene.npcId === npcId);
  return spec?.kind ?? null;
}

export function loveTheaterSceneSpec(kind: LoveTheaterSceneKind) {
  return LOVE_THEATER_SCENES[kind];
}

/** 場景中心＝角色站位與玩家傳送點的中點，兩人都會在場景中央面對面。 */
export function loveTheaterStageCenter(spot: {
  x: number;
  z: number;
  player: { x: number; z: number };
}): { x: number; z: number } {
  return {
    x: (spot.x + spot.player.x) / 2,
    z: (spot.z + spot.player.z) / 2,
  };
}

/**
 * 劇場結束後的返回座標：一律回到演出前自由探索時的位置，
 * 不沿用劇場內的傳送點，玩家不會被留在約會場景或掉進海裡。
 */
export function loveTheaterReturnPoint(restore: { x: number; z: number }): { x: number; z: number } {
  return { x: restore.x, z: restore.z };
}

/** 場景地板高度：沿用約會站位的真實地面高度，避免專屬場景浮空或陷地。 */
export function loveTheaterFloorY(
  center: { x: number; z: number },
  groundHeight: (x: number, z: number) => number,
): number {
  return groundHeight(center.x, center.z);
}
