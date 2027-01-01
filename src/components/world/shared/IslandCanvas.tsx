'use client';

/**
 * 全站共用 3D Canvas 封裝。
 *
 * 集中處理三個島嶼與 RPG 都要自己寫一次的樣板：
 * 1. profile 決定的 dpr／gl／shadows（手機端 DPR 上限與關閉反鋸齒）。
 * 2. 分頁切到背景或彈窗開啟時 frameloop 凍結，避免背景空轉過熱。
 * 3. `guardWebGLContext` 的 context lost／restored 防護、錯誤邊界與重試。
 * 另可選擇 `solo` 單一名額鎖（RPG 同頁多個 3D 區塊）與 `cleanup` 卸載釋放。
 */
import { Component, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Canvas, type CanvasProps, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { applyCanvasPixelRatio, setLowDetailMode } from '../../../utils/canvasQuality';
import { SceneResourceCleanup, guardWebGLContext } from '../../../utils/threeResources';
import { disposeSharedResources } from '../../../utils/sharedResourceRegistry';
import { usePageHidden } from '../../../hooks/usePageVisibility';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
import { useI18nOrDefault } from '../../../i18n';
import {
  resolveIslandCanvasSettings,
  type IslandCanvasProfile,
  type IslandCanvasShadows,
} from './islandCanvasSettings';
import { useSoloWebGLCanvas } from './useSoloWebGLCanvas';

const SHADOW_MAP_TYPE = {
  pcf: THREE.PCFShadowMap,
  'pcf-soft': THREE.PCFSoftShadowMap,
} as const;

export type IslandCanvasProps = Omit<
  CanvasProps,
  'dpr' | 'gl' | 'frameloop' | 'shadows' | 'onCreated' | 'children'
> & {
  profile?: IslandCanvasProfile;
  /** 未提供時以 `useMobileViewport()` 偵測。 */
  mobile?: boolean;
  /** 彈窗或劇場開啟：停止渲染迴圈。 */
  paused?: boolean;
  /** 全站只允許一個 Canvas 持有 WebGL 名額（先到先得）。 */
  solo?: boolean;
  /** 手機端幾何分段降階（RPG 場景使用）。 */
  lowDetail?: boolean;
  shadows?: IslandCanvasShadows | false;
  /** 卸載時釋放整棵場景的 GPU 資源（RPG／沖繩街景使用）。 */
  cleanup?: boolean;
  placeholderClassName?: string;
  onCreated?: (state: RootState) => void;
  children?: ReactNode;
};

class IslandCanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function IslandCanvas({
  profile = 'standard',
  mobile,
  paused = false,
  solo = false,
  lowDetail = false,
  shadows,
  cleanup = false,
  placeholderClassName = 'island-canvas-placeholder',
  onCreated,
  children,
  ...canvasProps
}: IslandCanvasProps) {
  const detectedMobile = useMobileViewport();
  const isMobile = mobile ?? detectedMobile;
  const hidden = usePageHidden();
  const soloActive = useSoloWebGLCanvas();
  const { t } = useI18nOrDefault();
  const [contextLost, setContextLost] = useState(false);
  const [generation, setGeneration] = useState(0);
  const settings = resolveIslandCanvasSettings({ profile, mobile: isMobile, paused, hidden, shadows });

  useMemo(() => {
    if (lowDetail) setLowDetailMode(isMobile);
  }, [isMobile, lowDetail]);

  useEffect(() => {
    const onLost = () => setContextLost(true);
    const onRestored = () => setContextLost(false);
    window.addEventListener('jli-webgl-lost', onLost);
    window.addEventListener('jli-webgl-restored', onRestored);
    return () => {
      window.removeEventListener('jli-webgl-lost', onLost);
      window.removeEventListener('jli-webgl-restored', onRestored);
    };
  }, []);

  // 子層 cleanup（renderer teardown）先跑完，這裡再統一解除舊 renderer 綁在共用材質／
  // 幾何／貼圖上的 dispose 監聽器；否則切島時每個共用資源都多留一組舊 WebGL context。
  useEffect(() => () => { disposeSharedResources(); }, []);

  if (solo && !soloActive) return <div className={placeholderClassName} aria-hidden="true" />;

  const handleCreated = (state: RootState) => {
    guardWebGLContext(state);
    // 像素比一律以 profile 的 dpr 上限為準（戀愛島 1.25），不可再被全站 1.5 硬上限蓋掉。
    applyCanvasPixelRatio(state.gl, settings.dpr[1]);
    if (settings.shadowMapType) {
      state.gl.shadowMap.enabled = true;
      state.gl.shadowMap.type = SHADOW_MAP_TYPE[settings.shadowMapType];
    }
    onCreated?.(state);
  };

  return (
    <IslandCanvasErrorBoundary fallback={<div className={placeholderClassName} role="alert">{t('3D 場景載入失敗，請重新整理頁面。')}</div>}>
      <Canvas
        key={generation}
        {...canvasProps}
        dpr={settings.dpr}
        gl={settings.gl}
        frameloop={settings.frameloop}
        shadows={settings.shadows}
        onCreated={handleCreated}
      >
        {children}
        {cleanup && <SceneResourceCleanup />}
      </Canvas>
      {contextLost && <div className="island-canvas-context-lost" role="alert">
        <span>{t('3D 畫面暫時中斷，正在嘗試恢復。')}</span>
        <button type="button" onClick={() => { setContextLost(false); setGeneration((value) => value + 1); }}>
          {t('重新載入 3D')}
        </button>
      </div>}
    </IslandCanvasErrorBoundary>
  );
}
