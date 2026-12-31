/**
 * 和田家室內座敷的玩家走面（純計算）。
 *
 * 室內只有一個房間，走動一律：
 * 1. 夾回四面牆內側（保留玩家半徑淨距）；
 * 2. 推開下沉式圍爐裏的炭火邊框；
 * 3. 推開四張榻榻米坐墊。
 * 機位與淨距仍由 `shirakawaInterior.ts` 管理，本檔只管玩家站哪裡。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_FOLLOW_CAMERA, SHIRAKAWA_INTERIOR_WALK } from '../../../data/shirakawa/player';
import {
  SHIRAKAWA_INTERIOR_CAMERA,
  SHIRAKAWA_INTERIOR_ENTRY,
  SHIRAKAWA_INTERIOR_SEATS,
  SHIRAKAWA_IRORI,
  SHIRAKAWA_ROOM,
} from './shirakawaInterior';
import { clampCircleInRect, pushCircleOutOfRect, type Rect2D } from './shirakawaGeometry';

const ROOM_RECT: Rect2D = { x: 0, z: 0, width: SHIRAKAWA_ROOM.width, depth: SHIRAKAWA_ROOM.depth };
const SEAT_SIZE = 0.78;

/** 圍爐裏邊框外緣：走道要留出火塘邊框與玩家半徑。 */
const IRORI_RECT: Rect2D = {
  x: SHIRAKAWA_IRORI.x,
  z: SHIRAKAWA_IRORI.z,
  width: SHIRAKAWA_IRORI.size + 0.36,
  depth: SHIRAKAWA_IRORI.size + 0.36,
};

export function shirakawaInteriorWalkHeight(): number {
  return SHIRAKAWA_ROOM.floorY;
}

/** 室內出生點：門口內側，面向圍爐裏。 */
export function shirakawaInteriorSpawn(): { x: number; z: number } {
  return shirakawaInteriorResolve(SHIRAKAWA_INTERIOR_ENTRY.x, SHIRAKAWA_INTERIOR_ENTRY.z);
}

/** 把玩家夾回榻榻米走道：牆面、圍爐裏與坐墊都不能穿過去。 */
export function shirakawaInteriorResolve(x: number, z: number): { x: number; z: number } {
  const radius = SHIRAKAWA_INTERIOR_WALK.radius;
  const inside = clampCircleInRect(x, z, ROOM_RECT, radius);
  let point = inside;
  const blockers: Rect2D[] = [
    IRORI_RECT,
    ...SHIRAKAWA_INTERIOR_SEATS.map((seat) => ({
      x: seat.x,
      z: seat.z,
      width: SEAT_SIZE,
      depth: SEAT_SIZE,
    })),
  ];
  for (let pass = 0; pass < 2; pass += 1) {
    let moved = false;
    for (const blocker of blockers) {
      const pushed = pushCircleOutOfRect(point.x, point.z, blocker, radius + SHIRAKAWA_INTERIOR_WALK.seatPadding);
      if (!pushed) continue;
      point = pushed;
      moved = true;
    }
    if (!moved) break;
  }
  return clampCircleInRect(point.x, point.z, ROOM_RECT, radius);
}

/** 室內搭話站位：站在女將前方 1m，不會踩進坐墊或圍爐裏。 */
export function shirakawaInteriorTalkStand(npc: { x: number; z: number; facing: number }): { x: number; z: number } {
  return shirakawaInteriorResolve(npc.x + Math.sin(npc.facing), npc.z + Math.cos(npc.facing));
}

/**
 * 室內機位的注視點：固定安全機位不動，只把視線往玩家的頭頂拉一部分，
 * 角色在房間裡走動時鏡頭會自然跟拍，又不會穿牆。
 */
export function shirakawaInteriorCameraLook(
  x: number,
  groundY: number,
  z: number,
): [number, number, number] {
  const blend = SHIRAKAWA_INTERIOR_WALK.lookBlend;
  const [targetX, targetY, targetZ] = SHIRAKAWA_INTERIOR_CAMERA.target;
  const headY = groundY + SHIRAKAWA_FOLLOW_CAMERA.targetHeight;
  return [
    targetX + (x - targetX) * blend,
    targetY + (headY - targetY) * blend,
    targetZ + (z - targetZ) * blend,
  ];
}
