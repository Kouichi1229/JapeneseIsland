/**
 * 3D Canvas 設定解析（純函式，不 import React／three）。
 *
 * 三個島嶼與 RPG 各自手寫 dpr／gl／shadows／frameloop，容易漂移；
 * 這裡集中成 `profile` × `mobile` × `paused` × `hidden` 的對照表，
 * 讓 IslandCanvas 只負責把結果套進 <Canvas>，設定本身可被單元測試鎖住。
 */
import {
  DESKTOP_CANVAS_GL,
  LOVE_CANVAS_DPR,
  MOBILE_CANVAS_GL,
  canvasDpr,
} from '../../../utils/canvasQuality';

export type IslandCanvasProfile = 'standard' | 'love' | 'rpg';
export type IslandCanvasShadows = 'percentage' | 'soft';
export type IslandCanvasShadowType = 'pcf' | 'pcf-soft';

export type IslandCanvasGl = {
  alpha: boolean;
  antialias: boolean;
  powerPreference: 'high-performance' | 'low-power';
};

export type IslandCanvasSettings = {
  dpr: [number, number];
  gl: IslandCanvasGl;
  shadows: IslandCanvasShadows | false;
  frameloop: 'always' | 'never';
  /** null 代表沿用 three 預設陰影型別。 */
  shadowMapType: IslandCanvasShadowType | null;
};

/** RPG 場景維持 1.5 倍硬上限與 low-power；手機端關閉反鋸齒。 */
const RPG_CANVAS_DPR: [number, number] = [1, 1.5];

export type IslandCanvasSettingsInput = {
  profile?: IslandCanvasProfile;
  mobile: boolean;
  paused?: boolean;
  hidden?: boolean;
  /** 覆寫 profile 預設的陰影模式（例如純預覽不需要陰影）。 */
  shadows?: IslandCanvasShadows | false;
};

export function resolveIslandCanvasSettings({
  profile = 'standard',
  mobile,
  paused = false,
  hidden = false,
  shadows,
}: IslandCanvasSettingsInput): IslandCanvasSettings {
  const base: IslandCanvasSettings = profile === 'love'
    ? {
      dpr: LOVE_CANVAS_DPR,
      gl: { ...(mobile ? MOBILE_CANVAS_GL : DESKTOP_CANVAS_GL) },
      shadows: 'percentage',
      frameloop: 'always',
      shadowMapType: null,
    }
    : profile === 'rpg'
      ? {
        dpr: RPG_CANVAS_DPR,
        gl: { alpha: true, antialias: !mobile, powerPreference: 'low-power' },
        shadows: 'soft',
        frameloop: 'always',
        shadowMapType: mobile ? 'pcf' : 'pcf-soft',
      }
      : {
        dpr: canvasDpr(mobile),
        gl: { ...(mobile ? MOBILE_CANVAS_GL : DESKTOP_CANVAS_GL) },
        shadows: 'percentage',
        frameloop: 'always',
        shadowMapType: null,
      };

  return {
    ...base,
    shadows: shadows === undefined ? base.shadows : shadows,
    frameloop: paused || hidden ? 'never' : 'always',
  };
}
