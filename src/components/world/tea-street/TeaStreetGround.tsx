'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TEA_STREET } from '../../../features/world/engine/teaStreetLayout';
import InstancedBoxes, { type BoxInstance } from './teaStreetInstancing';

function PavingSlabs() {
  const items = useMemo(() => {
    const slabs: BoxInstance[] = [];
    let row = 0;
    for (let z = TEA_STREET.startZ - 0.5; z > TEA_STREET.endZ + 0.3; z -= 0.82) {
      [-1.5, -0.75, 0, 0.75, 1.5].forEach((baseX, index) => {
        const shifted = row % 2 === 1 && index > 0 && index < 4 ? baseX + 0.375 : baseX;
        slabs.push({ position: [shifted, 0.025, z], scale: [0.7, 0.05, 0.78] });
      });
      row += 1;
    }
    return slabs;
  }, []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d7c4a1', roughness: 0.97 }), []);
  return <InstancedBoxes items={items} material={material} castShadow={false} receiveShadow />;
}

function IronCovers() {
  const items = useMemo(() => {
    const covers: BoxInstance[] = [];
    for (let z = TEA_STREET.startZ - 0.8; z > TEA_STREET.endZ; z -= 1.15) {
      covers.push({ position: [2.03, 0.026, z], scale: [0.28, 0.022, 0.62] });
    }
    return covers;
  }, []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a3e42', roughness: 0.72, metalness: 0.35 }), []);
  return <InstancedBoxes items={items} material={material} castShadow={false} receiveShadow />;
}

function RiverRipples() {
  const count = 48;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => Array.from({ length: count }, (_, index) => ({
    x: -6.5 - (index * 1.37) % 30,
    z: TEA_STREET.startZ - (index * 2.71) % 52,
    phase: (index * 0.37) % 1,
    speed: 0.08 + (index % 5) * 0.025,
  })), []);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    seeds.forEach((seed, index) => {
      dummy.position.set(seed.x, TEA_STREET.riverY + 0.015, seed.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(1.4, 0.06, 1);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(index, dummy.matrix);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [dummy, seeds]);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    seeds.forEach((seed, index) => {
      const drift = (clock.elapsedTime * seed.speed + seed.phase) % 1;
      dummy.position.set(seed.x + drift * 6, TEA_STREET.riverY + 0.015, seed.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(1.4 + Math.sin(drift * Math.PI) * 0.6, 0.06, 1);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(index, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial color="#cfe8ea" transparent opacity={0.32} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
  </instancedMesh>;
}

function ArchedBridge() {
  const posts = useMemo(() => Array.from({ length: 15 }, (_, index) => {
    const angle = (Math.PI * index) / 14;
    return { x: Math.cos(angle) * 4.2 * 2.6, y: TEA_STREET.riverY + Math.sin(angle) * 4.2 * 0.95, z: -35.4 };
  }), []);
  return <group>
    <mesh position={[0, TEA_STREET.riverY, -35.4]} scale={[2.6, 0.95, 1]} castShadow={false}>
      <torusGeometry args={[4.2, 0.46, 6, 48, Math.PI]} />
      <meshStandardMaterial color="#eef0e8" roughness={0.85} emissive="#f4f2e6" emissiveIntensity={0.18} />
    </mesh>
    <mesh position={[0, TEA_STREET.riverY + 0.75, -35.4]} scale={[2.6, 0.95, 1]}>
      <torusGeometry args={[4.2, 0.07, 4, 40, Math.PI]} />
      <meshStandardMaterial color="#fbfbf4" roughness={0.8} />
    </mesh>
    {posts.map((post, index) => <mesh key={`bridge-post-${index}`} position={[post.x, post.y + 0.32, post.z]}>
      <boxGeometry args={[0.08, 0.64, 0.08]} />
      <meshStandardMaterial color="#f6f6ee" roughness={0.82} />
    </mesh>)}
  </group>;
}

type HillSpec = { x: number; z: number; radius: number; height: number; color: string; seed: number };

/**
 * 圓潤低多邊形山形：以多圈環狀頂點收成鈍頂，不用尖錐。
 * 山腳半徑大、山頂保留 20% 平台，flatShading 帶出低多邊形塊面。
 */
function buildRoundedMountain(radius: number, height: number, seed: number): THREE.BufferGeometry {
  const radial = 10;
  const rings = 5;
  const topRatio = 0.2;
  const positions: number[] = [];
  for (let ring = 0; ring <= rings; ring += 1) {
    const t = ring / rings;
    const profile = Math.cos((t * Math.PI) / 2);
    const ringRadius = radius * (topRatio + (1 - topRatio) * profile);
    for (let s = 0; s < radial; s += 1) {
      const angle = (s / radial) * Math.PI * 2;
      const wobble = 1 + Math.sin(angle * 3 + seed) * 0.06 + Math.cos(angle * 2 + seed * 1.7) * 0.04;
      positions.push(Math.cos(angle) * ringRadius * wobble, height * t, Math.sin(angle) * ringRadius * wobble);
    }
  }
  const indices: number[] = [];
  for (let ring = 0; ring < rings; ring += 1) {
    for (let s = 0; s < radial; s += 1) {
      const a = ring * radial + s;
      const b = ring * radial + ((s + 1) % radial);
      const c = (ring + 1) * radial + s;
      const d = (ring + 1) * radial + ((s + 1) % radial);
      indices.push(a, b, c, b, d, c);
    }
  }
  const topStart = rings * radial;
  const center = positions.length / 3;
  positions.push(0, height * 1.01, 0);
  for (let s = 0; s < radial; s += 1) {
    indices.push(topStart + s, topStart + ((s + 1) % radial), center);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function RoundedHill({ hill }: { hill: HillSpec }) {
  const geometry = useMemo(
    () => buildRoundedMountain(hill.radius, hill.height, hill.seed),
    [hill.radius, hill.height, hill.seed],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} position={[hill.x, -2.4, hill.z]}>
    <meshStandardMaterial color={hill.color} roughness={1} flatShading />
  </mesh>;
}

function Mountains() {
  const hills = useMemo<HillSpec[]>(() => [
    { x: -40, z: -82, radius: 32, height: 18, color: '#7e9494', seed: 1.4 },
    { x: -8, z: -96, radius: 40, height: 22, color: '#72898c', seed: 2.7 },
    { x: 26, z: -88, radius: 34, height: 19, color: '#8a9e9b', seed: 4.1 },
    { x: 54, z: -74, radius: 26, height: 14, color: '#98aaa6', seed: 5.6 },
  ], []);
  return <group>{hills.map((hill) => <RoundedHill key={`hill-${hill.x}`} hill={hill} />)}</group>;
}

function FallenLeaves() {
  const leaves = useMemo(() => Array.from({ length: 30 }, (_, index) => ({
    x: -1.75 + ((index * 0.53) % 1.55),
    z: 16 - ((index * 2.37) % 44),
    rotation: (index * 0.73) % Math.PI,
    color: index % 3,
  })), []);
  const warm = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c5794a', roughness: 0.9, side: THREE.DoubleSide }), []);
  const pink = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e6aebc', roughness: 0.9, side: THREE.DoubleSide }), []);
  return <>
    {[warm, pink].map((material, materialIndex) => <group key={`leaf-group-${materialIndex}`}>
      {leaves.filter((leaf) => leaf.color % 2 === materialIndex).map((leaf, index) => <mesh key={`leaf-${materialIndex}-${index}`}
        position={[leaf.x, 0.065, leaf.z]} rotation={[-Math.PI / 2, leaf.rotation, 0]} material={material}>
        <planeGeometry args={[0.12, 0.07]} />
      </mesh>)}
    </group>)}
  </>;
}

/** 暖米色石板、暗灰排水石溝、淺野川水面、白色拱橋與遠山。 */
export default function TeaStreetGround() {
  return <group>
    <mesh position={[-0.07, -0.012, -7]} receiveShadow>
      <boxGeometry args={[3.96, 0.06, 50]} />
      <meshStandardMaterial color="#b5a27e" roughness={1} />
    </mesh>
    <PavingSlabs />
    <mesh position={[-2.03, 0.045, -7]} receiveShadow>
      <boxGeometry args={[0.36, 0.09, 50]} />
      <meshStandardMaterial color="#a9a292" roughness={0.95} />
    </mesh>
    <mesh position={[2.03, 0.02, -7]} receiveShadow>
      <boxGeometry args={[0.28, 0.04, 50]} />
      <meshStandardMaterial color="#4b4f52" roughness={0.96} />
    </mesh>
    <IronCovers />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-40, TEA_STREET.riverY, -7]} receiveShadow>
      <planeGeometry args={[200, 240]} />
      <meshStandardMaterial color="#3c6570" roughness={0.26} metalness={0.14} />
    </mesh>
    <RiverRipples />
    <ArchedBridge />
    <Mountains />
    <FallenLeaves />
  </group>;
}
