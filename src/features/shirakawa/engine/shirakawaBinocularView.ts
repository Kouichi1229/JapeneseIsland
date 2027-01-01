/**
 * 荻町城跡展望台「雙筒望遠鏡賞景」的鏡頭計算（純計算）。
 *
 * 玩家走進望遠鏡前的感應圈或直接點望遠鏡，就會切到目鏡的長焦視角：
 * 機位固定在目鏡高度，左右拖曳／滑動／方向鍵環視山谷，上下拖曳調整俯仰角，
 * 滾輪、雙指捏合與右下角 ＋／－ 按鈕調整倍率（動態收窄視野角）。
 * 機位、視野角、環視／俯仰範圍、倍率與靈敏度集中在這裡，3D 相機與 UI 只讀同一份數字。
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
  /** 1.0x 的長焦視野角（度）：山谷聚落會被拉近填滿畫面。 */
  fov: 26,
  /** 預設俯角（弧度）：略微往下看莊川與合掌屋。 */
  pitch: -0.085,
  /** 注視距離（公尺）。 */
  distance: 34,
  /** 左右環視上限（弧度，約 ±24 度）。 */
  panLimit: 0.42,
  /** 上下俯仰上限（弧度，約 ±26 度）：往下俯瞰屋舍窗光，也能抬頭看屋脊。 */
  pitchLimit: 0.46,
  /** 拖曳靈敏度：每像素轉多少弧度。 */
  dragSensitivity: 0.0026,
  /** 方向鍵每秒轉多少弧度。 */
  keySpeed: 0.55,
  /** 每秒平滑係數。 */
  smoothing: 6.2,
  /** 倍率：1.0x ～ 2.5x，`＋／－` 每次調整 0.25x。 */
  zoom: {
    min: 1,
    max: 2.5,
    step: 0.25,
    /** 滾輪靈敏度：每一格（deltaY 100）約 0.16x。 */
    wheelSensitivity: 0.0016,
  },
} as const;

/** 環視角度夾制：玩家拖到極限就停在邊界，不會轉出山谷。 */
export function clampBinocularPan(pan: number): number {
  const limit = SHIRAKAWA_BINOCULAR_VIEW.panLimit;
  return Math.min(limit, Math.max(-limit, pan));
}

/** 俯仰角度夾制：正值抬頭、負值低頭，一律留在 ±pitchLimit 內。 */
export function clampBinocularPitch(pitch: number): number {
  const limit = SHIRAKAWA_BINOCULAR_VIEW.pitchLimit;
  return Math.min(limit, Math.max(-limit, pitch));
}

/** 倍率夾制：1.0x ～ 2.5x。 */
export function clampBinocularZoom(zoom: number): number {
  const { min, max } = SHIRAKAWA_BINOCULAR_VIEW.zoom;
  if (!Number.isFinite(zoom)) return min;
  return Math.min(max, Math.max(min, zoom));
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

/**
 * 俯仰拖曳換算：`deltaY` 是「上一幀指標 y − 這一幀指標 y」。
 * 往上拖（正值）鏡頭抬頭，往下拖（負值）俯瞰山谷，跟抓住畫面上下滑動的手感一致。
 */
export function binocularPitchFromDrag(pitch: number, deltaY: number): number {
  return clampBinocularPitch(pitch + deltaY * SHIRAKAWA_BINOCULAR_VIEW.dragSensitivity);
}

/** 上下方向鍵換算：`direction` 為 +1（抬頭）或 -1（低頭）。 */
export function binocularPitchFromKeys(pitch: number, direction: number, delta: number): number {
  return clampBinocularPitch(pitch + direction * SHIRAKAWA_BINOCULAR_VIEW.keySpeed * delta);
}

/** 滾輪換算：往下滾（`deltaY` 正值）拉遠，往上滾拉近。 */
export function binocularZoomFromWheel(zoom: number, deltaY: number): number {
  return clampBinocularZoom(zoom - deltaY * SHIRAKAWA_BINOCULAR_VIEW.zoom.wheelSensitivity);
}

/** 右下角 ＋／－ 按鈕：`direction` 為 +1（放大）或 -1（縮小）。 */
export function binocularZoomStep(zoom: number, direction: number): number {
  const step = SHIRAKAWA_BINOCULAR_VIEW.zoom.step;
  return clampBinocularZoom(zoom + Math.sign(direction) * step);
}

/**
 * 雙指捏合：以手勢開始時的倍率為基準，兩指距離放大多少倍就放大同樣倍率。
 * 手指距離過小（手勢剛開始）時維持原倍率，不會突然跳到最大倍率。
 */
export function binocularPinchZoom(startZoom: number, startDistance: number, currentDistance: number): number {
  if (startDistance < 1 || currentDistance < 1) return clampBinocularZoom(startZoom);
  return clampBinocularZoom(startZoom * (currentDistance / startDistance));
}

/** 倍率 → 視野角：倍率越高視野越窄，1.0x 就是 `SHIRAKAWA_BINOCULAR_VIEW.fov`。 */
export function binocularFov(zoom: number): number {
  return SHIRAKAWA_BINOCULAR_VIEW.fov / clampBinocularZoom(zoom);
}

/** 這一幀鏡頭要往目鏡機位插值多少。 */
export function binocularBlend(delta: number): number {
  return 1 - Math.exp(-delta * SHIRAKAWA_BINOCULAR_VIEW.smoothing);
}

/**
 * 目鏡機位與注視點：`pan` 繞 Y 軸左右轉，`pitch` 上下俯仰，`zoom` 收窄視野角。
 * 環視角度 0 代表正對山谷（-z），正值往 +x 轉；俯仰正值抬頭、負值低頭。
 */
export function binocularCameraPose(
  pan: number,
  pitch: number = SHIRAKAWA_BINOCULAR_VIEW.pitch,
  zoom: number = SHIRAKAWA_BINOCULAR_VIEW.zoom.min,
): ShirakawaBinocularPose {
  const { eye, distance } = SHIRAKAWA_BINOCULAR_VIEW;
  const clampedPan = clampBinocularPan(pan);
  const clampedPitch = clampBinocularPitch(pitch);
  const cosPitch = Math.cos(clampedPitch);
  const direction = {
    x: Math.sin(clampedPan) * cosPitch,
    y: Math.sin(clampedPitch),
    z: -Math.cos(clampedPan) * cosPitch,
  };
  return {
    position: [eye.x, eye.y, eye.z],
    target: [
      eye.x + direction.x * distance,
      eye.y + direction.y * distance,
      eye.z + direction.z * distance,
    ],
    fov: binocularFov(zoom),
  };
}
