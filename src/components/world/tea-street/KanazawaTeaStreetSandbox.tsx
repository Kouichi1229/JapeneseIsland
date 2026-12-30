'use client';

import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import type { CharacterAppearance } from '../../../types';
import { useI18n } from '../../../i18n';
import { canvasDpr, canvasGl } from '../../../utils/canvasQuality';
import { guardWebGLContext } from '../../../utils/threeResources';
import { usePageHidden } from '../../../hooks/usePageVisibility';
import { playPortalWarp } from '../../../utils/soundEffects';
import { GameIcon } from '../../ui/GameIcons';
import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import OrientationHint from '../../ui/OrientationHint';
import SceneLoadingOverlay from '../SceneLoadingOverlay';
import type { WorldTheme } from '../WorldScene';
import { TEA_STREET_STATIONS } from '../../../features/world/engine/teaStreetLayout';
import TeaStreetScene from './TeaStreetScene';

export type TeaStreetReturnMode = 'island' | 'walk';

export default function KanazawaTeaStreetSandbox({
  theme,
  appearance,
  modalOpen,
  mobile = false,
  returnMode = 'island',
  previewView = null,
  onBack,
}: {
  theme: WorldTheme;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  mobile?: boolean;
  returnMode?: TeaStreetReturnMode;
  previewView?: string | null;
  onBack: () => void;
}) {
  const { t, locale } = useI18n();
  const english = locale === 'en';
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const pageHidden = usePageHidden();
  const preview = Boolean(previewView);
  const returnLabel = returnMode === 'island' ? t('返回學習頁') : t('返回敬語島');

  return <section className={`walk-shell tea-street-shell theme-${theme}`} aria-label={english ? 'Kanazawa Higashi Chaya tea street sandbox' : '金澤・東茶屋街 茶街沙盒'}>
    <Canvas shadows="percentage" frameloop={modalOpen || pageHidden ? 'never' : 'always'} dpr={canvasDpr(mobile)} gl={canvasGl(mobile)} onCreated={guardWebGLContext} camera={{ position: [0, 7.2, 20], fov: 48 }}>
      <TeaStreetScene
        theme={theme}
        appearance={appearance}
        modalOpen={modalOpen}
        mobile={mobile}
        english={english}
        returnLabel={returnLabel}
        onBack={onBack}
        virtualMoveRef={virtualMoveRef}
        previewView={previewView}
      />
    </Canvas>
    {!preview && <SceneLoadingOverlay label={english ? 'Loading Kanazawa tea street…' : '金澤茶屋街載入中…'} hint={english ? 'Laying stone slabs, machiya lattices and the riverbank' : '正在鋪設石板路、町家格子與護岸'} />}
    {!preview && <div className="walk-hud">
      <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="torii" size={13} /> {english ? 'KANAZAWA · HIGASHI CHAYA' : '金澤・東茶屋街'}</p>
      <h2>{english ? 'Tea Street Sandbox' : '茶屋街小沙盒'}</h2>
      <p className="walk-progress"><GameIcon name="pin" size={13} /> {english ? 'Reserved stations' : '預留站點'} <b>{TEA_STREET_STATIONS.length}</b> / {TEA_STREET_STATIONS.length}</p>
      <div className="walk-spot-chips">{TEA_STREET_STATIONS.map((station) => <span key={station.id} className="walk-spot-chip">
        <GameIcon name="pin" size={13} /> {english ? station.nameEn : station.nameZh}
      </span>)}</div>
      <div className="walk-hud-actions">
        <button type="button" className="walk-back-button" onClick={() => { playPortalWarp(); onBack(); }}>
          <GameIcon name="map" size={13} /> {returnLabel}
        </button>
      </div>
    </div>}
    {!preview && <p className="walk-hint"><GameIcon name="list" size={12} /> {english ? 'WASD / arrow keys to move · click the stone path to walk there · drag to adjust the camera · Esc returns' : 'WASD／方向鍵移動 · 點擊石板路自動走過去 · 拖曳滑鼠微調鏡頭 · Esc 返回'}</p>}
    {!preview && mobile && !modalOpen && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={english ? 'Tea street joystick: drag to move' : '茶街虛擬搖桿：拖曳移動角色'}
    />}
    {!preview && !modalOpen && <OrientationHint className="orientation-hint-walk" />}
  </section>;
}
