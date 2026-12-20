'use client';

import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterAppearance, Island, IslandSpot } from '../../types';
import type { WorldTheme } from './WorldScene';
import CanalIslandWalkScene, { type CanalFirework, type CanalFireworkShape } from './CanalIslandWalkScene';
import OrientationHint from '../ui/OrientationHint';
import { playFireworkSound } from '../../utils/soundEffects';
import { canvasDpr, canvasGl } from '../../utils/canvasQuality';
import type { DailyTreasureSpot } from '../../utils/dailyTreasure';

const PALETTES = [
  ['#ffd166', '#ff8fab', '#ff5d73'],
  ['#8ce7ff', '#6c8cff', '#c7b3ff'],
  ['#a8f0b6', '#ffe08a', '#ffb3d1'],
  ['#ffffff', '#ffe066', '#ff9f43'],
];
const SHAPES: CanalFireworkShape[] = ['chrysanthemum', 'willow', 'heart'];

const MOODS: { value: WorldTheme; icon: string; label: string }[] = [
  { value: 'day', icon: '☀️', label: '白天' },
  { value: 'sunset', icon: '🌅', label: '黃昏' },
  { value: 'night', icon: '🌙', label: '黑夜' },
];

export default function CanalIslandWalk({
  island,
  theme,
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
  onToggleTheme,
  onSetNight,
  onSetTheme,
  treasureDate = '',
  collectedTreasureIds = [],
  onCollectTreasure,
}: {
  island: Island;
  theme: WorldTheme;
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
  onToggleTheme?: () => void;
  onSetNight?: () => void;
  onSetTheme?: (theme: WorldTheme) => void;
  treasureDate?: string;
  collectedTreasureIds?: string[];
  onCollectTreasure?: (spot: DailyTreasureSpot) => void;
}) {
  const [photoMode, setPhotoMode] = useState(false);
  const [bursts, setBursts] = useState<CanalFirework[]>([]);
  const [notice, setNotice] = useState('');
  const [hintDismissed, setHintDismissed] = useState(false);
  const [localDirection, setLocalDirection] = useState<string | null>(null);
  const [treasureNear, setTreasureNear] = useState(false);
  const [themeFading, setThemeFading] = useState(false);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!themeFading) return;
    const timer = window.setTimeout(() => setThemeFading(false), 620);
    return () => window.clearTimeout(timer);
  }, [themeFading]);

  const launchFirework = useCallback(() => {
    if (theme !== 'night') onSetNight?.();
    const id = nextId.current++;
    const burst: CanalFirework = {
      id,
      palette: PALETTES[Math.floor(Math.random() * PALETTES.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      position: [Math.random() * 22 - 11, 26 + Math.random() * 8, Math.random() * 44 - 8],
    };
    setBursts((current) => [...current.slice(-5), burst]);
    setNotice('🎆 和風煙火升空！抬頭欣賞夜空～');
    timers.current.push(window.setTimeout(() => setNotice(''), 3200));
    playFireworkSound();
    timers.current.push(window.setTimeout(() => setBursts((current) => current.filter((item) => item.id !== id)), 2800));
  }, [onSetNight, theme]);

  const removeBurst = useCallback((id: number) => {
    setBursts((current) => current.filter((item) => item.id !== id));
  }, []);

  const handleDango = useCallback(() => {
    setNotice('🍡 屋台美食 GET！擺個姿勢拍照打卡上傳吧～');
    timers.current.push(window.setTimeout(() => setNotice(''), 4200));
  }, []);

  const togglePhoto = useCallback(() => setPhotoMode((value) => !value), []);
  const chooseMood = useCallback((next: WorldTheme) => {
    if (next === theme) return;
    setThemeFading(true);
    if (onSetTheme) {
      onSetTheme(next);
      return;
    }
    if (next === 'night') onSetNight?.();
    else if (theme === 'night') onToggleTheme?.();
  }, [onSetNight, onSetTheme, onToggleTheme, theme]);
  const handleTreasureNearChange = useCallback((near: boolean) => setTreasureNear(near), []);
  const visitedCount = island.spots.filter((spot) => visitedSpotIds.includes(spot.id)).length;

  return <section className={`walk-shell canal-walk-shell theme-${theme} ${photoMode ? 'photo-mode' : ''}`} aria-label={`${island.name} 運河觀光漫遊`}>
    <Canvas shadows="percentage" frameloop={modalOpen ? 'never' : 'always'} dpr={canvasDpr(mobile)} gl={canvasGl(mobile)} camera={{ position: [16, 9, 55], fov: 46 }}>
      <CanalIslandWalkScene
        island={island}
        theme={theme}
        appearance={appearance}
        visitedSpotIds={visitedSpotIds}
        onVisitSpot={onVisitSpot}
        onNpcMessage={onNpcMessage}
        modalOpen={modalOpen}
        mobile={mobile}
        virtualDirection={localDirection ?? virtualDirection}
        actionSignal={actionSignal}
        pose={photoMode ? 'peace' : 'none'}
        fireworks={bursts}
        onFireworkDone={removeBurst}
        onDango={handleDango}
        onBack={onBack}
        showLabels={!photoMode}
        treasureDate={treasureDate}
        collectedTreasureIds={collectedTreasureIds}
        onCollectTreasure={onCollectTreasure}
        onTreasureNearChange={handleTreasureNearChange}
      />
    </Canvas>

    {themeFading && <div className="canal-theme-fade" aria-hidden="true" />}

    {!photoMode && <div className="canal-topbar" role="group" aria-label="運河島時段氛圍控制列">
      <button type="button" className="canal-topbar-back" onClick={onBack}>← 返回</button>
      <span className="canal-topbar-progress" aria-label={`景點打卡 ${visitedCount} / ${island.spots.length}`}>
        📸 <b>{visitedCount}</b>/{island.spots.length}
      </span>
      <div className="canal-season-capsule" role="group" aria-label="時段氛圍切換">
        {MOODS.map((option) => <button
          key={option.value}
          type="button"
          className={`canal-season-chip ${theme === option.value ? 'active' : ''}`}
          aria-pressed={theme === option.value}
          aria-label={`切換${option.label}氛圍`}
          title={`${option.icon} ${option.label}`}
          onClick={() => chooseMood(option.value)}
        >
          <span aria-hidden="true">{option.icon}</span>
          <span className="canal-mood-label">{option.label}</span>
        </button>)}
      </div>
      <button type="button" className="canal-topbar-icon" onClick={launchFirework} aria-label="施放和風煙火" title="🎆 施放和風煙火">🎆</button>
      <button type="button" className="canal-topbar-icon" onClick={togglePhoto} aria-label="進入網美拍照模式" title="📸 網美拍照模式">📸</button>
    </div>}

    {!photoMode && notice && <p className="canal-notice" role="status">{notice}</p>}

    {photoMode && <button type="button" className="canal-photo-exit" onClick={togglePhoto}>✕ 退出拍照</button>}

    {!photoMode && !hintDismissed && <p className="walk-hint canal-walk-hint">
      <span>⌨️ WASD／方向鍵移動 · 🖱️ 點擊步道自動走 · 🌉 小木橋可跨越兩岸 · E 互動</span>
      <button type="button" onClick={() => setHintDismissed(true)} aria-label="關閉操作提示">×</button>
    </p>}

    {mobile && !photoMode && <div className="mobile-dpad" aria-label="運河島方向控制">
      <button
        aria-label="向上"
        onPointerDown={() => setLocalDirection('w')}
        onPointerUp={() => setLocalDirection(null)}
        onPointerCancel={() => setLocalDirection(null)}
        onPointerLeave={() => setLocalDirection(null)}
      >↑</button>
      <button
        aria-label="向左"
        onPointerDown={() => setLocalDirection('a')}
        onPointerUp={() => setLocalDirection(null)}
        onPointerCancel={() => setLocalDirection(null)}
        onPointerLeave={() => setLocalDirection(null)}
      >←</button>
      <button
        aria-label="向下"
        onPointerDown={() => setLocalDirection('s')}
        onPointerUp={() => setLocalDirection(null)}
        onPointerCancel={() => setLocalDirection(null)}
        onPointerLeave={() => setLocalDirection(null)}
      >↓</button>
      <button
        aria-label="向右"
        onPointerDown={() => setLocalDirection('d')}
        onPointerUp={() => setLocalDirection(null)}
        onPointerCancel={() => setLocalDirection(null)}
        onPointerLeave={() => setLocalDirection(null)}
      >→</button>
    </div>}

    {mobile && !photoMode && <button type="button" className={`mobile-action ${treasureNear ? 'is-treasure' : ''}`} aria-label={treasureNear ? '撿取金色寶物' : '互動或前往最近的景點'} onClick={() => onAction?.()}>
      {treasureNear ? '✨' : '⭕'}<span>{treasureNear ? '撿取寶物' : '互動'}</span>
    </button>}

    <OrientationHint className="orientation-hint-walk" />
  </section>;
}
