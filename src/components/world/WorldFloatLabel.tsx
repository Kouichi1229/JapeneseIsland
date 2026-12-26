import type { ReactNode } from "react";
import * as THREE from "three";
import { clampFloatLabelToViewport, type FloatLabelHudRect } from "./floatLabelLayout";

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

/** 左上角固定控制面板（登島資訊卡、沖繩旅行島標題卡）的選擇器。 */
const TOP_LEFT_HUD_SELECTORS = ['.walk-hud', '.okinawa-title-card'] as const;
const HUD_MEASURE_TTL_MS = 400;
let hudCache: { at: number; rect: FloatLabelHudRect | null } | null = null;

/**
 * 量測左上角固定面板實際佔用的矩形；快取 400ms，避免每幀每顆標籤都強制重排。
 * 面板收起或尚未掛載時回傳 null，膠囊只套用一般的畫面留白。
 */
function measureTopLeftHud(): FloatLabelHudRect | null {
  if (typeof document === 'undefined') return null;
  const now = Date.now();
  if (hudCache && now - hudCache.at < HUD_MEASURE_TTL_MS) return hudCache.rect;
  let right = 0;
  let bottom = 0;
  for (const selector of TOP_LEFT_HUD_SELECTORS) {
    const element = document.querySelector(selector);
    if (!element) continue;
    const box = element.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) continue;
    right = Math.max(right, box.right);
    bottom = Math.max(bottom, box.bottom);
  }
  const rect: FloatLabelHudRect | null = right > 0 && bottom > 0 ? { right, bottom } : null;
  hudCache = { at: now, rect };
  return rect;
}

/**
 * <Html> 標籤的投影位置夾制：先限制在畫面留白內，再讓開左上角固定控制面板，
 * 靠邊或靠面板的地標（例如瀨長島・展望海角）就不會被切掉文字。
 */
export function clampLabelPosition(
  element: THREE.Object3D,
  camera: THREE.Camera,
  size: { width: number; height: number },
): [number, number] {
  labelProjection.setFromMatrixPosition(element.matrixWorld).project(camera);
  const projected = {
    x: (labelProjection.x * 0.5 + 0.5) * size.width,
    y: (-labelProjection.y * 0.5 + 0.5) * size.height,
  };
  return clampFloatLabelToViewport(projected, size, measureTopLeftHud());
}

export default function WorldFloatLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`${WORLD_FLOAT_LABEL_CLASS} ${className}`.trim()}>{children}</span>;
}
