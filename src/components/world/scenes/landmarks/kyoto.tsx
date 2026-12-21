'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { IslandSpot } from '../../../../types';
import { GameIcon } from '../../../ui/GameIcons';
import {
  ISLAND_SURFACE_Y,
  KANA_CENTER_PLAZA_RADIUS,
  KANA_CHERRY_TREES,
  KANA_FOX_STATUES,
  KANA_MACHIYA,
  KANA_PAGODA,
  KANA_PATHS,
  KANA_SHRINE_HALL,
  KANA_STONE_LANTERNS,
  KANA_TORII,
  KANA_TORII_FORECOURT_RADIUS,
  KANA_TORII_TUNNEL,
  kanaToriiPlacements,
} from '../../islandLayout';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../nightLighting';
import { SPOT_LANDMARK_CLASS, clampLabelPosition } from '../../WorldFloatLabel';
import { KANA_MATERIALS, KANA_NOREN } from '../worldMaterials';

export type BlockTransform = {
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
};

/** 大量重複的方塊（10 座鳥居的柱子與橫樑）以單一 InstancedMesh 繪製。 */
export function InstancedBlocks({ blocks, material, castShadow = true }: { blocks: BlockTransform[]; material: THREE.Material; castShadow?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const dummy = new THREE.Object3D();
    blocks.forEach((block, index) => {
      dummy.position.set(block.position[0], block.position[1], block.position[2]);
      const rotation = block.rotation ?? [0, 0, 0];
      dummy.rotation.set(rotation[0], rotation[1], rotation[2], 'YXZ');
      dummy.scale.set(block.scale[0], block.scale[1], block.scale[2]);
      dummy.updateMatrix();
      target.setMatrixAt(index, dummy.matrix);
    });
    target.instanceMatrix.needsUpdate = true;
    target.computeBoundingSphere();
  }, [blocks]);
  if (!blocks.length) return null;
  return <instancedMesh ref={mesh} args={[undefined, undefined, blocks.length]} material={material} castShadow={castShadow} frustumCulled={false}>
    <boxGeometry args={[1, 1, 1]} />
  </instancedMesh>;
}

/** 中央圓環、三條放射步道與千本鳥居參道石板。 */
export function KanaStonePaths() {
  const blocks = useMemo<BlockTransform[]>(() => {
    const items: BlockTransform[] = KANA_PATHS.map(({ from, to, width }) => {
      const dx = to[0] - from[0];
      const dz = to[1] - from[1];
      const length = Math.hypot(dx, dz);
      return {
        position: [(from[0] + to[0]) / 2, 0.02, (from[1] + to[1]) / 2],
        scale: [width, 0.04, length + width],
        rotation: [0, Math.atan2(dx, dz), 0],
      };
    });
    const [startX, startZ] = KANA_TORII_TUNNEL.start;
    const [endX, endZ] = KANA_TORII_TUNNEL.end;
    const length = Math.hypot(endX - startX, endZ - startZ);
    const dirX = (endX - startX) / length;
    const dirZ = (endZ - startZ) / length;
    const span = length + 1.6;
    items.push({
      position: [startX + (dirX * span) / 2, 0.02, startZ + (dirZ * span) / 2],
      scale: [KANA_TORII_TUNNEL.pathHalfWidth * 2, 0.04, span],
      rotation: [0, Math.atan2(dirX, dirZ), 0],
    });
    return items;
  }, []);
  return <>
    <InstancedBlocks blocks={blocks} material={KANA_MATERIALS.path} castShadow={false} />
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={KANA_MATERIALS.path} receiveShadow>
      <circleGeometry args={[KANA_CENTER_PLAZA_RADIUS, 28]} />
    </mesh>
    <mesh position={[KANA_TORII_TUNNEL.start[0], 0.02, KANA_TORII_TUNNEL.start[1]]} rotation={[-Math.PI / 2, 0, 0]} material={KANA_MATERIALS.path} receiveShadow>
      <circleGeometry args={[KANA_TORII_FORECOURT_RADIUS, 24]} />
    </mesh>
  </>;
}

/** 東北區：10 座放大後的朱紅鳥居連綿成可穿行的隧道，中央完全淨空。 */
export function KanaToriiTunnel() {
  const { pillars, kasagi, nuki } = useMemo(() => {
    const pillarBlocks: BlockTransform[] = [];
    const kasagiBlocks: BlockTransform[] = [];
    const nukiBlocks: BlockTransform[] = [];
    const beamWidth = KANA_TORII.pillarOffset * 2 + KANA_TORII.pillarWidth + KANA_TORII.kasagiOverhang * 2;
    for (const torii of kanaToriiPlacements()) {
      const offsetX = Math.cos(torii.yaw) * KANA_TORII.pillarOffset;
      const offsetZ = -Math.sin(torii.yaw) * KANA_TORII.pillarOffset;
      for (const side of [-1, 1]) {
        pillarBlocks.push({
          position: [torii.x + offsetX * side, KANA_TORII.pillarHeight / 2, torii.z + offsetZ * side],
          scale: [KANA_TORII.pillarWidth, KANA_TORII.pillarHeight, KANA_TORII.pillarWidth],
          rotation: [0, torii.yaw, 0],
        });
      }
      kasagiBlocks.push({
        position: [torii.x, KANA_TORII.pillarHeight + KANA_TORII.kasagiHeight / 2, torii.z],
        scale: [beamWidth, KANA_TORII.kasagiHeight, KANA_TORII.kasagiDepth],
        rotation: [0, torii.yaw, 0],
      });
      nukiBlocks.push({
        position: [torii.x, KANA_TORII.nukiY, torii.z],
        scale: [beamWidth - 0.5, KANA_TORII.nukiHeight, KANA_TORII.kasagiDepth * 0.8],
        rotation: [0, torii.yaw, 0],
      });
    }
    return { pillars: pillarBlocks, kasagi: kasagiBlocks, nuki: nukiBlocks };
  }, []);
  return <>
    <InstancedBlocks blocks={pillars} material={KANA_MATERIALS.vermilion} />
    <InstancedBlocks blocks={kasagi} material={KANA_MATERIALS.vermilionDark} />
    <InstancedBlocks blocks={nuki} material={KANA_MATERIALS.vermilion} />
  </>;
}

/** 稻荷狐狸石像：白石材、紅圍兜，坐在小石座上。 */
export function KanaFoxStatue({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  return <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.09, 0]} material={KANA_MATERIALS.stoneDark} receiveShadow><boxGeometry args={[0.44, 0.18, 0.56]} /></mesh>
    <mesh position={[0, 0.4, 0]} material={KANA_MATERIALS.fox} castShadow><cylinderGeometry args={[0.15, 0.2, 0.46, 6]} /></mesh>
    <mesh position={[0, 0.72, 0.03]} material={KANA_MATERIALS.fox} castShadow><icosahedronGeometry args={[0.18, 0]} /></mesh>
    <mesh position={[0, 0.68, 0.17]} material={KANA_MATERIALS.foxBib}><boxGeometry args={[0.22, 0.18, 0.06]} /></mesh>
    <mesh position={[0, 0.72, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={KANA_MATERIALS.fox}><coneGeometry args={[0.07, 0.2, 5]} /></mesh>
    {[-1, 1].map((side) => <mesh key={`fox-ear-${side}`} position={[side * 0.1, 0.92, 0.02]} material={KANA_MATERIALS.fox}><coneGeometry args={[0.05, 0.16, 4]} /></mesh>)}
    <mesh position={[0, 0.52, -0.19]} rotation={[-0.7, 0, 0]} material={KANA_MATERIALS.fox} castShadow><coneGeometry args={[0.09, 0.4, 5]} /></mesh>
  </group>;
}

/** 東北區：參道終點的拜殿（本體不可穿越）。 */
export function KanaShrineHall({ night }: { night: boolean }) {
  const { x, z, width, depth, yaw } = KANA_SHRINE_HALL;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  return <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.12, 0]} material={KANA_MATERIALS.stone} castShadow receiveShadow><boxGeometry args={[width + 0.44, 0.24, depth + 0.44]} /></mesh>
    <mesh position={[0, 0.27, 0]} material={KANA_MATERIALS.stoneLight} receiveShadow><boxGeometry args={[width + 0.2, 0.08, depth + 0.2]} /></mesh>
    <mesh position={[0, 0.84, 0]} material={KANA_MATERIALS.plaster} castShadow receiveShadow><boxGeometry args={[width, 1.02, depth]} /></mesh>
    {[-1, 1].map((side) => <mesh key={`hall-post-${side}`} position={[side * halfWidth, 0.84, halfDepth]} material={KANA_MATERIALS.vermilion} castShadow>
      <boxGeometry args={[0.1, 1.02, 0.1]} />
    </mesh>)}
    {[0.28, 0.62].map((ratio) => <mesh key={`hall-slat-${ratio}`} position={[-halfWidth + width * ratio, 0.7, halfDepth + 0.01]} material={KANA_MATERIALS.woodDark}>
      <boxGeometry args={[0.05, 0.72, 0.03]} />
    </mesh>)}
    <mesh position={[0, 1.48, depth * 0.22]} rotation={[0.4, 0, 0]} material={KANA_MATERIALS.tile} castShadow><boxGeometry args={[width + 0.72, 0.1, depth * 0.62 + 0.52]} /></mesh>
    <mesh position={[0, 1.48, -depth * 0.22]} rotation={[-0.4, 0, 0]} material={KANA_MATERIALS.tile} castShadow><boxGeometry args={[width + 0.72, 0.1, depth * 0.62 + 0.52]} /></mesh>
    <mesh position={[0, 1.74, 0]} material={KANA_MATERIALS.tileDark} castShadow><boxGeometry args={[width + 0.82, 0.12, 0.18]} /></mesh>
    <mesh position={[0, 1.16, halfDepth + 0.02]} material={KANA_MATERIALS.vermilion}><boxGeometry args={[width * 0.84, 0.1, 0.06]} /></mesh>
    <mesh position={[0, 1.02, halfDepth + 0.04]} material={KANA_MATERIALS.woodDark}><boxGeometry args={[0.46, 0.2, 0.04]} /></mesh>
    <mesh position={[0, 0.4, halfDepth + 0.2]} material={KANA_MATERIALS.woodDark}><boxGeometry args={[0.7, 0.26, 0.28]} /></mesh>
    {[-1, 1].map((side) => <group key={`hall-lantern-${side}`} position={[side * (halfWidth + 0.26), 0.5, halfDepth + 0.3]}>
      <mesh position={[0, 0.22, 0]} material={KANA_MATERIALS.stone}><cylinderGeometry args={[0.09, 0.12, 0.44, 5]} /></mesh>
      <mesh position={[0, 0.56, 0]}><boxGeometry args={[0.2, 0.2, 0.2]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d9cfb8'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} flatShading /></mesh>
      <mesh position={[0, 0.72, 0]} material={KANA_MATERIALS.stoneDark}><coneGeometry args={[0.16, 0.12, 4]} /></mesh>
    </group>)}
  </group>;
}

/** 西北區：八坂塔（法觀寺）五重塔。 */
export function KanaYasakaPagoda({ night }: { night: boolean }) {
  const { x, z } = KANA_PAGODA;
  const tiers = useMemo(() => Array.from({ length: 5 }, (_, index) => ({
    width: 1.7 - index * 0.24,
    y: 0.3 + index * 0.5,
  })), []);
  const topY = 0.3 + 5 * 0.5;
  return <group position={[x, 0, z]}>
    <mesh position={[0, 0.15, 0]} material={KANA_MATERIALS.stoneDark} castShadow receiveShadow><boxGeometry args={[2.2, 0.3, 2.2]} /></mesh>
    <mesh position={[0, 0.3, 0]} material={KANA_MATERIALS.stone} receiveShadow><boxGeometry args={[2.0, 0.06, 2.0]} /></mesh>
    {tiers.map((tier, index) => <group key={`pagoda-tier-${index}`} position={[0, tier.y, 0]}>
      <mesh position={[0, 0.22, 0]} material={KANA_MATERIALS.woodDark} castShadow receiveShadow><boxGeometry args={[tier.width, 0.44, tier.width]} /></mesh>
      <mesh position={[0, 0.24, tier.width / 2 + 0.01]} material={KANA_MATERIALS.plaster}><boxGeometry args={[tier.width * 0.32, 0.22, 0.03]} /></mesh>
      <mesh position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]} material={KANA_MATERIALS.tile} castShadow>
        <coneGeometry args={[tier.width * 1.02, 0.26, 4]} />
      </mesh>
      <mesh position={[0, 0.64, 0]} material={KANA_MATERIALS.tileDark}><boxGeometry args={[0.24, 0.06, 0.24]} /></mesh>
    </group>)}
    <mesh position={[0, topY + 0.3, 0]} material={KANA_MATERIALS.gold} castShadow><cylinderGeometry args={[0.035, 0.035, 0.7, 5]} /></mesh>
    {[0.12, 0.28, 0.44].map((offset) => <mesh key={`sorin-${offset}`} position={[0, topY + offset, 0]} rotation={[Math.PI / 2, 0, 0]} material={KANA_MATERIALS.gold}>
      <torusGeometry args={[0.11, 0.022, 4, 12]} />
    </mesh>)}
    {night && <mesh position={[0, 0.9, 0]}><boxGeometry args={[0.24, 0.3, 0.03]} /><meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={NIGHT_AMBER_INTENSITY} /></mesh>}
  </group>;
}

/** 西南區：白牆黑瓦的町家老街，正面朝 +X 面向中央步道。 */
export function KanaMachiya({ house, night }: { house: (typeof KANA_MACHIYA)[number]; night: boolean }) {
  const halfWidth = house.halfWidth;
  const halfDepth = house.halfDepth;
  const body = house.palette === 'cream' ? KANA_MATERIALS.plaster : KANA_MATERIALS.woodDark;
  return <group position={[house.x, 0, house.z]} rotation={[0, Math.PI / 2, 0]}>
    <mesh position={[0, 0.08, 0]} material={KANA_MATERIALS.stoneDark} receiveShadow castShadow><boxGeometry args={[halfWidth * 2 + 0.12, 0.16, halfDepth * 2 + 0.12]} /></mesh>
    <mesh position={[0, 0.66, 0]} material={body} castShadow receiveShadow><boxGeometry args={[halfWidth * 2, 1, halfDepth * 2]} /></mesh>
    <mesh position={[0, 1.54, 0]} material={KANA_MATERIALS.plaster} castShadow receiveShadow><boxGeometry args={[halfWidth * 1.9, 0.76, halfDepth * 1.92]} /></mesh>
    <mesh position={[0, 1.54, halfDepth * 0.96 + 0.01]} material={KANA_MATERIALS.woodDark}><boxGeometry args={[halfWidth * 1.1, 0.5, 0.03]} /></mesh>
    <mesh position={[0, 2.06, halfDepth * 0.5]} rotation={[0.42, 0, 0]} material={KANA_MATERIALS.tile} castShadow><boxGeometry args={[halfWidth * 2 + 0.2, 0.08, halfDepth * 1.1 + 0.3]} /></mesh>
    <mesh position={[0, 2.06, -halfDepth * 0.5]} rotation={[-0.42, 0, 0]} material={KANA_MATERIALS.tile} castShadow><boxGeometry args={[halfWidth * 2 + 0.2, 0.08, halfDepth * 1.1 + 0.3]} /></mesh>
    <mesh position={[0, 2.26, 0]} material={KANA_MATERIALS.tileDark} castShadow><boxGeometry args={[halfWidth * 2 + 0.16, 0.1, 0.14]} /></mesh>
    <mesh position={[0, 0.62, halfDepth + 0.02]} material={KANA_MATERIALS.woodDark}><boxGeometry args={[halfWidth * 1.4, 0.72, 0.04]} /></mesh>
    {[-0.42, 0, 0.42].map((offset) => <mesh key={`noren-${offset}`} position={[offset, 0.66, halfDepth + 0.05]} material={KANA_NOREN[house.palette]}>
      <boxGeometry args={[0.3, 0.52, 0.02]} />
    </mesh>)}
    <mesh position={[0, 1.16, halfDepth + 0.06]} material={KANA_MATERIALS.wood}><boxGeometry args={[halfWidth * 1.6, 0.05, 0.05]} /></mesh>
    <mesh position={[halfWidth * 0.82, 1.02, halfDepth + 0.16]}>
      <cylinderGeometry args={[0.11, 0.11, 0.24, 8]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#efe2c6'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} flatShading />
    </mesh>
  </group>;
}

/** 八坂塔周圍的櫻花樹。 */
export function KanaCherryTree({ x, z, scale }: { x: number; z: number; scale: number }) {
  return <group position={[x, 0, z]} scale={scale}>
    <mesh position={[0, 0.7, 0]} material={KANA_MATERIALS.trunk} castShadow><cylinderGeometry args={[0.1, 0.16, 1.4, 5]} /></mesh>
    {[
      { position: [0, 1.6, 0] as [number, number, number], size: 0.62, light: false },
      { position: [0.38, 1.92, 0.1] as [number, number, number], size: 0.42, light: true },
      { position: [-0.32, 1.8, -0.22] as [number, number, number], size: 0.4, light: false },
      { position: [0.06, 2.2, -0.08] as [number, number, number], size: 0.34, light: true },
    ].map((blossom, index) => <mesh key={`blossom-${index}`} position={blossom.position} material={blossom.light ? KANA_MATERIALS.blossomLight : KANA_MATERIALS.blossom} castShadow={index === 0}>
      <icosahedronGeometry args={[blossom.size, 0]} />
    </mesh>)}
  </group>;
}

/** 石燈籠：步道與八坂塔前的點景，全部落在通行路線之外。 */
export function KanaStoneLantern({ x, z, night }: { x: number; z: number; night: boolean }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 0.11, 0]} material={KANA_MATERIALS.stoneDark} receiveShadow><cylinderGeometry args={[0.17, 0.2, 0.22, 6]} /></mesh>
    <mesh position={[0, 0.42, 0]} material={KANA_MATERIALS.stone}><cylinderGeometry args={[0.08, 0.11, 0.4, 5] } /></mesh>
    <mesh position={[0, 0.68, 0]} material={KANA_MATERIALS.stoneLight}><boxGeometry args={[0.3, 0.18, 0.3]} /></mesh>
    <mesh position={[0, 0.69, 0]}><boxGeometry args={[0.19, 0.15, 0.19]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d9cfb8'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} flatShading /></mesh>
    <mesh position={[0, 0.84, 0]} material={KANA_MATERIALS.stoneDark}><coneGeometry args={[0.22, 0.14, 4]} /></mesh>
  </group>;
}

/** 京都島三大景點分區的完整場景（大世界與登島漫遊共用）。 */
export function KanaIslandScenery({ night }: { night: boolean }) {
  return <group position={[0, ISLAND_SURFACE_Y, 0]}>
    <KanaStonePaths />
    <KanaToriiTunnel />
    <KanaShrineHall night={night} />
    {KANA_FOX_STATUES.map((fox, index) => <KanaFoxStatue key={`kana-fox-${index}`} x={fox.x} z={fox.z} yaw={fox.yaw} />)}
    <KanaYasakaPagoda night={night} />
    {KANA_MACHIYA.map((house, index) => <KanaMachiya key={`kana-machiya-${index}`} house={house} night={night} />)}
    {KANA_CHERRY_TREES.map((tree, index) => <KanaCherryTree key={`kana-cherry-${index}`} x={tree.x} z={tree.z} scale={tree.scale} />)}
    {KANA_STONE_LANTERNS.map((lantern, index) => <KanaStoneLantern key={`kana-lantern-${index}`} x={lantern.x} z={lantern.z} night={night} />)}
  </group>;
}

/** 京都島的打卡光圈：地面光環 + 浮空標記，比通用街區標記更貼近可步行的空地。 */
export function KanaSpotMarker({ spot, visited, onVisit }: { spot: IslandSpot; visited: boolean; onVisit: () => void }) {
  const marker = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (marker.current) marker.current.position.y = 1.5 + Math.sin(clock.elapsedTime * 1.9 + spot.offset[0]) * 0.07; });
  const color = visited ? '#facc15' : '#38bdf8';
  return <group
    position={[spot.offset[0], ISLAND_SURFACE_Y, spot.offset[1]]}
    onClick={(event) => { event.stopPropagation(); onVisit(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.52, 0.72, 26]} />
      <meshBasicMaterial color={color} transparent opacity={0.55} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={marker}>
      <mesh><sphereGeometry args={[0.11, 12, 10]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}><torusGeometry args={[0.18, 0.024, 5, 16]} /><meshBasicMaterial color={visited ? '#fde68a' : '#bae6fd'} transparent opacity={0.9} toneMapped={false} /></mesh>
      <Html position={[0, 0.36, 0]} center distanceFactor={16} zIndexRange={[1, 10]} calculatePosition={clampLabelPosition} style={{ pointerEvents: 'none' }}>
        <span className={`${SPOT_LANDMARK_CLASS} ${visited ? 'visited' : ''}`} title={spot.name}>
          <GameIcon name="camera" size={12} />
          {visited ? <GameIcon name="check" size={11} /> : null}
          <span className="spot-name-text">{spot.name}</span>
        </span>
      </Html>
    </group>
  </group>;
}
