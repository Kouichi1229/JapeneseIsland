'use client';

import { Html, OrbitControls } from '@react-three/drei';
import { islandBridges, islands } from '../../data/islands';
import { shopByIslandId } from '../../data/islandShops';
import type { CharacterAppearance, IslandSpot } from '../../types';
import { SceneResourceCleanup } from '../../utils/threeResources';
import { NIGHT_FOG } from './nightLighting';
import { Adventurer, NPC_LINES, getNpcLines, TeleportEffect } from './scenes/WorldActors';
import { useI18n } from '../../i18n';
import { localizeIslands } from '../../i18n/localize';
import {
  Birds,
  Boat,
  CelestialBody,
  Clouds,
  DistantRidge,
  Fireflies,
  IsletLighthouse,
  Ocean,
  ReefWaves,
  Sailboat,
  SkyDome,
  SunsetReflection,
  TourBalloons,
  TwinkleStars,
} from './scenes/WorldEnvironment';
import { IslandBridge, IslandView, type IslandViewProps } from './scenes/WorldIslands';
import { TransferGate } from './scenes/WorldLandmarks';
import { WorldLighting } from './scenes/WorldLighting';
import { WORLD_SHARED_MATERIALS } from './scenes/worldMaterials';
import { useWorldController } from './scenes/useWorldController';
import { islandById, type WorldTheme } from './scenes/worldConfig';

export { WORLD_SHARED_MATERIALS };
export { Adventurer, NPC_LINES };
export type { IslandViewProps };
export { IslandView };
export { Birds, Clouds, Fireflies, Ocean, SkyDome, TourBalloons };
export type { WorldTheme };

export default function WorldScene({ pick, focus, selectedIslandId, theme, autoCruise, onManualControl, onCruiseChange, completionByIsland, dailyBottleVisible, onOpenBottle, onOpenPortal, onOpenShop, visitedSpotIds, onVisitSpot, onNpcMessage, appearance, modalOpen, followTraveler, mobile = false, virtualDirection = null, virtualMoveRef, actionSignal = 0, onContextActionChange, onEnterWalk, onEnterKyotoSlope, secretUnlocked = false }: {
  pick: (id: string) => void;
  focus: [number, number, number] | null;
  selectedIslandId: string;
  theme: WorldTheme;
  autoCruise: boolean;
  onManualControl: () => void;
  onCruiseChange: (value: boolean) => void;
  completionByIsland: Record<string, number>;
  dailyBottleVisible: boolean;
  onOpenBottle: () => void;
  onOpenPortal: () => void;
  onOpenShop: (islandId: string) => void;
  visitedSpotIds: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  followTraveler: boolean;
  mobile?: boolean;
  virtualDirection?: string | null;
  /** 手機虛擬搖桿的類比推力（x／y 皆為 -1～1，y 向下為正）；以 ref 傳入避免每幀 re-render。 */
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  /** 回報目前最近可互動目標的按鈕文字；null 代表附近沒有目標。 */
  onContextActionChange?: (label: string | null) => void;
  onEnterWalk?: (id: string) => void;
  /** 京都島傳送光圈：進入二年坂・三年坂獨立沙盒 */
  onEnterKyotoSlope?: () => void;
  secretUnlocked?: boolean;
}) {
  const { t, locale } = useI18n();
  const worldIslands = localizeIslands(islands, locale);
  const { controls, actor, moving, direction, teleport, nearLandmark, npcConversation, locatedIslandId, nightLight, moveToIsland, setNpcConversation } = useWorldController({
    pick,
    focus,
    selectedIslandId,
    autoCruise,
    onCruiseChange,
    dailyBottleVisible,
    onOpenBottle,
    onOpenPortal,
    onOpenShop,
    onVisitSpot,
    onNpcMessage,
    modalOpen,
    followTraveler,
    virtualDirection,
    virtualMoveRef,
    actionSignal,
    onContextActionChange,
    onEnterWalk,
    locale,
  });

  return <>
    <SceneResourceCleanup keepMaterials={WORLD_SHARED_MATERIALS} />
    <fog attach="fog" args={[theme === 'night' ? NIGHT_FOG : theme === 'sunset' ? '#ed9a9d' : '#d8eef5', 110, 260]} />
    <SkyDome theme={theme} />
    <WorldLighting theme={theme} mobile={mobile} nightLight={nightLight} />
    <OrbitControls ref={controls} enableDamping minDistance={10} maxDistance={260} onStart={() => { onCruiseChange(false); onManualControl(); }} />
    <Ocean theme={theme} mobile={mobile} />
    {islandBridges.map(([from, to]) => <IslandBridge key={`${from}-${to}`} from={from} to={to} />)}
    <TransferGate modalOpen={modalOpen} onOpenPortal={onOpenPortal} />
    <Clouds theme={theme} /><Birds />
    <TourBalloons theme={theme} mobile={mobile} height={34} spread={1.15} scale={1.9} />
    {[0, 1, 2].map((index) => <Boat key={index} index={index} theme={theme} />)}
    {[0, 1, 2, 3, 4].map((index) => <Sailboat key={`sail-${index}`} index={index} theme={theme} />)}
    {[[-58, -2.9, -46, 1.1], [64, -2.95, 34, 0.9], [-88, -2.9, 40, 1.3], [36, -2.95, -72, 1.0], [-20, -2.9, 78, 0.85]].map(([x, y, z, s], i) => <ReefWaves key={`reef-${i}`} position={[x, y, z]} scale={s} />)}
    {[[-96, -3.1, 66, 1.2], [88, -3.1, -74, 1.0], [128, -3.1, 24, 1.4], [-134, -3.1, -10, 1.1]].map(([x, y, z, s], i) => <IsletLighthouse key={`islet-${i}`} position={[x, y, z]} scale={s} theme={theme} />)}
    <DistantRidge theme={theme} />
    <CelestialBody theme={theme} />
    {theme === 'night' && <TwinkleStars mobile={mobile} />}
    <SunsetReflection theme={theme} />
    {worldIslands.map((item, index) => <IslandView key={item.id} item={item} index={index} theme={theme} onTravel={moveToIsland} onEnterWalk={onEnterWalk} onEnterKyotoSlope={onEnterKyotoSlope} completion={completionByIsland[item.id] ?? 0} dailyBottleVisible={dailyBottleVisible} onOpenBottle={onOpenBottle} npcConversation={npcConversation} onNpcSpeak={(id) => { const lines = getNpcLines(id, locale); if (!lines.length) return; const line = lines[Math.floor(Math.random() * lines.length)]; setNpcConversation({ islandId: id, line }); onNpcMessage(line); }} onPetInteract={() => { const line = ['わん！今日も一緒にがんばろう！', 'ぴょん！この島の句型カードをチェックしてね。', 'くんくん…今日の勉強、楽しんでいってね！'][Math.floor(Math.random() * 3)]; onNpcMessage(line); }} visitedSpotIds={visitedSpotIds} onVisitSpot={onVisitSpot} modalOpen={modalOpen} shop={shopByIslandId[item.id]} onOpenShop={onOpenShop} mobile={mobile} locked={Boolean(item.hidden) && !item.alwaysUnlocked && !secretUnlocked} />)}
    <Adventurer actor={actor} moving={moving} direction={direction} appearance={appearance} />
    {teleport && <TeleportEffect key={teleport.key} position={teleport.position} />}
    <Html fullscreen zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}><div className="world-controls-hint" aria-live="polite">{t('WASD／方向鍵：島間漫遊')} · {worldIslands.find((item) => item.id === locatedIslandId)?.name ?? t('群島')} · {worldIslands.find((item) => item.id === locatedIslandId)?.landmarkName ?? t('探索中')}{nearLandmark && <b> · {t('按 Enter 或點擊開始學習')}</b>}</div></Html>
  </>;
}
