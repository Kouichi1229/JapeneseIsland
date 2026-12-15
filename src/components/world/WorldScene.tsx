'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Html, OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import { islandBridges, islands } from '../../data/islands';
import type { CharacterAppearance, IslandSpot } from '../../types';
import CharacterModel from './CharacterModel';
import SpotLandmarkMesh from './SpotLandmarkMesh';
import { IslandPathwork } from './spotDistricts';
import { shopByIslandId, type IslandShop } from '../../data/islandShops';

export type WorldTheme = 'day' | 'sunset' | 'night';

const islandById = new Map(islands.map((island) => [island.id, island]));
const islandCenter = (id: string) => {
  const island = islandById.get(id);
  return island ? new THREE.Vector3(island.position[0], island.position[1] + 0.56, island.position[2]) : new THREE.Vector3();
};

function bridgePoint(a: THREE.Vector3, b: THREE.Vector3, t: number, side = 0) {
  const p = a.clone().lerp(b, t);
  p.y += Math.sin(Math.PI * t) * Math.min(1.65, 0.65 + a.distanceTo(b) * 0.045);
  const direction = new THREE.Vector2(b.x - a.x, b.z - a.z).normalize();
  p.x += -direction.y * side;
  p.z += direction.x * side;
  return p;
}

function nearestBridgeRoute(x: number, z: number, islandId: string) {
  let best: { from: string; to: string; point: THREE.Vector3; distance: number; tangent: THREE.Vector2 } | null = null;
  for (const [from, to] of islandBridges.filter(([left, right]) => left === islandId || right === islandId)) {
    const baseA = islandCenter(from);
    const baseB = islandCenter(to);
    const direction = baseB.clone().sub(baseA).setY(0).normalize();
    const a = baseA.clone().addScaledVector(direction, (islandById.get(from)?.radius ?? 3.5) * 0.86);
    const b = baseB.clone().addScaledVector(direction, -(islandById.get(to)?.radius ?? 3.5) * 0.86);
    let nearestT = 0;
    let localDistance = Infinity;
    for (let step = 0; step <= 16; step++) {
      const t = step / 16;
      const point = bridgePoint(a, b, t);
      const distance = Math.hypot(x - point.x, z - point.z);
      if (distance < localDistance) { nearestT = t; localDistance = distance; }
    }
    let low = Math.max(0, nearestT - 1 / 16);
    let high = Math.min(1, nearestT + 1 / 16);
    for (let iteration = 0; iteration < 9; iteration++) {
      const leftT = low + (high - low) / 3;
      const rightT = high - (high - low) / 3;
      const left = bridgePoint(a, b, leftT);
      const right = bridgePoint(a, b, rightT);
      if (Math.hypot(x - left.x, z - left.z) < Math.hypot(x - right.x, z - right.z)) high = rightT;
      else low = leftT;
    }
    const t = (low + high) / 2;
    const point = bridgePoint(a, b, t);
    const distance = Math.hypot(x - point.x, z - point.z);
    if (!best || distance < best.distance) {
      const before = bridgePoint(a, b, Math.max(0, t - 0.006));
      const after = bridgePoint(a, b, Math.min(1, t + 0.006));
      best = { from, to, point, distance, tangent: new THREE.Vector2(after.x - before.x, after.z - before.z).normalize() };
    }
  }
  return best;
}

function islandAt(x: number, z: number) {
  return islands.map((island) => ({ island, distance: Math.hypot(x - island.position[0], z - island.position[2]) }))
    .filter(({ island, distance }) => distance <= (island.radius ?? 3.5) * 0.94)
    .sort((a, b) => a.distance - b.distance)[0]?.island;
}

function IslandBridge({ from, to }: { from: string; to: string }) {
  const baseA = useMemo(() => islandCenter(from), [from]);
  const baseB = useMemo(() => islandCenter(to), [to]);
  const direction = useMemo(() => baseB.clone().sub(baseA).setY(0).normalize(), [baseA, baseB]);
  const a = useMemo(() => baseA.clone().addScaledVector(direction, (islandById.get(from)?.radius ?? 3.5) * 0.86), [baseA, direction, from]);
  const b = useMemo(() => baseB.clone().addScaledVector(direction, -(islandById.get(to)?.radius ?? 3.5) * 0.86), [baseB, direction, to]);
  const length = a.distanceTo(b);
  const yaw = Math.atan2(b.x - a.x, b.z - a.z);
  const vermilion = from === 'adjective-island' && to === 'reason-island';
  const plankCount = Math.max(10, Math.min(30, Math.round(length / 1.4)));
  const railCurves = useMemo(() => [-0.66, 0.66].map((side) => {
    const points = Array.from({ length: 16 }, (_, i) => bridgePoint(a, b, i / 15, side).add(new THREE.Vector3(0, 0.58, 0)));
    return new THREE.CatmullRomCurve3(points);
  }), [a, b]);
  const rails = useMemo(() => railCurves.map((curve) => new THREE.TubeGeometry(curve, 24, 0.045, 4, false)), [railCurves]);
  return <group>
    {Array.from({ length: plankCount }, (_, index) => {
      const t = (index + 0.5) / plankCount;
      const p = bridgePoint(a, b, t);
      return <mesh key={`plank-${index}`} position={p} rotation={[0, yaw, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.08, 0.13, length / plankCount + 0.06]} />
        <meshStandardMaterial color={vermilion ? (index % 2 ? '#9f4637' : '#bd5945') : (index % 2 ? '#9a6545' : '#ae7650')} flatShading roughness={0.9} />
      </mesh>;
    })}
    {rails.map((geometry, rail) => <mesh key={`rail-${rail}`} geometry={geometry} castShadow>
      <meshStandardMaterial color={vermilion ? (rail ? '#73372f' : '#a94335') : (rail ? '#6e4031' : '#854b35')} flatShading />
    </mesh>)}
    {Array.from({ length: 5 }, (_, index) => {
      const t = index / 4;
      const p = bridgePoint(a, b, t);
      return [-0.66, 0.66].map((side) => {
        const post = bridgePoint(a, b, t, side);
        return <mesh key={`post-${index}-${side}`} position={[post.x, p.y + 0.28, post.z]} castShadow>
          <boxGeometry args={[0.13, 0.58, 0.13]} />
          <meshStandardMaterial color={vermilion ? '#9f4637' : '#71432e'} flatShading />
        </mesh>;
      });
    })}
  </group>;
}

function Tree({ position, scale = 1, sakura = false, maple = false, snowy = false }: { position: [number, number, number]; scale?: number; sakura?: boolean; maple?: boolean; snowy?: boolean }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.08, 0.13, 0.5, 5]} /><meshStandardMaterial color="#76543d" /></mesh>
    {sakura || maple ? <><mesh position={[0, 0.7, 0]}><icosahedronGeometry args={[0.48, 0]} /><meshStandardMaterial color={maple ? '#c64c32' : '#f0a8bd'} flatShading /></mesh><mesh position={[0.2, 1.02, 0.02]}><dodecahedronGeometry args={[0.31, 0]} /><meshStandardMaterial color={maple ? '#ee9b3e' : '#ffd0d8'} flatShading /></mesh></> : <>
      <mesh position={[0, 0.7, 0]}><coneGeometry args={[0.5, 0.8, 5]} /><meshStandardMaterial color={snowy ? '#dbe9eb' : '#477b52'} flatShading /></mesh>
      <mesh position={[0, 1.05, 0]}><coneGeometry args={[0.34, 0.6, 5]} /><meshStandardMaterial color={snowy ? '#f8fcff' : '#67965b'} flatShading /></mesh>
    </>}
  </group>;
}

const SEASON_STYLE = {
  spring: { grass: '#9bbf83', rim: '#d7b3b4', flower: '#edacc0', icon: '🌸', label: '春' },
  summer: { grass: '#69a95d', rim: '#79c0bd', flower: '#f3d35d', icon: '🌿', label: '夏' },
  autumn: { grass: '#bd9b55', rim: '#d28b50', flower: '#d95f38', icon: '🍁', label: '秋' },
  winter: { grass: '#e7eff0', rim: '#a8c5d6', flower: '#f9fcff', icon: '❄️', label: '冬' },
} as const;

function treeLayout(radius: number, spots: { offset: [number, number] }[] = []) {
  return Array.from({ length: 8 }, (_, index) => {
    const angle = index * Math.PI / 4 + Math.PI / 8;
    const r = radius * 0.93;
    return { index, angle, x: Math.cos(angle) * r, z: Math.sin(angle) * r };
  }).filter((tree) => {
    const offset = Math.atan2(Math.sin(tree.angle - Math.PI / 2), Math.cos(tree.angle - Math.PI / 2));
    if (Math.abs(offset) <= 0.42) return false;
    return spots.every((spot) => Math.hypot(tree.x - spot.offset[0], tree.z - spot.offset[1]) > 3.2);
  });
}

function islandShopPosition(radius: number): [number, number] {
  return [radius * 0.52, -radius * 0.5];
}

function islandNpcPosition(radius: number): [number, number] {
  return [0, radius * 0.5];
}

function blockedByProps(island: (typeof islands)[number], x: number, z: number) {
  const radius = island.radius ?? 3.5;
  const [bx, bz] = islandShopPosition(radius);
  if (Math.hypot(x - (island.position[0] + bx), z - (island.position[2] + bz)) < 0.68) return true;
  for (const tree of treeLayout(radius, island.spots)) {
    if (Math.hypot(x - (island.position[0] + tree.x), z - (island.position[2] + tree.z)) < 0.52) return true;
  }
  if (Math.hypot(x - island.position[0], z - island.position[2]) < radius * 0.26) return true;
  return false;
}

function SeasonalLandscaping({ season, radius, spots }: { season: (typeof islands)[number]['season']; radius: number; spots: { offset: [number, number] }[] }) {
  const style = SEASON_STYLE[season];
  const trees = treeLayout(radius, spots).map((tree) => ({ index: tree.index, position: [tree.x, 0.58, tree.z] as [number, number, number] }));
  return <>
    {season === 'winter' && <mesh position={[0, 0.56, 0]}><cylinderGeometry args={[radius * 0.92, radius * 0.92, 0.02, 12]} /><meshStandardMaterial color="#f4f9fb" roughness={0.98} flatShading /></mesh>}
    {trees.map(({ index, position }) => <Tree key={index} position={position} scale={0.52 + (index % 3) * 0.07} sakura={season === 'spring'} maple={season === 'autumn'} snowy={season === 'winter'} />)}
    {Array.from({ length: 14 }, (_, i) => {
      const angle = i * 2.3999632297;
      const spread = radius * (0.25 + (i % 5) * 0.1);
      const x = Math.cos(angle) * spread;
      const z = Math.sin(angle) * spread;
      if (spots.some((spot) => Math.hypot(x - spot.offset[0], z - spot.offset[1]) < 2.9)) return null;
      return (<mesh key={`season-ground-${i}`} position={[x, 0.57, z]} rotation={[Math.PI / 2, 0, angle]} scale={season === 'winter' ? 0.16 : 0.11}>
        <dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={season === 'winter' ? '#fff' : style.flower} roughness={0.88} flatShading />
      </mesh>);
    })}
    {season !== 'winter' && <mesh position={[0, 0.565, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius * 0.87, 0.12, 5, 40]} /><meshStandardMaterial color={style.rim} roughness={0.88} /></mesh>}
    {season === 'winter' && trees.slice(0, 4).map(({ index, position }) => <mesh key={`snow-${index}`} position={[position[0], 0.65, position[2]]}><coneGeometry args={[0.22, 0.25, 5]} /><meshStandardMaterial color="#fff" roughness={0.95} /></mesh>)}
  </>;
}

function SeasonalParticles({ season, radius, theme, mobile = false }: { season: (typeof islands)[number]['season']; radius: number; theme: WorldTheme; mobile?: boolean }) {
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

function Lantern({ position, night, pointLight = true }: { position: [number, number, number]; night: boolean; pointLight?: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.045, 0.07, 0.8, 5]} /><meshStandardMaterial color="#604737" /></mesh>
    <mesh position={[0, 0.92, 0]}><boxGeometry args={[0.36, 0.32, 0.36]} /><meshStandardMaterial color="#b34f46" flatShading /></mesh>
    <mesh position={[0, 0.92, 0]}><boxGeometry args={[0.27, 0.22, 0.27]} /><meshStandardMaterial color="#ffe2a1" emissive="#ffcb67" emissiveIntensity={night ? 2.2 : 0.25} flatShading /></mesh>
    <mesh position={[0, 1.13, 0]}><coneGeometry args={[0.26, 0.16, 4]} /><meshStandardMaterial color="#624333" flatShading /></mesh>
    {night && pointLight && <pointLight position={[0, 0.98, 0]} color="#ffc976" intensity={0.55} distance={4} />}
  </group>;
}

function Torii({ position = [0, 0.5, -1.4] as [number, number, number], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[-0.72, 0.75, 0]}><boxGeometry args={[0.16, 1.5, 0.16]} /><meshStandardMaterial color="#c24d3f" flatShading /></mesh>
    <mesh position={[0.72, 0.75, 0]}><boxGeometry args={[0.16, 1.5, 0.16]} /><meshStandardMaterial color="#c24d3f" flatShading /></mesh>
    <mesh position={[0, 1.52, 0]}><boxGeometry args={[2, 0.17, 0.3]} /><meshStandardMaterial color="#8c3c32" flatShading /></mesh>
    <mesh position={[0, 1.31, 0]}><boxGeometry args={[1.48, 0.1, 0.22]} /><meshStandardMaterial color="#e26d51" flatShading /></mesh>
  </group>;
}

function Roof({ position, width, color = '#263e59' }: { position: [number, number, number]; width: number; color?: string }) {
  return <mesh position={position} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[width * 0.78, 0.42, 4]} /><meshStandardMaterial color={color} roughness={0.78} flatShading /></mesh>;
}

function GlowingHalo({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) { ref.current.rotation.y = clock.elapsedTime * 0.12; ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.3) * 0.04; } });
  return <group ref={ref} position={position}><mesh rotation={[Math.PI / 2, 0.2, 0]}><torusGeometry args={[2.5, 0.055, 6, 56]} /><meshStandardMaterial color="#f6d66c" emissive="#e8b63d" emissiveIntensity={1.5} roughness={0.48} metalness={0.28} /></mesh></group>;
}

function ShimmerLight({ position, color, base }: { position: [number, number, number]; color: string; base: number }) {
  const light = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => { if (light.current) light.current.intensity = base + (Math.sin(clock.elapsedTime * 1.5) + 1) * 0.18; });
  return <pointLight ref={light} position={position} color={color} intensity={base} distance={12} />;
}

function FallingLeaves() {
  const leaves = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => leaves.current.forEach((leaf, i) => {
    if (!leaf) return;
    const t = (clock.elapsedTime * 0.11 + i * 0.17) % 1;
    leaf.position.set(Math.sin(t * 8 + i) * 2.4, 3.4 - t * 2.8, Math.cos(t * 5 + i) * 1.9);
    leaf.rotation.set(t * 5, t * 7, t * 4);
  }));
  return <>{Array.from({ length: 6 }, (_, i) => <mesh key={i} ref={(node) => { leaves.current[i] = node; }}><icosahedronGeometry args={[0.075, 0]} /><meshStandardMaterial color={i % 2 ? '#d65d34' : '#efaa48'} flatShading /></mesh>)}</>;
}

function JaggedSnowCap() {
  const geometry = useMemo(() => {
    const shape = new THREE.ConeGeometry(1.16, 2.35, 12, 2);
    const positions = shape.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      const radius = Math.hypot(x, z);
      if (radius > 0.8 && y < -0.45) {
        const angle = Math.atan2(z, x);
        positions.setY(i, y + (0.1 + 0.18 * Math.sin(angle * 5) + 0.08 * Math.cos(angle * 9)));
      }
    }
    positions.needsUpdate = true;
    shape.computeVertexNormals();
    return shape;
  }, []);
  return <mesh geometry={geometry} position={[0, 6.1, 0]} castShadow receiveShadow><meshStandardMaterial color="#fbfdff" roughness={0.94} flatShading /></mesh>;
}

function Landmark({ item, theme }: { item: (typeof islands)[number]; theme: WorldTheme }) {
  const radius = item.radius ?? 3.5;
  const warm = theme === 'night' ? '#ffd77c' : '#f5d891';
  const vermilion = '#b83f32';
  const roof = '#263e59';
  switch (item.landmarkType) {
    case 'fuji-shrine': return <group>
      <mesh position={[0, 3.85, 0]} castShadow><coneGeometry args={[3.05, 7.1, 12, 5]} /><meshStandardMaterial color="#405a83" roughness={0.95} flatShading /></mesh>
      <JaggedSnowCap />
      <mesh position={[0, 3.3, 0]} rotation={[Math.PI / 2, 0.05, 0]}><torusGeometry args={[2.15, 0.48, 7, 28]} /><meshStandardMaterial color="#f6fbff" roughness={0.96} flatShading /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 0.66 + i * 0.12, 2.6 - i * 0.34]} castShadow><boxGeometry args={[0.56, 0.12, 0.35]} /><meshStandardMaterial color="#c4b99e" roughness={0.94} /></mesh>)}
      {[0, 1, 2, 3].map((i) => <Torii key={i} position={[-0.95 + i * 0.62, 1.03 + i * 0.11, 2.12 - i * 0.44]} scale={0.37 + i * 0.035} />)}
      <group position={[0, 7.15, -0.1]} scale={0.58}>
        <mesh position={[0, 0.3, 0]}><boxGeometry args={[1, 0.6, 0.9]} /><meshStandardMaterial color="#f6ecd6" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.74, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.15, 1, 0.95]}><coneGeometry args={[0.5, 0.28, 4]} /><meshStandardMaterial color="#b83f32" roughness={0.85} flatShading /></mesh>
        <mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.03, 0.04, 0.18, 5]} /><meshStandardMaterial color="#d9b45a" metalness={0.5} roughness={0.4} /></mesh>
        <mesh position={[0, 0.38, 0.46]}><boxGeometry args={[0.28, 0.34, 0.02]} /><meshStandardMaterial color="#5a4032" /></mesh>
      </group>
      <GlowingHalo position={[0, 8.75, 0]} />
      <ShimmerLight position={[0, 7.4, 0]} color="#ffdf8a" base={1.15} />
    </group>;
    case 'fushimi-torii': return <group>
      {Array.from({ length: 7 }, (_, i) => <Torii key={i} position={[0, 0.58, -2.35 + i * 0.7]} scale={0.78 - i * 0.045} />)}
      {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[0, 0.51 + i * 0.06, 1.5 - i * 0.58]}><boxGeometry args={[1.2 - i * 0.1, 0.1, 0.48]} /><meshStandardMaterial color="#a69a82" roughness={1} /></mesh>)}
      {[-1, 1].map((side) => <group key={side} position={[side * 1.75, 0.58, 1.55]}><mesh position={[0, 0.25, 0]}><icosahedronGeometry args={[0.34, 0]} /><meshStandardMaterial color="#f4eee5" flatShading /></mesh><mesh position={[0, 0.53, 0]}><coneGeometry args={[0.21, 0.35, 5]} /><meshStandardMaterial color="#f6f0e7" /></mesh></group>)}
    </group>;
    case 'itsukushima': return <group>
      <mesh position={[0, 0.7, -0.4]}><cylinderGeometry args={[2.4, 2.4, 0.12, 24]} /><meshStandardMaterial color="#77c9c5" transparent opacity={0.68} roughness={0.22} metalness={0.12} /></mesh>
      <Torii position={[0, 0.58, -0.4]} scale={1.68} />
      <group position={[2.45, 0.58, -1]}><mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.35, 0.55, 1.8, 8]} /><meshStandardMaterial color="#eee7d6" roughness={0.88} /></mesh>{[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.42 + i * 0.48, 0]}><torusGeometry args={[0.4 - i * 0.035, 0.12, 5, 10]} /><meshStandardMaterial color={i % 2 ? '#f5f0e7' : vermilion} /></mesh>)}<mesh position={[0, 1.9, 0]}><coneGeometry args={[0.39, 0.28, 6]} /><meshStandardMaterial color={vermilion} /></mesh></group>
      {[0.9, 1.35].map((r) => <mesh key={r} position={[0, 0.79, -0.4]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.025, 4, 30]} /><meshStandardMaterial color="#d8ffff" transparent opacity={0.7} /></mesh>)}
    </group>;
    case 'himeji-castle': return <group>
      {[0, 1, 2].map((i) => <group key={i} position={[0, 0.58 + i * 0.72, 0]}><mesh position={[0, 0.36, 0]} castShadow><boxGeometry args={[2.45 - i * 0.55, 0.72, 2.1 - i * 0.5]} /><meshStandardMaterial color={i === 0 ? '#eee9dc' : '#fffaf0'} roughness={0.83} flatShading /></mesh><Roof position={[0, 0.91, 0]} width={1.62 - i * 0.32} /><mesh position={[0, 1.16, 0]}><coneGeometry args={[0.1, 0.28, 5]} /><meshStandardMaterial color="#d1a84e" metalness={0.32} roughness={0.5} /></mesh></group>)}
      {[-1, 1].map((side) => <mesh key={side} position={[side * 1.5, 0.82, 0.25]}><boxGeometry args={[0.58, 0.68, 0.72]} /><meshStandardMaterial color="#f7f2e8" roughness={0.9} /></mesh>)}
    </group>;
    case 'furano-flower': return <group>
      {['#9b72b0', '#f3c74f', '#d95b5e', '#88b8d3', '#f3dfaa'].map((color, row) => <group key={color} position={[-1.8 + row * 0.83, 0.63, 0]}><mesh scale={[0.22, 0.07, 2.55]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={color} roughness={1} flatShading /></mesh>{Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 0.14, -1.05 + i * 0.3]}><dodecahedronGeometry args={[0.13, 0]} /><meshStandardMaterial color={color} flatShading /></mesh>)}</group>)}
      <group position={[1.3, 0.58, -1.45]}><mesh position={[0, 0.46, 0]}><boxGeometry args={[1.35, 0.92, 1.1]} /><meshStandardMaterial color="#d9a77b" roughness={0.94} /></mesh><Roof position={[0, 1.12, 0]} width={1.08} color="#674b4b" /></group>
      <Windmill />
    </group>;
    case 'kinkakuji': return <group>
      <mesh position={[1.05, 0.64, 1.15]} scale={[1.15, 0.09, 0.68]}><cylinderGeometry args={[1, 1, 1, 20]} /><meshStandardMaterial color="#64b9be" metalness={0.24} roughness={0.22} transparent opacity={0.78} /></mesh>
      {[0, 1, 2].map((i) => <group key={i} position={[0, 0.61 + i * 0.66, -0.2]}><mesh position={[0, 0.32, 0]}><boxGeometry args={[1.9 - i * 0.42, 0.64, 1.45 - i * 0.34]} /><meshStandardMaterial color="#d9ae42" metalness={0.68} roughness={0.28} flatShading /></mesh><Roof position={[0, 0.67, 0]} width={1.38 - i * 0.28} color="#54433c" /></group>)}
      <mesh position={[0, 2.83, 0]}><coneGeometry args={[0.16, 0.4, 5]} /><meshStandardMaterial color="#f4d16b" emissive="#f0c13e" emissiveIntensity={0.7} metalness={0.6} /></mesh>
      <mesh position={[0.95, 1.35, 1.1]}><sphereGeometry args={[0.1, 6, 5]} /><meshStandardMaterial color="#ffdf75" emissive="#e5b32e" emissiveIntensity={1.4} /></mesh>
    </group>;
    case 'nara-pagoda': return <group>
      {[0, 1, 2, 3, 4].map((i) => <group key={i} position={[0, 0.62 + i * 0.61, 0]}><mesh position={[0, 0.27, 0]}><boxGeometry args={[0.55 - i * 0.055, 0.56, 0.55 - i * 0.055]} /><meshStandardMaterial color="#8c493b" roughness={0.9} flatShading /></mesh><mesh position={[0, 0.56, 0]}><cylinderGeometry args={[1.18 - i * 0.17, 0.84 - i * 0.13, 0.13, 4]} /><meshStandardMaterial color="#3d3433" roughness={0.82} flatShading /></mesh></group>)}
      {[-1, 1].map((side, i) => <Tree key={side} position={[side * 2.15, 0.58, i ? 1.3 : -1.1]} scale={1.12} maple />)}
      {[-1, 1].map((side) => <Tree key={`maple-${side}`} position={[side * 2.15, 0.58, side * 1.15]} scale={0.95} maple />)}
    </group>;
    case 'kawagoe-clock': return <group>
      <mesh position={[0, 1.15, 0]}><boxGeometry args={[1.3, 2.15, 1.1]} /><meshStandardMaterial color="#443632" roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 2.37, 0]}><coneGeometry args={[1.12, 0.62, 4]} /><meshStandardMaterial color="#34343a" roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 2.95, 0]}><coneGeometry args={[0.12, 0.65, 5]} /><meshStandardMaterial color="#51443b" /></mesh>
      <mesh position={[0, 1.25, 0.57]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.1, 16]} /><meshStandardMaterial color="#bc9b5f" metalness={0.5} roughness={0.48} /></mesh>
      {[-1, 1].map((side) => <group key={side} position={[side * 1.3, 0.58, -0.8]}><mesh position={[0, 0.45, 0]}><boxGeometry args={[1.25, 0.9, 1]} /><meshStandardMaterial color="#403837" roughness={1} /></mesh><Roof position={[0, 1.05, 0]} width={0.95} color="#242d35" /></group>)}
    </group>;
    case 'shirakawa-house': return <group>
      {[-1, 0, 1].map((i) => <group key={i} position={[i * 1.65, 0.58, i === 0 ? -0.8 : 0.5]}><mesh position={[0, 0.42, 0]}><boxGeometry args={[1.12, 0.82, 1.1]} /><meshStandardMaterial color="#775c47" roughness={0.98} /></mesh><mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[1.02, 1.55, 4]} /><meshStandardMaterial color="#b8a582" roughness={1} flatShading /></mesh><mesh position={[0, 0.42, 0.57]}><boxGeometry args={[0.25, 0.31, 0.035]} /><meshStandardMaterial color={warm} emissive="#ffbd55" emissiveIntensity={theme === 'night' ? 1.8 : 0.4} /></mesh></group>)}
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[(i % 5 - 2) * 0.82, 2.05 + (i % 3) * 0.12, Math.floor(i / 5) * 1.35 - 0.7]}><icosahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color="#fffdf8" roughness={0.95} /></mesh>)}
    </group>;
    case 'fuji-tv': return <group>
      {/* Fuji TV's distinctive silver frame and spherical Hachitama observatory */}
      {[-1.25, 1.25].flatMap((x) => [-0.62, 0.62].map((z) => <mesh key={`frame-${x}-${z}`} position={[x, 2.28, z]}><boxGeometry args={[0.13, 3.55, 0.13]} /><meshStandardMaterial color="#aeb9bf" metalness={0.62} roughness={0.34} /></mesh>))}
      {[0.68, 1.55, 2.42, 3.29].map((y) => <group key={y}>
        <mesh position={[0, y, -0.62]}><boxGeometry args={[2.7, 0.12, 0.12]} /><meshStandardMaterial color="#c0c8ca" metalness={0.58} roughness={0.36} /></mesh>
        <mesh position={[0, y, 0.62]}><boxGeometry args={[2.7, 0.12, 0.12]} /><meshStandardMaterial color="#c0c8ca" metalness={0.58} roughness={0.36} /></mesh>
        <mesh position={[-1.25, y, 0]}><boxGeometry args={[0.12, 0.12, 1.35]} /><meshStandardMaterial color="#aeb9bf" metalness={0.58} roughness={0.36} /></mesh>
        <mesh position={[1.25, y, 0]}><boxGeometry args={[0.12, 0.12, 1.35]} /><meshStandardMaterial color="#aeb9bf" metalness={0.58} roughness={0.36} /></mesh>
      </group>)}
      {[-1, 1].flatMap((side) => [0, 1, 2].map((level) => <mesh key={`brace-${side}-${level}`} position={[side * 0.62, 1.11 + level * 0.87, 0.69]} rotation={[0, 0, side * (level % 2 ? -0.68 : 0.68)]}><boxGeometry args={[0.1, 1.02, 0.1]} /><meshStandardMaterial color="#96a5aa" metalness={0.62} roughness={0.34} /></mesh>))}
      <mesh position={[0, 4.2, 0]}><cylinderGeometry args={[0.76, 0.76, 0.18, 12]} /><meshStandardMaterial color="#9faeb4" metalness={0.65} roughness={0.32} /></mesh>
      <mesh position={[0, 4.82, 0]}><icosahedronGeometry args={[0.88, 2]} /><meshStandardMaterial color="#d8e0e1" metalness={0.82} roughness={0.2} emissive="#506474" emissiveIntensity={0.16} /></mesh>
      {theme === 'night' && <><pointLight position={[0, 4.82, 0]} color="#9ee8ff" intensity={1.7} distance={9} /><mesh position={[0, 3.3, 0.71]}><sphereGeometry args={[0.1, 6, 5]} /><meshStandardMaterial color="#ff5748" emissive="#ff2d22" emissiveIntensity={2.5} /></mesh><pointLight position={[0, 3.3, 0.71]} color="#ff453a" intensity={0.75} distance={5} /></>}
      <mesh position={[0, 4.82, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.9, 0.035, 5, 32]} /><meshStandardMaterial color="#f8fbf8" metalness={0.8} roughness={0.22} emissive="#b7e7f4" emissiveIntensity={0.45} /></mesh>
      {/* Distant Rainbow Bridge pylon silhouette */}
      <group position={[2.35, 0.58, -1.25]}><mesh position={[0, 1.02, 0]}><boxGeometry args={[0.22, 2.05, 0.22]} /><meshStandardMaterial color="#f4f0e7" roughness={0.52} /></mesh><mesh position={[0, 1.48, 0]}><boxGeometry args={[0.3, 0.42, 0.3]} /><meshStandardMaterial color="#c65045" roughness={0.62} /></mesh><mesh position={[0, 2.13, 0]}><boxGeometry args={[0.85, 0.1, 0.12]} /><meshStandardMaterial color="#e8e5dd" /></mesh></group>
      <mesh position={[2.35, 2.35, -1.25]}><sphereGeometry args={[0.2, 6, 5]} /><meshStandardMaterial color="#77a88d" roughness={0.9} /></mesh>
    </group>;
    case 'snow-corridor': return <group>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 1.75, 1.55, 0]} rotation={[0, 0, side * -0.035]}><boxGeometry args={[1.05, 2.25, 4.3]} /><meshStandardMaterial color="#f2f5f4" roughness={0.98} flatShading /></mesh>)}
      <mesh position={[0, 0.62, 0]}><boxGeometry args={[1.9, 0.12, 4.1]} /><meshStandardMaterial color="#87939b" roughness={0.92} /></mesh>
      <mesh position={[0, 1.05, -2]}><boxGeometry args={[0.15, 1.4, 0.15]} /><meshStandardMaterial color="#555c61" /></mesh>
      <mesh position={[0, 1.84, -2]}><boxGeometry args={[0.85, 0.15, 0.15]} /><meshStandardMaterial color="#555c61" /></mesh>
      <Torii position={[0, 0.62, 2.3]} scale={0.58} />
    </group>;
    case 'arashiyama-bridge': return <group>
      <mesh position={[0, 0.65, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.5, 1.5, 0.1, 20]} /><meshStandardMaterial color="#75c6cf" transparent opacity={0.72} roughness={0.24} /></mesh>
      <mesh position={[0, 1.05, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.32, 0.12, 6, 18, Math.PI]} /><meshStandardMaterial color="#9c5440" roughness={0.88} flatShading /></mesh>
      <mesh position={[0, 1.03, 0]}><boxGeometry args={[2.75, 0.15, 0.5]} /><meshStandardMaterial color="#a35c43" roughness={0.88} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <group key={i} position={[-2.35 + (i % 3) * 2.35, 0.58, -1.65 + Math.floor(i / 3) * 1.65]}><mesh position={[0, 1.08, 0]}><cylinderGeometry args={[0.055, 0.07, 2.15, 5]} /><meshStandardMaterial color="#668b53" roughness={0.92} /></mesh><mesh position={[0, 1.45, 0]}><cylinderGeometry args={[0.27, 0.36, 1.05, 6]} /><meshStandardMaterial color="#6d9d61" flatShading /></mesh></group>)}
    </group>;
    case 'hakone-onsen': return <group>
      <mesh position={[0, 0.72, 0]} scale={[1.45, 0.19, 1.08]}><dodecahedronGeometry args={[1.25, 1]} /><meshStandardMaterial color="#73b8bd" roughness={0.28} metalness={0.12} /></mesh>
      {Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI * 2 / 9; return <mesh key={i} position={[Math.cos(a) * 1.72, 0.69, Math.sin(a) * 1.25]}><dodecahedronGeometry args={[0.35 + (i % 2) * 0.08, 0]} /><meshStandardMaterial color="#817d72" roughness={0.98} flatShading /></mesh>; })}
      <Steam position={[-0.35, 1.35, 0]} /><Steam position={[0.46, 1.42, 0.1]} />
      <group position={[1.85, 0.58, -1.35]} scale={0.66}>
        <mesh position={[0, 0.38, 0]}><boxGeometry args={[1.15, 0.76, 0.9]} /><meshStandardMaterial color="#8a6246" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.86, 0]}><boxGeometry args={[1.4, 0.12, 1.08]} /><meshStandardMaterial color="#3f4a4c" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.44, 0.47]}><boxGeometry args={[0.3, 0.5, 0.03]} /><meshStandardMaterial color="#3f6fa8" roughness={0.9} /></mesh>
        <mesh position={[-0.42, 0.52, 0.47]}><boxGeometry args={[0.16, 0.3, 0.02]} /><meshStandardMaterial color="#f6efe0" emissive="#ffcf7a" emissiveIntensity={0.4} /></mesh>
        <mesh position={[0.42, 0.52, 0.47]}><boxGeometry args={[0.16, 0.3, 0.02]} /><meshStandardMaterial color="#f6efe0" emissive="#ffcf7a" emissiveIntensity={0.4} /></mesh>
      </group>
      <Lantern position={[-2.1, 0.58, -1.2]} night={theme === 'night'} />
    </group>;
    case 'byodoin': return <group>
      <mesh position={[0, 0.63, 0.25]}><boxGeometry args={[1.35, 0.75, 1.1]} /><meshStandardMaterial color="#a84537" roughness={0.88} flatShading /></mesh>
      {[-1, 1].map((side) => <group key={side} position={[side * 1.55, 0.64, 0]}><mesh position={[0, 0.28, 0]}><boxGeometry args={[1.75, 0.48, 0.82]} /><meshStandardMaterial color="#b94e3c" roughness={0.9} /></mesh><Roof position={[0, 0.66, 0]} width={1.35} color="#3c4846" /></group>)}
      <Roof position={[0, 1.35, 0.25]} width={1.16} color="#364542" />
      <mesh position={[0, 1.88, 0.25]}><sphereGeometry args={[0.12, 6, 5]} /><meshStandardMaterial color="#e8bc58" metalness={0.5} /></mesh>
      <ShimmerLight position={[0, 2.2, 0]} color="#ffd76d" base={0.65} />
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-2.1 + i * 0.7, 0.61, 2.05]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.035]}><boxGeometry args={[0.5, 0.035, 0.04]} /><meshStandardMaterial color="#eee7d5" roughness={1} /></mesh>)}
      {[-1, 1].map((side) => <mesh key={side} position={[side * 2.25, 0.74, 1.25]}><icosahedronGeometry args={[0.42, 0]} /><meshStandardMaterial color="#637d62" roughness={1} flatShading /></mesh>)}
    </group>;
    default: return null;
  }
}

function Steam({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) { ref.current.position.y = position[1] + (clock.elapsedTime % 3) * 0.2; ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * 0.7 + position[0]) * 0.12; } });
  return <group ref={ref} position={position}>{[0, 1, 2].map((i) => <mesh key={i} position={[i * 0.16, i * 0.16, 0]} scale={0.25 + i * 0.04}><icosahedronGeometry args={[0.45, 1]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.23 - i * 0.04} roughness={1} depthWrite={false} /></mesh>)}</group>;
}

function TransferGate({ modalOpen, onOpenPortal }: { modalOpen: boolean; onOpenPortal: () => void }) {
  const ring = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (ring.current) ring.current.rotation.y += delta * 0.35; });
  return <group position={[-40, 0.7, 11]} onClick={(e) => { e.stopPropagation(); onOpenPortal(); }}>
    <mesh position={[0, -0.44, 0]}><boxGeometry args={[3.8, 0.45, 2.4]} /><meshStandardMaterial color="#80573c" flatShading /></mesh>
    {[-1.5, 1.5].map((x) => <mesh key={x} position={[x, 0.45, -0.6]}><cylinderGeometry args={[0.12, 0.15, 1.8, 5]} /><meshStandardMaterial color="#9a6448" flatShading /></mesh>)}
    <group ref={ring} position={[0, 2.15, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.85, 0.1, 6, 32]} /><meshStandardMaterial color="#66e3ef" emissive="#24cde4" emissiveIntensity={1.6} /></mesh><mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.3, 0.04, 5, 28]} /><meshStandardMaterial color="#9ceeff" emissive="#43d5ff" emissiveIntensity={2} /></mesh></group>
    <pointLight position={[0, 1.8, 0]} color="#56d8f2" intensity={2.4} distance={12} />
    <Html position={[0, 4.5, 0]} center distanceFactor={22} zIndexRange={[10, 0]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button type="button" className="portal-label portal-trigger" onClick={(e) => { e.stopPropagation(); onOpenPortal(); }}>⚡ 港口 · 群島傳送陣</button>
    </Html>
  </group>;
}

function Windmill() {
  const rotor = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (rotor.current) rotor.current.rotation.z += delta * 0.65; });
  return <group position={[-0.5, 0.5, -0.45]}>
    <mesh position={[0, 0.42, 0]}><coneGeometry args={[0.2, 0.85, 5]} /><meshStandardMaterial color="#eee4d0" /></mesh>
    <group ref={rotor} position={[0, 0.85, 0]}>{[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) =>
      <mesh key={angle} position={[Math.cos(angle) * 0.32, Math.sin(angle) * 0.32, 0]} rotation={[0, 0, angle]}>
        <boxGeometry args={[0.56, 0.09, 0.06]} /><meshStandardMaterial color="#fff3dd" />
      </mesh>)}</group>
  </group>;
}

function Lighthouse({ theme }: { theme: WorldTheme }) {
  const spin = useRef<THREE.Group>(null);
  const night = theme === 'night';
  useFrame((_, delta) => { if (spin.current) spin.current.rotation.y += delta * 0.6; });
  return <group position={[0.5, 0.5, 0]}>
    <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.13, 0.2, 0.68, 6]} /><meshStandardMaterial color="#f3ead8" emissive={night ? '#ffb847' : '#000'} emissiveIntensity={night ? 1.4 : 0} /></mesh>
    <mesh position={[0, 0.72, 0]}><coneGeometry args={[0.2, 0.18, 6]} /><meshStandardMaterial color="#d46d55" /></mesh>
    {night && <pointLight position={[0, 0.7, 0]} color="#ffd46b" intensity={2} distance={5} />}
    <group ref={spin} position={[0, 0.63, 0]}>
      <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.82, 0, 0]}>
        <coneGeometry args={[0.45, 1.7, 7, 1, true]} />
        <meshBasicMaterial color="#ffe28a" transparent opacity={night ? 0.32 : 0.06} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  </group>;
}

function Bunny({ phase, onInteract }: { phase: number; onInteract: () => void }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.45 + phase;
    ref.current.position.x = -0.15 + Math.sin(t) * 0.48;
    ref.current.position.y = 0.55 + Math.abs(Math.sin(t * 2)) * 0.06;
    ref.current.rotation.y = Math.cos(t) > 0 ? 0 : Math.PI;
  });
  return <group ref={ref} scale={0.38} onClick={(event) => { event.stopPropagation(); onInteract(); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.25, 0]}><dodecahedronGeometry args={[0.34, 0]} /><meshStandardMaterial color="#f4eee4" flatShading /></mesh>
    <mesh position={[0.23, 0.51, 0]}><icosahedronGeometry args={[0.22, 0]} /><meshStandardMaterial color="#fff8ee" /></mesh>
    <mesh position={[0.12, 0.8, -0.08]}><capsuleGeometry args={[0.05, 0.32, 3, 4]} /><meshStandardMaterial color="#f5efe4" /></mesh>
    <mesh position={[0.29, 0.78, 0.08]}><capsuleGeometry args={[0.05, 0.28, 3, 4]} /><meshStandardMaterial color="#f5efe4" /></mesh>
  </group>;
}

const NPC_LINES: Record<string, string[]> = {
  'kana-island': ['こんにちは！五十音は「行」より一音ずつ声に出すと覚えやすいよ。', '「は・へ・を」は助詞のときと読み方が変わるから要注意！'],
  'particle-island': ['いらっしゃい！場所の動作なら「で」、到着点なら「に」が基本だよ。', '助詞は文の主役や視点を決める小さな道しるべです。'],
  'reason-island': ['いらっしゃい！「から」は主觀、「ので」は較委婉的理由表達。', '「ゆえに」は書面語；「ばかりに」常帶有後悔的語氣喔。'],
  'keigo-island': ['ようこそ！對方的動作用尊敬語，自己的動作用謙讓語。', '商務場合先確認動作主體，再選擇敬語形式。'],
};

function TownNpc({ position, kind, onSpeak }: { position: [number, number, number]; kind: 'miko' | 'villager'; onSpeak: () => void }) {
  const arm = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (arm.current) arm.current.rotation.z = Math.sin(clock.elapsedTime * 2.8) * 0.5 - 0.35; });
  return <group position={position} onClick={(event) => { event.stopPropagation(); onSpeak(); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.63, 0]}><coneGeometry args={[0.3, 0.8, 5]} /><meshStandardMaterial color={kind === 'miko' ? '#faf4e8' : '#bd5945'} roughness={0.88} flatShading /></mesh>
    <mesh position={[0, 1.18, 0]}><sphereGeometry args={[0.23, 7, 6]} /><meshStandardMaterial color="#f0c7a2" flatShading /></mesh>
    <mesh position={[0, 1.34, -0.03]}><sphereGeometry args={[0.245, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshStandardMaterial color="#292733" flatShading /></mesh>
    <group ref={arm} position={[0.24, 0.93, 0]}><mesh position={[0.18, 0.16, 0]} rotation={[0, 0, -0.4]}><capsuleGeometry args={[0.07, 0.34, 2, 5]} /><meshStandardMaterial color={kind === 'miko' ? '#d64f45' : '#bd5945'} flatShading /></mesh></group>
    <mesh position={[-0.26, 0.82, 0]} rotation={[0, 0, 0.45]}><capsuleGeometry args={[0.07, 0.3, 2, 5]} /><meshStandardMaterial color={kind === 'miko' ? '#d64f45' : '#bd5945'} flatShading /></mesh>
  </group>;
}

function DailyBottle({ position, onOpen, modalOpen }: { position: [number, number, number]; onOpen: () => void; modalOpen: boolean }) {
  const glow = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (glow.current) { glow.current.rotation.y += 0.008; glow.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2) * 0.09; } });
  return <group ref={glow} position={position} onClick={(event) => { event.stopPropagation(); onOpen(); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI]}><cylinderGeometry args={[0.16, 0.23, 0.55, 7]} /><meshStandardMaterial color="#4cb6c5" roughness={0.34} metalness={0.16} emissive="#23a9bc" emissiveIntensity={0.55} /></mesh>
    <mesh position={[0, 0.68, 0]}><cylinderGeometry args={[0.09, 0.09, 0.17, 6]} /><meshStandardMaterial color="#c58d49" roughness={0.7} /></mesh>
    <mesh position={[0, 0.03, 0]}><torusGeometry args={[0.45, 0.045, 5, 20]} /><meshStandardMaterial color="#ffe27a" emissive="#ffcf42" emissiveIntensity={1.8} /></mesh>
    <pointLight position={[0, 0.45, 0]} color="#88f4ff" intensity={0.8} distance={3.5} />
    <Html position={[0, 1.05, 0]} center distanceFactor={12} zIndexRange={[10, 0]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}><span className="daily-bottle-label">✨ 今日漂流瓶</span></Html>
  </group>;
}

function MasteryCrown({ y }: { y: number }) {
  return <group position={[0, y, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.95, 0.045, 5, 24]} /><meshStandardMaterial color="#ffd868" emissive="#eab938" emissiveIntensity={1.45} metalness={0.35} roughness={0.34} /></mesh>
    {[-0.45, 0, 0.45].map((x, i) => <mesh key={x} position={[x, 0.22 + (i === 1 ? 0.1 : 0), 0]}><coneGeometry args={[0.17, 0.42, 5]} /><meshStandardMaterial color="#f8ce58" emissive="#d89923" emissiveIntensity={0.65} metalness={0.35} /></mesh>)}
  </group>;
}

function Island({ item, index, onTravel, theme, completion, dailyBottleVisible, onOpenBottle, npcConversation, onNpcSpeak, onPetInteract, visitedSpotIds, onVisitSpot, modalOpen, shop, onOpenShop, mobile = false }: { item: (typeof islands)[number]; index: number; onTravel: (id: string) => void; theme: WorldTheme; completion: number; dailyBottleVisible: boolean; onOpenBottle: () => void; npcConversation: { islandId: string; line: string } | null; onNpcSpeak: (id: string) => void; onPetInteract: () => void; visitedSpotIds: string[]; onVisitSpot: (spot: IslandSpot) => void; modalOpen: boolean; shop?: IslandShop; onOpenShop: (id: string) => void; mobile?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const [x, y, z] = item.position;
  const radius = item.radius ?? 3.5;
  const foundation = item.region === 'foundation';
  const seasonStyle = SEASON_STYLE[item.season];
  const mastered = completion >= 100;
  const dimmed = completion === 0;
  const hasGuide = Object.prototype.hasOwnProperty.call(NPC_LINES, item.id);
  useFrame(({ clock }) => { if (root.current) root.current.position.y = y + Math.sin(clock.elapsedTime * 0.8 + index) * 0.13; });
  const grand = item.id === 'n1-challenge-island';
  return <group ref={root} position={[x, y, z]} scale={[1, 0.94 + (index % 3) * 0.07, 1]}
    onClick={(event) => { event.stopPropagation(); onTravel(item.id); }}
    onPointerOver={(event) => { event.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { setHover(false); document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, -radius * 0.27, 0]} castShadow receiveShadow><coneGeometry args={[radius * 1.12, radius * 0.86, 9, 3]} /><meshStandardMaterial color={item.season === 'winter' ? '#829cac' : item.season === 'autumn' ? '#92745a' : foundation ? '#98744f' : '#6d668c'} flatShading roughness={0.96} /></mesh>
    <mesh position={[0, 0.02, 0]} castShadow receiveShadow><cylinderGeometry args={[radius * 0.91, radius * 1.07, 0.72, 10, 2]} /><meshStandardMaterial color={item.season === 'winter' ? '#a8c1cc' : item.season === 'autumn' ? '#a38354' : foundation ? '#92785d' : '#77718f'} flatShading roughness={0.94} /></mesh>
    <mesh position={[0, 0.43, 0]} castShadow receiveShadow><cylinderGeometry args={[radius, radius, 0.24, 12]} /><meshStandardMaterial color={dimmed ? '#64716f' : seasonStyle.grass} flatShading roughness={0.94} emissive={mastered ? '#b48c32' : '#000000'} emissiveIntensity={mastered ? 0.16 : 0} /></mesh>
    <SeasonalLandscaping season={item.season} radius={radius} spots={item.spots} />
    <IslandPathwork radius={radius} spots={item.spots} />
    {item.spots.map((spot) => <SpotLandmarkMesh key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => onVisitSpot(spot)} />)}
    {[[-radius * 0.78, 0.58, -radius * 0.04], [radius * 0.78, 0.58, -radius * 0.04]].map((position, i) => <Lantern key={`season-lantern-${i}`} position={position as [number, number, number]} night={theme === 'night' || mastered} pointLight={false} />)}
    <Landmark item={item} theme={theme} />
    <SeasonalParticles season={item.season} radius={radius} theme={theme} mobile={mobile} />
    {item.landmarkType === 'nara-pagoda' && <FallingLeaves />}
    {['kana-island', 'reason-island', 'adjective-island', 'onomatopoeia-island'].includes(item.id) && <Bunny phase={index} onInteract={onPetInteract} />}
    {hasGuide && <>
      <TownNpc position={[0, 0.58, radius * 0.5]} kind={['kana-island', 'particle-island', 'keigo-island'].includes(item.id) ? 'miko' : 'villager'} onSpeak={() => onNpcSpeak(item.id)} />
      {npcConversation?.islandId === item.id && <Html position={[0, 2.6, radius * 0.5]} center distanceFactor={13} zIndexRange={[10, 0]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}><span className="npc-speech-bubble">{npcConversation.line}</span></Html>}
    </>}
    {dailyBottleVisible && item.id === 'particle-island' && <DailyBottle position={[radius * 0.16, 0.68, radius * 0.52]} onOpen={onOpenBottle} modalOpen={modalOpen} />}
    {shop && <SouvenirShopBooth shop={shop} radius={radius} theme={theme} modalOpen={modalOpen} onOpen={() => onOpenShop(item.id)} />}
    {completion > 0 && completion < 100 && <group position={[radius * 0.66, 0.58, -radius * 0.12]}><mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.035, 0.045, 1.25, 5]} /><meshStandardMaterial color="#68462d" /></mesh><mesh position={[0.23, 0.96, 0]}><coneGeometry args={[0.27, 0.48, 3]} /><meshStandardMaterial color={seasonStyle.flower} roughness={0.8} flatShading /></mesh></group>}
    {mastered && <><MasteryCrown y={item.id === 'n1-challenge-island' ? 9.3 : 3.65} /><pointLight position={[0, 2.6, 0]} color="#ffda72" intensity={1.5} distance={radius * 1.6} />
      <mesh position={[-0.8, 0.59, -0.48]}><boxGeometry args={[0.28, 0.3, 0.06]} /><meshStandardMaterial color="#ffe59a" emissive="#ffc44d" emissiveIntensity={2.2} /></mesh>
      <mesh position={[0.8, 0.59, -0.48]}><boxGeometry args={[0.28, 0.3, 0.06]} /><meshStandardMaterial color="#ffe59a" emissive="#ffc44d" emissiveIntensity={2.2} /></mesh>
    </>}
    {!mastered && theme === 'night' && <><mesh position={[-0.8, 0.59, -0.48]}><boxGeometry args={[0.26, 0.28, 0.06]} /><meshStandardMaterial color="#b8bdad" emissive="#ffcf68" emissiveIntensity={dimmed ? 0.1 : 1} /></mesh><mesh position={[0.8, 0.59, -0.48]}><boxGeometry args={[0.26, 0.28, 0.06]} /><meshStandardMaterial color="#b8bdad" emissive="#ffcf68" emissiveIntensity={dimmed ? 0.1 : 1} /></mesh></>}
    <Html position={[0, grand ? 12.2 : item.landmarkType === 'fuji-tv' ? 7.2 : 4.2, 0]} center distanceFactor={grand ? 24 : 18} zIndexRange={[10, 0]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button className={`island-float-label ${grand ? 'challenge-island-label' : ''} ${hover ? 'island-float-label-active' : ''}`} onClick={(event) => { event.stopPropagation(); onTravel(item.id); }}>
        <span className="island-label-title">{mastered ? '👑 ' : ''}{grand ? 'N1～N5 綜合試煉神殿' : item.name}<i className={`season-badge season-${item.season}`} title={`${seasonStyle.label}季`}>{seasonStyle.icon}</i></span><small>{item.prefecture} · {item.landmarkName}{completion > 0 ? ` · ${completion}%` : ''}</small>
      </button>
    </Html>
    {hover && <pointLight position={[0, 1.5, 0]} color="#ffe1a1" intensity={1} distance={4} />}
  </group>;
}

function Boat({ index, theme }: { index: number; theme: WorldTheme }) {
  const ref = useRef<THREE.Group>(null);
  const paths = [[0, 0, 142, 132], [0, 0, 158, 150], [0, 0, 128, 140]][index];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.12 + index * 2;
    ref.current.position.set(paths[0] + Math.cos(t) * paths[2], -2.82 + Math.sin(t * 2) * 0.045, paths[1] + Math.sin(t) * paths[3]);
    ref.current.rotation.y = -t;
    ref.current.rotation.z = Math.sin(t * 2) * 0.04;
  });
  return <group ref={ref}>
    <mesh><boxGeometry args={[0.95, 0.18, 0.4]} /><meshStandardMaterial color={index === 1 ? '#b65345' : '#765340'} /></mesh>
    <mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.025, 0.03, 0.95, 5]} /><meshStandardMaterial color="#f4eee2" /></mesh>
    <mesh position={[-0.16, 0.5, 0]}><coneGeometry args={[0.27, 0.62, 3]} /><meshStandardMaterial color="#fff4dc" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.19, 0.36, 0.02]}><coneGeometry args={[0.21, 0.44, 3]} /><meshStandardMaterial color="#df8067" side={THREE.DoubleSide} /></mesh>
    {theme === 'night' && <pointLight intensity={0.2} color="#ffd98a" distance={2} />}
  </group>;
}

function Clouds({ theme }: { theme: WorldTheme }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => refs.current.forEach((group, index) => {
    if (group) {
      group.position.x = ((index * 29 + clock.elapsedTime * 0.24) % 142) - 71;
      group.position.y = 13 + Math.sin(clock.elapsedTime * 0.35 + index) * 0.22;
    }
  }));
  return <>{Array.from({ length: 6 }, (_, index) => <group key={index} ref={(node) => { refs.current[index] = node; }} position={[index * 23 - 58, 13, (index % 2) * 34 - 17]}>
    {[-0.65, 0, 0.65].map((x, part) => <mesh key={part} position={[x, 0.1 * (part % 2), 0]}>
      <dodecahedronGeometry args={[0.62, 0]} /><meshStandardMaterial color={theme === 'night' ? '#aab9d5' : '#fffdf7'} flatShading opacity={theme === 'night' ? 0.65 : 1} transparent />
    </mesh>)}
  </group>)}</>;
}

function TwinkleStars({ mobile = false }: { mobile?: boolean }) {
  const points = useRef<THREE.Points>(null);
  const count = mobile ? 280 : 620;
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.sin(i * 127.1) * 43758.5453;
      const b = Math.sin(i * 311.7 + 1.2) * 24634.6345;
      const u = (a - Math.floor(a)) * 2 - 1;
      const v = (b - Math.floor(b)) * Math.PI * 2;
      const radius = 105 + ((i * 17) % 35);
      const ring = Math.sqrt(1 - u * u);
      positions[i * 3] = Math.cos(v) * ring * radius;
      positions[i * 3 + 1] = Math.abs(u) * radius * 0.9 + 14;
      positions[i * 3 + 2] = Math.sin(v) * ring * radius;
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return result;
  }, [count]);
  useFrame(({ clock }) => { if (points.current) (points.current.material as THREE.PointsMaterial).opacity = 0.66 + (Math.sin(clock.elapsedTime * 1.7) + 1) * 0.14; });
  return <points ref={points} geometry={geometry}><pointsMaterial color="#e8f4ff" size={0.68} sizeAttenuation transparent opacity={0.78} depthWrite={false} /></points>;
}

function CelestialBody({ theme }: { theme: WorldTheme }) {
  if (theme === 'day') return null;
  const isNight = theme === 'night';
  return <group position={[-38, isNight ? 48 : 24, -62]}>
    <mesh><sphereGeometry args={[isNight ? 4.2 : 7, 20, 14]} /><meshBasicMaterial color={isNight ? '#fff3d0' : '#ffb36d'} toneMapped={false} /></mesh>
    <mesh scale={isNight ? 1.22 : 1.28}><sphereGeometry args={[isNight ? 4.2 : 7, 20, 14]} /><meshBasicMaterial color={isNight ? '#d4e5ff' : '#ff9c76'} transparent opacity={0.12} depthWrite={false} toneMapped={false} /></mesh>
    {isNight ? <pointLight color="#dce7ff" intensity={0.8} distance={65} /> : <pointLight color="#ffad70" intensity={2.1} distance={85} />}
  </group>;
}

function Birds() {
  const flocks = useRef<(THREE.Group | null)[]>([]);
  const wings = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    flocks.current.forEach((flock, index) => {
      if (flock) {
        const angle = t * 0.11 + index * 2.1;
        flock.position.set(Math.cos(angle) * (34 + index * 4), 20 + Math.sin(t * 0.45 + index) * 0.75, Math.sin(angle) * (25 + index * 3));
        flock.rotation.y = -angle;
      }
    });
    wings.current.forEach((wing, index) => { if (wing) wing.rotation.z = Math.sin(t * 8 + index) * 0.45; });
  });
  return <>{[0, 1, 2].map((i) => <group key={i} ref={(node) => { flocks.current[i] = node; }}>
    {[0, 1, 2].map((j) => <group key={j} position={[(j - 1) * 0.55, (j % 2) * 0.12, 0]}>
      <mesh rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.08, 0.34, 4]} /><meshStandardMaterial color="#586771" /></mesh>
      <group ref={(node) => { wings.current[i * 3 + j] = node; }}><mesh position={[0, 0.05, 0]}><boxGeometry args={[0.62, 0.04, 0.12]} /><meshStandardMaterial color="#586771" /></mesh></group>
    </group>)}
  </group>)}</>;
}

function Ocean({ theme, mobile = false }: { theme: WorldTheme; mobile?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const geometry = ref.current?.geometry as THREE.PlaneGeometry | undefined;
    if (!geometry) return;
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      positions.setZ(i, Math.sin(x * 0.2 + clock.elapsedTime * 0.4) * 0.07 + Math.cos(y * 0.24 + clock.elapsedTime * 0.3) * 0.05);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  });
  return <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.2, 0]} receiveShadow>
    <circleGeometry args={[260, mobile ? 48 : 128]} />
    <meshStandardMaterial color={theme === 'night' ? '#1e355a' : theme === 'sunset' ? '#d98c8b' : '#78c8d5'} metalness={theme === 'sunset' ? 0.24 : 0.16} roughness={theme === 'sunset' ? 0.25 : 0.3} />
  </mesh>;
}

function SunsetReflection({ theme }: { theme: WorldTheme }) {
  if (theme !== 'sunset') return null;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8, -3.11, 3]}><planeGeometry args={[8, 45]} /><meshBasicMaterial color="#ffd17a" transparent opacity={0.2} toneMapped={false} depthWrite={false} /></mesh>;
}

function TeleportEffect({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const elapsed = clock.elapsedTime - started.current;
    group.current.visible = elapsed < 0.9;
    const progress = Math.min(1, elapsed / 0.9);
    group.current.scale.setScalar(0.45 + Math.sin(progress * Math.PI) * 1.25);
    group.current.position.y = position[1] + progress * 2.2;
  });
  return <group ref={group} position={position}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.85, 0.075, 6, 24]} /><meshStandardMaterial color="#a5f3ff" emissive="#31c7f3" emissiveIntensity={2.3} /></mesh>
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 5) * 0.85, (i % 3) * 0.12, Math.sin(i * Math.PI / 5) * 0.85]}>
      <icosahedronGeometry args={[0.09, 0]} /><meshStandardMaterial color="#fff1a8" emissive="#f6c85f" emissiveIntensity={1.5} />
    </mesh>)}
  </group>;
}

function SouvenirShopBooth({ shop, radius, theme, modalOpen, onOpen }: { shop: IslandShop; radius: number; theme: WorldTheme; modalOpen: boolean; onOpen: () => void }) {
  const sign = useRef<THREE.Group>(null);
  const night = theme === 'night';
  useFrame(({ clock }) => { if (sign.current) sign.current.position.y = 1.66 + Math.sin(clock.elapsedTime * 1.8) * 0.045; });
  const [bx, bz] = islandShopPosition(radius);
  const shrine = shop.boothStyle === 'shrine';
  const snow = shop.boothStyle === 'snow';
  return <group
    position={[bx, 0.58, bz]}
    onClick={(event) => { event.stopPropagation(); onOpen(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <mesh position={[0, 0.05, 0]} castShadow receiveShadow><boxGeometry args={[1, 0.1, 0.86]} /><meshStandardMaterial color={snow ? '#e6eef3' : '#a98a63'} flatShading roughness={0.95} /></mesh>
    <mesh position={[0, 0.5, -0.34]} castShadow><boxGeometry args={[0.95, 0.9, 0.1]} /><meshStandardMaterial color={snow ? '#f2f7fa' : shrine ? '#f4ead9' : '#d8c19b'} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * 0.44, 0.5, 0.24]} castShadow>
      <cylinderGeometry args={[0.045, 0.05, 0.95, 5]} />
      <meshStandardMaterial color={shrine ? '#b8433a' : snow ? '#7c8a92' : '#8a6440'} flatShading />
    </mesh>)}
    <mesh position={[0, 0.34, 0.22]} castShadow><boxGeometry args={[0.95, 0.16, 0.3]} /><meshStandardMaterial color={shrine ? '#9c4a3d' : snow ? '#b9a888' : '#a87a4c'} flatShading /></mesh>
    {[-0.28, 0, 0.28].map((x, index) => <mesh key={`goods-${index}`} position={[x, 0.46, 0.22]}>
      <boxGeometry args={[0.16, 0.1, 0.14]} />
      <meshStandardMaterial color={['#e8c26a', '#d96f5f', '#7fa9c9'][index]} roughness={0.8} flatShading />
    </mesh>)}
    {shrine && <mesh position={[0, 0.84, 0.33]}><boxGeometry args={[0.9, 0.2, 0.02]} /><meshStandardMaterial color="#2f4a6b" roughness={0.9} /></mesh>}
    {snow && <mesh position={[0, 0.84, 0.33]}><boxGeometry args={[0.9, 0.18, 0.02]} /><meshStandardMaterial color="#7a4a3f" roughness={0.92} /></mesh>}
    <mesh position={[0, 1.08, 0]} castShadow><boxGeometry args={[1.12, 0.1, 0.98]} /><meshStandardMaterial color={snow ? '#f7fbfe' : shrine ? '#38424f' : '#5b4a3a'} flatShading /></mesh>
    <mesh position={[0, 1.18, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.78, 0.32, 4]} /><meshStandardMaterial color={snow ? '#ffffff' : shrine ? '#2b3440' : '#4a3c2f'} flatShading /></mesh>
    {snow && <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.3, 0.36, 0.06, 8]} /><meshStandardMaterial color="#ffffff" roughness={0.98} /></mesh>}
    <mesh position={[0.5, 0.78, 0.3]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color="#ffe0a0" emissive="#ffbe55" emissiveIntensity={night ? 2 : 0.5} /></mesh>
    {night && <pointLight position={[0.5, 0.78, 0.3]} color="#ffc66d" intensity={0.7} distance={3} />}
    <group ref={sign} position={[0, 1.66, 0]}>
      <Html center distanceFactor={11} zIndexRange={[10, 0]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
        <button type="button" className="shop-booth-sign" onClick={(event) => { event.stopPropagation(); onOpen(); }}>
          🏪 特產店<small>{shop.shopName}</small>
        </button>
      </Html>
    </group>
  </group>;
}

function Adventurer({ actor, moving, direction, appearance }: { actor: React.MutableRefObject<THREE.Vector3>; moving: React.MutableRefObject<boolean>; direction: React.MutableRefObject<number>; appearance: CharacterAppearance }) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!root.current) return;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.x += 0.34;
    root.current.position.z += 0.34;
    root.current.position.y += moving.current ? Math.abs(Math.sin(t * 11)) * 0.045 : 0;
    root.current.rotation.y = moving.current ? direction.current : Math.sin(t * 0.35) * 0.14;
  });
  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} />
  </group>;
}

function Sailboat({ index, theme }: { index: number; theme: WorldTheme }) {
  const ref = useRef<THREE.Group>(null);
  const routes = [[0, 0, 168, 152], [0, 0, 148, 166], [0, 0, 176, 144], [0, 0, 136, 158], [0, 0, 186, 172]][index % 5];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.075 + index * 1.9;
    ref.current.position.set(routes[0] + Math.cos(t) * routes[2], -2.86 + Math.sin(t * 2.2) * 0.07, routes[1] + Math.sin(t) * routes[3]);
    ref.current.rotation.y = -t;
    ref.current.rotation.z = Math.sin(t * 2.2) * 0.05;
  });
  return <group ref={ref} scale={1.1}>
    <mesh><boxGeometry args={[1.1, 0.22, 0.44]} /><meshStandardMaterial color="#e9e2d2" roughness={0.8} /></mesh>
    <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.96, 0.12, 0.3]} /><meshStandardMaterial color={index % 2 ? '#b65345' : '#4a6f92'} roughness={0.8} /></mesh>
    <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.03, 0.035, 1.5, 5]} /><meshStandardMaterial color="#f4eee2" /></mesh>
    <mesh position={[0.02, 0.92, 0.26]} rotation={[0, 0, 0.1]}><coneGeometry args={[0.34, 1.1, 3]} /><meshStandardMaterial color="#fffaf0" side={THREE.DoubleSide} flatShading /></mesh>
    <mesh position={[0.02, 0.8, -0.24]} rotation={[0, 0, -0.08]}><coneGeometry args={[0.26, 0.8, 3]} /><meshStandardMaterial color="#f2e6d0" side={THREE.DoubleSide} flatShading /></mesh>
    {theme === 'night' && <pointLight position={[0, 0.5, 0]} color="#ffd98a" intensity={0.25} distance={3} />}
  </group>;
}

function ReefWaves({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const foam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!foam.current) return;
    const p = (clock.elapsedTime * 0.4) % 1;
    foam.current.scale.setScalar(0.6 + p * 1.5);
    foam.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.55 * (1 - p);
    });
  });
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.35, 0]} castShadow><dodecahedronGeometry args={[0.75, 0]} /><meshStandardMaterial color="#6b6a63" roughness={0.98} flatShading /></mesh>
    <mesh position={[0.4, 0.15, 0.25]}><dodecahedronGeometry args={[0.4, 0]} /><meshStandardMaterial color="#57564f" roughness={0.98} flatShading /></mesh>
    <group ref={foam} position={[0, 0.06, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.8, 1.05, 20]} /><meshBasicMaterial color="#f4fbff" transparent opacity={0.5} depthWrite={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[1.1, 1.25, 20]} /><meshBasicMaterial color="#e8f7ff" transparent opacity={0.35} depthWrite={false} /></mesh>
    </group>
  </group>;
}

function IsletLighthouse({ position, scale = 1, theme }: { position: [number, number, number]; scale?: number; theme: WorldTheme }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.9, 0]} castShadow><coneGeometry args={[2.6, 3.6, 7]} /><meshStandardMaterial color="#6b7d74" roughness={0.98} flatShading /></mesh>
    <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.42, 0.62, 2.2, 8]} /><meshStandardMaterial color="#f3ead8" roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 3.75, 0]}><cylinderGeometry args={[0.46, 0.46, 0.55, 8]} /><meshStandardMaterial color="#ffe9a6" emissive="#ffbf52" emissiveIntensity={theme === 'night' ? 2 : 0.7} /></mesh>
    <mesh position={[0, 4.15, 0]}><coneGeometry args={[0.62, 0.5, 8]} /><meshStandardMaterial color="#d46d55" roughness={0.9} flatShading /></mesh>
    {theme === 'night' && <pointLight position={[0, 3.8, 0]} color="#ffd46b" intensity={2.2} distance={20} />}
  </group>;
}

function DistantRidge({ theme }: { theme: WorldTheme }) {
  const ridges: [number, number, number, number][] = [
    [-150, -170, 26, 16], [-60, -210, 34, 22], [40, -200, 30, 18],
    [150, -160, 24, 14], [210, -40, 22, 12], [-210, 60, 20, 11],
  ];
  return <>
    {ridges.map(([x, z, height, radius], i) => <mesh key={`ridge-${i}`} position={[x, -3.2 + height * 0.5, z]}>
      <coneGeometry args={[radius, height, 6]} />
      <meshStandardMaterial color={theme === 'night' ? '#2c3f63' : '#8fb3c4'} roughness={0.98} flatShading />
    </mesh>)}
    <group position={[0, -3.2, -228]}>
      <mesh position={[0, 18, 0]}><coneGeometry args={[58, 40, 9]} /><meshStandardMaterial color={theme === 'night' ? '#31476d' : '#88a9bd'} roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 33.5, 0]}><coneGeometry args={[17, 13, 9]} /><meshStandardMaterial color="#f4f9fc" roughness={0.96} flatShading /></mesh>
    </group>
  </>;
}

export default function WorldScene({ pick, focus, selectedIslandId, theme, autoCruise, onManualControl, onCruiseChange, completionByIsland, dailyBottleVisible, onOpenBottle, onOpenPortal, onOpenShop, visitedSpotIds, onVisitSpot, onNpcMessage, appearance, modalOpen, followTraveler, mobile = false, virtualDirection = null }: {
  pick: (id: string) => void;
  focus: [number, number, number] | null;
  selectedIslandId: string;
  theme: WorldTheme;
  autoCruise: boolean;
  onManualControl: () => void;
  onCruiseChange: (value: boolean) => void;
  completionByIsland: Record<string, number>;
  dailyBottleVisible: boolean;
  onOpenBottle: () => void;
  onOpenPortal: () => void;
  onOpenShop: (islandId: string) => void;
  visitedSpotIds: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  followTraveler: boolean;
  mobile?: boolean;
  virtualDirection?: string | null;
}) {
  const controls = useRef<Controls>(null);
  const destination = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  const cruiseIndex = useRef(0);
  const cruiseElapsed = useRef(0);
  const currentIsland = useRef(islands[0].id);
  const actor = useRef(islandCenter(islands[0].id));
  const moving = useRef(false);
  const direction = useRef(0);
  const keys = useRef(new Set<string>());
  const landmarkStatus = useRef(true);
  const guideStatus = useRef(false);
  const bottleStatus = useRef(false);
  const portalStatus = useRef(false);
  const spotStatus = useRef<Record<string, boolean>>({});
  const shopStatus = useRef(false);
  const [teleport, setTeleport] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [nearLandmark, setNearLandmark] = useState(true);
  const [npcConversation, setNpcConversation] = useState<{ islandId: string; line: string } | null>(null);
  const [locatedIslandId, setLocatedIslandId] = useState(islands[0].id);
  const teleportKey = useRef(0);

  const moveToIsland = useCallback((targetId: string, notify = true) => {
    onCruiseChange(false);
    const island = islandById.get(targetId);
    if (!island) return;
    const center = islandCenter(targetId);
    actor.current.copy(center);
    actor.current.y += 0.12;
    currentIsland.current = targetId;
    setLocatedIslandId(targetId);
    keys.current.clear();
    moving.current = false;
    guideStatus.current = false;
    bottleStatus.current = false;
    setNpcConversation(null);
    onNpcMessage('');
    setTeleport({ key: ++teleportKey.current, position: [center.x, island.position[1] + 0.52, center.z] });
    setNearLandmark(true);
    if (notify) pick(targetId);
  }, [onCruiseChange, onNpcMessage, pick]);

  useEffect(() => {
    if (selectedIslandId && selectedIslandId !== currentIsland.current) moveToIsland(selectedIslandId, false);
  }, [moveToIsland, selectedIslandId]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (modalOpen) return;
      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'INPUT' || targetElement?.tagName === 'TEXTAREA') return;
      if (event.key === 'Enter') {
        if (nearLandmark) { event.preventDefault(); pick(currentIsland.current); }
        return;
      }
      const key = movementKeys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? ({ ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' } as Record<string, string>)[key] : key;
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
  }, [modalOpen, nearLandmark, pick]);

  useEffect(() => { cruiseIndex.current = 0; cruiseElapsed.current = 0; }, [autoCruise]);
  const colors = theme === 'night'
    ? { sky: '#8da4e0', ground: '#2d365c', ambient: 0.25, directional: 0.8 }
    : theme === 'sunset'
      ? { sky: '#ffe0b4', ground: '#a37972', ambient: 0.5, directional: 1.4 }
      : { sky: '#e5faff', ground: '#a4b990', ambient: 0.65, directional: 2.5 };

  useFrame(({ camera, clock }, delta) => {
    const island = islandById.get(currentIsland.current)!;
    const base = islandCenter(currentIsland.current);
    const radius = island.radius ?? 3.5;
    const input = new THREE.Vector2(Number(keys.current.has('d') || virtualDirection === 'd') - Number(keys.current.has('a') || virtualDirection === 'a'), Number(keys.current.has('s') || virtualDirection === 's') - Number(keys.current.has('w') || virtualDirection === 'w'));
    if (input.lengthSq()) {
      input.normalize();
      moving.current = true;
      direction.current = Math.atan2(input.x, input.y);
      const previousX = actor.current.x;
      const previousZ = actor.current.z;
      const nextX = previousX + input.x * delta * 4.2;
      const nextZ = previousZ + input.y * delta * 4.2;
      const targetIsland = islandAt(nextX, nextZ);
      if (targetIsland) {
        if (blockedByProps(targetIsland, nextX, nextZ)) {
          actor.current.x = previousX;
          actor.current.z = previousZ;
        } else {
          actor.current.set(nextX, targetIsland.position[1] + 0.56, nextZ);
        }
        if (targetIsland.id !== currentIsland.current && !blockedByProps(targetIsland, nextX, nextZ)) {
          currentIsland.current = targetIsland.id;
          setLocatedIslandId(targetIsland.id);
          setNpcConversation(null);
          guideStatus.current = false;
          bottleStatus.current = false;
          onCruiseChange(false);
          pick(targetIsland.id);
        }
      } else {
        const route = nearestBridgeRoute(nextX, nextZ, currentIsland.current);
        if (route && route.distance <= 0.76) {
          const perpendicular = new THREE.Vector2(-route.tangent.y, route.tangent.x);
          const lateral = THREE.MathUtils.clamp((nextX - route.point.x) * perpendicular.x + (nextZ - route.point.z) * perpendicular.y, -0.43, 0.43);
          actor.current.set(route.point.x + perpendicular.x * lateral, route.point.y + 0.06, route.point.z + perpendicular.y * lateral);
        } else {
          actor.current.x = previousX;
          actor.current.z = previousZ;
        }
      }
    } else {
      moving.current = false;
      const strollX = base.x + Math.sin(clock.elapsedTime * 0.22) * 0.5;
      const strollZ = base.z + Math.cos(clock.elapsedTime * 0.22) * 0.5;
      const nextX = THREE.MathUtils.damp(actor.current.x, strollX, 0.45, delta);
      const nextZ = THREE.MathUtils.damp(actor.current.z, strollZ, 0.45, delta);
      const strollIsland = islandAt(nextX, nextZ);
      if (strollIsland?.id === currentIsland.current) {
        actor.current.x = nextX;
        actor.current.z = nextZ;
        actor.current.y = strollIsland.position[1] + 0.56;
      } else if (strollIsland) {
        actor.current.x = nextX;
        actor.current.z = nextZ;
        actor.current.y = strollIsland.position[1] + 0.56;
      }
    }
    const landmarkX = base.x;
    const landmarkZ = base.z - radius * 0.3;
    const atLandmark = Math.hypot(actor.current.x - landmarkX, actor.current.z - landmarkZ) < radius * 0.34;
    if (landmarkStatus.current !== atLandmark) {
      landmarkStatus.current = atLandmark;
      setNearLandmark(atLandmark);
    }
    const npcLines = NPC_LINES[currentIsland.current];
    const npcX = base.x + islandNpcPosition(radius)[0];
    const npcZ = base.z + islandNpcPosition(radius)[1];
    const nearGuide = !!npcLines && Math.hypot(actor.current.x - npcX, actor.current.z - npcZ) < 1.85;
    if (nearGuide !== guideStatus.current) {
      guideStatus.current = nearGuide;
      if (nearGuide && npcLines) {
        const line = npcLines[Math.floor(Math.random() * npcLines.length)];
        setNpcConversation({ islandId: currentIsland.current, line });
        onNpcMessage(line);
      } else {
        setNpcConversation(null);
        onNpcMessage('');
      }
    }
    if (dailyBottleVisible && currentIsland.current === 'particle-island') {
      const bottleX = base.x + radius * 0.56;
      const bottleZ = base.z + radius * 0.55;
      const touchingBottle = Math.hypot(actor.current.x - bottleX, actor.current.z - bottleZ) < 1.05;
      if (touchingBottle && !bottleStatus.current) onOpenBottle();
      bottleStatus.current = touchingBottle;
    } else bottleStatus.current = false;
    const islandShop = shopByIslandId[currentIsland.current];
    if (islandShop) {
      const [shopX, shopZ] = islandShopPosition(radius);
      const nearShop = Math.hypot(actor.current.x - (base.x + shopX), actor.current.z - (base.z + shopZ)) < 1.35;
      if (nearShop && !shopStatus.current && !modalOpen) onOpenShop(currentIsland.current);
      shopStatus.current = nearShop;
    } else shopStatus.current = false;
    const nearPortal = Math.hypot(actor.current.x - (-40), actor.current.z - 11) < 3.0;
    if (nearPortal && !portalStatus.current && !modalOpen) onOpenPortal();
    portalStatus.current = nearPortal;
    for (const spot of island.spots) {
      const sx = base.x + spot.offset[0];
      const sz = base.z + spot.offset[1];
      const nearSpot = Math.hypot(actor.current.x - sx, actor.current.z - sz) < 2.7;
      if (nearSpot && !spotStatus.current[spot.id]) onVisitSpot(spot);
      spotStatus.current[spot.id] = nearSpot;
    }
    if (!controls.current) return;
    let destinationIsland = focus;
    if (autoCruise) {
      cruiseElapsed.current += delta;
      if (cruiseElapsed.current > 5.3) {
        cruiseElapsed.current = 0;
        cruiseIndex.current = (cruiseIndex.current + 1) % islands.length;
      }
      destinationIsland = islands[cruiseIndex.current].position;
    }
    if (!destinationIsland && !followTraveler) return;
    if (followTraveler && !autoCruise) {
      destination.current.set(actor.current.x, actor.current.y + 18, actor.current.z + 30);
      target.current.copy(actor.current);
      const alpha = 1 - Math.exp(-delta * 1.8);
      camera.position.lerp(destination.current, alpha);
      controls.current.target.lerp(target.current, alpha);
      controls.current.update();
      return;
    }
    if (!destinationIsland) return;
    const challenge = destinationIsland === islands.find((entry) => entry.id === 'n1-challenge-island')?.position;
    destination.current.set(destinationIsland[0], destinationIsland[1] + (autoCruise ? 26 : challenge ? 30 : 24), destinationIsland[2] + (autoCruise ? 64 : challenge ? 42 : 52));
    target.current.set(...destinationIsland);
    const alpha = 1 - Math.exp(-delta * (autoCruise ? 0.65 : 2.2));
    camera.position.lerp(destination.current, alpha);
    controls.current.target.lerp(target.current, alpha);
    controls.current.update();
  });

  return <>
    <fog attach="fog" args={[theme === 'night' ? '#17213d' : theme === 'sunset' ? '#ed9a9d' : '#d8eef5', 110, 260]} />
    <hemisphereLight args={[colors.sky, colors.ground, 1.7]} />
    <ambientLight intensity={colors.ambient} />
    <directionalLight castShadow position={[-10, 20, 10]} intensity={colors.directional} color={theme === 'sunset' ? '#ffc08b' : '#fff4dc'} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <OrbitControls ref={controls} enableDamping minDistance={10} maxDistance={260} onStart={() => { onCruiseChange(false); onManualControl(); }} />
    <Ocean theme={theme} mobile={mobile} />
    {islandBridges.map(([from, to]) => <IslandBridge key={`${from}-${to}`} from={from} to={to} />)}
    <TransferGate modalOpen={modalOpen} onOpenPortal={onOpenPortal} />
    <Clouds theme={theme} /><Birds />
    {[0, 1, 2].map((index) => <Boat key={index} index={index} theme={theme} />)}
    {[0, 1, 2, 3, 4].map((index) => <Sailboat key={`sail-${index}`} index={index} theme={theme} />)}
    {[[-58, -2.9, -46, 1.1], [64, -2.95, 34, 0.9], [-88, -2.9, 40, 1.3], [36, -2.95, -72, 1.0], [-20, -2.9, 78, 0.85]].map(([x, y, z, s], i) => <ReefWaves key={`reef-${i}`} position={[x, y, z]} scale={s} />)}
    {[[-96, -3.1, 66, 1.2], [88, -3.1, -74, 1.0], [128, -3.1, 24, 1.4], [-134, -3.1, -10, 1.1]].map(([x, y, z, s], i) => <IsletLighthouse key={`islet-${i}`} position={[x, y, z]} scale={s} theme={theme} />)}
    <DistantRidge theme={theme} />
    <CelestialBody theme={theme} />
    {theme === 'night' && <TwinkleStars mobile={mobile} />}
    <SunsetReflection theme={theme} />
    {islands.map((item, index) => <Island key={item.id} item={item} index={index} theme={theme} onTravel={moveToIsland} completion={completionByIsland[item.id] ?? 0} dailyBottleVisible={dailyBottleVisible} onOpenBottle={onOpenBottle} npcConversation={npcConversation} onNpcSpeak={(id) => { const lines = NPC_LINES[id] ?? []; if (!lines.length) return; const line = lines[Math.floor(Math.random() * lines.length)]; setNpcConversation({ islandId: id, line }); onNpcMessage(line); }} onPetInteract={() => { const line = ['わん！今日も一緒にがんばろう！', 'ぴょん！この島の句型カードをチェックしてね。', 'くんくん…今日の勉強、楽しんでいってね！'][Math.floor(Math.random() * 3)]; onNpcMessage(line); }} visitedSpotIds={visitedSpotIds} onVisitSpot={onVisitSpot} modalOpen={modalOpen} shop={shopByIslandId[item.id]} onOpenShop={onOpenShop} mobile={mobile} />)}
    <Adventurer actor={actor} moving={moving} direction={direction} appearance={appearance} />
    {teleport && <TeleportEffect key={teleport.key} position={teleport.position} />}
    <Html fullscreen zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}><div className="world-controls-hint" aria-live="polite">WASD／方向鍵：島間漫遊 · {islandById.get(locatedIslandId)?.name ?? '群島'} · {islandById.get(locatedIslandId)?.landmarkName ?? '探索中'}{nearLandmark && <b> · 按 Enter 或點擊開始學習</b>}</div></Html>
  </>;
}
