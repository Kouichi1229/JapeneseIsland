import type { ReactNode } from "react";
import * as THREE from "three";

/**
 * 3D 場景浮動名牌的統一彈性容器樣式。
 * 所有 <Html> 地標名牌都套用這個 class，長名稱會自動換行而不是衝出卡片框線。
 */
export const WORLD_FLOAT_LABEL_CLASS =
  "world-float-label inline-flex flex-col items-center w-max max-w-[160px] sm:max-w-[220px] px-2.5 py-1 text-center break-words whitespace-normal";

/** 島內頂部中央地標膠囊：比一般 3D 名牌更寬，長名稱以兩行緊湊顯示。 */
export const SPOT_LANDMARK_CLASS =
  "spot-name-tag world-float-label inline-flex items-center justify-center gap-1 w-fit max-w-[42vw] px-3 py-1 text-xs text-center";

const labelProjection = new THREE.Vector3();

/**
 * <Html> 標籤的投影位置夾制：把地標膠囊的中心限制在左右留白之內，
 * 靠近畫面邊緣的地標（例如表參道商店街）就不會把文字推出右側框線。
 */
export function clampLabelPosition(
  element: THREE.Object3D,
  camera: THREE.Camera,
  size: { width: number; height: number },
): [number, number] {
  labelProjection.setFromMatrixPosition(element.matrixWorld).project(camera);
  const x = (labelProjection.x * 0.5 + 0.5) * size.width;
  const y = (-labelProjection.y * 0.5 + 0.5) * size.height;
  // 左右各留 20% 視口寬（上限 170px），避開右上角「選單」等固定 HUD 按鈕。
  const margin = Math.min(size.width * 0.5, Math.min(170, Math.max(124, size.width * 0.2)));
  return [Math.min(Math.max(x, margin), size.width - margin), y];
}

export default function WorldFloatLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`${WORLD_FLOAT_LABEL_CLASS} ${className}`.trim()}>{children}</span>;
}
