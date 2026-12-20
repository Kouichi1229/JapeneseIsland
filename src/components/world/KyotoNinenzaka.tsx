'use client';

import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { Html } from '@react-three/drei';
import { GameIcon } from '../ui/GameIcons';
import { SPOT_LANDMARK_CLASS, WORLD_FLOAT_LABEL_CLASS, clampLabelPosition } from './WorldFloatLabel';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Island, IslandSpot } from '../../types';
import type { WorldTheme } from './WorldScene';
import { NIGHT_AMBER } from './nightLighting';
import {
  KYOTO_BUILDING_FRONT_X,
  KYOTO_CHERRY_TREES,
  KYOTO_FOUNDATION_BOTTOM_Y,
  KYOTO_MACHIYA,
  KYOTO_SHRINE_POSITION,
  KYOTO_STONE_LANTERNS,
  KYOTO_STREET_HALF_WIDTH,
  KYOTO_STREET_LAMPS,
  KYOTO_TERRAIN_SEGMENTS,
  getKyotoSlopeHeight,
  kyotoMachiyaX,
  type KyotoMachiya,
  type KyotoMachiyaPalette,
} from './islandLayout';

/** 所有材質皆為模組層級共用，10 棟町家與整條坡道不重複建立 GPU 材質。 */
const M = {
  stone: new THREE.MeshStandardMaterial({ color: '#8f897c', roughness: 1, flatShading: true }),
  stoneDark: new THREE.MeshStandardMaterial({ color: '#6f6a5e', roughness: 1, flatShading: true }),
  stoneLight: new THREE.MeshStandardMaterial({ color: '#b3ac9b', roughness: 0.98, flatShading: true }),
  street: new THREE.MeshStandardMaterial({ color: '#9e9788', roughness: 0.98, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: '#6a472f', roughness: 0.92, flatShading: true }),
  woodDark: new THREE.MeshStandardMaterial({ color: '#3d2a21', roughness: 0.94, flatShading: true }),
  woodLight: new THREE.MeshStandardMaterial({ color: '#9a7148', roughness: 0.9, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: '#e2d7c0', roughness: 0.96, flatShading: true }),
  cream: new THREE.MeshStandardMaterial({ color: '#ede3cf', roughness: 0.94, flatShading: true }),
  tile: new THREE.MeshStandardMaterial({ color: '#3f4852', roughness: 0.9, flatShading: true }),
  tileDark: new THREE.MeshStandardMaterial({ color: '#2b323a', roughness: 0.9, flatShading: true }),
  lattice: new THREE.MeshStandardMaterial({ color: '#2a1e18', roughness: 0.94, flatShading: true }),
  door: new THREE.MeshStandardMaterial({ color: '#211813', roughness: 0.96, flatShading: true }),
  gold: new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.42, metalness: 0.42, flatShading: true }),
  metal: new THREE.MeshStandardMaterial({ color: '#2e2a26', roughness: 0.62, metalness: 0.35, flatShading: true }),
  vermilion: new THREE.MeshStandardMaterial({ color: '#b83f32', roughness: 0.82, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: '#5b4033', roughness: 0.96, flatShading: true }),
  blossom: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, flatShading: true }),
} as const;

const NOREN_MATERIALS: Record<KyotoMachiyaPalette, THREE.MeshStandardMaterial> = {
  red: new THREE.MeshStandardMaterial({ color: '#b3453a', roughness: 0.92, flatShading: true }),
  indigo: new THREE.MeshStandardMaterial({ color: '#2e4a6a', roughness: 0.92, flatShading: true }),
  cream: new THREE.MeshStandardMaterial({ color: '#e7dcc4', roughness: 0.94, flatShading: true }),
  dark: new THREE.MeshStandardMaterial({ color: '#5a3a2e', roughness: 0.94, flatShading: true }),
};

const WAGASA_MATERIALS = [
  new THREE.MeshStandardMaterial({ color: '#c94f4f', roughness: 0.86, flatShading: true }),
  new THREE.MeshStandardMaterial({ color: '#e58aa0', roughness: 0.86, flatShading: true }),
  new THREE.MeshStandardMaterial({ color: '#4b5f8a', roughness: 0.86, flatShading: true }),
];

const LANTERN_MATERIALS: Record<WorldTheme, THREE.MeshStandardMaterial> = {
  day: new THREE.MeshStandardMaterial({ color: '#f4e3bd', emissive: '#ffb74d', emissiveIntensity: 0.16, roughness: 0.86, flatShading: true }),
  sunset: new THREE.MeshStandardMaterial({ color: '#ffe0a8', emissive: '#ff9f43', emissiveIntensity: 0.8, roughness: 0.8, flatShading: true }),
  night: new THREE.MeshStandardMaterial({ color: '#ffe9c4', emissive: '#ffb74d', emissiveIntensity: 2.0, roughness: 0.72, flatShading: true }),
};

const WINDOW_MATERIALS: Record<WorldTheme, THREE.MeshStandardMaterial> = {
  day: new THREE.MeshStandardMaterial({ color: '#3a3730', roughness: 0.66, flatShading: true }),
  sunset: new THREE.MeshStandardMaterial({ color: '#6a4b35', emissive: '#ff9f43', emissiveIntensity: 0.4, roughness: 0.7, flatShading: true }),
  night: new THREE.MeshStandardMaterial({ color: '#ffe6b4', emissive: '#ffb74d', emissiveIntensity: 1.7, roughness: 0.68, flatShading: true }),
};

const LAMP_GLASS_MATERIALS: Record<WorldTheme, THREE.MeshStandardMaterial> = {
  day: new THREE.MeshStandardMaterial({ color: '#f3e3bf', emissive: '#ffcc80', emissiveIntensity: 0.22, roughness: 0.7, flatShading: true }),
  sunset: new THREE.MeshStandardMaterial({ color: '#ffe0a8', emissive: '#ffab40', emissiveIntensity: 1.0, roughness: 0.64, flatShading: true }),
  night: new THREE.MeshStandardMaterial({ color: '#fff0cf', emissive: '#ffb74d', emissiveIntensity: 2.4, roughness: 0.6, flatShading: true }),
};

const HALO_MATERIALS: Record<WorldTheme, THREE.MeshBasicMaterial> = {
  day: new THREE.MeshBasicMaterial({ color: '#ffd18a', transparent: true, opacity: 0.03, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  sunset: new THREE.MeshBasicMaterial({ color: '#ffd18a', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  night: new THREE.MeshBasicMaterial({ color: '#ffd18a', transparent: true, opacity: 0.24, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
};

const BLOSSOM_COLORS = ['#f8c6d5', '#f3aec2', '#e991ab', '#fbd8e2', '#f0a2b8'];

const BRANCH_SPECS: { rotation: [number, number, number]; length: number }[] = [
  { rotation: [0.72, 0.2, 0.55], length: 1.35 },
  { rotation: [0.66, 2.1, -0.5], length: 1.22 },
  { rotation: [0.82, 4.2, 0.42], length: 1.28 },
  { rotation: [0.58, 1.1, -0.68], length: 1.12 },
  { rotation: [0.76, 3.2, 0.62], length: 1.18 },
  { rotation: [0.7, 5.1, -0.38], length: 1.3 },
];

type Xform = {
  position: [number, number, number];
  scale?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
};

function useInstances(ref: RefObject<THREE.InstancedMesh>, items: Xform[]) {
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    items.forEach((item, index) => {
      dummy.position.set(item.position[0], item.position[1], item.position[2]);
      const rotation = item.rotation ?? [0, 0, 0];
      dummy.rotation.set(rotation[0], rotation[1], rotation[2]);
      const scale = item.scale ?? [1, 1, 1];
      dummy.scale.set(scale[0], scale[1], scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      if (item.color) {
        color.set(item.color);
        mesh.setColorAt(index, color);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items, ref]);
}

function InstancedBoxes({
  items,
  material,
  onClick,
  castShadow = true,
  receiveShadow = true,
}: {
  items: Xform[];
  material: THREE.Material;
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useInstances(ref, items);
  if (!items.length) return null;
  return <instancedMesh
    ref={ref}
    args={[undefined, undefined, items.length]}
    material={material}
    castShadow={castShadow}
    receiveShadow={receiveShadow}
    frustumCulled={false}
    onClick={onClick}
  >
    <boxGeometry args={[1, 1, 1]} />
  </instancedMesh>;
}

function InstancedSpheres({ items, material, castShadow = true }: { items: Xform[]; material: THREE.Material; castShadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useInstances(ref, items);
  if (!items.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, items.length]} material={material} castShadow={castShadow} frustumCulled={false}>
    <icosahedronGeometry args={[1, 0]} />
  </instancedMesh>;
}

function KyotoTerrain({ radius, onWalkTo }: { radius: number; onWalkTo: (x: number, z: number) => void }) {
  const { bodies, slabs, streets, curbs } = useMemo(() => {
    const bodyItems: Xform[] = [];
    const slabItems: Xform[] = [];
    const streetItems: Xform[] = [];
    const curbItems: Xform[] = [];
    for (const segment of KYOTO_TERRAIN_SEGMENTS) {
      const depth = segment.zStart - segment.zEnd;
      const z = (segment.zStart + segment.zEnd) / 2;
      // 地形寬度跟著浮空島圓形邊緣縮放，坡道側面不會露出沒有支撐的空隙。
      const halfWidth = Math.sqrt(Math.max(0.36, radius * radius - z * z)) * 0.99;
      const height = segment.topY - KYOTO_FOUNDATION_BOTTOM_Y;
      bodyItems.push({
        position: [0, (segment.topY + KYOTO_FOUNDATION_BOTTOM_Y) / 2, z],
        scale: [halfWidth * 2, height, depth],
      });
      slabItems.push({
        position: [0, segment.topY + 0.012, z],
        scale: [halfWidth * 2, 0.024, depth],
      });
      streetItems.push({
        position: [0, segment.topY + 0.03, z],
        scale: [Math.min(halfWidth * 2, KYOTO_STREET_HALF_WIDTH * 2), 0.03, depth],
      });
      for (const side of [-1, 1]) {
        curbItems.push({
          position: [side * (KYOTO_STREET_HALF_WIDTH + 0.08), segment.topY + 0.075, z],
          scale: [0.16, 0.14, depth],
        });
      }
    }
    return { bodies: bodyItems, slabs: slabItems, streets: streetItems, curbs: curbItems };
  }, [radius]);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onWalkTo(event.point.x, event.point.z);
  };

  return <>
    <InstancedBoxes items={bodies} material={M.stoneDark} onClick={handleClick} />
    <InstancedBoxes items={slabs} material={M.stone} onClick={handleClick} />
    <InstancedBoxes items={streets} material={M.street} onClick={handleClick} />
    <InstancedBoxes items={curbs} material={M.stoneLight} castShadow={false} receiveShadow={false} />
  </>;
}

function Machiya({
  machiya,
  theme,
  scale,
  onWalkTo,
}: {
  machiya: KyotoMachiya;
  theme: WorldTheme;
  scale: number;
  onWalkTo: (x: number, z: number) => void;
}) {
  const x = kyotoMachiyaX(machiya);
  // 建築坐在較高的一階上，較低處由石垣向下延伸到 -1.0，任何角度都不會懸空。
  const baseY = Math.max(
    getKyotoSlopeHeight(0, machiya.z - machiya.width / 2),
    getKyotoSlopeHeight(0, machiya.z + machiya.width / 2),
  );
  const rotation = machiya.side === -1 ? Math.PI / 2 : -Math.PI / 2;
  const floorHeights = machiya.floors === 3 ? [1.12, 0.98, 0.86] : [1.12, 0.98];
  const bodyHeight = floorHeights.reduce((total, value) => total + value, 0);
  const baseTop = baseY + 0.15;
  const roofBase = baseTop + bodyHeight;
  const frontZ = machiya.depth / 2;
  const bodyMaterial = machiya.palette === 'cream' ? M.plaster : M.woodDark;
  const upperMaterial = machiya.palette === 'dark' ? M.wood : M.plaster;
  const norenMaterial = NOREN_MATERIALS[machiya.palette];
  const windowMaterial = WINDOW_MATERIALS[theme];
  const lanternMaterial = LANTERN_MATERIALS[theme];
  const foundationTop = baseY + 0.12;
  const foundationHeight = foundationTop - KYOTO_FOUNDATION_BOTTOM_Y;
  const slatScale = machiya.width / 3;

  return <group
    position={[x, 0, machiya.z]}
    rotation={[0, rotation, 0]}
    onClick={(event) => {
      event.stopPropagation();
      onWalkTo(machiya.side * (KYOTO_BUILDING_FRONT_X - 0.35) * scale, machiya.z * scale);
    }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    {/* 石垣地基：底部固定 -1.0，向上接到建築地板 */}
    <mesh position={[0, (foundationTop + KYOTO_FOUNDATION_BOTTOM_Y) / 2, 0]} material={M.stoneDark} castShadow receiveShadow>
      <boxGeometry args={[machiya.width + 0.3, foundationHeight, machiya.depth + 0.3]} />
    </mesh>
    <mesh position={[0, foundationTop, 0]} material={M.stone} receiveShadow>
      <boxGeometry args={[machiya.width + 0.2, 0.06, machiya.depth + 0.2]} />
    </mesh>
    {[0.28, 0.62].map((ratio) => <mesh key={`foundation-line-${ratio}`} position={[0, baseY - 0.28 - ratio * 0.34, frontZ + 0.17]} material={M.stoneLight}>
      <boxGeometry args={[machiya.width + 0.22, 0.035, 0.02]} />
    </mesh>)}
    <mesh position={[0, baseY + 0.18, frontZ + 0.3]} material={M.stoneLight} receiveShadow>
      <boxGeometry args={[1.25, 0.12, 0.42]} />
    </mesh>

    {/* 一樓木格柵、二樓（必要時三樓）灰泥牆與瓦屋簷 */}
    <mesh position={[0, baseTop + floorHeights[0] / 2, 0]} material={bodyMaterial} castShadow receiveShadow>
      <boxGeometry args={[machiya.width, floorHeights[0], machiya.depth]} />
    </mesh>
    <mesh position={[0, baseTop + floorHeights[0] + floorHeights[1] / 2, 0]} material={upperMaterial} castShadow receiveShadow>
      <boxGeometry args={[machiya.width * 0.99, floorHeights[1], machiya.depth * 0.97]} />
    </mesh>
    {floorHeights[2] !== undefined && <mesh position={[0, baseTop + floorHeights[0] + floorHeights[1] + floorHeights[2] / 2, 0]} material={bodyMaterial} castShadow receiveShadow>
      <boxGeometry args={[machiya.width * 0.94, floorHeights[2], machiya.depth * 0.92]} />
    </mesh>}

    {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => <mesh key={`corner-${sx}-${sz}`} position={[sx * machiya.width / 2, baseTop + bodyHeight / 2, sz * machiya.depth / 2]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.08, bodyHeight, 0.08]} />
    </mesh>)}
    {[-1, 1].map((side) => <group key={`side-detail-${side}`}>
      <mesh position={[side * (machiya.width / 2 + 0.012), baseTop + floorHeights[0], 0]} material={M.woodDark}><boxGeometry args={[0.05, 0.1, machiya.depth * 0.92]} /></mesh>
      <mesh position={[side * (machiya.width / 2 + 0.012), baseTop + floorHeights[0] + floorHeights[1] * 0.5, 0]} material={M.woodDark}><boxGeometry args={[0.05, 0.08, machiya.depth * 0.9]} /></mesh>
      <mesh position={[side * (machiya.width / 2 + 0.02), baseTop + floorHeights[0] * 0.62, 0]} material={M.lattice}><boxGeometry args={[0.03, floorHeights[0] * 0.42, machiya.depth * 0.42]} /></mesh>
      <mesh position={[side * (machiya.width / 2 + 0.04), baseTop + floorHeights[0] * 0.62, 0]} material={windowMaterial}><boxGeometry args={[0.02, floorHeights[0] * 0.34, machiya.depth * 0.34]} /></mesh>
    </group>)}

    <mesh position={[0, baseTop + floorHeights[0] + 0.06, frontZ + 0.16]} rotation={[0.36, 0, 0]} material={M.tile} castShadow>
      <boxGeometry args={[machiya.width + 0.35, 0.07, 0.62]} />
    </mesh>
    <mesh position={[0, roofBase + 0.24, machiya.depth * 0.25 + 0.12]} rotation={[0.34, 0, 0]} material={M.tile} castShadow>
      <boxGeometry args={[machiya.width + 0.7, 0.08, machiya.depth * 0.58 + 0.4]} />
    </mesh>
    <mesh position={[0, roofBase + 0.24, -(machiya.depth * 0.25 + 0.12)]} rotation={[-0.34, 0, 0]} material={M.tile} castShadow>
      <boxGeometry args={[machiya.width + 0.7, 0.08, machiya.depth * 0.58 + 0.4]} />
    </mesh>
    <mesh position={[0, roofBase + 0.44, 0]} material={M.tileDark} castShadow>
      <boxGeometry args={[machiya.width + 0.78, 0.1, 0.16]} />
    </mesh>
    <mesh position={[0, roofBase + 0.06, frontZ + 0.26]} material={M.tileDark}>
      <boxGeometry args={[machiya.width + 0.7, 0.08, 0.42]} />
    </mesh>

    <mesh position={[0, baseTop + 0.58, frontZ + 0.015]} material={M.door}>
      <boxGeometry args={[0.9, 1.02, 0.04]} />
    </mesh>
    {[-1.18, -0.86, -0.54, 0.54, 0.86, 1.18].map((offset) => <mesh key={`lattice-${offset}`} position={[offset * slatScale, baseTop + 0.62, frontZ + 0.04]} material={M.lattice}>
      <boxGeometry args={[0.055, 0.94, 0.04]} />
    </mesh>)}
    <mesh position={[0, baseTop + 0.16, frontZ + 0.05]} material={M.lattice}>
      <boxGeometry args={[machiya.width * 0.94, 0.07, 0.05]} />
    </mesh>
    <mesh position={[0, baseTop + 1.06, frontZ + 0.05]} material={M.lattice}>
      <boxGeometry args={[machiya.width * 0.94, 0.07, 0.05]} />
    </mesh>

    {[-1, 1].map((side) => <group key={`window-${side}`} position={[side * machiya.width * 0.22, baseTop + floorHeights[0] + floorHeights[1] * 0.5, frontZ + 0.02]}>
      <mesh material={M.lattice}><boxGeometry args={[machiya.width * 0.28 + 0.06, floorHeights[1] * 0.46 + 0.06, 0.03]} /></mesh>
      <mesh position={[0, 0, 0.025]} material={windowMaterial}><boxGeometry args={[machiya.width * 0.28, floorHeights[1] * 0.46, 0.02]} /></mesh>
      {[-0.33, 0, 0.33].map((ratio) => <mesh key={`window-bar-${ratio}`} position={[machiya.width * 0.28 * ratio, 0, 0.04]} material={M.lattice}>
        <boxGeometry args={[0.018, floorHeights[1] * 0.46, 0.012]} />
      </mesh>)}
    </group>)}

    {/* 暖簾、招牌與紙燈籠 */}
    {[-0.34, 0, 0.34].map((offset) => <mesh key={`noren-${offset}`} position={[offset, baseTop + floorHeights[0] * 0.58, frontZ + 0.09]} material={norenMaterial}>
      <boxGeometry args={[0.3, floorHeights[0] * 0.4, 0.03]} />
    </mesh>)}
    <mesh position={[0, baseTop + floorHeights[0] * 0.8, frontZ + 0.1]} material={M.woodDark}>
      <boxGeometry args={[1.15, 0.045, 0.045]} />
    </mesh>
    <mesh position={[0, baseTop + floorHeights[0] * 0.58, frontZ + 0.11]} rotation={[Math.PI / 2, 0, 0]} material={M.cream}>
      <cylinderGeometry args={[0.085, 0.085, 0.012, 10]} />
    </mesh>
    <mesh position={[0, baseTop + floorHeights[0] * 0.9, frontZ + 0.12]} material={M.woodLight}>
      <boxGeometry args={[0.95, 0.26, 0.05]} />
    </mesh>
    <mesh position={[0, baseTop + floorHeights[0] * 0.9, frontZ + 0.15]} material={M.gold}>
      <boxGeometry args={[0.72, 0.1, 0.02]} />
    </mesh>
    {[-1, 1].map((side) => <group key={`lantern-${side}`} position={[side * machiya.width * 0.38, baseTop + floorHeights[0] + 0.16, frontZ + 0.3]}>
      <mesh position={[0, 0.28, 0]} material={M.metal}><cylinderGeometry args={[0.018, 0.018, 0.36, 4]} /></mesh>
      <mesh material={lanternMaterial}><cylinderGeometry args={[0.13, 0.13, 0.28, 8]} /></mesh>
      <mesh position={[0, 0.16, 0]} material={M.woodDark}><cylinderGeometry args={[0.14, 0.14, 0.04, 8]} /></mesh>
      <mesh position={[0, -0.16, 0]} material={M.woodDark}><cylinderGeometry args={[0.14, 0.14, 0.04, 8]} /></mesh>
    </group>)}

    {/* 店門口三把並排和傘 */}
    {machiya.wagasa && [-0.66, 0, 0.66].map((offset, index) => <group key={`wagasa-${offset}`} position={[offset, baseTop + 0.12, frontZ + 0.62]} rotation={[0.06, index * 0.4, -0.04]}>
      <mesh position={[0, 0.78, 0]} material={M.woodLight}><cylinderGeometry args={[0.025, 0.03, 1.56, 5]} /></mesh>
      <mesh position={[0, 1.58, 0]} material={WAGASA_MATERIALS[index]} castShadow><coneGeometry args={[0.4, 0.2, 10]} /></mesh>
      <mesh position={[0, 1.69, 0]} material={M.woodDark}><cylinderGeometry args={[0.028, 0.028, 0.1, 5]} /></mesh>
      <mesh position={[0, 1.56, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.woodDark}><torusGeometry args={[0.4, 0.018, 4, 12]} /></mesh>
    </group>)}
  </group>;
}

function KyotoShrine({ theme }: { theme: WorldTheme }) {
  const { x, z } = KYOTO_SHRINE_POSITION;
  const baseY = getKyotoSlopeHeight(x, z);
  return <group position={[x, baseY, z]}>
    <mesh position={[0, 0.12, 0]} material={M.stone} castShadow receiveShadow>
      <boxGeometry args={[2.8, 0.24, 2.0]} />
    </mesh>
    <group position={[0, 0.24, 0.95]}>
      {[-0.8, 0.8].map((postX) => <mesh key={`shrine-torii-post-${postX}`} position={[postX, 0.9, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 1.8, 6]} />
      </mesh>)}
      <mesh position={[0, 1.85, 0]} material={M.vermilion} castShadow><boxGeometry args={[2.1, 0.16, 0.24]} /></mesh>
      <mesh position={[0, 1.62, 0]} material={M.vermilion} castShadow><boxGeometry args={[1.6, 0.1, 0.18]} /></mesh>
    </group>
    <group position={[0, 0.24, -0.35]}>
      <mesh position={[0, 0.55, 0]} material={M.woodDark} castShadow receiveShadow><boxGeometry args={[1.6, 1.1, 1.2]} /></mesh>
      <mesh position={[0, 0.55, 0.62]} material={WINDOW_MATERIALS[theme]}><boxGeometry args={[0.8, 0.55, 0.03]} /></mesh>
      <mesh position={[0, 1.2, 0.2]} rotation={[0.32, 0, 0]} material={M.tile} castShadow><boxGeometry args={[2.0, 0.08, 0.85]} /></mesh>
      <mesh position={[0, 1.2, -0.2]} rotation={[-0.32, 0, 0]} material={M.tile} castShadow><boxGeometry args={[2.0, 0.08, 0.85]} /></mesh>
      <mesh position={[0, 1.35, 0]} material={M.tileDark}><boxGeometry args={[2.05, 0.09, 0.14]} /></mesh>
    </group>
    {[-1.05, 1.05].map((lanternX) => <group key={`shrine-lantern-${lanternX}`} position={[lanternX, 0.24, 0.4]}>
      <mesh position={[0, 0.35, 0]} material={M.stoneDark}><cylinderGeometry args={[0.12, 0.16, 0.7, 5]} /></mesh>
      <mesh position={[0, 0.78, 0]} material={LANTERN_MATERIALS[theme]}><boxGeometry args={[0.24, 0.24, 0.24]} /></mesh>
      <mesh position={[0, 0.95, 0]} material={M.stoneDark}><coneGeometry args={[0.2, 0.18, 4]} /></mesh>
    </group>)}
  </group>;
}

function KyotoCherryTrees() {
  const blossoms = useMemo(() => {
    const items: Xform[] = [];
    KYOTO_CHERRY_TREES.forEach((tree, treeIndex) => {
      const baseY = getKyotoSlopeHeight(tree.x, tree.z);
      for (let strand = 0; strand < 8; strand += 1) {
        const angle = (strand / 8) * Math.PI * 2 + treeIndex * 0.45;
        const length = 1.15 + (strand % 3) * 0.18;
        for (let step = 0; step < 5; step += 1) {
          const t = step / 4;
          const radius = (0.35 + t * length) * tree.scale;
          const y = (2.55 + Math.sin(t * Math.PI) * 0.35 - t * 1.75) * tree.scale;
          const size = (0.27 - t * 0.08) * tree.scale;
          items.push({
            position: [tree.x + Math.cos(angle) * radius, baseY + y, tree.z + Math.sin(angle) * radius],
            scale: [size, size * 0.85, size],
            color: BLOSSOM_COLORS[(strand + step) % BLOSSOM_COLORS.length],
          });
        }
      }
      for (let step = 0; step < 4; step += 1) {
        const angle = (step / 4) * Math.PI * 2;
        items.push({
          position: [tree.x + Math.cos(angle) * 0.3 * tree.scale, baseY + 2.62 * tree.scale, tree.z + Math.sin(angle) * 0.3 * tree.scale],
          scale: [0.3 * tree.scale, 0.26 * tree.scale, 0.3 * tree.scale],
          color: BLOSSOM_COLORS[step % BLOSSOM_COLORS.length],
        });
      }
    });
    return items;
  }, []);

  return <>
    <InstancedSpheres items={blossoms} material={M.blossom} castShadow={false} />
    {KYOTO_CHERRY_TREES.map((tree, index) => {
      const baseY = getKyotoSlopeHeight(tree.x, tree.z);
      return <group key={`kyoto-cherry-${index}`} position={[tree.x, baseY, tree.z]} scale={tree.scale}>
        <mesh position={[0, 1.05, 0]} material={M.trunk} castShadow>
          <cylinderGeometry args={[0.16, 0.24, 2.1, 6]} />
        </mesh>
        {BRANCH_SPECS.map((branch, branchIndex) => <group key={`branch-${branchIndex}`} position={[0, 1.75, 0]} rotation={branch.rotation}>
          <mesh position={[0, branch.length / 2, 0]} scale={[1, branch.length, 1]} material={M.trunk} castShadow>
            <cylinderGeometry args={[0.05, 0.08, 1, 5]} />
          </mesh>
        </group>)}
      </group>;
    })}
  </>;
}

function KyotoStreetLamp({
  x,
  z,
  theme,
  index,
  mobile,
}: {
  x: number;
  z: number;
  theme: WorldTheme;
  index: number;
  mobile: boolean;
}) {
  const baseY = getKyotoSlopeHeight(x, z);
  const lit = theme !== 'day';
  const showLight = lit && (!mobile || index < 3);
  return <group position={[x, baseY, z]}>
    <mesh position={[0, 0.09, 0]} material={M.stoneDark} receiveShadow><cylinderGeometry args={[0.18, 0.22, 0.18, 6]} /></mesh>
    <mesh position={[0, 1.05, 0]} material={M.metal} castShadow><cylinderGeometry args={[0.045, 0.065, 1.9, 6]} /></mesh>
    <mesh position={[0, 2.05, 0]} material={M.metal}><boxGeometry args={[0.5, 0.06, 0.06]} /></mesh>
    <mesh position={[0, 1.93, 0]} material={M.metal}><cylinderGeometry args={[0.03, 0.03, 0.18, 4]} /></mesh>
    <mesh position={[0, 1.78, 0]} material={LAMP_GLASS_MATERIALS[theme]}><cylinderGeometry args={[0.14, 0.11, 0.3, 8]} /></mesh>
    <mesh position={[0, 1.96, 0]} material={M.metal}><coneGeometry args={[0.19, 0.12, 6]} /></mesh>
    <mesh position={[0, 1.6, 0]} material={M.metal}><cylinderGeometry args={[0.16, 0.16, 0.04, 6]} /></mesh>
    {lit && <mesh position={[0, 1.78, 0]} material={HALO_MATERIALS[theme]}><sphereGeometry args={[0.42, 10, 8]} /></mesh>}
    {showLight && <pointLight position={[0, 1.8, 0]} color={NIGHT_AMBER} intensity={theme === 'night' ? 2.6 : 1.2} distance={7.5} decay={1.8} />}
  </group>;
}

function KyotoStoneLantern({ x, z, theme }: { x: number; z: number; theme: WorldTheme }) {
  const baseY = getKyotoSlopeHeight(x, z);
  return <group position={[x, baseY, z]}>
    <mesh position={[0, 0.16, 0]} material={M.stoneDark} receiveShadow><cylinderGeometry args={[0.22, 0.28, 0.32, 6]} /></mesh>
    <mesh position={[0, 0.62, 0]} material={M.stone}><cylinderGeometry args={[0.11, 0.15, 0.6, 5]} /></mesh>
    <mesh position={[0, 0.98, 0]} material={M.stoneLight}><boxGeometry args={[0.36, 0.22, 0.36]} /></mesh>
    <mesh position={[0, 1.02, 0]} material={LANTERN_MATERIALS[theme]}><boxGeometry args={[0.22, 0.18, 0.22]} /></mesh>
    <mesh position={[0, 1.18, 0]} material={M.stoneDark}><coneGeometry args={[0.28, 0.18, 4]} /></mesh>
  </group>;
}

function KyotoStreetSign() {
  const x = 2.3;
  const z = 7.4;
  const baseY = getKyotoSlopeHeight(x, z);
  return <group position={[x, baseY, z]} rotation={[0, -0.35, 0]}>
    <mesh position={[0, 0.8, 0]} material={M.woodDark} castShadow><cylinderGeometry args={[0.06, 0.08, 1.6, 5]} /></mesh>
    <mesh position={[0, 1.55, 0]} material={M.woodLight} castShadow><boxGeometry args={[0.9, 0.42, 0.08]} /></mesh>
    <mesh position={[0, 1.55, 0.05]} material={M.woodDark}><boxGeometry args={[0.74, 0.26, 0.02]} /></mesh>
    <mesh position={[0, 1.55, 0.07]} rotation={[Math.PI / 2, 0, 0]} material={M.vermilion}><cylinderGeometry args={[0.08, 0.08, 0.012, 10]} /></mesh>
    <mesh position={[0, 1.82, 0.02]} rotation={[0.22, 0, 0]} material={M.tile} castShadow><boxGeometry args={[1.02, 0.06, 0.28]} /></mesh>
    <Html position={[0, 2.0, 0]} center distanceFactor={18} zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`walk-plaza-tag ${WORLD_FLOAT_LABEL_CLASS}`}><GameIcon name="torii" size={12} /> 二年坂・三年坂</span>
    </Html>
  </group>;
}

function KyotoSpotMarker({
  spot,
  visited,
  onWalkToSpot,
}: {
  spot: IslandSpot;
  visited: boolean;
  onWalkToSpot: (spot: IslandSpot) => void;
}) {
  const baseY = getKyotoSlopeHeight(spot.offset[0], spot.offset[1]);
  const color = visited ? '#facc15' : '#38bdf8';
  return <group
    position={[spot.offset[0], baseY, spot.offset[1]]}
    onClick={(event) => { event.stopPropagation(); onWalkToSpot(spot); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
      <ringGeometry args={[0.5, 0.68, 24]} />
      <meshBasicMaterial color={color} transparent opacity={0.5} depthWrite={false} toneMapped={false} />
    </mesh>
    <group position={[0, 2.4, 0]}>
      <mesh><sphereGeometry args={[0.12, 12, 10]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[0.19, 0.025, 5, 16]} />
        <meshBasicMaterial color={visited ? '#fde68a' : '#bae6fd'} transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <Html position={[0, 0.4, 0]} center distanceFactor={16} zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
        <span className={`${SPOT_LANDMARK_CLASS} ${visited ? 'visited' : ''}`} title={spot.name}>
          <GameIcon name="camera" size={12} />
          {visited ? <GameIcon name="check" size={11} /> : null}
          <span className="spot-name-text">{spot.name}</span>
        </span>
      </Html>
    </group>
  </group>;
}

export default function KyotoNinenzakaScene({
  island,
  theme,
  visitedSpotIds = [],
  onWalkToSpot = () => undefined,
  onWalkTo = () => undefined,
  mobile = false,
  scale = 1,
}: {
  island: Island;
  theme: WorldTheme;
  visitedSpotIds?: string[];
  onWalkToSpot?: (spot: IslandSpot) => void;
  onWalkTo?: (x: number, z: number) => void;
  mobile?: boolean;
  scale?: number;
}) {
  return <group>
    <KyotoTerrain radius={island.radius ?? 10.5} onWalkTo={onWalkTo} />
    {KYOTO_MACHIYA.map((machiya) => <Machiya key={machiya.id} machiya={machiya} theme={theme} scale={scale} onWalkTo={onWalkTo} />)}
    <KyotoShrine theme={theme} />
    <KyotoCherryTrees />
    {KYOTO_STONE_LANTERNS.map((lantern, index) => <KyotoStoneLantern key={`kyoto-stone-lantern-${index}`} x={lantern.x} z={lantern.z} theme={theme} />)}
    {KYOTO_STREET_LAMPS.map((lamp, index) => <KyotoStreetLamp key={`kyoto-lamp-${index}`} x={lamp.x} z={lamp.z} theme={theme} index={index} mobile={mobile} />)}
    {island.spots.map((spot) => <KyotoSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onWalkToSpot={onWalkToSpot} />)}
    <KyotoStreetSign />
  </group>;
}

