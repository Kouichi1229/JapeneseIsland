/** 手機端 DPR 上限 1.5：避免 3x Retina 造成 9 倍像素運算與長時間過熱 */
export const MOBILE_CANVAS_DPR: [number, number] = [1, 1.5];
export const DESKTOP_CANVAS_DPR: [number, number] = [1, 1.5];

/** 硬性上限：任何裝置都不得超過 1.5 倍像素比，否則手機 GPU 會持續過熱掉幀。 */
export const MAX_CANVAS_PIXEL_RATIO = 1.5;

/** 戀愛心動島專用：2.2GB 記憶體事故後再降一階，像素量僅 1.56 倍。 */
export const LOVE_CANVAS_DPR: [number, number] = [1, 1.25];
export const MAX_MOBILE_SEGMENTS = 20;

/**
 * 純函式：把裝置像素比鉗制在指定上限，且永遠不超過全站 1.5 倍硬上限。
 * 各 profile 傳自己的 dpr 上限（例如戀愛島 1.25），不可被 1.5 蓋掉。
 */
export function resolveCanvasPixelRatio(devicePixelRatio: number, maxPixelRatio: number = MAX_CANVAS_PIXEL_RATIO) {
  const limit = Math.min(maxPixelRatio, MAX_CANVAS_PIXEL_RATIO);
  return Math.min(devicePixelRatio, limit);
}

/** 依 profile 的 dpr 上限設定 renderer 像素比（預設 1.5 倍）。 */
export function applyCanvasPixelRatio(
  renderer: { setPixelRatio(ratio: number): void },
  maxPixelRatio: number = MAX_CANVAS_PIXEL_RATIO,
) {
  if (typeof window === 'undefined') return;
  renderer.setPixelRatio(resolveCanvasPixelRatio(window.devicePixelRatio, maxPixelRatio));
}

let lowDetail = false;

/** 由唯一的活躍 Canvas 在建立場景前設定；同時間只有一個 3D 場景，全域旗標不會互相干擾。 */
export function setLowDetailMode(enabled: boolean) {
  lowDetail = enabled;
}

export function isLowDetailMode() {
  return lowDetail;
}

/** 手機端幾何分段上限 20；桌面端保留原本精度。 */
export function capSegments(desktop: number, min = 6) {
  return lowDetail ? Math.max(min, Math.min(desktop, MAX_MOBILE_SEGMENTS)) : desktop;
}

/** 手機端關閉反鋸齒以降低 GPU 負載；桌面保留 MSAA 讓邊緣平滑。 */
export const MOBILE_CANVAS_GL = { alpha: true, antialias: false, powerPreference: 'high-performance' } as const;
export const DESKTOP_CANVAS_GL = { alpha: true, antialias: true, powerPreference: 'high-performance' } as const;

/** 手機端即時陰影解析度上限：512² 對低面數場景已足夠，可縮短著色器編譯並減少掉幀。 */
export const MOBILE_SHADOW_MAP_SIZE = 512;
export const DESKTOP_SHADOW_MAP_SIZE = 2048;

export const canvasDpr = (mobile: boolean) => (mobile ? MOBILE_CANVAS_DPR : DESKTOP_CANVAS_DPR);
export const canvasGl = (mobile: boolean) => (mobile ? MOBILE_CANVAS_GL : DESKTOP_CANVAS_GL);
export const canvasShadowMapSize = (mobile: boolean) => (mobile ? MOBILE_SHADOW_MAP_SIZE : DESKTOP_SHADOW_MAP_SIZE);
