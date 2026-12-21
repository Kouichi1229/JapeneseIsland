'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { NIGHT_AMBER } from '../nightLighting';
import type { WorldTheme } from '../WorldScene';
import {
  CANAL_HALF,
  HALF_WIDTH,
  LOWER_OUTER,
  LOWER_Y,
  SLOPE_OUTER,
  TREE_LINE_X,
  UPPER_OUTER,
  WALK_Y,
  WATER_Y,
} from './canalSceneConfig';

type Blob = { x: number; y: number; z: number; s: number; sy?: number; color: string; rot?: number };
type Trunk = { x: number; z: number; h: number; s: number };

function grove(from: number, to: number, count: number, seed: number) {
  return Array.from({ length: count }, (_, index) => {
    const side = index % 2 === 0 ? 1 : -1;
    const t = (index + 0.5) / count;
    return {
      side,
      x: side * (TREE_LINE_X + ((index * 7 + seed) % 4) * 0.7),
      z: from + (to - from) * t,
    };
  });
}

function InstancedBlobs({ blobs, geometry = 'icosa', roughness = 0.86 }: { blobs: Blob[]; geometry?: 'icosa' | 'dodeca'; roughness?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    blobs.forEach((blob, index) => {
      dummy.position.set(blob.x, blob.y, blob.z);
      dummy.rotation.set(0, blob.rot ?? index * 0.7, 0);
      dummy.scale.set(blob.s, blob.s * (blob.sy ?? 1), blob.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, new THREE.Color(blob.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [blobs]);
  if (!blobs.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, blobs.length]} frustumCulled={false}>
    {geometry === 'icosa' ? <icosahedronGeometry args={[1, 0]} /> : <dodecahedronGeometry args={[1, 0]} />}
    <meshStandardMaterial roughness={roughness} flatShading />
  </instancedMesh>;
}

function InstancedTrunks({ trunks }: { trunks: Trunk[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    trunks.forEach((trunk, index) => {
      dummy.position.set(trunk.x, WALK_Y + trunk.h / 2, trunk.z);
      dummy.rotation.set(0, index * 0.9, 0);
      dummy.scale.set(trunk.s, trunk.h, trunk.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [trunks]);
  if (!trunks.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, trunks.length]} frustumCulled={false}>
    <cylinderGeometry args={[0.16, 0.24, 1, 6]} />
    <meshStandardMaterial color="#75543c" roughness={0.94} flatShading />
  </instancedMesh>;
}

export function SpringGrove({ theme }: { theme: WorldTheme }) {
  const data = useMemo(() => {
    const trees = grove(27.5, 51, 16, 3);
    const trunks: Trunk[] = [];
    const blobs: Blob[] = [];
    const flowers: Blob[] = [];
    const palette = ['#f3a9bf', '#f9c6d4', '#eda2b8', '#ffd7e2'];
    trees.forEach((tree, index) => {
      trunks.push({ x: tree.x, z: tree.z, h: 2.2 + (index % 3) * 0.25, s: 0.9 });
      blobs.push({ x: tree.x, y: WALK_Y + 2.5, z: tree.z, s: 1.55, sy: 0.85, color: palette[index % 4] });
      blobs.push({ x: tree.x - tree.side * 0.9, y: WALK_Y + 1.9, z: tree.z + 0.5, s: 1.0, sy: 0.75, color: palette[(index + 1) % 4] });
      blobs.push({ x: tree.x + tree.side * 0.35, y: WALK_Y + 3.2, z: tree.z - 0.35, s: 0.92, color: palette[(index + 2) % 4] });
    });
    for (let index = 0; index < 40; index++) {
      const side = index % 2 === 0 ? 1 : -1;
      flowers.push({
        x: side * (16.9 + ((index * 5) % 4) * 0.28),
        y: WALK_Y + 0.2,
        z: 27 + ((index * 13) % 23),
        s: 0.15,
        sy: 0.7,
        color: index % 3 ? '#f6d34a' : '#fbe38b',
      });
    }
    return { trunks, blobs, flowers };
  }, []);
  return <>
    <InstancedTrunks trunks={data.trunks} />
    <InstancedBlobs blobs={data.blobs} />
    <InstancedBlobs blobs={data.flowers} geometry="dodeca" />
    {theme === 'night' && <pointLight position={[13.9, WALK_Y + 2.4, 38]} color={NIGHT_AMBER} intensity={1.6} distance={16} decay={1.9} />}
  </>;
}

export function SummerGrove({ theme }: { theme: WorldTheme }) {
  const data = useMemo(() => {
    const trees = grove(1, 25, 10, 5);
    const trunks: Trunk[] = [];
    const blobs: Blob[] = [];
    const hydrangeas: Blob[] = [];
    const palette = ['#4f8f4a', '#66a45a', '#7cb46a'];
    trees.forEach((tree, index) => {
      trunks.push({ x: tree.x, z: tree.z, h: 3.1, s: 1.05 });
      blobs.push({ x: tree.x, y: WALK_Y + 2.6, z: tree.z, s: 1.05, sy: 2.0, color: palette[index % 3] });
      blobs.push({ x: tree.x - tree.side * 1.15, y: WALK_Y + 2.1, z: tree.z + 0.4, s: 0.62, sy: 1.9, color: palette[(index + 1) % 3] });
      blobs.push({ x: tree.x + tree.side * 0.6, y: WALK_Y + 2.0, z: tree.z - 0.5, s: 0.55, sy: 1.7, color: palette[(index + 2) % 3] });
    });
    const hydrangeaColors = ['#8f9ede', '#b18bd8', '#e39ac4', '#93c3e8', '#a3d8c6'];
    for (let index = 0; index < 30; index++) {
      const side = index % 2 === 0 ? 1 : -1;
      hydrangeas.push({
        x: side * (16.9 + ((index * 3) % 4) * 0.28),
        y: WALK_Y + 0.34,
        z: 1 + ((index * 11) % 23),
        s: 0.4,
        color: hydrangeaColors[index % hydrangeaColors.length],
      });
    }
    return { trunks, blobs, hydrangeas };
  }, []);
  return <>
    <InstancedTrunks trunks={data.trunks} />
    <InstancedBlobs blobs={data.blobs} />
    <InstancedBlobs blobs={data.hydrangeas} geometry="dodeca" />
    {theme === 'night' && <pointLight position={[-13.9, WALK_Y + 2.2, 10]} color={NIGHT_AMBER} intensity={1.8} distance={20} decay={1.9} />}
  </>;
}

export function AutumnGrove() {
  const data = useMemo(() => {
    const trees = grove(-25, -1, 18, 7);
    const trunks: Trunk[] = [];
    const blobs: Blob[] = [];
    const leaves: Blob[] = [];
    const tufts: Blob[] = [];
    const maple = ['#c8482f', '#d9632f', '#e08a35'];
    const ginkgo = ['#e8c23c', '#f0d35c', '#d9b333'];
    trees.forEach((tree, index) => {
      const palette = index % 2 === 0 ? maple : ginkgo;
      trunks.push({ x: tree.x, z: tree.z, h: 2.3 + (index % 3) * 0.2, s: 0.95 });
      blobs.push({ x: tree.x, y: WALK_Y + 2.5, z: tree.z, s: 1.5, sy: 0.9, color: palette[index % 3] });
      blobs.push({ x: tree.x - tree.side * 0.8, y: WALK_Y + 1.85, z: tree.z + 0.45, s: 1.0, color: palette[(index + 1) % 3] });
      blobs.push({ x: tree.x + tree.side * 0.45, y: WALK_Y + 3.15, z: tree.z - 0.3, s: 0.85, color: palette[(index + 2) % 3] });
    });
    for (let index = 0; index < 26; index++) {
      const side = index % 2 === 0 ? 1 : -1;
      tufts.push({
        x: side * (16.9 + ((index * 5) % 4) * 0.28),
        y: WALK_Y + 0.18,
        z: -25 + ((index * 7) % 22),
        s: 0.2,
        sy: 1.5,
        color: index % 3 ? '#d9b96a' : '#e6cf8c',
      });
    }
    for (let index = 0; index < 18; index++) {
      leaves.push({
        x: ((index * 13) % 60) / 10 - 3,
        y: WATER_Y + 0.03,
        z: -25 + ((index * 17) % 23),
        s: 0.14,
        color: index % 2 ? '#d9602f' : '#e8a33a',
      });
    }
    return { trunks, blobs, tufts, leaves };
  }, []);
  return <>
    <InstancedTrunks trunks={data.trunks} />
    <InstancedBlobs blobs={data.blobs} />
    <InstancedBlobs blobs={data.tufts} geometry="dodeca" />
    <InstancedBlobs blobs={data.leaves} geometry="dodeca" />
  </>;
}

export function WinterGrove() {
  const data = useMemo(() => {
    const trees = grove(-50, -28, 12, 9);
    const trunks: Trunk[] = [];
    const blobs: Blob[] = [];
    const palette = ['#e6f2f6', '#f7fdff', '#cfe4ea'];
    trees.forEach((tree, index) => {
      trunks.push({ x: tree.x, z: tree.z, h: 1.4, s: 0.8 });
      blobs.push({ x: tree.x, y: WALK_Y + 1.9, z: tree.z, s: 0.95, sy: 1.9, color: palette[index % 3] });
      blobs.push({ x: tree.x, y: WALK_Y + 2.7, z: tree.z, s: 0.6, sy: 1.3, color: palette[(index + 1) % 3] });
    });
    return { trunks, blobs };
  }, []);
  return <>
    <InstancedTrunks trunks={data.trunks} />
    <InstancedBlobs blobs={data.blobs} />
    {[1, -1].map((side) => <group key={side}>
      {/* 上層大道積雪 */}
      <mesh position={[side * (SLOPE_OUTER + (UPPER_OUTER - SLOPE_OUTER) / 2), WALK_Y + 0.01, -39]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[UPPER_OUTER - SLOPE_OUTER, 25]} />
        <meshStandardMaterial color="#f2fafe" roughness={0.96} />
      </mesh>
      {/* 島緣草地積雪 */}
      <mesh position={[side * ((UPPER_OUTER + HALF_WIDTH) / 2), WALK_Y + 0.01, -39]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[HALF_WIDTH - UPPER_OUTER, 25]} />
        <meshStandardMaterial color="#f8fdff" roughness={0.96} />
      </mesh>
      {/* 下層親水步道積雪 */}
      <mesh position={[side * (CANAL_HALF + (LOWER_OUTER - CANAL_HALF) / 2), LOWER_Y + 0.01, -39]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[LOWER_OUTER - CANAL_HALF, 25]} />
        <meshStandardMaterial color="#eef8fc" roughness={0.97} />
      </mesh>
      {/* 大道內側的雪堆 */}
      <mesh position={[side * (SLOPE_OUTER + 0.55), WALK_Y + 0.16, -39]} castShadow>
        <boxGeometry args={[1.15, 0.34, 25]} />
        <meshStandardMaterial color="#f4fbff" roughness={0.98} flatShading />
      </mesh>
    </group>)}
  </>;
}
