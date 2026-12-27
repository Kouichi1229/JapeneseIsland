/**
 * 對話鏡頭的對焦點（純計算）。
 *
 * 靠近 NPC 打開對話面板時，相機不再死盯玩家，而是對焦在 NPC 中上方，
 * 並把人物推向畫面上半部，讓底部對話框不會蓋住 3D 角色。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { OKINAWA_LEVEL_BY_ID, type OkinawaLevelId } from '../../../data/okinawa';
import { OKINAWA_CASUAL_NPC_BY_ID } from '../../../data/okinawa/travelCasualChats';
import { okinawaGrandmaPatrolPoint } from './okinawaGrandmaPatrol';
import {
  okinawaSceneHeightAt,
  sceneMapForCasualNpc,
  sceneMapForLevel,
  type OkinawaSceneMapId,
} from './okinawaSceneMaps';

export interface OkinawaDialogueFocusPoint {
  x: number;
  z: number;
  /** 人物站立的地面高度。 */
  groundY: number;
  /** 鏡頭看向的高度：略低於腳底，讓整個人物落在畫面上半部。 */
  lookY: number;
}

/** 依對話對象 ID（主線關卡或自由對話 NPC）算出即時對焦點。 */
export function okinawaDialogueFocusPoint(
  focusId: string,
  elapsedSeconds: number,
): OkinawaDialogueFocusPoint | null {
  const level = OKINAWA_LEVEL_BY_ID.get(focusId as OkinawaLevelId);
  if (level) {
    const [x, z] = level.npcPosition;
    return focusAt(sceneMapForLevel(level.id), x, z);
  }
  const npc = OKINAWA_CASUAL_NPC_BY_ID.get(focusId);
  if (!npc) return null;
  const point = npc.id === 'pokago-grandma'
    ? okinawaGrandmaPatrolPoint(elapsedSeconds)
    : { x: npc.position[0], z: npc.position[1] };
  return focusAt(sceneMapForCasualNpc(npc.id), point.x, point.z);
}

function focusAt(mapId: OkinawaSceneMapId, x: number, z: number): OkinawaDialogueFocusPoint {
  const groundY = okinawaSceneHeightAt(mapId, x, z);
  return { x, z, groundY, lookY: groundY - 0.45 };
}

export interface OkinawaDialogueCameraPose {
  x: number;
  y: number;
  z: number;
  lookX: number;
  lookY: number;
  lookZ: number;
}

/** 對話鏡頭：站在玩家這一側、略高於 NPC 的位置，把人物框在畫面上半部。 */
export function okinawaDialogueCameraPose(
  focus: OkinawaDialogueFocusPoint,
  playerX: number,
  playerZ: number,
): OkinawaDialogueCameraPose {
  const dx = playerX - focus.x;
  const dz = playerZ - focus.z;
  const distance = Math.hypot(dx, dz);
  const dirX = distance > 0.35 ? dx / distance : 0;
  const dirZ = distance > 0.35 ? dz / distance : 1;
  const back = 5.4;
  return {
    x: focus.x + dirX * back,
    y: focus.groundY + 2.5,
    z: focus.z + dirZ * back,
    lookX: focus.x,
    lookY: focus.lookY,
    lookZ: focus.z,
  };
}
