/** 手機端 DPR 上限 1.25：避免 3x Retina 造成 9 倍像素運算與長時間過熱 */
export const MOBILE_CANVAS_DPR: [number, number] = [1, 1.25];
export const DESKTOP_CANVAS_DPR: [number, number] = [1, 1.5];
/** 手機端關閉反鋸齒並要求低功耗 GPU 偏好 */
export const MOBILE_CANVAS_GL = { alpha: true, antialias: false, powerPreference: 'low-power' } as const;
export const DESKTOP_CANVAS_GL = { alpha: true, powerPreference: 'high-performance' } as const;

export const canvasDpr = (mobile: boolean) => (mobile ? MOBILE_CANVAS_DPR : DESKTOP_CANVAS_DPR);
export const canvasGl = (mobile: boolean) => (mobile ? MOBILE_CANVAS_GL : DESKTOP_CANVAS_GL);
