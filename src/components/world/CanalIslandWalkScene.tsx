'use client';

import { useMemo } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { CharacterAppearance, Island, IslandSpot } from '../../types';
import type { DailyTreasureSpot } from '../../utils/dailyTreasure';
import type { YataiFoodId } from './CanalYataiArt';
import EasterEggCast from './EasterEggNpc';
import { useEasterEggVisit } from '../../features/world/hooks/useEasterEggVisit';
import TreasureField from './TreasureField';
import { Birds, Clouds, Ocean, type WorldTheme } from './WorldScene';
import { getCanalTerrainHeight } from './islandLayout';
import { CanalAdventurer } from './canal/canalAdventurer';
import { NightStars, SeasonParticles, SmoothCanalAtmosphere } from './canal/canalAtmosphere';
import { ClickRipple, FireworkBurst, GroundClickCatcher, SpotHalo } from './canal/canalEffects';
import { AutumnGrove, SpringGrove, SummerGrove, WinterGrove } from './canal/canalGroves';
import { ROAMERS, TouristNpc, Yatai } from './canal/canalNpcs';
import {
  resolveCanalPosition,
  type CanalFirework,
  type CanalFireworkShape,
  type CanalPose,
} from './canal/canalSceneConfig';
import {
  DuckFamily,
  FloatingLanterns,
  KasugaLanterns,
  Kawadoko,
  RetroStreetLamps,
  SnowLanterns,
  TeaSeats,
} from './canal/canalStreetProps';
import { CanalBridges, CanalWater, Embankments, IslandBase } from './canal/canalTerrain';
import { YATAI } from './canal/canalYatai';
import { canalEasterEggSpawnPlan } from './canal/canalEggSpawn';
import { useCanalAdventure } from './canal/useCanalAdventure';

export type { CanalFirework, CanalFireworkShape, CanalPose };

/**
 * 運河島場景組裝器：四季環境、運河地形與街景、NPC 與移動控制
 * 分別由 `canal/` 底下的模組負責，這裡只負責把 props 接到對應區塊。
 */
export default function CanalIslandWalkScene({
  island,
  theme,
  appearance,
  visitedSpotIds = [],
  onVisitSpot,
  onNpcMessage,
  modalOpen = false,
  mobile = false,
  virtualDirection = null,
  virtualMoveRef,
  actionSignal = 0,
  pose = 'none',
  fireworks = [],
  onFireworkDone,
  onDango,
  onBack,
  showLabels = true,
  photoMode = false,
  heldFood = null,
  tasting = null,
  treasureDate = '',
  collectedTreasureIds = [],
  onCollectTreasure,
  onTreasureNearChange,
  restoreViewSignal = 0,
  onSkyViewChange,
}: {
  island: Island;
  theme: WorldTheme;
  appearance: CharacterAppearance;
  visitedSpotIds?: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  modalOpen?: boolean;
  mobile?: boolean;
  virtualDirection?: string | null;
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  pose?: CanalPose;
  fireworks?: CanalFirework[];
  onFireworkDone?: (id: number) => void;
  onDango?: (id: YataiFoodId) => void;
  onBack: () => void;
  showLabels?: boolean;
  photoMode?: boolean;
  heldFood?: YataiFoodId | null;
  tasting?: { id: YataiFoodId; key: number } | null;
  treasureDate?: string;
  collectedTreasureIds?: string[];
  onCollectTreasure?: (spot: DailyTreasureSpot) => void;
  onTreasureNearChange?: (near: boolean) => void;
  restoreViewSignal?: number;
  onSkyViewChange?: (active: boolean) => void;
}) {

  const {
    actor,
    moving,
    direction,
    controls,
    ripple,
    celebrate,
    activeStall,
    nearNpc,
    spotPoints,
    visibleTreasureSpots,
    treasureBursts,
    buyYatai,
    walkTo,
    collectTreasure,
  } = useCanalAdventure({
    island,
    modalOpen,
    virtualDirection,
    virtualMoveRef,
    actionSignal,
    fireworks,
    treasureDate,
    collectedTreasureIds,
    restoreViewSignal,
    onVisitSpot,
    onNpcMessage,
    onTreasureNearChange,
    onSkyViewChange,
    onCollectTreasure,
    onDango,
    onBack,
  });

  // 彩蛋 NPC 站位依當下河堤走面與攤位碰撞重算，不再使用寫死座標。
  const eggSpawnPoints = useMemo(() => canalEasterEggSpawnPlan().points, []);
  // 進島抽一次籤就鎖定彩蛋角色與座標，靠近時只顯示對話泡泡。
  const eggVisit = useEasterEggVisit({ key: island.id, spawnPoints: eggSpawnPoints });

  return <>
    <SmoothCanalAtmosphere theme={theme} mobile={mobile} />
    {photoMode && <>
      <ambientLight intensity={0.34} color="#fff6e6" />
      <directionalLight position={[6, 9, 8]} intensity={0.85} color="#fff1d6" />
    </>}
    <Ocean theme={theme} mobile={mobile} y={-28} />
    <Clouds theme={theme} />
    <Birds />
    {theme === 'night' && <NightStars mobile={mobile} />}
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.12}
      enablePan={false}
      minDistance={3.2}
      maxDistance={62}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI * 0.48}
    />
    <IslandBase theme={theme} />
    <Embankments theme={theme} />
    <CanalWater theme={theme} />
    <CanalBridges theme={theme} />
    <SpringGrove theme={theme} />
    <SummerGrove theme={theme} />
    <AutumnGrove />
    <WinterGrove />
    <Kawadoko />
    <TeaSeats theme={theme} />
    <SnowLanterns theme={theme} />
    <KasugaLanterns theme={theme} />
    <RetroStreetLamps theme={theme} />
    <FloatingLanterns theme={theme} mobile={mobile} />
    <DuckFamily />
    <SeasonParticles theme={theme} mobile={mobile} />
    {YATAI.map((stall, index) => <Yatai
      key={stall.id}
      stall={stall}
      theme={theme}
      active={activeStall === index}
      onBuy={() => buyYatai(stall)}
      showLabel={showLabels}
    />)}
    {ROAMERS.map((_, index) => <TouristNpc key={`roamer-${index}`} index={index} near={showLabels && nearNpc === `roam-${index}`} />)}
    <EasterEggCast visit={eggVisit} player={actor} onNpcMessage={onNpcMessage} bubbleDistance={photoMode ? 0 : 2.2} distanceFactor={12} />
    <TreasureField
      spots={visibleTreasureSpots}
      actor={actor}
      groundHeight={(x, z) => resolveCanalPosition(x, z).y}
      onCollect={collectTreasure}
      bursts={treasureBursts}
    />
    {showLabels && spotPoints.map((point) => <SpotHalo
      key={point.id}
      spot={point.spot}
      position={[point.x, getCanalTerrainHeight(point.x, point.z) + 0.02, point.z]}
      visited={visitedSpotIds.includes(point.id)}
    />)}
    {fireworks.map((burst) => <FireworkBurst key={burst.id} data={burst} onDone={onFireworkDone ?? (() => undefined)} />)}
    <GroundClickCatcher onClick={walkTo} />
    <CanalAdventurer actor={actor} moving={moving} direction={direction} appearance={appearance} pose={pose} celebrate={celebrate} heldFood={heldFood} tasting={tasting} photoMode={photoMode} />
    {ripple && <ClickRipple key={ripple.key} position={ripple.position} />}
  </>;
}
