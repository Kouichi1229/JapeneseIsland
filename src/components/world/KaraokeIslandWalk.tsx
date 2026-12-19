'use client';

import { Canvas } from '@react-three/fiber';
import { useCallback, useState } from 'react';
import type { CharacterAppearance, Island, IslandSpot } from '../../types';
import KaraokeLoungeScene from './KaraokeLoungeScene';
import KaraokeGame from '../games/KaraokeGame';
import OrientationHint from '../ui/OrientationHint';
import { playUiClick } from '../../utils/soundEffects';
import { canvasDpr, canvasGl } from '../../utils/canvasQuality';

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
  const [gameOpen, setGameOpen] = useState(false);
  const [localDirection, setLocalDirection] = useState<string | null>(null);
  const visitedCount = island.spots.filter((spot) => visitedSpotIds.includes(spot.id)).length;

  const openGame = useCallback(() => {
    playUiClick();
    setGameOpen(true);
  }, []);

  return <section className="walk-shell karaoke-walk-shell" aria-label={`${island.name} 室內 Disco 舞廳漫遊`}>
    <Canvas
      shadows="percentage"
      frameloop={gameOpen || modalOpen ? 'never' : 'always'}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      camera={{ position: [0, 7.5, 17], fov: 48 }}
    >
      <KaraokeLoungeScene
        island={island}
        appearance={appearance}
        visitedSpotIds={visitedSpotIds}
        onVisitSpot={onVisitSpot}
        onNpcMessage={onNpcMessage}
        modalOpen={modalOpen || gameOpen}
        virtualDirection={localDirection ?? virtualDirection}
        actionSignal={actionSignal}
        onBack={onBack}
        onOpenKaraoke={openGame}
        showLabels={!gameOpen}
      />
    </Canvas>

    {!gameOpen && <div className="walk-hud karaoke-hud">
      <p className="eyebrow">🎤 高空能量巨蛋內部 · 室內 Disco 舞廳</p>
      <h2>{island.prefecture}｜{island.name}</h2>
      <p className="walk-progress">📸 景點打卡 <b>{visitedCount}</b> / {island.spots.length} · 🪩 鏡球雷射光束全開</p>
      <div className="walk-progress-bar"><i style={{ width: `${Math.round((visitedCount / island.spots.length) * 100)}%` }} /></div>
      <div className="walk-spot-chips">{island.spots.map((spot) => <span key={spot.id} className={`walk-spot-chip ${visitedSpotIds.includes(spot.id) ? 'done' : ''}`}>{visitedSpotIds.includes(spot.id) ? '✅' : '📍'} {spot.name}</span>)}</div>
      <div className="walk-hud-actions">
        <button type="button" className="walk-back-button" onClick={onBack}>🗺️ 返回群島總覽</button>
        <button type="button" className="karaoke-open-button" onPointerDown={openGame}>🎤 開始練唱（紅白歌合戰）</button>
      </div>
    </div>}

    {!gameOpen && <p className="walk-hint karaoke-walk-hint">⌨️ WASD／方向鍵移動 · 🖱️ 點擊舞池自動走 · 走近金色麥克風按 E 開始卡拉 OK</p>}

    {mobile && !gameOpen && <div className="mobile-dpad" aria-label="舞廳方向控制">
      <button aria-label="向上" onPointerDown={() => setLocalDirection('w')} onPointerUp={() => setLocalDirection(null)} onPointerCancel={() => setLocalDirection(null)} onPointerLeave={() => setLocalDirection(null)}>↑</button>
      <button aria-label="向左" onPointerDown={() => setLocalDirection('a')} onPointerUp={() => setLocalDirection(null)} onPointerCancel={() => setLocalDirection(null)} onPointerLeave={() => setLocalDirection(null)}>←</button>
      <button aria-label="向下" onPointerDown={() => setLocalDirection('s')} onPointerUp={() => setLocalDirection(null)} onPointerCancel={() => setLocalDirection(null)} onPointerLeave={() => setLocalDirection(null)}>↓</button>
      <button aria-label="向右" onPointerDown={() => setLocalDirection('d')} onPointerUp={() => setLocalDirection(null)} onPointerCancel={() => setLocalDirection(null)} onPointerLeave={() => setLocalDirection(null)}>→</button>
    </div>}

    {mobile && !gameOpen && <button type="button" className="mobile-action" aria-label="互動：開始卡拉 OK" onClick={() => onAction?.()}>
      ⭕<span>互動</span>
    </button>}

    {gameOpen && <KaraokeGame onClose={() => setGameOpen(false)} onEarnCoins={onEarnCoins} />}

    <OrientationHint className="orientation-hint-walk" />
  </section>;
}
