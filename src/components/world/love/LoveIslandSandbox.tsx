'use client';

import { useCallback, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import type { CharacterAppearance, Island } from '../../../types';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { LOVE_BOTTLE_QUOTES, LOVE_ZONES } from '../../../data/love/island';
import { canvasDpr, canvasGl } from '../../../utils/canvasQuality';
import { guardWebGLContext } from '../../../utils/threeResources';
import { usePageHidden } from '../../../hooks/usePageVisibility';
import { playPortalWarp, playUiClick } from '../../../utils/soundEffects';
import { useI18n } from '../../../i18n';
import { GameIcon } from '../../ui/GameIcons';
import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import MobileActionButton from '../../ui/MobileActionButton';
import OrientationHint from '../../ui/OrientationHint';
import SceneLoadingOverlay from '../SceneLoadingOverlay';
import type { WorldTheme } from '../WorldScene';
import LoveIslandScene, { type LoveTeleportRequest, type LoveViewMode } from './LoveIslandScene';
import LoveNpcDialog from './LoveNpcDialog';
import LoveNpcRadar from './LoveNpcRadar';
import { LOVE_SPAWN } from './loveLayout';

type LoveIslandSandboxProps = {
  island: Island;
  theme: WorldTheme;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  mobile?: boolean;
  onBack: () => void;
  onSetTheme: (theme: WorldTheme) => void;
  onNpcMessage?: (message: string) => void;
};

export default function LoveIslandSandbox({
  island, theme, appearance, modalOpen, mobile = false, onBack, onSetTheme, onNpcMessage,
}: LoveIslandSandboxProps) {
  const night = theme === 'night';
  const { t } = useI18n();
  const pageHidden = usePageHidden();
  const [viewMode, setViewMode] = useState<LoveViewMode>('follow');
  const [selectedNpc, setSelectedNpc] = useState<LoveNpcSpec | null>(null);
  const [radarOpen, setRadarOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [bottleIndex, setBottleIndex] = useState<number | null>(null);
  const [playerPosition, setPlayerPosition] = useState({ x: LOVE_SPAWN[0], z: LOVE_SPAWN[1] });
  const [teleportRequest, setTeleportRequest] = useState<LoveTeleportRequest>(null);
  const [contextLabel, setContextLabel] = useState<string | null>(null);
  const [actionSignal, setActionSignal] = useState(0);
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const teleportKey = useRef(0);
  const paused = modalOpen || radarOpen || Boolean(selectedNpc) || bottleIndex !== null;

  const handleTeleport = useCallback((x: number, z: number, label: string) => {
    teleportKey.current += 1;
    setTeleportRequest({ x, z, label, key: teleportKey.current });
    setRadarOpen(false);
    playPortalWarp();
  }, []);

  const handleSelectNpc = useCallback((npc: LoveNpcSpec) => {
    setSelectedNpc(npc);
    onNpcMessage?.(t(npc.tagline));
  }, [onNpcMessage]);

  const handleReadBottle = useCallback((index: number) => {
    setBottleIndex(index);
    setNotice(LOVE_BOTTLE_QUOTES[index]?.text ?? '');
  }, []);

  const toggleTheme = () => {
    playUiClick();
    onSetTheme(night ? 'day' : 'night');
  };

  const bottle = bottleIndex === null ? null : LOVE_BOTTLE_QUOTES[bottleIndex];

  return <section className={`walk-shell love-island-shell theme-${theme}`} aria-label={t('戀愛心動島 大型環狀箱庭沙盒')}>
    <Canvas
      shadows="percentage"
      frameloop={paused || pageHidden ? 'never' : 'always'}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      onCreated={guardWebGLContext}
      camera={{ position: [0, 7, 16], fov: 48 }}
    >
      <LoveIslandScene
        theme={theme}
        appearance={appearance}
        viewMode={viewMode}
        mobile={mobile}
        modalOpen={paused}
        teleportRequest={teleportRequest}
        virtualMoveRef={virtualMoveRef}
        actionSignal={actionSignal}
        onSelectNpc={handleSelectNpc}
        onOpenRadar={() => setRadarOpen(true)}
        onReadBottle={handleReadBottle}
        onPlayerPosition={(x, z) => setPlayerPosition({ x, z })}
        onNotice={setNotice}
        onContextActionChange={setContextLabel}
      />
    </Canvas>
    <SceneLoadingOverlay label={t('戀愛心動島載入中…')} hint={t('正在鋪設 140m × 110m 環狀箱庭')} minVisibleMs={800} waitForAssets={false} />

    <div className="walk-hud love-hud">
      <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="heart" size={14} /> ときめき恋の島・140m × 110m 環狀箱庭</p>
      <h2>{island.name} <small>／ ときめき恋の島</small></h2>
      <p className="walk-progress"><GameIcon name="compass" size={13} /> {viewMode === 'god' ? t('上帝視角') : t('跟隨視角')}・{night ? t('夜海燈籠') : t('奶茶米晴日')}・{t('6 位 NPC')}</p>
      <div className="love-zone-chips">
        {LOVE_ZONES.map((zone) => <span key={zone.id} className="love-zone-chip">
          <small>{t(zone.eyebrow)}</small>{t(zone.name)}
        </span>)}
      </div>
      <div className="walk-hud-actions love-hud-actions">
        <button type="button" className="walk-back-button" onClick={() => { playPortalWarp(); onBack(); }}><GameIcon name="map" size={13} /> {t('返回群島')}</button>
        <button type="button" className="love-hud-button" onClick={toggleTheme}><GameIcon name={night ? 'moon' : 'sun'} size={13} /> {night ? t('切回奶茶米白天') : t('切到夜海燈籠')}</button>
        <button type="button" className={`love-hud-button ${viewMode === 'god' ? 'active' : ''}`} onClick={() => { playUiClick(); setViewMode(viewMode === 'god' ? 'follow' : 'god'); }}><GameIcon name="camera" size={13} /> {viewMode === 'god' ? t('上帝視角') : t('跟隨視角')}</button>
        <button type="button" className="love-hud-button" onClick={() => { playUiClick(); setRadarOpen(true); }}><GameIcon name="pin" size={13} /> {t('NPC 位置雷達')}</button>
      </div>
      {notice && <p className="walk-npc-tip love-notice"><GameIcon name="heart" size={13} /> {notice}</p>}
    </div>

    <p className="walk-hint"><GameIcon name="list" size={12} /> {t('WASD／方向鍵移動・拖曳鏡頭・點擊 NPC 對話・點擊戀愛公告欄開啟瞬移雷達')}</p>
    {mobile && !paused && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={t('戀愛心動島虛擬搖桿：拖曳移動角色')}
    />}
    {mobile && !paused && <MobileActionButton label={contextLabel} onClick={() => setActionSignal((value) => value + 1)} />}
    {!paused && <OrientationHint className="orientation-hint-walk" />}

    {selectedNpc && <LoveNpcDialog npc={selectedNpc} night={night} onClose={() => setSelectedNpc(null)} />}
    {radarOpen && <LoveNpcRadar
      night={night}
      schedule={night ? 'night' : 'day'}
      playerPosition={playerPosition}
      onTeleport={handleTeleport}
      onClose={() => setRadarOpen(false)}
    />}
    {bottle && <div className="love-quote-toast" role="status">
      <span className="love-quote-icon" aria-hidden="true">♥</span>
      <p>{bottle.text}</p>
      <button type="button" onClick={() => { setBottleIndex(null); setNotice(''); }}>{t('收藏這句話')}</button>
    </div>}
  </section>;
}
