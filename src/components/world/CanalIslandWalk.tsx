'use client';

import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterAppearance, Island, IslandSpot } from '../../types';
import type { WorldTheme } from './WorldScene';
import CanalIslandWalkScene, { type CanalFirework, type CanalFireworkShape, type CanalPose } from './CanalIslandWalkScene';
import OrientationHint from '../ui/OrientationHint';
import { playFireworkSound } from '../../utils/soundEffects';
import { canvasDpr, canvasGl } from '../../utils/canvasQuality';

const PALETTES = [
  ['#ffd166', '#ff8fab', '#ff5d73'],
  ['#8ce7ff', '#6c8cff', '#c7b3ff'],
  ['#a8f0b6', '#ffe08a', '#ffb3d1'],
  ['#ffffff', '#ffe066', '#ff9f43'],
];
const SHAPES: CanalFireworkShape[] = ['chrysanthemum', 'willow', 'heart'];

const POSES: { value: CanalPose; icon: string; label: string }[] = [
  { value: 'peace', icon: '✌️', label: '剪刀手比耶' },
  { value: 'cheer', icon: '🙌', label: '舉雙手看煙火' },
  { value: 'sit', icon: '🧎', label: '坐河堤賞花' },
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
}) {
  const [photoMode, setPhotoMode] = useState(false);
  const [pose, setPose] = useState<CanalPose>('peace');
  const [bursts, setBursts] = useState<CanalFirework[]>([]);
  const [notice, setNotice] = useState('');
  const [hintDismissed, setHintDismissed] = useState(false);
  const [localDirection, setLocalDirection] = useState<string | null>(null);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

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
        pose={photoMode ? pose : 'none'}
        fireworks={bursts}
        onFireworkDone={removeBurst}
        onDango={handleDango}
        onBack={onBack}
        showLabels={!photoMode}
      />
    </Canvas>

    {!photoMode && <div className="walk-hud canal-hud">
      <p className="eyebrow">🌸 四季彩・網美運河長島 · 無橋秘境</p>
      <h2>{island.prefecture}｜{island.name}</h2>
      <p className="walk-progress">📸 景點打卡 <b>{visitedCount}</b> / {island.spots.length} · 🌸春櫻 → 🏮夏燈 → 🍁秋楓 → ❄️冬雪</p>
      <div className="walk-progress-bar"><i style={{ width: `${Math.round((visitedCount / island.spots.length) * 100)}%` }} /></div>
      <div className="walk-spot-chips">{island.spots.map((spot) => <span key={spot.id} className={`walk-spot-chip ${visitedSpotIds.includes(spot.id) ? 'done' : ''}`}>{visitedSpotIds.includes(spot.id) ? '✅' : '📍'} {spot.name}</span>)}</div>
      <div className="walk-hud-actions">
        <button type="button" className="walk-back-button" onClick={onBack}>🗺️ 返回群島總覽</button>
        <button type="button" className="walk-shop-button" onClick={togglePhoto}>📸 網美拍照模式</button>
      </div>
      <div className="canal-control-row" role="group" aria-label="運河島燈光與煙火控制">
        <button
          type="button"
          className={`canal-theme-toggle ${theme === 'night' ? 'is-night' : ''}`}
          onPointerDown={(event) => { event.preventDefault(); onToggleTheme?.(); }}
          aria-label={theme === 'night' ? '切換為白天' : '切換為夜晚'}
        >
          {theme === 'night' ? '☀️ 白天' : '🌙 夜晚'}
        </button>
        <button
          type="button"
          className="canal-firework-button canal-firework-inline"
          onPointerDown={(event) => { event.preventDefault(); launchFirework(); }}
          aria-label="施放和風煙火"
        >
          <b>🎆</b><span>施放和風煙火</span>
        </button>
      </div>
      {notice && <p className="walk-npc-tip">{notice}</p>}
    </div>}

    {photoMode && <div className="canal-photo-bar">
      <div className="canal-photo-title">
        <strong>📸 網美拍照模式</strong>
        <span>拖曳旋轉 · 滾輪／雙指縮放</span>
      </div>
      <div className="canal-pose-row" role="group" aria-label="拍照姿勢切換">
        {POSES.map((option) => <button
          key={option.value}
          type="button"
          className={`canal-pose-btn ${pose === option.value ? 'active' : ''}`}
          onClick={() => setPose(option.value)}
        >
          <b>{option.icon}</b><span>{option.label}</span>
        </button>)}
      </div>
      <button type="button" className="canal-photo-exit" onClick={togglePhoto}>✕ 退出拍照</button>
    </div>}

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

    {mobile && !photoMode && <button type="button" className="mobile-action" aria-label="互動或前往最近的景點" onClick={() => onAction?.()}>
      ⭕<span>互動</span>
    </button>}

    <OrientationHint className="orientation-hint-walk" />
  </section>;
}
