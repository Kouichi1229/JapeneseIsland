'use client';

import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { useNightMode } from '../nightLighting';
import { C, type Vec3 } from './palette';
import { DistrictInstancedBatch } from './DistrictInstancedBatch';
import { transformParts } from '../../../features/world/engine/districtParts';
import {
  deerParts,
  flowerFieldParts,
  hillDeckParts,
  kotojiLanternParts,
  pineTreeParts,
  pondParts,
  rockGardenParts,
  sakuraTreeParts,
  stoneLanternParts,
  volcanoRocksParts,
  waterfallParts,
  yukitsuriPineParts,
} from '../../../features/world/engine/districtNatureParts';
import { SteamPuffs } from './props';

export function SakuraTree({ position, scale = 1, color = C.pink, trunk = C.woodDark }: { position: Vec3; scale?: number; color?: string; trunk?: string }) {
  return <DistrictInstancedBatch groups={transformParts(sakuraTreeParts({ color, trunk }), { position, scale })} />;
}

export function PineTree({ position, scale = 1, color = C.greenDark }: { position: Vec3; scale?: number; color?: string }) {
  return <DistrictInstancedBatch groups={transformParts(pineTreeParts({ color }), { position, scale })} />;
}

type BambooStalk = { x: number; z: number; height: number; lean: number };

/** 竹林：24 根竹子壓成 3 個 InstancedMesh，取代上百個獨立 mesh */

export function BambooGrove({ stalks }: { stalks: BambooStalk[] }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const node = useRef<THREE.InstancedMesh>(null);
  const leaf = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const along = (stalk: BambooStalk, t: number) => ({
      x: -Math.sin(stalk.lean) * stalk.height * t,
      y: Math.cos(stalk.lean) * stalk.height * t,
    });
    stalks.forEach((stalk, i) => {
      const mid = along(stalk, 0.5);
      dummy.position.set(stalk.x + mid.x, mid.y, stalk.z);
      dummy.rotation.set(0, 0, stalk.lean);
      dummy.scale.set(1, stalk.height, 1);
      dummy.updateMatrix();
      trunk.current?.setMatrixAt(i, dummy.matrix);
      [0.35, 0.6, 0.85].forEach((t, j) => {
        const point = along(stalk, t);
        dummy.position.set(stalk.x + point.x, point.y, stalk.z);
        dummy.rotation.set(0, 0, stalk.lean);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        node.current?.setMatrixAt(i * 3 + j, dummy.matrix);
        dummy.rotation.set(0, j * 2.1, 0.6 + stalk.lean);
        dummy.scale.set(1, 0.4, 0.5);
        dummy.updateMatrix();
        leaf.current?.setMatrixAt(i * 3 + j, dummy.matrix);
      });
    });
    for (const mesh of [trunk.current, node.current, leaf.current]) {
      if (mesh) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
    }
  }, [stalks]);
  const total = stalks.length;
  return <>
    <instancedMesh ref={trunk} args={[undefined, undefined, total]} frustumCulled={false}>
      <cylinderGeometry args={[0.045, 0.055, 1, 5]} /><meshStandardMaterial color={C.bamboo} roughness={0.9} flatShading />
    </instancedMesh>
    <instancedMesh ref={node} args={[undefined, undefined, total * 3]} frustumCulled={false}>
      <cylinderGeometry args={[0.062, 0.062, 0.04, 6]} /><meshStandardMaterial color={C.greenDark} />
    </instancedMesh>
    <instancedMesh ref={leaf} args={[undefined, undefined, total * 3]} frustumCulled={false}>
      <coneGeometry args={[0.16, 0.5, 4]} /><meshStandardMaterial color={C.bamboo} roughness={0.9} flatShading />
    </instancedMesh>
  </>;
}

export function StoneLantern({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={transformParts(stoneLanternParts({ night }), { position, scale })} />;
}

/** 兼六園徽軫燈籠：兩腳石燈籠，形似琴柱「徽軫」。 */

export function KotojiLantern({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={transformParts(kotojiLanternParts({ night }), { position, rotation: [0, rotation, 0], scale })} />;
}

/** 兼六園唐崎松雪吊：翠綠松樹上的放射狀木柱與金色草繩圓錐。 */

export function YukitsuriPine({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={transformParts(yukitsuriPineParts({ night }), { position, scale })} />;
}

export function Pond({ position = [0, 0, 0], radius = 1.2, color = C.water }: { position?: Vec3; radius?: number; color?: string }) {
  return <DistrictInstancedBatch groups={transformParts(pondParts({ radius, color }), { position })} />;
}

export function RockGarden({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <DistrictInstancedBatch groups={transformParts(rockGardenParts(), { position, rotation: [0, rotation, 0] })} />;
}

/** 薰衣草／花田：25 朵花壓成 1 個 InstancedMesh（逐實例顏色） */

export function FlowerField({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <DistrictInstancedBatch groups={transformParts(flowerFieldParts(), { position, rotation: [0, rotation, 0] })} />;
}

export function Deer({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  return <DistrictInstancedBatch groups={transformParts(deerParts(), { position, rotation: [0, rotation, 0], scale })} />;
}

export function VolcanoRocks({ position = [0, 0, 0] }: { position?: Vec3 }) {
  return <group position={position}>
    <DistrictInstancedBatch groups={volcanoRocksParts()} />
    <SteamPuffs position={[0, 0.3, -0.05]} scale={1.4} />
  </group>;
}

export function Waterfall({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <DistrictInstancedBatch groups={waterfallParts()} />
    <SteamPuffs position={[0, 0.2, 0.1]} scale={1} />
  </group>;
}

export function HillDeck({ position = [0, 0, 0], height = 1.1, body = C.greenDark }: { position?: Vec3; height?: number; body?: string }) {
  return <DistrictInstancedBatch groups={transformParts(hillDeckParts({ height, body }), { position })} />;
}
