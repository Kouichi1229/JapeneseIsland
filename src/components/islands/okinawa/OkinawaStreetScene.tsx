'use client';

import { Suspense, useEffect, useMemo } from 'react';
import CharacterModel from '../../world/CharacterModel';
import NpcSpeechBubble from '../../world/NpcSpeechBubble';
import { createRandomAppearance } from '../../../data/cosmetics';
import { OKINAWA_LEVELS, type OkinawaHandPropId, type OkinawaLevel, type OkinawaLevelId } from '../../../data/okinawa';
import type { OkinawaShavedIceFlavorId } from '../../../data/okinawa/shavedIce';
import { NAHA_AIRPORT_PROPS } from '../../../data/okinawa/worldProps';
import type { CharacterAppearance } from '../../../types';
import type { ActiveLocale } from '../../../i18n/types';
import { playVillagerBlip } from '../../../utils/soundEffects';
import { OkinawaMapGround } from './zones/okinawaMapGround';
import { OkinawaWorldGround } from './zones/okinawaWorldGround';
import { NahaAirportZone } from './zones/NahaAirportZone';
import { KokusaiDoriZone } from './zones/KokusaiDoriZone';
import { ShuriStreetZone } from './zones/ShuriStreetZone';
import { SenagajimaZone } from './zones/SenagajimaZone';
import { TaketomiBeachZone } from './zones/TaketomiBeachZone';
import { FloatingBase } from './okinawaStreetModels';
import PlayerRig, { type OkinawaTeleportRequest } from './okinawaPlayerRig';
import { ShisaGatePair } from '../../world/scenes/okinawa/ShisaGate';
import { SHISA_FACE_FORWARD_Y } from '../../../features/okinawa/engine/shisaFacing';
import { sanitizeOkinawaTouristAppearance } from '../../../features/okinawa/engine/okinawaTouristAppearance';
import type { OkinawaRailRideRequest } from '../../../features/okinawa/hooks/useOkinawaYuiRail';
import type { OkinawaShuttleBusRideRequest } from '../../../features/okinawa/hooks/useOkinawaShuttleBus';
import type { OkinawaBenchController } from '../../../features/okinawa/hooks/useOkinawaBenchSitting';
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import type { OkinawaTourZoneId } from '../../../data/okinawa/tourZones';
import { OkinawaRailSystem } from './rail/OkinawaRailSystem';
import { OkinawaRailSkyClouds } from './rail/OkinawaRailSkyClouds';
import OkinawaCasualNpcs from './casual/OkinawaCasualNpcs';
import { nearestOkinawaZone } from '../../../features/okinawa/engine/okinawaWorldLayout';
import { OKINAWA_GROUND_Y } from '../../../features/okinawa/engine/okinawaWalkSurface';
import {
  okinawaSceneHeightAt,
  okinawaSceneMap,
  sceneMapForLevel,
  type OkinawaSceneMapId,
} from '../../../features/okinawa/engine/okinawaSceneMaps';
import { getOkinawaCopy } from './okinawaCopy';
import { getOkinawaInnCopy } from './shuri/okinawaInnCopy';
import { canvasShadowMapSize } from '../../../utils/canvasQuality';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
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

/** 乘車演出時窗外的首里街景只是佈景，拉門不開放進入民宿。 */
const noopInnEnter = () => {};

const NPC_OVERRIDES: Record<string, Partial<CharacterAppearance>> = {
  customs: { outfit: 'indigo-haori', headwear: 'straw-hat', hairStyle: 'parted', hairColor: 'charcoal', mouthStyle: 4 },
  'yui-rail': { outfit: 'matcha-cape', headwear: 'straw-hat', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 1 },
  minshuku: { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'buns', hairColor: 'chestnut', mouthStyle: 1 },
  restaurant: { outfit: 'indigo-haori', headwear: 'straw-hat', hairStyle: 'short', hairColor: 'charcoal', mouthStyle: 1 },
  shopping: { outfit: 'matcha-cape', headwear: 'none', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 4 },
  directions: { outfit: 'hakone-yukata', headwear: 'straw-hat', hairStyle: 'parted', hairColor: 'chestnut', mouthStyle: 1 },
  sightseeing: { outfit: 'matcha-cape', headwear: 'straw-hat', hairStyle: 'buns', hairColor: 'charcoal', mouthStyle: 4 },
  return: { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'buns', hairColor: 'chestnut', mouthStyle: 1 },
};

function npcAppearance(levelId: string, seed: number): CharacterAppearance {
  const random = seededRandom(seed);
  return sanitizeOkinawaTouristAppearance({
    ...createRandomAppearance(random),
    pet: 'none',
    ...NPC_OVERRIDES[levelId],
  }, random);
}

function NpcFigure({
  level,
  near,
  locale,
  mapId,
}: {
  level: OkinawaLevel;
  near: boolean;
  locale: ActiveLocale;
  mapId: OkinawaSceneMapId;
}) {
  const appearance = useMemo(() => npcAppearance(level.id, level.order * 97 + 13), [level.id, level.order]);
  const copy = getOkinawaCopy(locale);
  const [x, z] = level.npcPosition;
  const y = okinawaSceneHeightAt(mapId, x, z);
  const zone = nearestOkinawaZone(x, z);
  // 村民面向各自的觀光區外側步道，玩家走近時不會只看到背影。
  const facing = Math.atan2(x - zone.center.x, z - zone.center.z);
  useEffect(() => {
    if (near) playVillagerBlip();
  }, [near]);

  return <group position={[x, y, z]} rotation={[0, facing, 0]}>
    <Suspense fallback={null}>
      <CharacterModel appearance={appearance} wave={near} showPet={false} />
    </Suspense>
    {near && <NpcSpeechBubble tone="tourist" position={[0.1, 2.0, 0.3]} distanceFactor={12}>
      <p className="font-jp text-[13px] font-bold leading-snug" lang="ja">{level.npcNameJa}</p>
      <p className="font-jp mt-0.5 text-[13px] leading-snug" lang="ja">{level.greetingJa}</p>
      <p className="mt-1 text-[11px] leading-snug opacity-80">{locale === 'en' ? level.greetingEn : level.greetingZh}</p>
      <p className="font-jp mt-1 rounded-md bg-[#fff3d6] px-2 py-1 text-[12px] font-bold" lang="ja">{level.example.jp}</p>
      <p className="mt-1 text-[10px] font-bold text-[#b06a1f]">{copy.hud.pressTalk}</p>
    </NpcSpeechBubble>}
  </group>;
}

const ZONE_COMPONENTS = {
  'naha-airport': NahaAirportZone,
  'kokusai-dori': KokusaiDoriZone,
  'shuri-street': ShuriStreetZone,
  'senagajima': SenagajimaZone,
  'taketomi-beach': TaketomiBeachZone,
} as const;

export default function OkinawaStreetScene({
  appearance,
  handProp,
  heldShavedIce,
  virtualMoveRef,
  nearLevelId,
  onNearChange,
  focusRequest,
  teleportRequest,
  locale,
  railRide,
  railParkedStation,
  onNearRailChange,
  onSelectTrain,
  shuttleRide,
  onSelectShuttleBus,
  nearCasualId,
  onNearCasualChange,
  onNearShavedIceChange,
  onSelectShavedIce,
  mapId,
  dialogueFocusId,
  bench,
  onEnterInn,
  paused = false,
}: {
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  /** 右手拿著的刨冰口味；切換分區地圖時仍持續拿在手上。 */
  heldShavedIce: OkinawaShavedIceFlavorId | null;
  virtualMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  nearLevelId: string | null;
  onNearChange: (levelId: string | null) => void;
  focusRequest: { id: OkinawaLevelId; nonce: number } | null;
  teleportRequest: OkinawaTeleportRequest;
  locale: ActiveLocale;
  /** ゆいレール乘車演出請求；有值時列車開始行駛、角色收進車廂。 */
  railRide: OkinawaRailRideRequest | null;
  /** 列車目前停靠的車站。 */
  railParkedStation: OkinawaRailStationId;
  /** 站上月台靠近車門時回報車站。 */
  onNearRailChange: (stationId: string | null) => void;
  /** 直接點擊 3D 電車車廂時開啟選站面板。 */
  onSelectTrain: () => void;
  /** 瀬長島接駁巴士車內演出請求；有值時相機切進車廂。 */
  shuttleRide: OkinawaShuttleBusRideRequest | null;
  /** 直接點擊 3D 巴士時開啟目的地面板。 */
  onSelectShuttleBus?: () => void;
  /** 靠近 12 位自由對話 NPC 之一時回報導覽提示。 */
  nearCasualId: string | null;
  onNearCasualChange: (npcId: string | null) => void;
  /** 走到瀬長島刨冰攤車窗口前時回報 true。 */
  onNearShavedIceChange: (near: boolean) => void;
  /** 點擊 3D 刨冰攤車時開啟六種口味購買面板。 */
  onSelectShavedIce: () => void;
  /** 目前載入的獨立分區地圖；換圖時整棵舊場景卸載。 */
  mapId: OkinawaSceneMapId;
  /** 對話面板開啟時的對焦對象（NPC id），相機改對焦人物中上方。 */
  dialogueFocusId: string | null;
  /** 長椅坐下狀態：靠近提示、點擊長椅與起身。 */
  bench: OkinawaBenchController;
  /** 點擊首里古民家的格柵拉門：切換到屋內住宿劇情場景。 */
  onEnterInn: () => void;
  /** 獎勵彈窗開啟時凍結街景迴圈，避免同頁第二顆 Canvas 一起燒 GPU。 */
  paused?: boolean;
}) {
  // 手機端方向光陰影貼圖統一下降到專案上限 512²，桌機沿用 2048²。
  const mobile = useMobileViewport();
  const map = okinawaSceneMap(mapId);
  const levels = OKINAWA_LEVELS.filter((level) => level.implemented && sceneMapForLevel(level.id) === mapId);
  // 乘車演出時整條高架會橫跨多張分區地圖，沿線必須鋪滿整座島的地表與五區建築，
  // 窗外才有連續的棕櫚樹、低層街景與海景向後流動。
  const rideScenery = Boolean(railRide);
  const zoneIds: readonly OkinawaTourZoneId[] = rideScenery
    ? Object.keys(ZONE_COMPONENTS) as OkinawaTourZoneId[]
    : map.zoneIds;
  return <IslandCanvas profile="standard" paused={paused} cleanup camera={{ position: [0, 10.5, 30], fov: 48, far: 460 }}>
    <color attach="background" args={['#bfe3ef']} />
    <fog attach="fog" args={['#cfe9f2', 46, 104]} />
    <ambientLight intensity={0.72} />
    <hemisphereLight args={['#fff4d6', '#8fae7d', 0.92]} />
    <directionalLight
      castShadow
      position={[18, 32, 20]}
      intensity={2.0}
      shadow-mapSize-width={canvasShadowMapSize(mobile)}
      shadow-mapSize-height={canvasShadowMapSize(mobile)}
      shadow-camera-left={-26}
      shadow-camera-right={26}
      shadow-camera-top={26}
      shadow-camera-bottom={-26}
      shadow-camera-near={1}
      shadow-camera-far={90}
    />
    <directionalLight position={[-18, 12, -14]} intensity={0.42} color="#ffd9b0" />

    {/* 島底岩盤半徑收在沙圈內緣，頂緣藏在草地／沙地底下，四張地圖都不再露出咖啡色外圍圓環。 */}
    <FloatingBase radius={rideScenery || map.openIsland ? 23.6 : map.radius + 0.35} />
    {rideScenery ? <OkinawaWorldGround /> : <OkinawaMapGround map={map} />}
    {rideScenery && <OkinawaRailSkyClouds />}
    {/* 只組裝當前地圖的觀光區：其餘區域整張卸載，畫面乾淨、手機效能更好。
        乘車期間例外：沿線五區全部上場，讓窗外風景連續流動。 */}
    {zoneIds.map((zoneId) => {
      if (zoneId === 'senagajima') {
        return <SenagajimaZone
          key={zoneId}
          onSelectShavedIce={onSelectShavedIce}
          shuttleRide={shuttleRide}
          onSelectShuttleBus={onSelectShuttleBus}
          locale={locale}
        />;
      }
      if (zoneId === 'naha-airport') {
        return <NahaAirportZone
          key={zoneId}
          mapId={mapId}
          shuttleRide={shuttleRide}
          onSelectShuttleBus={onSelectShuttleBus}
        />;
      }
      if (zoneId === 'kokusai-dori') {
        return <KokusaiDoriZone
          key={zoneId}
          mapId={mapId}
          shuttleRide={shuttleRide}
          onSelectShuttleBus={onSelectShuttleBus}
        />;
      }
      if (zoneId === 'shuri-street') {
        const innCopy = getOkinawaInnCopy(locale);
        return <ShuriStreetZone
          key={zoneId}
          innEntrance={{
            label: innCopy.doorPrompt,
            hint: innCopy.doorHint,
            onEnter: rideScenery ? noopInnEnter : onEnterInn,
          }}
        />;
      }
      const Zone = ZONE_COMPONENTS[zoneId];
      return <Zone key={zoneId} />;
    })}
    <OkinawaRailSystem
      ride={railRide}
      parked={railParkedStation}
      mapId={mapId}
      appearance={appearance}
      handProp={handProp}
      onSelectTrain={onSelectTrain}
    />

    {/* 學習沙盒入口：僅空港地圖有此一對門柱石獅子鎮守，左閉口「吽」招福、右張口「阿」驅邪。 */}
    {mapId === 'naha-airport' && <ShisaGatePair position={[NAHA_AIRPORT_PROPS.gate.x, OKINAWA_GROUND_Y, NAHA_AIRPORT_PROPS.gate.z]} rotation={SHISA_FACE_FORWARD_Y} scale={0.95} spacing={NAHA_AIRPORT_PROPS.gate.spacing} />}

    {levels.map((level) => (
      <NpcFigure key={level.id} level={level} near={nearLevelId === level.id} locale={locale} mapId={mapId} />
    ))}
    <OkinawaCasualNpcs nearId={nearCasualId} locale={locale} mapId={mapId} talkingId={dialogueFocusId} />
    <PlayerRig
      appearance={appearance}
      handProp={handProp}
      heldShavedIce={heldShavedIce}
      virtualMoveRef={virtualMoveRef}
      onNearChange={onNearChange}
      focusRequest={focusRequest}
      teleportRequest={teleportRequest}
      onNearRailChange={onNearRailChange}
      onNearCasualChange={onNearCasualChange}
      onNearShavedIceChange={onNearShavedIceChange}
      rideActive={Boolean(railRide || shuttleRide)}
      mapId={mapId}
      dialogueFocusId={dialogueFocusId}
      bench={bench}
    />
  </IslandCanvas>;
}
