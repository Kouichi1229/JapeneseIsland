'use client';

/**
 * 御台場海濱公園＆台場公園實境沙盒的 3D 場景。
 *
 * 純造景：四大分區全部由 `features/world/engine/odaibaPark*Parts` 的幾何片段組成，
 * 場景內沒有任何固定 NPC 或對話劇情；玩家只能走動、看風景、從出口光圈回到台場主島。
 * 走面高度一律由 `getTerrainHeight`（`odaibaParkTerrain`）提供，木棧道與高台都不會陷地。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance } from '@/types';
import { canvasShadowMapSize } from '@/utils/canvasQuality';
import { SceneResourceCleanup } from '@/utils/threeResources';
import { playPortalWarp } from '@/utils/soundEffects';
import { SkyDome, type WorldTheme } from '../WorldScene';
import CharacterModel from '../CharacterModel';
import { DistrictInstancedBatch } from '../districts/DistrictInstancedBatch';
import {
  ODAIBA_PARK_EXIT,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_ATMOSPHERE } from '@/data/world/odaibaParkFrontage';
import { OdaibaLibertyStatue } from '../scenes/landmarks/odaiba';
import { odaibaParkBeachParts } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkFortParts } from '@/features/world/engine/odaibaParkFortParts';
import { odaibaParkHarbourParts } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkLibertyBaseY, odaibaParkWestParts } from '@/features/world/engine/odaibaParkWestParts';
import { odaibaParkRoadParts } from '@/features/world/engine/odaibaParkRoadParts';
import { odaibaParkBayParts } from '@/features/world/engine/odaibaParkBayParts';
import { odaibaParkForestParts } from '@/features/world/engine/odaibaParkForestParts';
import { odaibaParkSouthParts } from '@/features/world/engine/odaibaParkSouthParts';
import {
  getOdaibaParkTerrainHeight,
  odaibaParkDistrictAt,
  type OdaibaParkDistrict,
} from '@/features/world/engine/odaibaParkTerrain';
import {
  odaibaParkSpawnPoint,
  resolveOdaibaParkPosition,
} from '@/features/world/engine/odaibaParkCollision';
import OdaibaParkGround from './OdaibaParkGround';
import {
  OdaibaParkBeachSign,
  OdaibaParkBoardShedSign,
  OdaibaParkDigitalBoard,
  OdaibaParkFortSign,
  OdaibaParkGantrySign,
  OdaibaParkMallSign,
  OdaibaParkMarineHouseSign,
  OdaibaParkOfficeSign,
  OdaibaParkPierSign,
  OdaibaParkRelicSign,
  OdaibaParkWaitingRoomSign,
  OdaibaParkWestSign,
} from './OdaibaParkSigns';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;

/** 玩家角色：走路彈跳、面向移動方向（沙盒內唯一的人物，沒有固定 NPC）。 */
function ParkAdventurer({ actor, moving, direction, appearance }: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    const node = root.current;
    if (!node) return;
    const t = clock.elapsedTime;
    state.current.moving = moving.current;
    node.position.copy(actor.current);
    node.position.y += moving.current ? Math.abs(Math.sin(t * 11)) * 0.04 : 0;
    node.rotation.y = moving.current ? direction.current : Math.sin(t * 0.35) * 0.12;
  });
  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} />
  </group>;
}

/** 返回台場主島的出口光圈：踩進圈內或點擊都會回到主島。 */
function ExitPortal({ onBack, showLabel }: { onBack: () => void; showLabel: boolean }) {
  const halo = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (!halo.current) return;
    halo.current.rotation.y += delta * 0.6;
    halo.current.position.y = 1.1 + Math.sin(clock.elapsedTime * 1.6) * 0.06;
  });
  const y = getOdaibaParkTerrainHeight(ODAIBA_PARK_EXIT.x, ODAIBA_PARK_EXIT.z);
  return <group position={[ODAIBA_PARK_EXIT.x, y, ODAIBA_PARK_EXIT.z]}
    onClick={(event) => { event.stopPropagation(); playPortalWarp(); onBack(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[ODAIBA_PARK_EXIT.ringRadius, ODAIBA_PARK_EXIT.ringRadius + 0.22, 34]} />
      <meshBasicMaterial color="#a8ecff" transparent opacity={0.66} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[ODAIBA_PARK_EXIT.ringRadius, 30]} />
      <meshBasicMaterial color="#66d8f2" transparent opacity={0.22} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={halo} position={[0, 1.1, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.78, 0.05, 6, 36]} /><meshStandardMaterial color="#d8f8ff" emissive="#3fd0ef" emissiveIntensity={2} toneMapped={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.54, 0.026, 5, 28]} /><meshStandardMaterial color="#f2feff" emissive="#7fe6ff" emissiveIntensity={1.6} toneMapped={false} /></mesh>
    </group>
    {showLabel && <mesh position={[0, 1.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.62, 0.86, 30]} />
      <meshBasicMaterial color="#7fe6ff" transparent opacity={0.5} depthWrite={false} toneMapped={false} />
    </mesh>}
  </group>;
}

export type OdaibaParkSceneProps = {
  theme: WorldTheme;
  appearance: CharacterAppearance;
  english: boolean;
  mobile: boolean;
  modalOpen: boolean;
  onBack: () => void;
  onDistrictChange?: (district: OdaibaParkDistrict) => void;
  virtualMoveRef?: { current: { x: number; y: number } };
  virtualDirection?: string | null;
};

export default function OdaibaParkScene({
  theme,
  appearance,
  mobile,
  modalOpen,
  onBack,
  onDistrictChange,
  virtualMoveRef,
  virtualDirection = null,
}: OdaibaParkSceneProps) {
  const spawn = useMemo(() => {
    const [x, z] = odaibaParkSpawnPoint();
    return new THREE.Vector3(x, getOdaibaParkTerrainHeight(x, z), z);
  }, []);
  const actor = useRef(spawn.clone());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const controls = useRef<Controls>(null);
  const followTarget = useRef(new THREE.Vector3(spawn.x, spawn.y + 1.05, spawn.z));
  const exitArmed = useRef(false);
  const returning = useRef(false);
  const district = useRef<OdaibaParkDistrict>('west');
  const nearExitRef = useRef(false);
  const [nearExit, setNearExit] = useState(false);
  const { camera, size } = useThree();
  const portrait = size.height > size.width;

  const westParts = useMemo(odaibaParkWestParts, []);
  const harbourParts = useMemo(odaibaParkHarbourParts, []);
  const beachParts = useMemo(odaibaParkBeachParts, []);
  const fortParts = useMemo(odaibaParkFortParts, []);
  const southParts = useMemo(odaibaParkSouthParts, []);
  const roadParts = useMemo(odaibaParkRoadParts, []);
  const bayParts = useMemo(odaibaParkBayParts, []);
  const forestParts = useMemo(odaibaParkForestParts, []);

  const walkTo = useCallback((x: number, z: number) => {
    const [nextX, nextZ] = resolveOdaibaParkPosition(x, z);
    walkTarget.current = new THREE.Vector3(nextX, getOdaibaParkTerrainHeight(nextX, nextZ, actor.current.y), nextZ);
  }, []);

  useEffect(() => {
    const preset = mobile && portrait ? { height: 9.6, distance: 15.5 } : { height: 6.2, distance: 11 };
    camera.position.set(spawn.x + 1.6, spawn.y + preset.height, spawn.z + preset.distance);
    camera.lookAt(followTarget.current);
    if (controls.current) {
      controls.current.target.copy(followTarget.current);
      controls.current.update();
    }
  }, [camera, mobile, portrait, spawn]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { onBack(); return; }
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
  }, [modalOpen, onBack]);

  useFrame(({ camera: frameCamera }, delta) => {
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a'))
      + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w'))
      + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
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
      if (distance > 0.16) {
        moveX = dx / distance;
        moveZ = dz / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 5.6 : 4.4;
      const previous: [number, number] = [actor.current.x, actor.current.z];
      const [nextX, nextZ] = resolveOdaibaParkPosition(
        actor.current.x + moveX * speed * delta,
        actor.current.z + moveZ * speed * delta,
        previous,
        actor.current.y,
      );
      // 點擊走位若被高架木棧橋的護欄或落差擋住（一步之內走不過去），
      // 立刻取消這個目標，玩家不會原地頂著欄杆空轉。
      if (running && Math.hypot(nextX - previous[0], nextZ - previous[1]) < 0.005) {
        walkTarget.current = null;
        moving.current = false;
      } else {
        actor.current.set(nextX, getOdaibaParkTerrainHeight(nextX, nextZ, actor.current.y), nextZ);
        direction.current = Math.atan2(moveX, moveZ);
        moving.current = true;
      }
    } else {
      moving.current = false;
    }

    const currentDistrict = odaibaParkDistrictAt(actor.current.x, actor.current.z);
    if (currentDistrict !== district.current) {
      district.current = currentDistrict;
      onDistrictChange?.(currentDistrict);
    }

    const exitDistance = Math.hypot(actor.current.x - ODAIBA_PARK_EXIT.x, actor.current.z - ODAIBA_PARK_EXIT.z);
    const inRange = exitDistance < 2.1;
    if (inRange !== nearExitRef.current) {
      nearExitRef.current = inRange;
      setNearExit(inRange);
    }
    if (!exitArmed.current) {
      if (exitDistance > 1.7) exitArmed.current = true;
    } else if (exitDistance < ODAIBA_PARK_EXIT.triggerRadius && !modalOpen && !returning.current) {
      returning.current = true;
      playPortalWarp();
      onBack();
    }

    const orbit = controls.current;
    if (!orbit) return;
    const desired = new THREE.Vector3(actor.current.x, actor.current.y + 1.05, actor.current.z);
    const smoothing = 1 - Math.exp(-delta * 6.5);
    const next = followTarget.current.clone().lerp(desired, smoothing);
    const shift = next.clone().sub(followTarget.current);
    followTarget.current.copy(next);
    frameCamera.position.add(shift);
    orbit.target.add(shift);
    orbit.update();
  });

  const night = theme === 'night';

  return <>
    <SceneResourceCleanup />
    {/* 霧氣 far 拉到 520m：遠景彩虹大橋的吊橋鋼索輪廓才不會被霧吃掉。 */}
    <fog
      attach="fog"
      args={[
        night ? ODAIBA_PARK_ATMOSPHERE.nightColor : ODAIBA_PARK_ATMOSPHERE.dayColor,
        ODAIBA_PARK_ATMOSPHERE.fogNear,
        ODAIBA_PARK_ATMOSPHERE.fogFar,
      ]}
    />
    <SkyDome theme={theme} />
    <hemisphereLight args={[night ? '#8da4e0' : '#eaf7ff', night ? '#2d365c' : '#8f9a86', 1.5]} />
    <ambientLight intensity={night ? 0.34 : 0.68} />
    <directionalLight
      castShadow
      position={[-26, 40, 26]}
      intensity={night ? 0.8 : 2.1}
      color={night ? '#cfe0ff' : '#ffe3bb'}
      shadow-mapSize-width={canvasShadowMapSize(mobile)}
      shadow-mapSize-height={canvasShadowMapSize(mobile)}
      shadow-camera-left={-52}
      shadow-camera-right={52}
      shadow-camera-top={52}
      shadow-camera-bottom={-52}
    />
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.12}
      enablePan={false}
      minDistance={1.4}
      maxDistance={62}
      minPolarAngle={0.24}
      maxPolarAngle={Math.PI * 0.49}
    />
    <OdaibaParkGround night={night} />
    <DistrictInstancedBatch groups={westParts} />
    <DistrictInstancedBatch groups={harbourParts} />
    <DistrictInstancedBatch groups={beachParts} />
    <DistrictInstancedBatch groups={southParts} />
    <DistrictInstancedBatch groups={roadParts} />
    <DistrictInstancedBatch groups={bayParts} />
    <DistrictInstancedBatch groups={forestParts} />
    <DistrictInstancedBatch groups={fortParts} />
    <group position={[ODAIBA_PARK_LIBERTY.x, odaibaParkLibertyBaseY(), ODAIBA_PARK_LIBERTY.z]}>
      <group scale={ODAIBA_PARK_LIBERTY.scale / 1.06}>
        <OdaibaLibertyStatue position={[0, 0, 0]} rotation={ODAIBA_PARK_LIBERTY.rotation} />
      </group>
    </group>
    <OdaibaParkWestSign />
    <OdaibaParkPierSign />
    <OdaibaParkGantrySign />
    <OdaibaParkBeachSign />
    <OdaibaParkWaitingRoomSign />
    <OdaibaParkOfficeSign />
    <OdaibaParkBoardShedSign />
    <OdaibaParkMarineHouseSign />
    <OdaibaParkFortSign />
    <OdaibaParkRelicSign id="cannon" />
    <OdaibaParkRelicSign id="magazine" />
    <OdaibaParkRelicSign id="jinya" />
    <OdaibaParkRelicSign id="kamado" />
    <OdaibaParkMallSign id="aquaCity" />
    <OdaibaParkMallSign id="decks" />
    <OdaibaParkDigitalBoard />
    <ExitPortal onBack={onBack} showLabel={nearExit} />
    <ParkAdventurer actor={actor} moving={moving} direction={direction} appearance={appearance} />
    <mesh
      position={[6, GROUND_Y + 0.02, -10]}
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={(event) => { event.stopPropagation(); walkTo(event.point.x, event.point.z); }}
    >
      <planeGeometry args={[120, 60]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  </>;
}
