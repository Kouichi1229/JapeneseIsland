'use client';

import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterAppearance, CharacterPose, Island, IslandSpot } from '../../types';
import type { WorldTheme } from './WorldScene';
import CanalIslandWalkScene, { type CanalFirework, type CanalFireworkShape } from './CanalIslandWalkScene';
import OrientationHint from '../ui/OrientationHint';
import { playFireworkSound, unlockAudioContext } from '../../utils/soundEffects';
import { speakJapanese } from '../../utils/japaneseSpeech';
import { useProgress } from '../../hooks/useProgress';
import { YATAI_FOOD_INFO, type YataiFoodId } from './CanalYataiArt';
import { canvasDpr, canvasGl } from '../../utils/canvasQuality';
import { SceneResourceCleanup, guardWebGLContext } from '../../utils/threeResources';
import { usePageHidden } from '../../hooks/usePageVisibility';
import type { DailyTreasureSpot } from '../../utils/dailyTreasure';
import { GameIcon, EmojiIcon, type GameIconName } from '../ui/GameIcons';
import VirtualJoystick, { type JoystickVector } from '../ui/VirtualJoystick';
import SceneLoadingOverlay from './SceneLoadingOverlay';

const PALETTES = [
  ['#ffd166', '#ff8fab', '#ff5d73'],
  ['#8ce7ff', '#6c8cff', '#c7b3ff'],
  ['#a8f0b6', '#ffe08a', '#ffb3d1'],
  ['#ffffff', '#ffe066', '#ff9f43'],
];
const SHAPES: CanalFireworkShape[] = ['chrysanthemum', 'willow', 'heart'];

const PHOTO_POSES: { value: CharacterPose; icon: GameIconName; label: string }[] = [
  { value: 'none', icon: 'hiker', label: '站立' },
  { value: 'sit', icon: 'bag', label: '野餐' },
  { value: 'cheer', icon: 'sparkle', label: '萬歲' },
  { value: 'peace', icon: 'face', label: '比 Ya' },
];

const MOODS: { value: WorldTheme; icon: GameIconName; label: string }[] = [
  { value: 'day', icon: 'sun', label: '白天' },
  { value: 'sunset', icon: 'sunset', label: '黃昏' },
  { value: 'night', icon: 'moon', label: '黑夜' },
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
  const pageHidden = usePageHidden();
  const [photoMode, setPhotoMode] = useState(false);
  const [photoPose, setPhotoPose] = useState<CharacterPose>('none');
  const [heldFood, setHeldFood] = useState<YataiFoodId | null>(null);
  const [tasting, setTasting] = useState<{ id: YataiFoodId; key: number } | null>(null);
  const [cultureCard, setCultureCard] = useState<{ id: YataiFoodId; firstTaste: boolean } | null>(null);
  const [festivalBanner, setFestivalBanner] = useState(false);
  const tasteCounter = useRef(0);
  const { yataiTastings, recordYataiTasting } = useProgress();
  const [bursts, setBursts] = useState<CanalFirework[]>([]);
  const [skyViewActive, setSkyViewActive] = useState(false);
  const [restoreViewSignal, setRestoreViewSignal] = useState(0);
  const [notice, setNotice] = useState('');
  const [hintDismissed, setHintDismissed] = useState(false);
  const localMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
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
    setSkyViewActive(true);
    setNotice('和風煙火升空！抬頭欣賞夜空～');
    timers.current.push(window.setTimeout(() => setNotice(''), 3200));
    timers.current.push(window.setTimeout(() => setSkyViewActive(false), 4300));
    playFireworkSound();
    timers.current.push(window.setTimeout(() => setBursts((current) => current.filter((item) => item.id !== id)), 2800));
  }, [onSetNight, theme]);

  const removeBurst = useCallback((id: number) => {
    setBursts((current) => current.filter((item) => item.id !== id));
  }, []);

  /** 三階段試吃：先拿到手上，再播放咬一口動畫與文化小卡，最後持續拿在手上漫步。 */
  const handleDango = useCallback((id: YataiFoodId) => {
    const info = YATAI_FOOD_INFO[id];
    setHeldFood(id);
    setCultureCard(null);
    setNotice(`${info.emoji} ${info.label}拿到手上了！`);
    timers.current.push(window.setTimeout(() => setNotice(''), 1600));
    const result = recordYataiTasting(id);
    const tasteKey = ++tasteCounter.current;
    timers.current.push(window.setTimeout(() => {
      setTasting({ id, key: tasteKey });
      setCultureCard({ id, firstTaste: result.firstTaste });
      if (result.firstTaste) {
        setNotice(`首次試吃 ${info.label} +5 金幣！`);
        timers.current.push(window.setTimeout(() => setNotice(''), 2600));
      }
      if (result.completed) {
        setFestivalBanner(true);
        timers.current.push(window.setTimeout(() => setFestivalBanner(false), 8200));
      }
    }, 480));
    timers.current.push(window.setTimeout(
      () => setTasting((current) => (current?.key === tasteKey ? null : current)),
      3400,
    ));
  }, [recordYataiTasting]);

  const togglePhoto = useCallback(() => setPhotoMode((value) => !value), []);

  useEffect(() => {
    if (!photoMode) setPhotoPose('none');
  }, [photoMode]);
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
    <Canvas shadows="percentage" frameloop={modalOpen || pageHidden ? 'never' : 'always'} dpr={canvasDpr(mobile)} gl={canvasGl(mobile)} onCreated={guardWebGLContext} camera={{ position: [16, 9, 55], fov: 46 }}>
      <SceneResourceCleanup />
      <CanalIslandWalkScene
        island={island}
        theme={theme}
        appearance={appearance}
        visitedSpotIds={visitedSpotIds}
        onVisitSpot={onVisitSpot}
        onNpcMessage={onNpcMessage}
        modalOpen={modalOpen}
        mobile={mobile}
        virtualDirection={virtualDirection}
        virtualMoveRef={localMoveRef}
        actionSignal={actionSignal}
        pose={photoMode ? photoPose : 'none'}
        photoMode={photoMode}
        heldFood={heldFood}
        tasting={tasting}
        fireworks={bursts}
        onFireworkDone={removeBurst}
        onDango={handleDango}
        onBack={onBack}
        showLabels={!photoMode}
        treasureDate={treasureDate}
        collectedTreasureIds={collectedTreasureIds}
        onCollectTreasure={onCollectTreasure}
        onTreasureNearChange={handleTreasureNearChange}
        restoreViewSignal={restoreViewSignal}
        onSkyViewChange={setSkyViewActive}
      />
    </Canvas>
    <SceneLoadingOverlay label="運河島風景載入中…" hint="正在架起屋台、點亮水燈與種下四季花木" />

    {themeFading && <div className="canal-theme-fade" aria-hidden="true" />}

    {!photoMode && <div className="canal-topbar" role="group" aria-label="運河島時段氛圍控制列">
      <button type="button" className="canal-topbar-back" onClick={onBack}><GameIcon name="arrowLeft" size={13} /> 返回</button>
      <span className="canal-topbar-progress" aria-label={`景點打卡 ${visitedCount} / ${island.spots.length}`}>
        <GameIcon name="camera" size={13} /> <b>{visitedCount}</b>/{island.spots.length}
      </span>
      <span className="canal-topbar-progress" aria-label={`祭典屋台試吃 ${yataiTastings.length} / 4`}>
        <GameIcon name="dango" size={13} /> <b>{yataiTastings.length}</b>/4
      </span>
      <div className="canal-season-capsule" role="group" aria-label="時段氛圍切換">
        {MOODS.map((option) => <button
          key={option.value}
          type="button"
          className={`canal-season-chip ${theme === option.value ? 'active' : ''}`}
          aria-pressed={theme === option.value}
          aria-label={`切換${option.label}氛圍`}
          title={option.label}
          onClick={() => chooseMood(option.value)}
        >
          <span aria-hidden="true"><GameIcon name={option.icon} size={14} /></span>
          <span className="canal-mood-label">{option.label}</span>
        </button>)}
      </div>
      <button type="button" className="canal-topbar-icon" onClick={launchFirework} aria-label="施放和風煙火" title="施放和風煙火"><GameIcon name="firework" size={17} /></button>
      <button type="button" className="canal-topbar-icon" onClick={togglePhoto} aria-label="進入網美拍照模式" title="網美拍照模式"><GameIcon name="camera" size={17} /></button>
      {skyViewActive && <button type="button" className="canal-topbar-back canal-restore-view" onClick={() => { setSkyViewActive(false); setRestoreViewSignal((value) => value + 1); }}><GameIcon name="rotate" size={13} /> 恢復自由視角</button>}
    </div>}

    {!photoMode && notice && <p className="canal-notice" role="status">{notice}</p>}

    {photoMode && <button type="button" className="canal-photo-exit" onClick={togglePhoto}><GameIcon name="close" size={13} /> 退出拍照</button>}

    {photoMode && <div className="canal-photo-bar" role="group" aria-label="拍照姿勢選擇">
      <div className="canal-photo-title">
        <strong className="inline-flex items-center gap-1.5"><GameIcon name="camera" size={15} />網美拍照模式</strong>
        <span>選擇姿勢，拿起屋台美食一起入鏡</span>
      </div>
      <div className="canal-pose-row">
        {PHOTO_POSES.map((item) => <button
          key={item.value}
          type="button"
          className={`canal-pose-btn ${photoPose === item.value ? 'active' : ''}`}
          aria-pressed={photoPose === item.value}
          onClick={() => setPhotoPose(item.value)}
        >
          <b aria-hidden="true"><GameIcon name={item.icon} size={18} /></b>
          <span>{item.label}</span>
        </button>)}
      </div>
    </div>}

    {festivalBanner && <div className="absolute left-1/2 top-[calc(54px+env(safe-area-inset-top))] z-[40] w-[min(92vw,560px)] -translate-x-1/2 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-rose-100 via-amber-50 to-emerald-100 p-3 text-center shadow-[0_18px_50px_rgba(120,70,20,.35)]">
      <p className="text-sm font-black text-rose-600"><GameIcon name="sparkle" size={14} /> 祭典屋台 4/4 全制霸！</p>
      <p className="mt-1 text-xs font-bold leading-relaxed text-stone-700">解鎖限定頭飾「祭典亮晶晶蘋果糖髮飾」，已存入衣櫃頭飾分頁，可以立刻佩戴。</p>
    </div>}

    {!photoMode && cultureCard && <div className="absolute bottom-24 left-1/2 z-[32] w-[min(92vw,540px)] -translate-x-1/2 sm:bottom-6">
      <div className="rounded-2xl border border-amber-200 bg-[#fffaf0]/95 p-3 text-left shadow-[0_16px_40px_rgba(90,60,20,.3)] backdrop-blur">
        <div className="flex items-start gap-2">
          <span className="text-2xl leading-none" aria-hidden="true"><EmojiIcon emoji={YATAI_FOOD_INFO[cultureCard.id].emoji} size={24} /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <strong className="text-sm text-stone-800">{YATAI_FOOD_INFO[cultureCard.id].label}</strong>
              <span className="text-[11px] font-bold text-amber-700">
                {YATAI_FOOD_INFO[cultureCard.id].japanese}（{YATAI_FOOD_INFO[cultureCard.id].reading}）
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-stone-600">{YATAI_FOOD_INFO[cultureCard.id].culture}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="rounded-full border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-black text-amber-700 shadow-sm active:scale-95"
                onClick={() => {
                  // iOS Safari／Android Chrome 需在真實手勢中先解鎖音訊，再朗讀卡片上的日文擬聲詞。
                  unlockAudioContext();
                  const onomatopoeia = YATAI_FOOD_INFO[cultureCard.id].onomatopoeia.replace(/[（(].*$/, '').trim();
                  speakJapanese(onomatopoeia);
                }}
              ><GameIcon name="sound" size={12} /> 發音</button>
              {cultureCard.firstTaste && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-black text-amber-800 inline-flex items-center gap-1"><GameIcon name="coin" size={11} />首次試吃 +5 金幣</span>}
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-black text-rose-500">{YATAI_FOOD_INFO[cultureCard.id].onomatopoeia}</span>
            </div>
          </div>
          <button
            type="button"
            className="grid h-6 w-6 flex-none place-items-center rounded-full bg-stone-100 text-sm font-black text-stone-500"
            aria-label="關閉美食文化小卡"
            onClick={() => setCultureCard(null)}
          >×</button>
        </div>
      </div>
    </div>}

    {!photoMode && !hintDismissed && <p className="walk-hint canal-walk-hint">
      <span className="inline-flex items-center gap-1"><GameIcon name="list" size={12} /> WASD／方向鍵移動 · <GameIcon name="target" size={12} /> 點擊步道自動走 · <GameIcon name="map" size={12} /> 小木橋可跨越兩岸 · E 互動</span>
      <button type="button" onClick={() => setHintDismissed(true)} aria-label="關閉操作提示">×</button>
    </p>}

    {mobile && !photoMode && <VirtualJoystick
      onChange={(vector) => { localMoveRef.current = vector; }}
      label="運河島虛擬搖桿：拖曳 360° 自由移動角色"
    />}

    {mobile && !photoMode && <button type="button" className={`mobile-action ${treasureNear ? 'is-treasure' : ''}`} aria-label={treasureNear ? '撿取金色寶物' : '互動或前往最近的景點'} onClick={() => onAction?.()}>
      {treasureNear ? <GameIcon name="sparkle" size={20} /> : <GameIcon name="target" size={20} />}<span>{treasureNear ? '撿取寶物' : '互動'}</span>
    </button>}

    <OrientationHint className="orientation-hint-walk" />
  </section>;
}
