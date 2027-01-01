/**
 * 荻町城跡展望台「雙筒望遠鏡賞景」的鏡頭計算（純計算）。
 *
 * 玩家走進望遠鏡前的感應圈或直接點望遠鏡，就會切到目鏡的長焦視角：
 * 機位固定在目鏡高度、視野角收窄成長焦，左右拖曳／滑動／方向鍵可以平滑環視山谷。
 * 機位、視野角、環視範圍與靈敏度集中在這裡，3D 相機與 UI 只讀同一份數字。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_OBSERVATORY } from '../../../data/shirakawa/zones';
import { shirakawaPropById } from '../../../data/shirakawa/worldProps';

export interface ShirakawaBinocularPose {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/** 望遠鏡目鏡高度：平台 2.4m ＋ 望遠鏡腳架 1.55m。 */
const BINOCULARS = shirakawaPropById('a-binoculars');
const EYE_Y = SHIRAKAWA_OBSERVATORY.height + 1.55;

export const SHIRAKAWA_BINOCULAR_VIEW = {
  /** 目鏡機位：貼在鏡筒正前方 28cm，鏡筒留在相機後方不會擋住視野。 */
  eye: {
    x: BINOCULARS ? BINOCULARS.x : 0,
    y: EYE_Y,
    z: (BINOCULARS ? BINOCULARS.z : -17.2) - 0.28,
  },
  /** 長焦視野角（度）：山谷聚落會被拉近填滿畫面。 */
  fov: 26,
  /** 俯角（弧度）：略微往下看莊川與合掌屋。 */
  pitch: -0.085,
  /** 注視距離（公尺）。 */
  distance: 34,
  /** 左右環視上限（弧度，約 ±24 度）。 */
  panLimit: 0.42,
  /** 拖曳靈敏度：每像素轉多少弧度。 */
  dragSensitivity: 0.0026,
  /** 方向鍵每秒轉多少弧度。 */
  keySpeed: 0.55,
  /** 每秒平滑係數。 */
  smoothing: 6.2,
} as const;

/** 環視角度夾制：玩家拖到極限就停在邊界，不會轉出山谷。 */
export function clampBinocularPan(pan: number): number {
  const limit = SHIRAKAWA_BINOCULAR_VIEW.panLimit;
  return Math.min(limit, Math.max(-limit, pan));
}

/**
 * 拖曳換算：`deltaX` 是「上一幀指標 x − 這一幀指標 x」。
 * 往左拖（正值）鏡頭往右轉，往右拖（負值）往左轉，跟抓住山谷左右滑動的手感一致。
 */
export function binocularPanFromDrag(pan: number, deltaX: number): number {
  return clampBinocularPan(pan + deltaX * SHIRAKAWA_BINOCULAR_VIEW.dragSensitivity);
}

/** 方向鍵換算：`direction` 為 +1（往右看）或 -1（往左看）。 */
export function binocularPanFromKeys(pan: number, direction: number, delta: number): number {
  return clampBinocularPan(pan + direction * SHIRAKAWA_BINOCULAR_VIEW.keySpeed * delta);
}

/** 這一幀鏡頭要往目鏡機位插值多少。 */
export function binocularBlend(delta: number): number {
  return 1 - Math.exp(-delta * SHIRAKAWA_BINOCULAR_VIEW.smoothing);
}

/**
 * 目鏡機位與注視點：`pan` 繞 Y 軸左右轉，`pitch` 固定往下看山谷。
 * 環視角度 0 代表正對山谷（-z），正值往 +x 轉。
 */
export function binocularCameraPose(pan: number): ShirakawaBinocularPose {
  const { eye, pitch, distance, fov } = SHIRAKAWA_BINOCULAR_VIEW;
  const clamped = clampBinocularPan(pan);
  const cosPitch = Math.cos(pitch);
  const direction = {
    x: Math.sin(clamped) * cosPitch,
    y: Math.sin(pitch),
    z: -Math.cos(clamped) * cosPitch,
  };
  return {
    position: [eye.x, eye.y, eye.z],
    target: [
      eye.x + direction.x * distance,
      eye.y + direction.y * distance,
      eye.z + direction.z * distance,
    ],
    fov,
  };
}
