'use client';

import { Canvas } from '@react-three/fiber';
import { useCallback, useRef, useState } from 'react';
import type { CharacterAppearance, Island, IslandSpot } from '../../types';
import KaraokeLoungeScene from './KaraokeLoungeScene';
import KaraokeGame from '../games/KaraokeGame';
import SceneLoadingOverlay from './SceneLoadingOverlay';
import OrientationHint from '../ui/OrientationHint';
import { GameIcon } from '../ui/GameIcons';
import { playUiClick } from '../../utils/soundEffects';
import { canvasDpr, canvasGl } from '../../utils/canvasQuality';
import { SceneResourceCleanup, guardWebGLContext } from '../../utils/threeResources';
import { usePageHidden } from '../../hooks/usePageVisibility';
import VirtualJoystick, { type JoystickVector } from '../ui/VirtualJoystick';

export default function KaraokeIslandWalk({
  island,
  appearance,
  visitedSpotIds,
  onVisitSpot,
  onNpcMessage,
  modalOpen,
  mobile = false,
  virtualDirection = null,
  actionSignal = 0,
  onAction,
  onBack,
  onEarnCoins,
}: {
  island: Island;
  appearance: CharacterAppearance;
  visitedSpotIds: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  modalOpen: boolean;
  mobile?: boolean;
  virtualDirection?: string | null;
  actionSignal?: number;
  onAction?: () => void;
  onBack: () => void;
  onEarnCoins: (amount: number) => void;
}) {
  const pageHidden = usePageHidden();
  const [gameOpen, setGameOpen] = useState(false);
  const [localDirection] = useState<string | null>(null);
  const localMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const visitedCount = island.spots.filter((spot) => visitedSpotIds.includes(spot.id)).length;

  const openGame = useCallback(() => {
    playUiClick();
    setGameOpen(true);
  }, []);

  return <section className="walk-shell karaoke-walk-shell" aria-label={`${island.name} 室內 Disco 舞廳漫遊`}>
    <Canvas
      shadows="percentage"
      frameloop={gameOpen || modalOpen || pageHidden ? 'never' : 'always'}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      onCreated={guardWebGLContext}
      camera={{ position: [0, 7.5, 17], fov: 48 }}
    >
      <SceneResourceCleanup />
      <KaraokeLoungeScene
        island={island}
        appearance={appearance}
        visitedSpotIds={visitedSpotIds}
        onVisitSpot={onVisitSpot}
        onNpcMessage={onNpcMessage}
        modalOpen={modalOpen || gameOpen}
        virtualDirection={localDirection ?? virtualDirection}
        virtualMoveRef={localMoveRef}
        actionSignal={actionSignal}
        onBack={onBack}
        onOpenKaraoke={openGame}
        showLabels={!gameOpen}
        mobile={mobile}
      />
    </Canvas>
    <SceneLoadingOverlay label="歌姬島舞台載入中…" hint="正在升起鏡球與點亮 Disco 舞池" />

    {!gameOpen && <div className="walk-hud karaoke-hud">
      <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="mic" size={13} /> 高空能量巨蛋內部 · 室內 Disco 舞廳</p>
      <h2>{island.prefecture}｜{island.name}</h2>
      <p className="walk-progress"><GameIcon name="camera" size={13} /> 景點打卡 <b>{visitedCount}</b> / {island.spots.length} · <GameIcon name="sparkle" size={12} /> 鏡球雷射光束全開</p>
      <div className="walk-progress-bar"><i style={{ width: `${Math.round((visitedCount / island.spots.length) * 100)}%` }} /></div>
      <div className="walk-spot-chips">{island.spots.map((spot) => <span key={spot.id} className={`walk-spot-chip ${visitedSpotIds.includes(spot.id) ? 'done' : ''}`}>{visitedSpotIds.includes(spot.id) ? <GameIcon name="check" size={13} /> : <GameIcon name="pin" size={13} />} {spot.name}</span>)}</div>
      <div className="walk-hud-actions">
        <button type="button" className="walk-back-button" onClick={onBack}><GameIcon name="map" size={13} /> 返回群島總覽</button>
        <button type="button" className="karaoke-open-button" onPointerDown={openGame}><GameIcon name="mic" size={14} /> 開始練唱（紅白歌合戰）</button>
      </div>
    </div>}

    {!gameOpen && <p className="walk-hint karaoke-walk-hint"><GameIcon name="list" size={12} /> WASD／方向鍵移動 · <GameIcon name="target" size={12} /> 點擊舞池自動走 · 走近金色麥克風按 E 開始卡拉 OK</p>}

    {mobile && !gameOpen && <VirtualJoystick
      className="karaoke-joystick"
      label="舞廳虛擬搖桿：拖曳移動角色"
      onChange={(vector) => { localMoveRef.current = vector; }}
    />}

    {mobile && !gameOpen && <button type="button" className="mobile-action" aria-label="互動：開始卡拉 OK" onClick={() => onAction?.()}>
      <GameIcon name="target" size={20} /><span>互動</span>
    </button>}

    {gameOpen && <KaraokeGame onClose={() => setGameOpen(false)} onEarnCoins={onEarnCoins} />}

    <OrientationHint className="orientation-hint-walk" />
  </section>;
}
