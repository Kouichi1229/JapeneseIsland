'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { islands } from '../../../data/islands';
import { SEASON_STYLE, treeLayout } from '../islandLayout';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../nightLighting';
import type { WorldTheme } from './worldConfig';

export function Tree({ position, scale = 1, sakura = false, maple = false, snowy = false }: { position: [number, number, number]; scale?: number; sakura?: boolean; maple?: boolean; snowy?: boolean }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.08, 0.13, 0.5, 5]} /><meshStandardMaterial color="#76543d" /></mesh>
    {sakura || maple ? <><mesh position={[0, 0.7, 0]}><icosahedronGeometry args={[0.48, 0]} /><meshStandardMaterial color={maple ? '#c64c32' : '#f0a8bd'} flatShading /></mesh><mesh position={[0.2, 1.02, 0.02]}><dodecahedronGeometry args={[0.31, 0]} /><meshStandardMaterial color={maple ? '#ee9b3e' : '#ffd0d8'} flatShading /></mesh></> : <>
      <mesh position={[0, 0.7, 0]}><coneGeometry args={[0.5, 0.8, 5]} /><meshStandardMaterial color={snowy ? '#dbe9eb' : '#477b52'} flatShading /></mesh>
      <mesh position={[0, 1.05, 0]}><coneGeometry args={[0.34, 0.6, 5]} /><meshStandardMaterial color={snowy ? '#f8fcff' : '#67965b'} flatShading /></mesh>
    </>}
  </group>;
}

export function InstancedTrees({ trees, season }: { trees: { index: number; position: [number, number, number] }[]; season: (typeof islands)[number]['season'] }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const lower = useRef<THREE.InstancedMesh>(null);
  const upper = useRef<THREE.InstancedMesh>(null);
  const broadleaf = season === 'spring' || season === 'autumn';
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach(({ index, position }, i) => {
      const scale = 0.52 + (index % 3) * 0.07;
      const place = (mesh: THREE.InstancedMesh | null, y: number) => {
        if (!mesh) return;
        dummy.position.set(position[0], position[1] + y * scale, position[2]);
        dummy.rotation.set(0, index * 0.7, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      };
      place(trunk.current, 0.25);
      place(lower.current, 0.7);
      place(upper.current, 1.02);
    });
    for (const mesh of [trunk.current, lower.current, upper.current]) {
      if (mesh) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
    }
  }, [trees]);
  const foliage = season === 'spring' ? '#f0a8bd' : season === 'autumn' ? '#c64c32' : season === 'winter' ? '#f8fcff' : '#477b52';
  const crown = season === 'spring' ? '#ffd0d8' : season === 'autumn' ? '#ee9b3e' : season === 'winter' ? '#e8f4f8' : '#67965b';
  return <>
    <instancedMesh ref={trunk} args={[undefined, undefined, trees.length]} frustumCulled={false}>
      <cylinderGeometry args={[0.08, 0.13, 0.5, 5]} /><meshStandardMaterial color="#76543d" />
    </instancedMesh>
    <instancedMesh ref={lower} args={[undefined, undefined, trees.length]} frustumCulled={false}>
      {broadleaf ? <icosahedronGeometry args={[0.48, 0]} /> : <coneGeometry args={[0.5, 0.8, 5]} />}
      <meshStandardMaterial color={foliage} flatShading />
    </instancedMesh>
    <instancedMesh ref={upper} args={[undefined, undefined, trees.length]} frustumCulled={false}>
      {broadleaf ? <dodecahedronGeometry args={[0.31, 0]} /> : <coneGeometry args={[0.34, 0.6, 5]} />}
      <meshStandardMaterial color={crown} flatShading />
    </instancedMesh>
  </>;
}

export function SeasonalLandscaping({ season, radius, spots, night = false, groundDetail = 14, avoid, treeAvoid }: { season: (typeof islands)[number]['season']; radius: number; spots: { offset: [number, number] }[]; night?: boolean; groundDetail?: number; avoid?: { x: number; z: number; radius: number }[]; treeAvoid?: { x: number; z: number; radius: number }[] }) {
  const style = SEASON_STYLE[season];
  const rim = useMemo(() => {
    const color = new THREE.Color(style.rim);
    return night ? `#${color.multiplyScalar(0.5).getHexString()}` : style.rim;
  }, [night, style.rim]);
  const trees = useMemo(() => treeLayout(radius, spots)
    .filter((tree) => !treeAvoid?.some((zone) => Math.hypot(tree.x - zone.x, tree.z - zone.z) < zone.radius))
    .map((tree) => ({ index: tree.index, position: [tree.x, 0.58, tree.z] as [number, number, number] })), [radius, spots, treeAvoid]);
  return <>
    {season === 'winter' && <mesh position={[0, 0.56, 0]}><cylinderGeometry args={[radius * 0.92, radius * 0.92, 0.02, 12]} /><meshStandardMaterial color="#f4f9fb" roughness={0.98} flatShading /></mesh>}
    <InstancedTrees trees={trees} season={season} />
    {Array.from({ length: groundDetail }, (_, i) => {
      const angle = i * 2.3999632297;
      const spread = radius * (0.25 + (i % 5) * 0.1);
      const x = Math.cos(angle) * spread;
      const z = Math.sin(angle) * spread;
      if (spots.some((spot) => Math.hypot(x - spot.offset[0], z - spot.offset[1]) < 2.9)) return null;
      // 別府島的湖泊、泉池與溪流上方不長地面花草，避免花草浮在水面。
      if (avoid?.some((zone) => Math.hypot(x - zone.x, z - zone.z) < zone.radius)) return null;
      return (<mesh key={`season-ground-${i}`} position={[x, 0.57, z]} rotation={[Math.PI / 2, 0, angle]} scale={season === 'winter' ? 0.16 : 0.11}>
        <dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={season === 'winter' ? '#fff' : style.flower} roughness={0.88} flatShading />
      </mesh>);
    })}
    {season !== 'winter' && <mesh position={[0, 0.565, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius * 0.87, 0.12, 5, 40]} /><meshStandardMaterial color={rim} roughness={0.88} /></mesh>}
    {season === 'winter' && trees.slice(0, 4).map(({ index, position }) => <mesh key={`snow-${index}`} position={[position[0], 0.65, position[2]]}><coneGeometry args={[0.22, 0.25, 5]} /><meshStandardMaterial color="#fff" roughness={0.95} /></mesh>)}
  </>;
}

export function SeasonalParticles({ season, radius, theme, mobile = false }: { season: (typeof islands)[number]['season']; radius: number; theme: WorldTheme; mobile?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const count = mobile ? (season === 'winter' ? 14 : 10) : season === 'winter' ? 34 : 24;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const phases = useMemo(() => Array.from({ length: count }, (_, i) => ({
    phase: (i * 0.61803398875) % 1,
    angle: i * 2.3999632297,
    drift: 0.35 + (i % 5) * 0.1,
    size: 0.045 + (i % 4) * 0.018,
  })), [count]);
  const instancedGeometry = useMemo(() => new THREE.TetrahedronGeometry(1, 0), []);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.elapsedTime;
    phases.forEach(({ phase, angle, drift, size }, index) => {
      const fall = (phase + t * (season === 'winter' ? 0.075 : 0.11)) % 1;
      const theta = angle + Math.sin(t * 0.55 + phase * 9) * drift;
      const spread = radius * (0.35 + ((index * 7) % 13) / 20);
      dummy.position.set(Math.cos(theta) * spread, 0.75 + (1 - fall) * 4.25, Math.sin(theta) * spread);
      dummy.rotation.set(t * 0.65 + index, t * 0.4, t * 0.8 + phase * 3);
      dummy.scale.setScalar(season === 'winter' ? size * 0.75 : size);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(index, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  const color = season === 'spring' ? '#f7a8bf' : season === 'autumn' ? '#e87532' : season === 'winter' ? '#faffff' : '#ffe98a';
  return <instancedMesh ref={mesh} visible={season !== 'summer' || theme === 'night'} args={[instancedGeometry, undefined, count]}>
    <meshStandardMaterial color={color} emissive={season === 'summer' ? '#b5ed69' : '#000000'} emissiveIntensity={season === 'summer' ? 0.9 : 0} transparent opacity={season === 'winter' ? 0.85 : 0.9} roughness={0.75} />
  </instancedMesh>;
}

export function Lantern({ position, night }: { position: [number, number, number]; night: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.045, 0.07, 0.8, 5]} /><meshStandardMaterial color="#604737" /></mesh>
    <mesh position={[0, 0.92, 0]}><boxGeometry args={[0.36, 0.32, 0.36]} /><meshStandardMaterial color="#b34f46" flatShading /></mesh>
    <mesh position={[0, 0.92, 0]}><boxGeometry args={[0.27, 0.22, 0.27]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#ffe2a1'} emissive={night ? NIGHT_AMBER : '#ffcb67'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.25} flatShading /></mesh>
    <mesh position={[0, 1.13, 0]}><coneGeometry args={[0.26, 0.16, 4]} /><meshStandardMaterial color="#624333" flatShading /></mesh>
  </group>;
}

export function Torii({ position = [0, 0.5, -1.4] as [number, number, number], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[-0.72, 0.75, 0]}><boxGeometry args={[0.16, 1.5, 0.16]} /><meshStandardMaterial color="#c24d3f" flatShading /></mesh>
    <mesh position={[0.72, 0.75, 0]}><boxGeometry args={[0.16, 1.5, 0.16]} /><meshStandardMaterial color="#c24d3f" flatShading /></mesh>
    <mesh position={[0, 1.52, 0]}><boxGeometry args={[2, 0.17, 0.3]} /><meshStandardMaterial color="#8c3c32" flatShading /></mesh>
    <mesh position={[0, 1.31, 0]}><boxGeometry args={[1.48, 0.1, 0.22]} /><meshStandardMaterial color="#e26d51" flatShading /></mesh>
  </group>;
}

export function Roof({ position, width, color = '#263e59' }: { position: [number, number, number]; width: number; color?: string }) {
  return <mesh position={position} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[width * 0.78, 0.42, 4]} /><meshStandardMaterial color={color} roughness={0.78} flatShading /></mesh>;
}

export function GlowingHalo({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) { ref.current.rotation.y = clock.elapsedTime * 0.12; ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.3) * 0.04; } });
  return <group ref={ref} position={position}><mesh rotation={[Math.PI / 2, 0.2, 0]}><torusGeometry args={[2.5, 0.055, 6, 56]} /><meshStandardMaterial color="#f6d66c" emissive="#e8b63d" emissiveIntensity={1.5} roughness={0.48} metalness={0.28} /></mesh></group>;
}

export function GlowOrb({ position, color, size = 0.22 }: { position: [number, number, number]; color: string; size?: number }) {
  const orb = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!orb.current) return;
    const pulse = 0.85 + (Math.sin(clock.elapsedTime * 1.5) + 1) * 0.09;
    orb.current.scale.setScalar(pulse);
    (orb.current.material as THREE.MeshBasicMaterial).opacity = 0.5 + (pulse - 0.85) * 1.4;
  });
  return <mesh ref={orb} position={position}>
    <sphereGeometry args={[size, 10, 8]} />
    <meshBasicMaterial color={color} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </mesh>;
}

export function FallingLeaves({ count = 6 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    for (let i = 0; i < count; i++) mesh.current.setColorAt(i, new THREE.Color(i % 2 ? '#d65d34' : '#efaa48'));
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [count]);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    for (let i = 0; i < count; i++) {
      const t = (clock.elapsedTime * 0.11 + i * 0.17) % 1;
      dummy.position.set(Math.sin(t * 8 + i) * 2.4, 3.4 - t * 2.8, Math.cos(t * 5 + i) * 1.9);
      dummy.rotation.set(t * 5, t * 7, t * 4);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
    <icosahedronGeometry args={[0.075, 0]} />
    <meshStandardMaterial flatShading />
  </instancedMesh>;
}

export function Steam({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) { ref.current.position.y = position[1] + (clock.elapsedTime % 3) * 0.2; ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * 0.7 + position[0]) * 0.12; } });
  return <group ref={ref} position={position}>{[0, 1, 2].map((i) => <mesh key={i} position={[i * 0.16, i * 0.16, 0]} scale={0.25 + i * 0.04}><icosahedronGeometry args={[0.45, 1]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.23 - i * 0.04} roughness={1} depthWrite={false} /></mesh>)}</group>;
}
