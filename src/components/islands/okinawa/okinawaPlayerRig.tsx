'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../../world/CharacterModel';
import { OKINAWA_LEVELS, type OkinawaHandPropId } from '../../../data/okinawa';
import { OKINAWA_WALK_START } from '../../../data/okinawaRoute';
import {
  OKINAWA_SANDBOX_RADIUS,
  OKINAWA_WALK_SURFACE,
} from '../../../features/okinawa/engine/okinawaWalkSurface';
import { findNearest, type WalkTarget } from '../../../features/world/engine/walkSurface';
import type { CharacterAppearance } from '../../../types';

export const SANDBOX_RADIUS = OKINAWA_SANDBOX_RADIUS;
const NEAR_DISTANCE = 2.2;
const MOVE_SPEED = 2.5;

/** 可互動村民的感應圈：半徑沿用原本的 2.2m，邊界維持嚴格小於。 */
const NEAR_TARGETS: WalkTarget[] = OKINAWA_LEVELS
  .filter((level) => level.implemented)
  .map((level) => ({ id: level.id, x: level.npcPosition[0], z: level.npcPosition[1], radius: NEAR_DISTANCE }));

export default function PlayerRig({
  appearance,
  handProp,
  virtualMoveRef,
  onNearChange,
  focusRequest,
}: {
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  virtualMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  onNearChange: (levelId: string | null) => void;
  focusRequest: { id: string; nonce: number } | null;
}) {
  const group = useRef<THREE.Group>(null);
  const stateRef = useRef({ moving: false });
  const position = useRef(new THREE.Vector3(OKINAWA_WALK_START[0], 0, OKINAWA_WALK_START[1]));
  const yaw = useRef(Math.PI);
  const keys = useRef<Record<string, boolean>>({});
  const nearestRef = useRef<string | null>(null);
  const { camera } = useThree();

  // 點關卡「前往」時把角色移到村民前方，讓對話泡泡與跟讀面板都能立刻使用。
  useEffect(() => {
    if (!focusRequest) return;
    const level = OKINAWA_LEVELS.find((item) => item.id === focusRequest.id);
    if (!level) return;
    position.current.set(level.npcPosition[0], 0, level.npcPosition[1] + 1.7);
    yaw.current = Math.PI;
  }, [focusRequest?.nonce, focusRequest?.id]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        keys.current[key] = true;
        if (key.startsWith('arrow')) event.preventDefault();
      }
    };
    const up = (event: KeyboardEvent) => { keys.current[event.key.toLowerCase()] = false; };
    const blur = () => { keys.current = {}; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  useFrame((_, delta) => {
    let moveX = 0;
    let moveZ = 0;
    if (keys.current.w || keys.current.arrowup) moveZ -= 1;
    if (keys.current.s || keys.current.arrowdown) moveZ += 1;
    if (keys.current.a || keys.current.arrowleft) moveX -= 1;
    if (keys.current.d || keys.current.arrowright) moveX += 1;
    const analog = virtualMoveRef.current;
    moveX += analog.x;
    moveZ += analog.y;

    const length = Math.hypot(moveX, moveZ);
    const moving = length > 0.06;
    stateRef.current.moving = moving;
    if (moving) {
      const nx = moveX / Math.max(length, 1);
      const nz = moveZ / Math.max(length, 1);
      const next = OKINAWA_WALK_SURFACE.resolve(
        position.current.x,
        position.current.z,
        position.current.x + nx * MOVE_SPEED * delta,
        position.current.z + nz * MOVE_SPEED * delta,
      );
      position.current.x = next.x;
      position.current.z = next.z;
      const targetYaw = Math.atan2(nx, nz);
      let diff = targetYaw - yaw.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yaw.current += diff * Math.min(1, delta * 10);
    }

    const groundY = OKINAWA_WALK_SURFACE.heightAt(position.current.x, position.current.z);
    if (group.current) {
      group.current.position.set(position.current.x, groundY, position.current.z);
      group.current.rotation.y = yaw.current;
    }

    const desired = new THREE.Vector3(position.current.x + 4.1, groundY + 5.9, position.current.z + 7.4);
    const settle = 1 - Math.exp(-delta * 3.4);
    camera.position.lerp(desired, settle);
    camera.lookAt(position.current.x, groundY + 0.95, position.current.z);

    const nearest = findNearest(position.current, NEAR_TARGETS)?.id ?? null;
    if (nearest !== nearestRef.current) {
      nearestRef.current = nearest;
      onNearChange(nearest);
    }
  });

  return <>
    <group ref={group}>
      <Suspense fallback={null}>
        <CharacterModel appearance={appearance} handProp={handProp} stateRef={stateRef} />
      </Suspense>
    </group>
    <mesh position={[0, -0.34, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[SANDBOX_RADIUS + 0.1, 56]} />
      <meshStandardMaterial color="#a9c47f" roughness={1} />
    </mesh>
    {[[-5.0, 3.0, 2.2], [4.6, 4.1, 1.8], [-4.2, -2.0, 1.6], [5.0, -1.0, 2.0], [1.5, 3.2, 1.3], [-1.5, -3.8, 1.5], [3.0, 1.2, 1.1], [-3.6, 5.4, 1.0]].map(([x, z, radius], index) => <mesh key={`grass-${index}`} position={[x, -0.33, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius, 24]} />
      <meshStandardMaterial color={index % 2 ? '#8fb56a' : '#9cc077'} roughness={1} />
    </mesh>)}
    {[[-2.4, 5.2], [2.6, 5.0], [-5.2, 0.4], [5.3, 0.6], [-1.0, -1.2], [1.0, -1.4]].map(([x, z], index) => <group key={`stone-lantern-${index}`} position={[x, -0.32, z]}>
      <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.16, 0.2, 0.24, 8]} /><meshStandardMaterial color="#b9b1a3" roughness={1} /></mesh>
      <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[0.28, 0.34, 0.28]} /><meshStandardMaterial color="#c9c2b4" roughness={1} /></mesh>
      <mesh position={[0, 0.64, 0]} castShadow><coneGeometry args={[0.24, 0.16, 4]} /><meshStandardMaterial color="#a79d8d" roughness={1} /></mesh>
    </group>)}
  </>;
}
