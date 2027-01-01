/**
 * 古剎島「換廟即回到入口山門」的姿勢與鏡頭（純計算）。
 *
 * 四大古剎共用同一座島台與同一條石板參道，所以換古剎時角色一律回到
 * `TEMPLE_SPAWN`（島台西端登島口）、面向 +X 的雷門方向，鏡頭同時轉回
 * 角色背後、正對參道的入口視角。這支檔只算數字，3D 由
 * `useTempleWalker`（角色）與 `templeCameraRig`（鏡頭）各自套用。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TEMPLE_ISLAND_ARRIVAL } from '../../../../data/culture/templeIsland';
import { TEMPLE_SPAWN, templeIslandHeightAt } from './templeIslandWalk';

/** 登島起點的面向（弧度）：沿參道望向 +X 的雷門。 */
export const TEMPLE_SPAWN_FACING = TEMPLE_ISLAND_ARRIVAL.facing;

/** 入口鏡頭的俯仰角與跟隨距離（公尺）。 */
export const TEMPLE_ENTRANCE_CAMERA = {
  pitch: 0.56,
  distance: 15,
  distanceMobile: 18,
} as const;

export interface TemplePose {
  x: number;
  y: number;
  z: number;
  facing: number;
}

export interface TempleEntranceView {
  /** 環景鏡頭的方位角：角色背後（面向 + π），鏡頭正對參道。 */
  yaw: number;
  pitch: number;
  distance: number;
}

/** 角度收斂到 (-π, π]，換廟後鏡頭不會繞遠路轉半圈。 */
export function normalizeTempleAngle(angle: number): number {
  const wrapped = ((angle + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  return wrapped - Math.PI;
}

/** 入口山門登島起點：腳底貼著島台地坪的完整姿勢。 */
export function templeSpawnPose(): TemplePose {
  const [x, z] = TEMPLE_SPAWN;
  return { x, y: templeIslandHeightAt(x, z), z, facing: TEMPLE_SPAWN_FACING };
}

/** 入口正前方視角：站在角色背後、正對參道，手機端鏡頭再退遠一點。 */
export function templeEntranceView(mobile = false): TempleEntranceView {
  return {
    yaw: normalizeTempleAngle(TEMPLE_SPAWN_FACING + Math.PI),
    pitch: TEMPLE_ENTRANCE_CAMERA.pitch,
    distance: mobile ? TEMPLE_ENTRANCE_CAMERA.distanceMobile : TEMPLE_ENTRANCE_CAMERA.distance,
  };
}
