'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import {
  RIVER_BANK,
  REVETMENT,
  TEA_STREET,
  TEA_STREET_LAMPS,
  TEA_STREET_TREES,
} from '../../../features/world/engine/teaStreetLayout';
import InstancedBoxes, { type BoxInstance } from './teaStreetInstancing';

function StoneRevetment() {
  const cap = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9d978a', roughness: 0.96, flatShading: true }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7f7b6f', roughness: 0.98, flatShading: true }), []);
  const jointMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6c675d', roughness: 1 }), []);
  const joints = useMemo(() => {
    const items: BoxInstance[] = [];
    for (let y = -1.55; y < 0.85; y += 0.48) items.push({ position: [-2.195, y, -7], scale: [0.02, 0.025, 49.9] });
    for (let z = -30; z <= 17; z += 2.4) items.push({ position: [-2.195, -0.42, z], scale: [0.02, 2.6, 0.025] });
    return items;
  }, []);
  return <group>
    <mesh position={[(REVETMENT.innerX + REVETMENT.outerX) / 2, (TEA_STREET.riverY + REVETMENT.topY) / 2, -7]} receiveShadow castShadow>
      <boxGeometry args={[Math.abs(REVETMENT.outerX - REVETMENT.innerX), REVETMENT.topY - TEA_STREET.riverY, 50]} />
      <primitive object={wall} attach="material" />
    </mesh>
    <mesh position={[(REVETMENT.innerX + REVETMENT.outerX) / 2, REVETMENT.topY + 0.03, -7]} receiveShadow>
      <boxGeometry args={[0.7, 0.12, 50]} />
      <primitive object={cap} attach="material" />
    </mesh>
    <InstancedBoxes items={joints} material={jointMaterial} castShadow={false} />
  </group>;
}

function Handrail() {
  const posts = useMemo(() => {
    const items: BoxInstance[] = [];
    for (let z = -29; z <= 16; z += 4.5) items.push({ position: [REVETMENT.railX, 1.26, z], scale: [0.09, 0.62, 0.09] });
    return items;
  }, []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3b2a1d', roughness: 0.88 }), []);
  return <group>
    <InstancedBoxes items={posts} material={wood} />
    {[REVETMENT.railLowY, REVETMENT.railHighY].map((y) => <mesh key={`handrail-${y}`} position={[REVETMENT.railX, y, -7]}>
      <boxGeometry args={[0.08, 0.08, 49.9]} />
      <primitive object={wood} attach="material" />
    </mesh>)}
  </group>;
}

function CastIronLamp({ x, z }: { x: number; z: number }) {
  return <group position={[x, REVETMENT.topY, z]}>
    <mesh position={[0, 0.06, 0]}>
      <boxGeometry args={[0.24, 0.12, 0.24]} />
      <meshStandardMaterial color="#24382d" roughness={0.8} metalness={0.25} />
    </mesh>
    <mesh position={[0, 0.85, 0]}>
      <cylinderGeometry args={[0.045, 0.06, 1.55, 8]} />
      <meshStandardMaterial color="#2f4a3c" roughness={0.72} metalness={0.3} />
    </mesh>
    <mesh position={[0, 1.68, 0]}>
      <cylinderGeometry args={[0.2, 0.24, 0.4, 6]} />
      <meshStandardMaterial color="#ffe1a5" emissive="#ffbf66" emissiveIntensity={1.4} roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.92, 0]}>
      <coneGeometry args={[0.3, 0.2, 6]} />
      <meshStandardMaterial color="#24382d" roughness={0.8} metalness={0.25} />
    </mesh>
    <mesh position={[0, 1.68, 0]}>
      <sphereGeometry args={[0.36, 10, 8]} />
      <meshBasicMaterial color="#ffc46b" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  </group>;
}

function Tree({ tree }: { tree: (typeof TEA_STREET_TREES)[number] }) {
  const maple = tree.species === 'maple';
  const palette = maple ? ['#b95433', '#d07a3f', '#c4452f'] : ['#e8a3b5', '#f0bccb', '#d98ba1'];
  const canopy = useMemo(() => [
    { x: -0.15, y: 2.95, z: 0.1, r: 0.86 },
    { x: 0.38, y: 3.35, z: 0.34, r: 0.68 },
    { x: -0.5, y: 3.5, z: -0.32, r: 0.62 },
    { x: 0.12, y: 3.95, z: -0.1, r: 0.55 },
  ], []);
  return <group position={[tree.x, RIVER_BANK.topY, tree.z]} scale={tree.scale}>
    <mesh position={[0, 1.35, 0]} rotation={[0, 0, -0.14]} castShadow>
      <cylinderGeometry args={[0.11, 0.17, 2.9, 7]} />
      <meshStandardMaterial color="#5a4432" roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0.28, 2.35, 0.12]} rotation={[0, 0, -0.7]}>
      <cylinderGeometry args={[0.05, 0.09, 1.25, 6]} />
      <meshStandardMaterial color="#5a4432" roughness={0.95} flatShading />
    </mesh>
    {canopy.map((blob, index) => <mesh key={`canopy-${index}`} position={[blob.x, blob.y, blob.z]} castShadow>
      <icosahedronGeometry args={[blob.r, 1]} />
      <meshStandardMaterial color={palette[index % palette.length]} roughness={0.92} flatShading />
    </mesh>)}
  </group>;
}

/** 左側護岸（0.95m）、深棕木扶手、每 12m 暗綠鑄鐵路燈與探向街道的楓／櫻。 */
export default function TeaStreetRiverside() {
  const bank = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6d7459', roughness: 1, flatShading: true }), []);
  return <group>
    <StoneRevetment />
    <Handrail />
    {TEA_STREET_LAMPS.map((lamp) => <CastIronLamp key={`lamp-${lamp.z}`} x={lamp.x} z={lamp.z} />)}
    <mesh position={[(RIVER_BANK.minX + RIVER_BANK.maxX) / 2, RIVER_BANK.topY - 0.8, -7]} receiveShadow>
      <boxGeometry args={[Math.abs(RIVER_BANK.maxX - RIVER_BANK.minX), 1.6, 50]} />
      <primitive object={bank} attach="material" />
    </mesh>
    <mesh position={[(RIVER_BANK.minX + RIVER_BANK.maxX) / 2, RIVER_BANK.topY + 0.01, -7]} receiveShadow>
      <boxGeometry args={[Math.abs(RIVER_BANK.maxX - RIVER_BANK.minX), 0.04, 50]} />
      <meshStandardMaterial color="#67724f" roughness={1} />
    </mesh>
    <mesh position={[RIVER_BANK.minX, TEA_STREET.riverY + 0.5, -7]}>
      <boxGeometry args={[0.18, 1.1, 50]} />
      <meshStandardMaterial color="#7b786c" roughness={0.98} />
    </mesh>
    {TEA_STREET_TREES.map((tree) => <Tree key={`tree-${tree.z}`} tree={tree} />)}
  </group>;
}
