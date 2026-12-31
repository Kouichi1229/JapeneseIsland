/**
 * 過肩／第三人稱跟隨鏡頭的取景計算（純計算）。
 *
 * 鏡頭永遠站在角色後方 `distance`、上方 `lift` 的位置，看向角色胸口；
 * 玩家用滑鼠或雙指拖曳時由 OrbitControls 繞著這個注視點轉，
 * 角色走動時鏡頭與注視點一起平滑移動，不會出現鏡頭黏死或瞬移。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_FOLLOW_CAMERA as C } from '../../../data/shirakawa/player';

export interface ShirakawaCameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

/** 鏡頭注視點：角色腳底往上 `targetHeight`。 */
export function shirakawaFollowTarget(x: number, groundY: number, z: number): [number, number, number] {
  return [x, groundY + C.targetHeight, z];
}

/** 初登場機位：站在角色後方與上方，一進分區就是過肩視角。 */
export function shirakawaFollowCameraPose(x: number, groundY: number, z: number): ShirakawaCameraPose {
  return {
    position: [x, groundY + C.lift, z + C.distance],
    target: shirakawaFollowTarget(x, groundY, z),
  };
}

/** 每秒跟隨平滑係數換算成這一幀的插值比例。 */
export function shirakawaFollowSmoothing(delta: number): number {
  return 1 - Math.exp(-delta * C.smoothing);
}

/** 這一幀鏡頭與注視點要平移多少（保持玩家拖曳出來的環繞角度）。 */
export function shirakawaFollowShift(
  current: readonly [number, number, number],
  desired: readonly [number, number, number],
  delta: number,
): [number, number, number] {
  const smoothing = shirakawaFollowSmoothing(delta);
  return [
    (desired[0] - current[0]) * smoothing,
    (desired[1] - current[1]) * smoothing,
    (desired[2] - current[2]) * smoothing,
  ];
}
