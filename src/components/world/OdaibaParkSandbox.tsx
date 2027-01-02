'use client';

/**
 * 「御台場海濱公園＆台場公園」實境沙盒的外殼：3D Canvas、載入遮罩、HUD、
 * 手機虛擬搖桿與返回台場主島的按鈕。
 *
 * 依施工單規定：這裡是純造景，沙盒內沒有任何固定 NPC 或對話劇情腳本，
 * 玩家只負責散步、看風景，並可雙向進出主島。
 */
import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import type { CharacterAppearance } from '@/types';
import { canvasDpr, canvasGl } from '@/utils/canvasQuality';
import { guardWebGLContext } from '@/utils/threeResources';
import { usePageHidden } from '@/hooks/usePageVisibility';
import { playPortalWarp } from '@/utils/soundEffects';
import VirtualJoystick, { type JoystickVector } from '../ui/VirtualJoystick';
import OrientationHint from '../ui/OrientationHint';
import SceneLoadingOverlay from './SceneLoadingOverlay';
import type { WorldTheme } from './WorldScene';
import { ODAIBA_PARK_UI } from '@/data/world/odaibaParkLayout';
import type { OdaibaParkDistrict } from '@/features/world/engine/odaibaParkTerrain';
import OdaibaParkScene from './odaiba-park/OdaibaParkScene';

export type OdaibaParkSandboxProps = {
  theme: WorldTheme;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  mobile?: boolean;
  english?: boolean;
  onBack: () => void;
};

export default function OdaibaParkSandbox({
  theme,
  appearance,
  modalOpen,
  mobile = false,
  english = false,
  onBack,
}: OdaibaParkSandboxProps) {
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const pageHidden = usePageHidden();
  const [district, setDistrict] = useState<OdaibaParkDistrict>('west');
  const copy = (entry: { zh: string; en: string }) => (english ? entry.en : entry.zh);

  const leave = () => {
    playPortalWarp();
    onBack();
  };

  return <section className={`walk-shell odaiba-park-shell theme-${theme}`} aria-label={copy(ODAIBA_PARK_UI.title)}>
    <Canvas
      shadows="percentage"
      frameloop={modalOpen || pageHidden ? 'never' : 'always'}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      onCreated={guardWebGLContext}
      camera={{ position: [-18, 6, 9], fov: 46 }}
    >
      <OdaibaParkScene
        theme={theme}
        appearance={appearance}
        english={english}
        mobile={mobile}
        modalOpen={modalOpen}
        onBack={onBack}
        onDistrictChange={setDistrict}
        virtualMoveRef={virtualMoveRef}
      />
    </Canvas>
    <SceneLoadingOverlay label={copy(ODAIBA_PARK_UI.loading)} hint={copy(ODAIBA_PARK_UI.loadingHint)} />
    <div className="walk-hud odaiba-park-hud">
      <p className="eyebrow">{copy(ODAIBA_PARK_UI.subtitle)}</p>
      <h2>{copy(ODAIBA_PARK_UI.title)}</h2>
      <p className="walk-progress">{copy(ODAIBA_PARK_UI.districts[district])}</p>
      <div className="walk-hud-actions">
        <button type="button" className="walk-back-button" onClick={leave}>
          {copy(ODAIBA_PARK_UI.exit)}
        </button>
      </div>
    </div>
    <p className="walk-hint">{copy(ODAIBA_PARK_UI.hint)}</p>
    {mobile && !modalOpen && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={copy(ODAIBA_PARK_UI.hint)}
    />}
    {!modalOpen && <OrientationHint className="orientation-hint-walk" />}
  </section>;
}
