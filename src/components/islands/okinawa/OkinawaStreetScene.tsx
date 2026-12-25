'use client';

import { Suspense, useEffect, useMemo } from 'react';
import CharacterModel from '../../world/CharacterModel';
import NpcSpeechBubble from '../../world/NpcSpeechBubble';
import { createRandomAppearance } from '../../../data/cosmetics';
import { OKINAWA_LEVELS, type OkinawaHandPropId, type OkinawaLevel } from '../../../data/okinawa';
import { OKINAWA_NPC_POSITIONS } from '../../../data/okinawaRoute';
import { OKINAWA_SCENE_LAYOUT } from '../../../data/okinawaSceneLayout';
import type { CharacterAppearance } from '../../../types';
import type { ActiveLocale } from '../../../i18n/types';
import { playVillagerBlip } from '../../../utils/soundEffects';
import { Hibiscus, OkinawaAwning, OkinawaHouse, PalmTree, ShisaWorkbench, SobaStand, SouvenirStall } from './okinawaModels';
import { CustomsBooth, FloatingBase, LaundryLine, Noren, Postbox, SignBoard, UtilityPole, Wire, YuiRailStation } from './okinawaStreetModels';
import PlayerRig from './okinawaPlayerRig';
import { CoastalWalkway } from './okinawaCoastalPath';
import { ShisaGatePair } from '../../world/scenes/okinawa/ShisaGate';
import { SHISA_FACE_FORWARD_Y } from '../../../features/okinawa/engine/shisaFacing';
import { TaketomiCoastalBeach } from '../../world/scenes/okinawa/landmarks/taketomi/coastalBeach';
import { SenagaTerraceLandmark } from '../../world/scenes/okinawa/landmarks/senagaTerrace';
import { SENAGA_TERRACE } from '../../../features/okinawa/engine/okinawaWalkSurface';
import { getOkinawaCopy } from './okinawaCopy';
import IslandCanvas from '../../world/shared/IslandCanvas';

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
  const layout = OKINAWA_SCENE_LAYOUT;
  const at = (id: keyof typeof OKINAWA_NPC_POSITIONS) => OKINAWA_NPC_POSITIONS[id];

  return <>
    <CustomsBooth position={layout.customsBooth} />
    <YuiRailStation position={layout.yuiRailStation} />
    <OkinawaHouse position={layout.minshukuHouse} rotation={facing(at('minshuku'), layout.minshukuHouse)} scale={0.92} />
    <OkinawaAwning position={layout.minshukuAwning} rotation={facing(at('minshuku'), layout.minshukuHouse)} width={1.8} />
    <Noren position={layout.minshukuNoren} color="#2b5b84" />
    <SobaStand position={layout.sobaStand} rotation={facing(at('restaurant'), layout.sobaStand)} />
    <SouvenirStall position={layout.souvenirStall} rotation={facing(at('shopping'), layout.souvenirStall)} />
    <ShisaWorkbench position={layout.shisaWorkbench} rotation={facing(at('directions'), layout.shisaWorkbench)} />
    <TaketomiCoastalBeach />
    <SenagaTerraceLandmark position={[SENAGA_TERRACE.x, 0, SENAGA_TERRACE.z]} />

    <SignBoard position={layout.shoppingSign} text="国際通り" />
    <SignBoard position={layout.railSign} text="ゆいレール" color="#d93829" />
    <SignBoard position={layout.restaurantSign} text="沖縄そば" color="#9c3a2c" />
    <SignBoard position={layout.workshopSign} text="やちむん" color="#e09f3e" />
    <SignBoard position={layout.farewellSign} text="また来てね" color="#4895ef" />
    <Postbox position={layout.postbox} />
  </>;
}

function RouteDecor() {
  const rightPole = OKINAWA_SCENE_LAYOUT.rightUtilityPole;
  return <>
    <UtilityPole position={[-6.4, 0, -1.0]} />
    <UtilityPole position={rightPole} />
    <Wire from={[-6.4, 3.8, -1.0]} to={[rightPole[0], 3.8, rightPole[2]]} sag={0.6} />
    <Wire from={[-6.4, 3.55, -1.0]} to={[rightPole[0], 3.55, rightPole[2]]} sag={0.5} />
    <LaundryLine position={[-4.6, 2.3, -4.9]} />
    <PalmTree position={[-6.0, 0, 3.0]} scale={1.05} />
    <PalmTree position={[6.4, 0, 1.2]} scale={0.95} />
    <PalmTree position={[-4.9, 0, -7.4]} scale={0.85} />
    <PalmTree position={OKINAWA_SCENE_LAYOUT.beachPalm} scale={0.9} />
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
  paused = false,
}: {
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  virtualMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  nearLevelId: string | null;
  onNearChange: (levelId: string | null) => void;
  focusRequest: { id: string; nonce: number } | null;
  locale: ActiveLocale;
  /** 獎勵彈窗開啟時凍結街景迴圈，避免同頁第二顆 Canvas 一起燒 GPU。 */
  paused?: boolean;
}) {
  return <IslandCanvas profile="standard" paused={paused} cleanup camera={{ position: [4.1, 5.9, 13.9], fov: 46 }}>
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

    {/* 學習沙盒入口：僅此一對門柱石獅子鎮守，左閉口「吽」招福、右張口「阿」驅邪。
        門墩維持 rotation 0，兩尊石獅子的臉、眼與張口／閉口表情正面朝向步道與玩家。 */}
    <ShisaGatePair position={[0, 0, 7.0]} rotation={SHISA_FACE_FORWARD_Y} scale={0.95} spacing={3.0} />

    {OKINAWA_LEVELS.filter((level) => level.implemented).map((level) => (
      <NpcFigure key={level.id} level={level} near={nearLevelId === level.id} locale={locale} />
    ))}
    <PlayerRig appearance={appearance} handProp={handProp} virtualMoveRef={virtualMoveRef} onNearChange={onNearChange} focusRequest={focusRequest} />
  </IslandCanvas>;
}
