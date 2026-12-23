'use client';

import { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import CharacterModel from '../../world/CharacterModel';
import NpcSpeechBubble from '../../world/NpcSpeechBubble';
import { createRandomAppearance } from '../../../data/cosmetics';
import { OKINAWA_LEVELS, type OkinawaHandPropId, type OkinawaLevel } from '../../../data/okinawa';
import type { CharacterAppearance } from '../../../types';
import type { ActiveLocale } from '../../../i18n/types';
import { playVillagerBlip } from '../../../utils/soundEffects';
import { SceneResourceCleanup } from '../../../utils/threeResources';
import { Hibiscus, OkinawaAwning, OkinawaHouse, PalmTree, ShisaWorkbench, SobaStand, SouvenirStall, StarSandSpot } from './okinawaModels';
import { CustomsBooth, FloatingBase, LaundryLine, Noren, Postbox, SignBoard, UtilityPole, Wire, YuiRailStation } from './okinawaStreetModels';
import PlayerRig from './okinawaPlayerRig';
import { CoastalWalkway } from './okinawaCoastalPath';
import { ShisaGuardianPair } from '../../world/scenes/okinawa/ShisaStatue';
import { getOkinawaCopy } from './okinawaCopy';

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NPC_OVERRIDES: Record<string, Partial<CharacterAppearance>> = {
  customs: { outfit: 'indigo-haori', headwear: 'headband', hairStyle: 'parted', hairColor: 'charcoal', mouthStyle: 4 },
  'yui-rail': { outfit: 'matcha-cape', headwear: 'straw-hat', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 1 },
  minshuku: { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'buns', hairColor: 'chestnut', mouthStyle: 1 },
  restaurant: { outfit: 'indigo-haori', headwear: 'headband', hairStyle: 'short', hairColor: 'charcoal', mouthStyle: 1 },
  shopping: { outfit: 'matcha-cape', headwear: 'none', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 4 },
  directions: { outfit: 'hakone-yukata', headwear: 'headband', hairStyle: 'parted', hairColor: 'chestnut', mouthStyle: 1 },
  sightseeing: { outfit: 'matcha-cape', headwear: 'straw-hat', hairStyle: 'buns', hairColor: 'charcoal', mouthStyle: 4 },
  return: { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'buns', hairColor: 'chestnut', mouthStyle: 1 },
};

function npcAppearance(levelId: string, seed: number): CharacterAppearance {
  return { ...createRandomAppearance(seededRandom(seed)), pet: 'none', ...NPC_OVERRIDES[levelId] };
}

/** 由村民座標往島外推，讓建築物退到步道外側、不擋住動線。 */
function outward([x, z]: [number, number], distance: number): [number, number, number] {
  const length = Math.hypot(x, z) || 1;
  return [x + (x / length) * distance, 0, z + (z / length) * distance];
}

function facing([x, z]: [number, number], position: [number, number, number]): number {
  return Math.atan2(x - position[0], z - position[2]);
}

function NpcFigure({ level, near, locale }: { level: OkinawaLevel; near: boolean; locale: ActiveLocale }) {
  const appearance = useMemo(() => npcAppearance(level.id, level.order * 97 + 13), [level.id, level.order]);
  const copy = getOkinawaCopy(locale);
  useEffect(() => {
    if (near) playVillagerBlip();
  }, [near]);

  return <group position={[level.npcPosition[0], 0, level.npcPosition[1]]}>
    <Suspense fallback={null}>
      <CharacterModel appearance={appearance} wave={near} showPet={false} />
    </Suspense>
    {near && <NpcSpeechBubble tone="tourist" position={[0.1, 2.0, 0.3]} distanceFactor={9}>
      <p className="font-jp text-[13px] font-bold leading-snug" lang="ja">{level.npcNameJa}</p>
      <p className="font-jp mt-0.5 text-[13px] leading-snug" lang="ja">{level.greetingJa}</p>
      <p className="mt-1 text-[11px] leading-snug opacity-80">{locale === 'en' ? level.greetingEn : level.greetingZh}</p>
      <p className="font-jp mt-1 rounded-md bg-[#fff3d6] px-2 py-1 text-[12px] font-bold" lang="ja">{level.example.jp}</p>
      <p className="mt-1 text-[10px] font-bold text-[#b06a1f]">{copy.hud.pressTalk}</p>
    </NpcSpeechBubble>}
  </group>;
}

function RouteLandmarks() {
  const at = (id: string) => OKINAWA_LEVELS.find((level) => level.id === id)?.npcPosition ?? [0, 0];
  const customs = outward(at('customs'), 1.15);
  const rail = outward(at('yui-rail'), 2.1);
  const minshuku = outward(at('minshuku'), 1.25);
  const restaurant = outward(at('restaurant'), 1.15);
  const shopping = outward(at('shopping'), 1.15);
  const workshop = outward(at('directions'), 1.2);
  const beach = outward(at('sightseeing'), 1.3);
  const farewell = outward(at('return'), 1.1);

  return <>
    <CustomsBooth position={customs} />
    <YuiRailStation position={rail} />
    <OkinawaHouse position={minshuku} rotation={facing(at('minshuku'), minshuku)} scale={0.92} />
    <OkinawaAwning position={[minshuku[0], 0, minshuku[2] + 0.7]} rotation={facing(at('minshuku'), minshuku)} width={1.8} />
    <Noren position={[minshuku[0], 1.2, minshuku[2] + 0.62]} color="#2b5b84" />
    <SobaStand position={restaurant} rotation={facing(at('restaurant'), restaurant)} />
    <SouvenirStall position={shopping} rotation={facing(at('shopping'), shopping)} />
    <ShisaWorkbench position={workshop} rotation={facing(at('directions'), workshop)} />
    <ShisaGuardianPair position={[workshop[0], 0, workshop[2] + 1.0]} rotation={facing(at('directions'), workshop)} scale={0.72} />
    <StarSandSpot position={beach} />

    <SignBoard position={[shopping[0] - 1.3, 0, shopping[2] + 0.9]} text="国際通り" />
    <SignBoard position={[rail[0] - 1.2, 0, rail[2] + 1.4]} text="ゆいレール" color="#d93829" />
    <SignBoard position={[restaurant[0] + 1.2, 0, restaurant[2] + 0.9]} text="沖縄そば" color="#9c3a2c" />
    <SignBoard position={[workshop[0] - 1.1, 0, workshop[2] + 1.2]} text="やちむん" color="#e09f3e" />
    <SignBoard position={[farewell[0], 0, farewell[2] + 1.2]} text="また来てね" color="#4895ef" />
    <Postbox position={[beach[0] - 1.2, 0, beach[2] + 0.9]} />
  </>;
}

function RouteDecor() {
  return <>
    <UtilityPole position={[-6.4, 0, -1.0]} />
    <UtilityPole position={[6.3, 0, -0.8]} />
    <Wire from={[-6.4, 3.8, -1.0]} to={[6.3, 3.8, -0.8]} sag={0.6} />
    <Wire from={[-6.4, 3.55, -1.0]} to={[6.3, 3.55, -0.8]} sag={0.5} />
    <LaundryLine position={[-3.2, 2.3, -5.5]} />
    <PalmTree position={[-6.0, 0, 3.0]} scale={1.05} />
    <PalmTree position={[6.4, 0, 1.2]} scale={0.95} />
    <PalmTree position={[-2.2, 0, -6.6]} scale={0.85} />
    <PalmTree position={[3.0, 0, -6.4]} scale={0.9} />
    <Hibiscus position={[-4.4, 0, 5.6]} scale={1.1} />
    <Hibiscus position={[5.0, 0, 5.0]} scale={1.0} />
    <Hibiscus position={[-6.4, 0, -2.6]} scale={0.95} />
    <Hibiscus position={[2.2, 0, 6.2]} scale={0.9} />
    <Hibiscus position={[0.4, 0, -1.6]} scale={0.85} />
  </>;
}

export default function OkinawaStreetScene({
  appearance,
  handProp,
  virtualMoveRef,
  nearLevelId,
  onNearChange,
  focusRequest,
  locale,
}: {
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  virtualMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  nearLevelId: string | null;
  onNearChange: (levelId: string | null) => void;
  focusRequest: { id: string; nonce: number } | null;
  locale: ActiveLocale;
}) {
  return <Canvas shadows="percentage" dpr={[1, 1.75]} camera={{ position: [4.1, 5.9, 13.9], fov: 46 }} gl={{ antialias: true }}>
    <SceneResourceCleanup />
    <color attach="background" args={['#bfe3ef']} />
    <fog attach="fog" args={['#cfe9f2', 20, 46]} />
    <ambientLight intensity={0.7} />
    <hemisphereLight args={['#fff4d6', '#8fae7d', 0.9]} />
    <directionalLight castShadow position={[6, 10, 5]} intensity={2.1} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <directionalLight position={[-6, 4, -4]} intensity={0.45} color="#ffd9b0" />

    <FloatingBase />
    <CoastalWalkway />
    <RouteLandmarks />
    <RouteDecor />

    {/* 學習沙盒入口：成對守護石獅子，左閉口招福、右張口驅邪 */}
    <ShisaGuardianPair position={[0, 0, 7.0]} rotation={Math.PI} scale={0.95} spacing={2.6} />

    {OKINAWA_LEVELS.filter((level) => level.implemented).map((level) => (
      <NpcFigure key={level.id} level={level} near={nearLevelId === level.id} locale={locale} />
    ))}
    <PlayerRig appearance={appearance} handProp={handProp} virtualMoveRef={virtualMoveRef} onNearChange={onNearChange} focusRequest={focusRequest} />
  </Canvas>;
}
