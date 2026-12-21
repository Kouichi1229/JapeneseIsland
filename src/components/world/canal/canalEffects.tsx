'use client';

import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GameIcon } from '../../ui/GameIcons';
import type { IslandSpot } from '../../../types';
import {
  HALF_LENGTH,
  HALF_WIDTH,
  WALK_Y,
  WATER_Y,
  type CanalFirework,
} from './canalSceneConfig';

export function FireworkBurst({ data, onDone }: { data: CanalFirework; onDone: (id: number) => void }) {
  const points = useRef<THREE.Points>(null);
  const reflection = useRef<THREE.Mesh>(null);
  const started = useRef<number | null>(null);
  const finished = useRef(false);
  const { geometry, velocities } = useMemo(() => {
    const count = 150;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocity = new Float32Array(count * 3);
    const color = new THREE.Color();
    for (let index = 0; index < count; index++) {
      color.set(data.palette[index % data.palette.length]);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
      if (data.shape === 'heart') {
        const angle = (index / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(angle), 3);
        const hy = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
        velocity[index * 3] = hx * 0.06;
        velocity[index * 3 + 1] = hy * 0.06;
        velocity[index * 3 + 2] = (Math.random() - 0.5) * 0.5;
      } else if (data.shape === 'willow') {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 0.85);
        const speed = 0.6 + Math.random() * 0.9;
        velocity[index * 3] = Math.cos(theta) * Math.sin(phi) * speed;
        velocity[index * 3 + 1] = Math.cos(phi) * speed * 0.9 + 0.25;
        velocity[index * 3 + 2] = Math.sin(theta) * Math.sin(phi) * speed;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.5 + Math.random() * 1.3;
        velocity[index * 3] = Math.cos(theta) * Math.sin(phi) * speed;
        velocity[index * 3 + 1] = Math.cos(phi) * speed;
        velocity[index * 3 + 2] = Math.sin(theta) * Math.sin(phi) * speed;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, velocities: velocity };
  }, [data]);
  useFrame(({ clock }) => {
    if (!points.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const elapsed = clock.elapsedTime - started.current;
    if (elapsed > 2.5) {
      points.current.visible = false;
      if (reflection.current) reflection.current.visible = false;
      if (!finished.current) {
        finished.current = true;
        onDone(data.id);
      }
      return;
    }
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const spread = 1 - Math.exp(-elapsed * 1.9);
    const gravity = data.shape === 'willow' ? -3.4 : -1.1;
    for (let index = 0; index < position.count; index++) {
      const vx = velocities[index * 3];
      const vy = velocities[index * 3 + 1];
      const vz = velocities[index * 3 + 2];
      position.setXYZ(
        index,
        vx * spread * 9,
        vy * spread * 9 + gravity * elapsed * elapsed,
        vz * spread * 9,
      );
    }
    position.needsUpdate = true;
    (points.current.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - elapsed / 2.5);
    if (reflection.current) {
      (reflection.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.32 * (1 - elapsed / 2.5));
    }
  });
  return <group position={data.position}>
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial vertexColors size={0.4} sizeAttenuation transparent opacity={1} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
    <mesh ref={reflection} rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_Y + 0.03 - data.position[1], 0]}>
      <circleGeometry args={[4.6, 24]} />
      <meshBasicMaterial color={data.palette[0]} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  </group>;
}

export function SpotHalo({ spot, position, visited }: { spot: IslandSpot; position: [number, number, number]; visited: boolean }) {
  const ring = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    ring.current.rotation.z = clock.elapsedTime * 0.6;
    ring.current.position.y = Math.sin(clock.elapsedTime * 1.4) * 0.05;
  });
  return <group position={position}>
    <group ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[1.05, 1.3, 32]} />
        <meshBasicMaterial color={visited ? '#8ee6b0' : '#ffe08a'} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh>
        <ringGeometry args={[0.55, 0.68, 24]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
    <Html position={[0, 1.7, 0]} center distanceFactor={18} zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`canal-spot-label ${visited ? 'visited' : ''}`}>{visited ? <GameIcon name="check" size={12} /> : <GameIcon name="camera" size={12} />} {spot.name}</span>
    </Html>
  </group>;
}

export function ClickRipple({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const progress = Math.min(1, (clock.elapsedTime - started.current) / 0.8);
    group.current.visible = progress < 1;
    group.current.scale.setScalar(0.45 + progress * 2.4);
    group.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.75 * (1 - progress);
    });
  });
  return <group ref={group} position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.34, 0.46, 30]} /><meshBasicMaterial color="#8ceaff" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.14, 0.2, 22]} /><meshBasicMaterial color="#fff3b0" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>
  </group>;
}

export function GroundClickCatcher({ onClick }: { onClick: (x: number, z: number) => void }) {
  return <mesh
    position={[0, WALK_Y + 0.04, 0]}
    rotation={[-Math.PI / 2, 0, 0]}
    onClick={(event) => { event.stopPropagation(); onClick(event.point.x, event.point.z); }}
    onPointerOver={() => { document.body.style.cursor = 'crosshair'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <planeGeometry args={[HALF_WIDTH * 2, HALF_LENGTH * 2]} />
    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
  </mesh>;
}
