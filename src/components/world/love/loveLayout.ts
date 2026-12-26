/**
 * 戀愛心動島的場景組裝輔助（顯示層）。
 *
 * 地形高度、運河幾何與碰撞純函式已下沉到 `src/features/love/`；
 * 這裡只保留與場景／排版相關的常數與查詢，並 re-export 這些純函式，
 * 讓既有 `./loveLayout` 的 import 完全不用改。
 */
import { LOVE_NPC_BY_ID, type LoveNpcSpec } from '../../../data/love/npcs';
import { loveDateStaging } from '../../../features/love/selectors/loveDateSpotStaging';
import { LOVE_STAGE_FRONT_TARGET } from '../../../features/love/engine/loveTeleportTargets';
import { isLoveBlocked } from '../../../features/love/selectors/loveCollision';
import { getLoveGroundHeight } from '../../../features/love/selectors/loveTerrainHeights';
import type { LoveNpcId } from '../../../features/love/types';
import {
  LOVE_DOCK_END_Z,
  LOVE_PLAZA_RADIUS,
  LOVE_STAGE_SINGER,
  LOVE_ZONES,
  type LoveZoneId,
} from '../../../data/love/island';

export {
  LOVE_BRIDGE_PLANK_HALF_THICKNESS,
  LOVE_BRIDGE_POINTS,
  distanceToLoveCanal,
  isInsideLoveCanal,
  loveBridgeHeight,
  loveCanalLength,
  loveCanalPointAt,
} from '../../../features/love/selectors/loveCanalGeometry';
export {
  getLoveGroundHeight,
  loveStairHeight,
  loveStageHeight,
} from '../../../features/love/selectors/loveTerrainHeights';
export {
  LOVE_BOUNDS,
  isLoveBlocked,
  isLoveCliffBlocked,
  resolveLoveWalk,
} from '../../../features/love/selectors/loveCollision';
export { LOVE_WALK_SURFACE } from '../../../features/love/engine/loveWalkSurface';

export {
  LOVE_BOARDWALK_SURFACE_Y,
  LOVE_COAST,
  LOVE_HIGHLAND,
  LOVE_SAND_SURFACE_Y,
  LOVE_STAGE,
  LOVE_STAGE_STAIR,
} from '../../../data/love/island';

export const LOVE_SPAWN: [number, number] = [0, 48];
export const LOVE_WATER_Y = -0.42;

/**
 * Live 演唱時的歌手站位：固定在舞台中央麥克風前、面向 +Z 觀眾側，
 * 由 `performing` 律動帶動全身，不參與一般巡遊排班。
 */
export function loveStageSingerSpec(npcId: LoveNpcId): LoveNpcSpec | null {
  const spec = LOVE_NPC_BY_ID.get(npcId);
  if (!spec) return null;
  return { ...spec, position: [LOVE_STAGE_SINGER.x, LOVE_STAGE_SINGER.z], rotation: 0, stationary: true };
}

function insideRect(x: number, z: number, minX: number, maxX: number, minZ: number, maxZ: number) {
  return x >= minX && x <= maxX && z >= minZ && z <= maxZ;
}

export function loveZoneAt(x: number, z: number): LoveZoneId | null {
  if (Math.hypot(x, z - 35) <= LOVE_PLAZA_RADIUS) return 'dock';
  for (const zone of LOVE_ZONES) {
    const [cx, cz] = zone.center;
    const [width, depth] = zone.size;
    if (insideRect(x, z, cx - width / 2, cx + width / 2, cz - depth / 2, cz + depth / 2)) return zone.id;
  }
  return null;
}

/**
 * 心動劇場傳送站位：用場景的真實地面高度與碰撞體檢查兩個站點。
 * 不合法的資料（落水／卡進家具／高低差）一律回傳 null，由場景拒絕演出。
 */
export function loveCutscenePlacement(npcId: LoveNpcId) {
  const staging = loveDateStaging(npcId, getLoveGroundHeight, isLoveBlocked);
  if (!staging || staging.blocked || !staging.level) return null;
  return staging;
}

export type LoveLandmark = { id: string; name: string; x: number; z: number; yaw?: number };

/** 碼頭末端與五個區塊的傳送點；雷達面板與測試會共用。 */
export const LOVE_LANDMARKS: readonly LoveLandmark[] = [
  { id: 'dock', name: '心動廣場噴水池', x: 0, z: 40.2 },
  { id: 'dock-end', name: '木棧道碼頭末端', x: 0, z: LOVE_DOCK_END_Z },
  { id: 'coast', name: '海風露天咖啡廳', x: -41, z: 15 },
  { id: 'shrine', name: '結緣神社本殿', x: 0, z: -30 },
  { id: 'market', name: '運河祭典街', x: 43, z: 12 },
  { id: 'stage', name: '星光舞台', x: LOVE_STAGE_FRONT_TARGET.x, z: LOVE_STAGE_FRONT_TARGET.z, yaw: LOVE_STAGE_FRONT_TARGET.yaw },
];

export function loveTeleportPoint(id: string): { x: number; z: number; yaw?: number } | null {
  const landmark = LOVE_LANDMARKS.find((entry) => entry.id === id);
  return landmark ? { x: landmark.x, z: landmark.z, yaw: landmark.yaw } : null;
}
