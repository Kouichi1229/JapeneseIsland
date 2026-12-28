/**
 * 劇場限定場景的切換與返回座標（純邏輯）。
 *
 * - `loveTheaterSceneFor`：判斷該角色是否有專屬劇場場景（只有 haru／ren）。
 * - `loveTheaterStageCenter`：把場景原點放在兩人約會站位的中點，玩家與角色都落在場景內。
 * - `loveTheaterReturnPoint`：劇場結束後要傳回的戀愛島原座標（呼叫端傳入演出前的位置）。
 */
import { LOVE_THEATER_NPC_IDS, LOVE_THEATER_SCENES, type LoveTheaterSceneKind } from '../../../data/love/theaterScenes';
import type { LoveCameraBounds, LoveCameraKeepOutCircle, LoveCameraObstacle } from './loveCameraCollision';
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

export type LoveTheaterCameraLimits = {
  bounds?: LoveCameraBounds;
  outside?: LoveCameraKeepOutCircle;
  obstacles: LoveCameraObstacle[];
};

/**
 * 劇場鏡頭的安全活動範圍。
 *
 * - 花田涼亭：鏡頭必須留在屋簷外，四根木柱列入視線遮蔽檢查，
 *   避免近身對話時鏡頭鑽進柱列、背景只剩柱子。
 * - 風鈴工坊：鏡頭限制在四面牆內（保留 0.9m 緩衝），
 *   原本固定在 +Z 的鏡頭才不會插進前牆。
 */
export function loveTheaterCameraLimits(
  kind: LoveTheaterSceneKind | null,
  center: { x: number; z: number },
): LoveTheaterCameraLimits {
  if (kind === 'flower-gazebo') {
    return {
      outside: { x: center.x, z: center.z, r: 6.2 },
      obstacles: [[-2.6, -2.8], [2.6, -2.8], [-2.6, 2.4], [2.6, 2.4]].map(([x, z]) => ({
        kind: 'circle' as const,
        x: center.x + x,
        z: center.z + z,
        r: 0.22,
      })),
    };
  }
  if (kind === 'wind-chime-workshop') {
    return {
      bounds: {
        minX: center.x - 5.7,
        maxX: center.x + 5.7,
        minZ: center.z - 4.7,
        maxZ: center.z + 4.7,
      },
      obstacles: [],
    };
  }
  return { obstacles: [] };
}
