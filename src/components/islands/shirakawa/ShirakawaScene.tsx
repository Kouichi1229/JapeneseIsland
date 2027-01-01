'use client';

import { useCallback, useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../../types';
import type { ShirakawaInteraction } from '../../../data/shirakawa/interactions';
import type { ShirakawaNpc, ShirakawaNpcAction } from '../../../data/shirakawa/npcs';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { observatoryClimbWaypoints } from '../../../features/shirakawa/engine/shirakawaObservatoryStairs';
import { SHIRAKAWA_BINOCULAR_VIEW } from '../../../features/shirakawa/engine/shirakawaBinocularView';
import { shirakawaInteractionById } from '../../../features/shirakawa/engine/shirakawaInteractions';
import { shirakawaZoneCamera } from '../../../features/shirakawa/engine/shirakawaSceneMaps';
import { SHIRAKAWA_ROOM } from '../../../features/shirakawa/engine/shirakawaInterior';
import {
  shirakawaInteriorResolve,
  shirakawaInteriorSpawn,
  shirakawaInteriorTalkStand,
} from '../../../features/shirakawa/engine/shirakawaInteriorWalk';
import {
  shirakawaResolveWalkPosition,
  shirakawaTalkStandPoint,
  shirakawaWalkHeight,
  shirakawaWalkSpawn,
} from '../../../features/shirakawa/engine/shirakawaWalkSurface';
import { canvasShadowMapSize } from '../../../utils/canvasQuality';
import IslandCanvas from '../../world/shared/IslandCanvas';
import ShirakawaBinocularCamera from './ShirakawaBinocularCamera';
import ShirakawaHotspots from './ShirakawaHotspots';
import ShirakawaInterior from './ShirakawaInterior';
import ShirakawaNpcField from './ShirakawaNpcField';
import ShirakawaPlayer from './ShirakawaPlayer';
import ShirakawaWalkRig, { type ShirakawaWalkTarget } from './ShirakawaWalkRig';
import BusObservatoryZone from './zones/BusObservatoryZone';
import DeaiBridgeZone from './zones/DeaiBridgeZone';
import ShrineThreeHousesZone from './zones/ShrineThreeHousesZone';
import WadaVillageZone from './zones/WadaVillageZone';

/**
 * 城跡展望台的爬升路徑：先走到正面階梯腳，再沿木棧雪階爬上平台中心。
 * 點 HUD「走上城跡展望台」時照這兩個路徑點走，玩家不會從側坡硬爬上去。
 */
const OBSERVATORY_CLIMB = observatoryClimbWaypoints();

/**
 * 白川鄉雪夜 3D 舞台：深藍夜空、柔和飄雪、暖黃窗光。
 *
 * 一次只組裝一個分區，玩家 Q 版主角站在雪道上，鏡頭是過肩第三人稱跟隨視角；
 * 點雪地、點 NPC 或點互動熱點都會先走過去，到了才觸發互動。
 */
export default function ShirakawaScene({
  zoneId,
  interior,
  illuminated,
  illuminationElapsed,
  finaleElapsed = -1,
  showcaseElapsed = -1,
  paused = false,
  frozen = false,
  mobile = false,
  appearance,
  virtualMoveRef,
  targetNpcId,
  reaction = null,
  climbToken = 0,
  binocular = false,
  binocularPan = 0,
  binocularPitch = SHIRAKAWA_BINOCULAR_VIEW.pitch,
  binocularZoom = SHIRAKAWA_BINOCULAR_VIEW.zoom.min,
  onSelectBus,
  onInteract,
  onTalkNpc,
  onExitInterior,
}: {
  zoneId: ShirakawaZoneId;
  interior: boolean;
  illuminated: boolean;
  illuminationElapsed: number;
  /** 全村亮燈大結局的鏡頭拉遠時間；-1 代表還沒進入結局。 */
  finaleElapsed?: number;
  /** 村長頒獎演出的經過秒數；-1 代表沒有演出。 */
  showcaseElapsed?: number;
  paused?: boolean;
  frozen?: boolean;
  mobile?: boolean;
  appearance: CharacterAppearance;
  virtualMoveRef?: { current: { x: number; y: number } };
  targetNpcId: string | null;
  /** 對話選項按下時的 NPC 微動作事件。 */
  reaction?: { npcId: string; action: ShirakawaNpcAction; nonce: number } | null;
  /** 遞增即讓玩家沿木棧雪階走上城跡展望台。 */
  climbToken?: number;
  /** 望遠鏡賞景模式：鏡頭改走目鏡長焦機位，玩家暫時不能走動。 */
  binocular?: boolean;
  /** 望遠鏡環視角度（弧度）。 */
  binocularPan?: number;
  /** 望遠鏡俯仰角度（弧度），正值抬頭。 */
  binocularPitch?: number;
  /** 望遠鏡倍率（1.0x ～ 2.5x）。 */
  binocularZoom?: number;
  onSelectBus: () => void;
  onInteract: (interaction: ShirakawaInteraction) => void;
  onTalkNpc: (npc: ShirakawaNpc) => void;
  onExitInterior: () => void;
}) {
  const preset = shirakawaZoneCamera(zoneId);
  const actor = useRef(new THREE.Vector3());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const walkTarget = useRef<ShirakawaWalkTarget | null>(null);

  const walkTo = useCallback((x: number, z: number, onArrive?: () => void) => {
    const point = interior ? shirakawaInteriorResolve(x, z) : shirakawaResolveWalkPosition(zoneId, x, z);
    walkTarget.current = { x: point.x, z: point.z, onArrive };
  }, [interior, zoneId]);

  /** 點 NPC：先走到對方面前 1m 的雪地，到了才開寒暄框。 */
  const approachNpc = useCallback((npc: ShirakawaNpc) => {
    const stand = interior ? shirakawaInteriorTalkStand(npc) : shirakawaTalkStandPoint(npc);
    walkTo(stand.x, stand.z, () => onTalkNpc(npc));
  }, [interior, onTalkNpc, walkTo]);

  /** 點互動熱點：先走到站牌／大門／點燈開關前，再觸發互動。 */
  const approachHotspot = useCallback((interaction: ShirakawaInteraction) => {
    walkTo(interaction.x, interaction.z, () => onInteract(interaction));
  }, [onInteract, walkTo]);

  /** 點望遠鏡本體：先走到目鏡前的感應圈，到了再切進賞景模式。 */
  const approachBinoculars = useCallback(() => {
    const spot = shirakawaInteractionById('a-binoculars');
    if (spot) approachHotspot(spot);
  }, [approachHotspot]);

  useEffect(() => {
    if (!climbToken) return;
    const [foot, platform] = OBSERVATORY_CLIMB;
    walkTo(foot.x, foot.z, () => walkTo(platform.x, platform.z));
  }, [climbToken, walkTo]);

  // 首幀就先讓角色站在出生點，相機交棒前不會看到角色從原點飄出。
  useEffect(() => {
    const spawn = interior ? shirakawaInteriorSpawn() : shirakawaWalkSpawn(zoneId);
    actor.current.set(spawn.x, interior ? 0 : shirakawaWalkHeight(zoneId, spawn.x, spawn.z), spawn.z);
  }, [interior, zoneId]);

  const walk = { actor, moving, direction, walkTarget };

  return <IslandCanvas
    profile="standard"
    paused={paused}
    cleanup
    camera={{ position: preset.position, fov: preset.fov, near: 0.1, far: 220 }}
  >
    <color attach="background" args={['#0D1B2A']} />
    <fog attach="fog" args={['#0D1B2A', 36, 125]} />
    <ambientLight intensity={0.42} />
    <hemisphereLight args={['#2b4162', '#0D1B2A', 0.62]} />
    <directionalLight
      castShadow
      position={[14, 30, 18]}
      intensity={1.15}
      color="#cfe0ff"
      shadow-mapSize-width={canvasShadowMapSize(mobile)}
      shadow-mapSize-height={canvasShadowMapSize(mobile)}
      shadow-camera-left={-32}
      shadow-camera-right={32}
      shadow-camera-top={32}
      shadow-camera-bottom={-32}
      shadow-camera-near={1}
      shadow-camera-far={90}
    />
    <directionalLight position={[-16, 9, -14]} intensity={0.3} color="#FFB84D" />
    <mesh position={[46, 52, -70]}>
      <sphereGeometry args={[4.2, 20, 16]} />
      <meshStandardMaterial color="#f4f7ff" emissive="#dbe7ff" emissiveIntensity={1.1} roughness={0.6} />
    </mesh>

    {interior ? <ShirakawaInterior reaction={reaction} onTalkNpc={approachNpc} onExitInterior={onExitInterior} /> : <group key={zoneId}>
      {zoneId === 'bus_observatory' && <BusObservatoryZone
        onSelectBus={onSelectBus}
        onSelectBinoculars={approachBinoculars}
      />}
      {zoneId === 'wada_village' && <WadaVillageZone onSelectBus={onSelectBus} />}
      {zoneId === 'shrine_three_houses' && <ShrineThreeHousesZone onSelectBus={onSelectBus} />}
      {zoneId === 'deai_bridge' && <DeaiBridgeZone
        illuminated={illuminated}
        illuminationElapsed={illuminationElapsed}
        onSelectBus={onSelectBus}
      />}
      <ShirakawaNpcField
        zoneId={zoneId}
        targetNpcId={targetNpcId}
        reaction={reaction}
        onTalk={approachNpc}
      />
      <ShirakawaHotspots zoneId={zoneId} onSelect={approachHotspot} />
    </group>}

    {/* 雪地／榻榻米點擊層：點哪裡就走過去 */}
    <mesh
      position={interior ? [0, 0.012, 0] : [0, 0.03, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={(event) => { event.stopPropagation(); walkTo(event.point.x, event.point.z); }}
      onPointerOver={() => { document.body.style.cursor = 'crosshair'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      <planeGeometry args={interior ? [SHIRAKAWA_ROOM.width, SHIRAKAWA_ROOM.depth] : [96, 96]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>

    {/* 走動裝置先掛載，角色模型才讀得到這一幀的位置；賞景時鏡頭交給長焦目鏡相機 */}
    <ShirakawaWalkRig
      surface={interior ? 'interior' : 'zone'}
      zoneId={zoneId}
      fov={preset.fov}
      frozen={frozen}
      binocular={binocular}
      finaleElapsed={finaleElapsed}
      showcaseElapsed={showcaseElapsed}
      virtualMoveRef={virtualMoveRef}
      walk={walk}
    />
    {binocular && <ShirakawaBinocularCamera
      pan={binocularPan}
      pitch={binocularPitch}
      zoom={binocularZoom}
    />}
    <ShirakawaPlayer
      actor={actor}
      moving={moving}
      direction={direction}
      appearance={appearance}
      showcaseElapsed={showcaseElapsed}
    />
  </IslandCanvas>;
}
