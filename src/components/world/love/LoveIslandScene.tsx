'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance } from '../../../types';
import type { LovePlayerProfile, LoveNpcId } from '../../../features/love/types';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { LOVE_NPC_BY_ID, loveNpcsForSchedule } from '../../../data/love/npcs';
import { LOVE_BOTTLE_QUOTES } from '../../../data/love/island';
import CharacterModel from '../CharacterModel';
import { SkyDome, type WorldTheme } from '../WorldScene';
import { SceneResourceCleanup } from '../../../utils/threeResources';
import { playUiClick } from '../../../utils/soundEffects';
import { useI18n } from '../../../i18n';
import LoveTerrain from './LoveTerrain';
import { LoveCoastZone, LoveDockZone } from './LoveZoneDockCoast';
import { LoveShrineZone } from './LoveZoneShrine';
import { LoveMarketZone, LoveStageZone } from './LoveZoneMarketStage';
import LoveNpc from './LoveNpc';
import LoveStageSinger from './LoveStageSinger';
import LoveCutsceneCamera from './LoveCutsceneCamera';
import {
  LOVE_SPAWN,
  getLoveGroundHeight,
  loveStageSingerSpec,
  loveZoneAt,
  resolveLoveWalk,
} from './loveLayout';

export type LoveViewMode = 'god' | 'follow';

export type LoveTeleportRequest = { x: number; z: number; label: string; key: number } | null;

type LoveIslandSceneProps = {
  theme: WorldTheme;
  appearance: CharacterAppearance;
  viewMode: LoveViewMode;
  mobile: boolean;
  modalOpen: boolean;
  teleportRequest: LoveTeleportRequest;
  virtualDirection?: string | null;
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  talkingNpcId?: string | null;
  /** 心動劇場期間把指定 NPC 帶到約會地點，並交給電影運鏡。 */
  heartCutscene?: { npcId: LoveNpcId; x: number; z: number } | null;
  /** 星光 Live 模式：歌姬站上舞台麥克風前演唱，舞台燈光同步律動。 */
  livePerform?: { npcId: LoveNpcId } | null;
  /** 玩家走進夜海星光舞台時通知外層（夜間自動觸發 Live 模式）。 */
  onEnterStageZone?: () => void;
  npcLevels?: Record<string, number>;
  specialSignals?: Record<string, number>;
  greetSignals?: Record<string, number>;
  playerProfile?: LovePlayerProfile | null;
  onSelectNpc: (npc: LoveNpcSpec) => void;
  onNpcWave?: (npc: LoveNpcSpec) => void;
  onOpenRadar: () => void;
  onReadBottle: (index: number) => void;
  onDrawOmikuji: () => void;
  onPlayerPosition: (x: number, z: number) => void;
  onNotice: (message: string) => void;
  onContextActionChange?: (label: string | null) => void;
};

const BULLETIN = { x: 8.6, z: 29.5 };
const OMIKUJI_SPOT = { x: 0, z: -35.6 };
const INTERACT_RADIUS = 2.9;
/** 戀愛島固定 512² 陰影貼圖：低面數箱庭已足夠，也避免手機顯存翻倍。 */
const LOVE_SHADOW_MAP_SIZE = 512;

export default function LoveIslandScene({
  theme, appearance, viewMode, mobile, modalOpen, teleportRequest,
  virtualDirection = null, virtualMoveRef, actionSignal = 0, talkingNpcId = null, heartCutscene = null,
  livePerform = null, onEnterStageZone,
  npcLevels = {}, specialSignals = {}, greetSignals = {}, playerProfile = null,
  onSelectNpc, onNpcWave, onOpenRadar, onReadBottle, onDrawOmikuji, onPlayerPosition, onNotice, onContextActionChange,
}: LoveIslandSceneProps) {
  const night = theme === 'night';
  const { t } = useI18n();
  const spawn = useMemo(() => new THREE.Vector3(LOVE_SPAWN[0], getLoveGroundHeight(...LOVE_SPAWN), LOVE_SPAWN[1]), []);
  const actor = useRef(spawn.clone());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const controls = useRef<Controls>(null);
  const followTarget = useRef(new THREE.Vector3(spawn.x, spawn.y + 1.0, spawn.z));
  const zoneRef = useRef<string | null>(null);
  const reportedPosition = useRef({ x: Number.NaN, z: Number.NaN });
  const { camera, size } = useThree();
  const portrait = size.height > size.width;
  const activeNpcs = useMemo(() => loveNpcsForSchedule(night ? 'night' : 'day')
    .filter((npc) => npc.id !== heartCutscene?.npcId && npc.id !== livePerform?.npcId),
  [heartCutscene?.npcId, livePerform?.npcId, night]);
  const cutsceneSpec = useMemo<LoveNpcSpec | null>(() => {
    if (!heartCutscene) return null;
    const spec = LOVE_NPC_BY_ID.get(heartCutscene.npcId);
    if (!spec) return null;
    // 劇場角色不受晝夜班表限制，直接在約會地點面向玩家站立。
    return { ...spec, position: [heartCutscene.x, heartCutscene.z], rotation: 0, stationary: true };
  }, [heartCutscene?.npcId, heartCutscene?.x, heartCutscene?.z]);
  const singerSpec = useMemo(
    () => (livePerform ? loveStageSingerSpec(livePerform.npcId) : null),
    [livePerform?.npcId],
  );
  const npcPositionsRef = useRef<Record<string, { x: number; z: number }>>({});
  const wasCutscene = useRef(false);

  const reportContext = useRef<string | null>(null);
  const setContext = useCallback((label: string | null) => {
    if (reportContext.current === label) return;
    reportContext.current = label;
    onContextActionChange?.(label);
  }, [onContextActionChange]);
  useEffect(() => () => onContextActionChange?.(null), [onContextActionChange]);

  const findTarget = useCallback(() => {
    const candidates: { distance: number; label: string; run: () => void }[] = [];
    for (const npc of activeNpcs) {
      const livePos = npcPositionsRef.current[npc.id];
      const nx = livePos ? livePos.x : npc.position[0];
      const nz = livePos ? livePos.z : npc.position[1];
      const distance = Math.hypot(actor.current.x - nx, actor.current.z - nz);
      if (distance < INTERACT_RADIUS) candidates.push({ distance, label: t('和 {name} 聊聊', { name: npc.name }), run: () => { playUiClick(); onSelectNpc(npc); } });
    }
    LOVE_BOTTLE_QUOTES.forEach((bottle, index) => {
      const distance = Math.hypot(actor.current.x - bottle.x, actor.current.z - bottle.z);
      if (distance < 2.2) candidates.push({ distance, label: t('讀取語錄漂流瓶'), run: () => { playUiClick(); onReadBottle(index); } });
    });
    const boardDistance = Math.hypot(actor.current.x - BULLETIN.x, actor.current.z - BULLETIN.z);
    if (boardDistance < 3.2) candidates.push({ distance: boardDistance, label: t('查看戀愛公告欄'), run: () => { playUiClick(); onOpenRadar(); } });
    const omikujiDistance = Math.hypot(actor.current.x - OMIKUJI_SPOT.x, actor.current.z - OMIKUJI_SPOT.z);
    if (omikujiDistance < 3.4) candidates.push({ distance: omikujiDistance, label: t('搖鈴抽戀愛御神籤'), run: () => { playUiClick(); onDrawOmikuji(); } });
    candidates.sort((a, b) => a.distance - b.distance);
    return candidates[0] ?? null;
  }, [activeNpcs, onDrawOmikuji, onOpenRadar, onReadBottle, onSelectNpc, t]);

  const handledAction = useRef(0);
  useEffect(() => {
    if (!actionSignal || actionSignal === handledAction.current) return;
    handledAction.current = actionSignal;
    findTarget()?.run();
  }, [actionSignal, findTarget]);

  useEffect(() => {
    if (!teleportRequest) return;
    const x = THREE.MathUtils.clamp(teleportRequest.x, -64, 64);
    const z = THREE.MathUtils.clamp(teleportRequest.z, -50, 55);
    actor.current.set(x, getLoveGroundHeight(x, z), z);
    walkTarget.current = null;
    followTarget.current.set(x, actor.current.y + 1.0, z);
    if (controls.current) {
      controls.current.target.copy(followTarget.current);
      controls.current.update();
    }
    onNotice(t('已瞬移到「{label}」', { label: teleportRequest.label }));
  }, [teleportRequest, onNotice, t]);

  useEffect(() => {
    const height = viewMode === 'god' ? (mobile && portrait ? 118 : 92) : (mobile && portrait ? 9.2 : 6.6);
    const distance = viewMode === 'god' ? (mobile && portrait ? 168 : 118) : (mobile && portrait ? 16 : 11.4);
    camera.position.set(spawn.x, spawn.y + height, spawn.z + distance);
    const target = viewMode === 'god' ? new THREE.Vector3(0, 0, 6) : followTarget.current;
    camera.lookAt(target);
    if (controls.current) {
      controls.current.target.copy(target);
      controls.current.update();
    }
  }, [camera, mobile, portrait, spawn, viewMode]);

  useEffect(() => {
    if (wasCutscene.current && !heartCutscene) {
      const height = viewMode === 'god' ? (mobile && portrait ? 118 : 92) : (mobile && portrait ? 9.2 : 6.6);
      const distance = viewMode === 'god' ? (mobile && portrait ? 168 : 118) : (mobile && portrait ? 16 : 11.4);
      camera.position.set(actor.current.x, actor.current.y + height, actor.current.z + distance);
      const target = viewMode === 'god'
        ? new THREE.Vector3(0, 0, 6)
        : new THREE.Vector3(actor.current.x, actor.current.y + 1.0, actor.current.z);
      camera.lookAt(target);
      if (controls.current) {
        controls.current.target.copy(target);
        controls.current.update();
      }
    }
    wasCutscene.current = Boolean(heartCutscene);
  }, [camera, heartCutscene, mobile, portrait, viewMode]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (modalOpen) return;
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      const key = movementKeys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? movementKeys[key] : key;
      if (normalized) keys.current.delete(normalized);
    };
    const onBlur = () => keys.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [modalOpen]);

  useFrame(({ camera: frameCamera }, delta) => {
    if (heartCutscene) return;
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
    const input = new THREE.Vector2(keyX + (virtualMove?.x ?? 0), keyY + (virtualMove?.y ?? 0));
    let moveX = 0;
    let moveZ = 0;
    if (input.lengthSq() && !modalOpen) {
      input.normalize();
      walkTarget.current = null;
      if (analogActive) {
        const forward = new THREE.Vector3();
        frameCamera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-5) forward.set(0, 0, -1);
        forward.normalize();
        moveX = forward.x * -input.y + -forward.z * input.x;
        moveZ = forward.z * -input.y + forward.x * input.x;
      } else {
        moveX = input.x;
        moveZ = input.y;
      }
    } else if (walkTarget.current && !modalOpen) {
      const dx = walkTarget.current.x - actor.current.x;
      const dz = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.18) {
        moveX = dx / distance;
        moveZ = dz / distance;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const magnitude = Math.hypot(moveX, moveZ);
      if (magnitude > 1) { moveX /= magnitude; moveZ /= magnitude; }
      const speed = 5.6;
      const next = resolveLoveWalk(actor.current.x, actor.current.z, actor.current.x + moveX * speed * delta, actor.current.z + moveZ * speed * delta);
      actor.current.set(next.x, getLoveGroundHeight(next.x, next.z), next.z);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    const zone = loveZoneAt(actor.current.x, actor.current.z);
    if (zone && zone !== zoneRef.current) {
      zoneRef.current = zone;
      const labels: Record<string, string> = {
        dock: t('心動廣場'), coast: t('海風木棧道'), shrine: t('結緣神社高地'), market: t('運河祭典街'), stage: t('夜海星光舞台'),
      };
      onNotice(t('抵達「{zone}」', { zone: labels[zone] ?? zone }));
      if (zone === 'stage') onEnterStageZone?.();
    }

    if (Math.hypot(actor.current.x - reportedPosition.current.x, actor.current.z - reportedPosition.current.z) > 1.2 || Number.isNaN(reportedPosition.current.x)) {
      reportedPosition.current = { x: actor.current.x, z: actor.current.z };
      onPlayerPosition(actor.current.x, actor.current.z);
    }

    setContext(modalOpen ? null : findTarget()?.label ?? null);

    const current = controls.current;
    if (!current) return;
    if (viewMode === 'follow') {
      const desired = new THREE.Vector3(actor.current.x, actor.current.y + 1.0, actor.current.z);
      const smoothing = 1 - Math.exp(-delta * 6.5);
      const next = followTarget.current.clone().lerp(desired, smoothing);
      const shift = next.clone().sub(followTarget.current);
      frameCamera.position.add(shift);
      current.target.add(shift);
      followTarget.current.copy(next);
    }
    current.update();
  });

  const groundClick = useCallback((event: { point: THREE.Vector3; stopPropagation: () => void }) => {
    if (modalOpen || viewMode === 'god') return;
    event.stopPropagation();
    const x = THREE.MathUtils.clamp(event.point.x, -64, 64);
    const z = THREE.MathUtils.clamp(event.point.z, -50, 55);
    if (getLoveGroundHeight(x, z) > 5.9 && Math.abs(x) > 24) return;
    walkTarget.current = new THREE.Vector3(x, getLoveGroundHeight(x, z), z);
  }, [modalOpen, viewMode]);

  return <>
    <SceneResourceCleanup />
    <fog attach="fog" args={[night ? '#141a2c' : theme === 'sunset' ? '#f2c6a0' : '#f4e0c4', viewMode === 'god' ? 165 : 58, viewMode === 'god' ? 430 : 210]} />
    <SkyDome theme={theme} />
    <hemisphereLight args={[night ? '#8da4e0' : '#ffe7c8', night ? '#2d365c' : '#b8a383', night ? 1.7 : 1.7]} />
    <ambientLight intensity={night ? 0.46 : 0.72} />
    <directionalLight
      castShadow
      position={[-24, 46, 28]}
      intensity={night ? 0.95 : 2.25}
      color={night ? '#cfe0ff' : '#ffe1b8'}
      shadow-mapSize-width={LOVE_SHADOW_MAP_SIZE}
      shadow-mapSize-height={LOVE_SHADOW_MAP_SIZE}
      shadow-camera-left={-70}
      shadow-camera-right={70}
      shadow-camera-top={70}
      shadow-camera-bottom={-70}
    />
    <OrbitControls
      ref={controls}
      enabled={!heartCutscene}
      enableDamping
      dampingFactor={0.12}
      enablePan={viewMode === 'god'}
      minDistance={viewMode === 'god' ? 24 : 4.4}
      maxDistance={viewMode === 'god' ? 280 : 30}
      minPolarAngle={viewMode === 'god' ? 0.18 : 0.24}
      maxPolarAngle={viewMode === 'god' ? Math.PI * 0.48 : Math.PI * 0.46}
    />
    <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={groundClick}>
      <planeGeometry args={[132, 109]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
    <LoveTerrain night={night} />
    <LoveDockZone night={night} onOpenRadar={onOpenRadar} />
    <LoveCoastZone night={night} onReadBottle={onReadBottle} />
    <LoveShrineZone night={night} onDrawOmikuji={() => { playUiClick(); onDrawOmikuji(); }} />
    <LoveMarketZone night={night} />
    <LoveStageZone night={night} live={Boolean(livePerform)} />
    {activeNpcs.map((npc) => (
      <LoveNpc
        key={npc.id}
        npc={npc}
        night={night}
        playerRef={actor}
        npcPositionsRef={npcPositionsRef}
        talking={talkingNpcId === npc.id}
        affectionLevel={npcLevels[npc.id] ?? 1}
        specialSignal={specialSignals[npc.id] ?? 0}
        greetSignal={greetSignals[npc.id] ?? 0}
        playerProfile={playerProfile}
        onSelect={(selected) => { playUiClick(); onSelectNpc(selected); }}
        onWave={onNpcWave}
      />
    ))}
    {cutsceneSpec && <LoveNpc
      key={`heart-${cutsceneSpec.id}`}
      npc={cutsceneSpec}
      night={night}
      playerRef={actor}
      npcPositionsRef={npcPositionsRef}
      talking
      hideLabel
      affectionLevel={npcLevels[cutsceneSpec.id] ?? 1}
      playerProfile={playerProfile}
      onSelect={() => {}}
    />}
    {singerSpec && <LoveStageSinger npc={singerSpec} night={night} playerRef={actor} npcPositionsRef={npcPositionsRef}
      affectionLevel={npcLevels[singerSpec.id] ?? 1} playerProfile={playerProfile} />}
    {heartCutscene && <LoveCutsceneCamera target={heartCutscene} player={actor} direction={direction} moving={moving} portrait={portrait} />}
    <Player actor={actor} moving={moving} direction={direction} appearance={appearance} cutsceneFacing={Boolean(heartCutscene)} />
  </>;
}

function Player({ actor, moving, direction, appearance, cutsceneFacing = false }: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
  cutsceneFacing?: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    if (!root.current) return;
    const t = clock.elapsedTime;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.y += moving.current ? Math.abs(Math.sin(t * 11)) * 0.04 : 0;
    root.current.rotation.y = moving.current || cutsceneFacing ? direction.current : Math.sin(t * 0.35) * 0.12;
  });
  return <group ref={root}><CharacterModel appearance={appearance} stateRef={state} /></group>;
}
