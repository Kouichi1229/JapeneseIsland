/** 手機端 DPR 上限 1.5：避免 3x Retina 造成 9 倍像素運算與長時間過熱 */
export const MOBILE_CANVAS_DPR: [number, number] = [1, 1.5];
export const DESKTOP_CANVAS_DPR: [number, number] = [1, 1.5];

/** 手機端關閉反鋸齒以降低 GPU 負載；桌面保留 MSAA 讓邊緣平滑。 */
export const MOBILE_CANVAS_GL = { alpha: true, antialias: false, powerPreference: 'high-performance' } as const;
export const DESKTOP_CANVAS_GL = { alpha: true, antialias: true, powerPreference: 'high-performance' } as const;

/** 手機端即時陰影解析度上限：512² 對低面數場景已足夠，可縮短著色器編譯並減少掉幀。 */
export const MOBILE_SHADOW_MAP_SIZE = 512;
export const DESKTOP_SHADOW_MAP_SIZE = 2048;

export const canvasDpr = (mobile: boolean) => (mobile ? MOBILE_CANVAS_DPR : DESKTOP_CANVAS_DPR);
export const canvasGl = (mobile: boolean) => (mobile ? MOBILE_CANVAS_GL : DESKTOP_CANVAS_GL);
export const canvasShadowMapSize = (mobile: boolean) => (mobile ? MOBILE_SHADOW_MAP_SIZE : DESKTOP_SHADOW_MAP_SIZE);
