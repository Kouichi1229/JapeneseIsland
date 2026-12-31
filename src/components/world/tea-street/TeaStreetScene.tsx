'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance } from '../../../types';
import CharacterModel from '../CharacterModel';
import { SkyDome, type WorldTheme } from '../WorldScene';
import { SceneResourceCleanup } from '../../../utils/threeResources';
import { playPortalWarp } from '../../../utils/soundEffects';
import {
  TEA_STREET,
  TEA_STREET_RETURN_PORTAL,
  TEA_STREET_SPAWN,
  parseTeaStreetCameraView,
  resolveTeaStreetPosition,
  teaStreetCameraSetup,
  teaStreetHeightAt,
  type TeaStreetStationId,
} from '../../../features/world/engine/teaStreetLayout';
import type { KeigoActId } from '../../../data/keigo';
import { getKeigoActByStation } from '../../../data/keigo';
import { shopVisitInteriorId, type ShopVisitState } from '../../../features/world/engine/teaStreetShopVisit';
import ShopInteriorStage from './interior/ShopInteriorStage';
import TeaStreetGround from './TeaStreetGround';
import TeaStreetMachiya from './TeaStreetMachiya';
import TeaStreetRiverside from './TeaStreetRiverside';
import TeaStreetStations from './TeaStreetStations';
import type { ShopReactionState } from './TeaStreetShopActors';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';

const RETURN_TRIGGER_RADIUS = 0.95;

function ReturnPortal({ onBack, showLabel, label }: { onBack: () => void; showLabel: boolean; label: string }) {
  const ring = useRef<THREE.Group>(null);
  const [x, z] = TEA_STREET_RETURN_PORTAL;
  useFrame(({ clock }, delta) => {
    if (!ring.current) return;
    ring.current.rotation.y += delta * 0.55;
    ring.current.position.y = 1.2 + Math.sin(clock.elapsedTime * 1.4) * 0.05;
  });
  return <group position={[x, teaStreetHeightAt(), z]}
    onClick={(event) => { event.stopPropagation(); playPortalWarp(); onBack(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.62, 0.86, 34]} />
      <meshBasicMaterial color="#ffe0b0" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={ring} position={[0, 1.2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.74, 0.045, 6, 36]} /><meshStandardMaterial color="#fff0cc" emissive="#ffb347" emissiveIntensity={2.0} toneMapped={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5, 0.025, 5, 28]} /><meshStandardMaterial color="#fffbe8" emissive="#ffcf7a" emissiveIntensity={1.5} toneMapped={false} /></mesh>
    </group>
    {showLabel && <Html position={[0, 1.82, 0]} center distanceFactor={18} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
      <span className={`portal-label ${WORLD_FLOAT_LABEL_CLASS}`}>{label}</span>
    </Html>}
  </group>;
}

function ClickRipple({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const progress = Math.min(1, (clock.elapsedTime - started.current) / 0.7);
    group.current.visible = progress < 1;
    group.current.scale.setScalar(0.5 + progress * 1.8);
    group.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.6 * (1 - progress);
    });
  });
  return <group ref={group} position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.28, 0.4, 26]} /><meshBasicMaterial color="#ffd79a" transparent opacity={0.6} depthWrite={false} toneMapped={false} /></mesh>
  </group>;
}

function Adventurer({ actor, moving, direction, appearance }: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    if (!root.current) return;
    const t = clock.elapsedTime;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.y += moving.current ? Math.abs(Math.sin(t * 11)) * 0.04 : 0;
    root.current.rotation.y = moving.current ? direction.current : Math.sin(t * 0.35) * 0.12;
  });
  return <group ref={root}><CharacterModel appearance={appearance} stateRef={state} /></group>;
}

export type TeaStreetSceneProps = {
  theme: WorldTheme;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  mobile: boolean;
  english: boolean;
  returnLabel: string;
  onBack: () => void;
  virtualDirection?: string | null;
  virtualMoveRef?: { current: { x: number; y: number } };
  previewView?: string | null;
  /** 敬語對話浮層開啟時凍結移動與 Esc 返回。 */
  dialogueOpen?: boolean;
  /** 第五幕完成後，河岸佈告板即時貼上公告。 */
  announcementStamped?: boolean;
  onTalkAct?: (actId: KeigoActId) => void;
  /** 店員反應：答對點頭、答錯搖頭；token 變動時重播一次。 */
  shopReaction?: ShopReactionState;
  /** 進店狀態機：街上／進門動畫／店內／出店動畫。 */
  visit: ShopVisitState;
  /** 街上點站點：走進該站店面。 */
  onEnterShop?: (stationId: TeaStreetStationId) => void;
};

export default function TeaStreetScene({
  theme,
  appearance,
  modalOpen,
  mobile,
  english,
  returnLabel,
  onBack,
  virtualDirection = null,
  virtualMoveRef,
  previewView = null,
  dialogueOpen = false,
  announcementStamped = false,
  onTalkAct,
  shopReaction = null,
  visit,
  onEnterShop,
}: TeaStreetSceneProps) {
  const preview = parseTeaStreetCameraView(previewView);
  const spawn = useMemo(() => new THREE.Vector3(TEA_STREET_SPAWN[0], TEA_STREET.surfaceY, TEA_STREET_SPAWN[1]), []);
  const actor = useRef(spawn.clone());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const controls = useRef<Controls>(null);
  const followTarget = useRef(new THREE.Vector3(spawn.x, spawn.y + 1.05, spawn.z));
  const returnArmed = useRef(false);
  const returning = useRef(false);
  const nearReturnRef = useRef(false);
  const rippleKey = useRef(0);
  const [ripple, setRipple] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [nearReturn, setNearReturn] = useState(false);
  const { camera, size } = useThree();
  const portrait = size.height > size.width;

  const walkTo = useCallback((x: number, z: number) => {
    const [nextX, nextZ] = resolveTeaStreetPosition(x, z);
    walkTarget.current = new THREE.Vector3(nextX, teaStreetHeightAt(), nextZ);
    rippleKey.current += 1;
    setRipple({ key: rippleKey.current, position: [nextX, 0.06, nextZ] });
  }, []);

  useEffect(() => {
    if (visit.stage !== 'street') return;
    const preset = preview ? teaStreetCameraSetup(preview) : null;
    if (preset) {
      camera.position.set(...preset.position);
      camera.lookAt(...preset.target);
      if (controls.current) {
        controls.current.target.set(...preset.target);
        controls.current.update();
      }
      return;
    }
    const height = mobile && portrait ? 7.4 : 4.9;
    const distance = mobile && portrait ? 14.5 : 9.2;
    camera.position.set(spawn.x, spawn.y + height, spawn.z + distance);
    camera.lookAt(followTarget.current);
    if (controls.current) {
      controls.current.target.copy(followTarget.current);
      controls.current.update();
    }
  }, [camera, mobile, portrait, preview, spawn, visit.stage]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { if (!dialogueOpen && visit.stage === 'street') onBack(); return; }
      if (modalOpen || preview || dialogueOpen || visit.stage !== 'street') return;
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
  }, [modalOpen, onBack, preview, dialogueOpen, visit.stage]);

  useFrame(({ camera: frameCamera }, delta) => {
    if (visit.stage !== 'street') { moving.current = false; return; }
    if (preview) return;
    if (dialogueOpen) { moving.current = false; return; }
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
    const input = new THREE.Vector2(keyX + (virtualMove?.x ?? 0), keyY + (virtualMove?.y ?? 0));
    let moveX = 0;
    let moveZ = 0;
    let running = false;
    if (input.lengthSq() && !modalOpen) {
      const thrust = analogActive ? Math.min(1, Math.hypot(virtualMove!.x, virtualMove!.y)) : 1;
      input.normalize();
      walkTarget.current = null;
      if (analogActive) {
        const forward = new THREE.Vector3();
        frameCamera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-5) forward.set(0, 0, -1);
        forward.normalize();
        moveX = (forward.x * -input.y + -forward.z * input.x) * thrust;
        moveZ = (forward.z * -input.y + forward.x * input.x) * thrust;
        const magnitude = Math.hypot(moveX, moveZ);
        if (magnitude > 1) { moveX /= magnitude; moveZ /= magnitude; }
      } else {
        moveX = input.x;
        moveZ = input.y;
      }
    } else if (walkTarget.current && !modalOpen) {
      const dx = walkTarget.current.x - actor.current.x;
      const dz = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.14) {
        moveX = dx / distance;
        moveZ = dz / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 5.4 : 4.2;
      const [nextX, nextZ] = resolveTeaStreetPosition(
        actor.current.x + moveX * speed * delta,
        actor.current.z + moveZ * speed * delta,
      );
      actor.current.set(nextX, teaStreetHeightAt(), nextZ);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    const [portalX, portalZ] = TEA_STREET_RETURN_PORTAL;
    const portalDistance = Math.hypot(actor.current.x - portalX, actor.current.z - portalZ);
    const inRange = portalDistance < 2.2;
    if (inRange !== nearReturnRef.current) {
      nearReturnRef.current = inRange;
      setNearReturn(inRange);
    }
    if (!returnArmed.current) {
      if (portalDistance > 1.9) returnArmed.current = true;
    } else if (portalDistance < RETURN_TRIGGER_RADIUS && !modalOpen && !returning.current) {
      returning.current = true;
      playPortalWarp();
      onBack();
    }

    const current = controls.current;
    if (!current) return;
    const desired = new THREE.Vector3(actor.current.x, actor.current.y + 1.05, actor.current.z);
    const smoothing = 1 - Math.exp(-delta * 6.5);
    const next = followTarget.current.clone().lerp(desired, smoothing);
    const shift = next.clone().sub(followTarget.current);
    frameCamera.position.add(shift);
    current.target.add(shift);
    followTarget.current.copy(next);
    current.update();
  });

  const stationViewId: Record<string, string> = { station1: 'wagashi', station2: 'tea-house', station3: 'inn', station4: 'meeting', station5: 'board' };
  const stationLabelId = preview ? stationViewId[preview] ?? null : undefined;
  const night = theme === 'night';
  // 店內與出店動畫期間收掉街景：店員與站點名牌不會穿牆浮在室內畫面上。
  const showStreet = visit.stage === 'street' || visit.stage === 'entering';
  const interiorId = shopVisitInteriorId(visit);

  return <>
    <SceneResourceCleanup />
    <fog attach="fog" args={[night ? '#141a2c' : '#e6dcc6', 55, 165]} />
    <SkyDome theme={theme} />
    <hemisphereLight args={[night ? '#8da4e0' : '#ffeed2', night ? '#2d365c' : '#8f8570', 1.55]} />
    <ambientLight intensity={night ? 0.32 : 0.66} />
    <directionalLight castShadow position={[-16, 26, 16]} intensity={night ? 0.75 : 2.05} color={night ? '#cfe0ff' : '#ffe3bb'} shadow-mapSize-width={mobile ? 1024 : 2048} shadow-mapSize-height={mobile ? 1024 : 2048} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={30} shadow-camera-bottom={-30} />
    <OrbitControls ref={controls} enableDamping dampingFactor={0.12} enablePan={false} enabled={!preview} minDistance={1.2} maxDistance={preview ? 140 : 26} minPolarAngle={0.22} maxPolarAngle={Math.PI * 0.49} />
    {showStreet && <TeaStreetGround />}
    {showStreet && <TeaStreetMachiya />}
    {showStreet && <TeaStreetRiverside />}
    {showStreet && <TeaStreetStations
      english={english}
      labelId={stationLabelId}
      announcementStamped={announcementStamped}
      onTalkAct={onTalkAct}
      onEnterShop={onEnterShop}
      reaction={shopReaction}
      actor={actor}
      preview={Boolean(preview)}
      labelsVisible={visit.stage === 'street'}
    />}
    {showStreet && <ReturnPortal onBack={onBack} showLabel={nearReturn && !preview && visit.stage === 'street'} label={returnLabel} />}
    {showStreet && <mesh position={[0, 0.06, -7]} rotation={[-Math.PI / 2, 0, 0]} onClick={(event) => { event.stopPropagation(); walkTo(event.point.x, event.point.z); }}>
      <planeGeometry args={[TEA_STREET.width, TEA_STREET.length]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>}
    {(!preview || interiorId) && <Adventurer actor={actor} moving={moving} direction={direction} appearance={appearance} />}
    {ripple && <ClickRipple key={ripple.key} position={ripple.position} />}
    {interiorId && <ShopInteriorStage
      visit={visit}
      actor={actor}
      moving={moving}
      direction={direction}
      controls={controls}
      virtualMoveRef={virtualMoveRef}
      reaction={shopReaction}
      english={english}
      preview={Boolean(preview)}
      frozen={dialogueOpen || modalOpen}
      onTalk={onTalkAct ? () => onTalkAct(getKeigoActByStation(interiorId).id) : undefined}
    />}
  </>;
}
