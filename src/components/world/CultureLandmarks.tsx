'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { JAPAN_REGION_IDS } from '@/features/culture/constants';
import type { JapanRegionId } from '@/features/culture/types';
import { getMiniatureMapLayout } from '@/components/islands/japan-geography/miniatureGeometry';
import { REGION_COLORS } from '@/components/islands/japan-geography/regionPalette';
import {
  ISLAND_SURFACE_Y,
  SHRINE_MOUND_Z,
  SHRINE_PLATEAU_Y,
  SHRINE_STAIR_END_Z,
  SHRINE_STAIR_START_Z,
  shrineTerrainHeight,
} from './islandLayout';

const HOLO_CYAN = '#67e8f9';

interface TerrainGeometry {
  regionGeometries: { regionId: JapanRegionId; geometry: THREE.BufferGeometry }[];
  allGeometry: THREE.BufferGeometry;
  outlineGeometry: THREE.BufferGeometry;
}

/**
 * 地理島戶外場景的博物館全像投影：
 * 大型科技／和風底座上，八大地方分色的 47 縣列島懸浮在玩家頭頂，
 * 並以 47 個發光 marker 標示縣市位置。
 */
export function GeographyHologramLandmark({ walkMode }: { walkMode: boolean }) {
  const layout = useMemo(() => getMiniatureMapLayout(), []);
  const mapScale = walkMode ? 0.3 : 0.16;
  const baseRadius = walkMode ? 3.2 : 2.35;
  const floatHeight = walkMode ? 2.2 : 2.0;

  const terrain = useMemo<TerrainGeometry>(() => {
    const regionPositions = new Map<JapanRegionId, number[]>();
    const allPositions: number[] = [];
    const outlinePositions: number[] = [];
    const outlineColors: number[] = [];
    const tint = new THREE.Color();
    const holo = new THREE.Color('#e0f7ff');

    for (const prefecture of layout.prefectures) {
      const shapes = prefecture.rings.map((ring) => {
        const shape = new THREE.Shape();
        ring.forEach((point, index) => {
          if (index === 0) shape.moveTo(point.x, -point.z);
          else shape.lineTo(point.x, -point.z);
        });
        shape.closePath();
        return shape;
      });
      const geometry = new THREE.ShapeGeometry(shapes);
      geometry.rotateX(-Math.PI / 2);

      const positions = geometry.getAttribute('position').array as ArrayLike<number>;
      const regionList = regionPositions.get(prefecture.regionId) ?? [];
      for (let index = 0; index < positions.length; index += 1) {
        regionList.push(positions[index]);
        allPositions.push(positions[index]);
      }
      regionPositions.set(prefecture.regionId, regionList);

      const edges = new THREE.EdgesGeometry(geometry, 1);
      const edgePositions = edges.getAttribute('position').array as ArrayLike<number>;
      tint.set(REGION_COLORS[prefecture.regionId]).lerp(holo, 0.32);
      for (let index = 0; index < edgePositions.length; index += 3) {
        outlinePositions.push(edgePositions[index], edgePositions[index + 1], edgePositions[index + 2]);
        outlineColors.push(tint.r, tint.g, tint.b);
      }
      edges.dispose();
      geometry.dispose();
    }

    const regionGeometries = JAPAN_REGION_IDS.flatMap((regionId) => {
      const positions = regionPositions.get(regionId);
      if (!positions?.length) return [];
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.computeVertexNormals();
      return [{ regionId, geometry }];
    });

    const allGeometry = new THREE.BufferGeometry();
    allGeometry.setAttribute('position', new THREE.Float32BufferAttribute(allPositions, 3));

    const outlineGeometry = new THREE.BufferGeometry();
    outlineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(outlinePositions, 3));
    outlineGeometry.setAttribute('color', new THREE.Float32BufferAttribute(outlineColors, 3));

    return { regionGeometries, allGeometry, outlineGeometry };
  }, [layout]);

  const materials = useMemo(() => {
    const regionMaterials = {} as Record<JapanRegionId, THREE.MeshStandardMaterial>;
    for (const regionId of JAPAN_REGION_IDS) {
      regionMaterials[regionId] = new THREE.MeshStandardMaterial({
        color: REGION_COLORS[regionId],
        emissive: REGION_COLORS[regionId],
        emissiveIntensity: 0.52,
        roughness: 0.34,
        metalness: 0.18,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
      });
    }
    return regionMaterials;
  }, []);

  useEffect(() => () => {
    terrain.regionGeometries.forEach((entry) => entry.geometry.dispose());
    terrain.allGeometry.dispose();
    terrain.outlineGeometry.dispose();
    Object.values(materials).forEach((material) => material.dispose());
  }, [terrain, materials]);

  const markers = useMemo(() => layout.prefectures.map((prefecture) => ({
    id: prefecture.id,
    x: prefecture.marker.x,
    z: prefecture.marker.z,
    color: REGION_COLORS[prefecture.regionId],
  })), [layout]);

  const markerRef = useRef<THREE.InstancedMesh>(null);
  const floatRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const scanRef = useRef<THREE.Mesh>(null);

  useLayoutEffect(() => {
    const mesh = markerRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    markers.forEach((marker, index) => {
      dummy.position.set(marker.x, 0.55, marker.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      tint.set(marker.color).lerp(new THREE.Color('#ffffff'), 0.18);
      mesh.setColorAt(index, tint);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [markers]);

  useFrame(({ clock }, delta) => {
    if (floatRef.current) floatRef.current.position.y = floatHeight + Math.sin(clock.elapsedTime * 0.6) * 0.12;
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.18;
    if (scanRef.current) {
      const phase = (clock.elapsedTime * 0.13) % 1;
      scanRef.current.position.y = 0.52 + phase * (floatHeight + 1.5);
      const material = scanRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.05 + Math.sin(phase * Math.PI) * 0.06;
    }
  });

  return <group position={[0, ISLAND_SURFACE_Y, 0]}>
    <HologramBase radius={baseRadius} floatHeight={floatHeight} ringRef={ringRef} />
    <ScanDisc radius={baseRadius} scanRef={scanRef} />

    <group ref={floatRef} position={[0, floatHeight, 0]} scale={mapScale} rotation={[walkMode ? 0.38 : 0, 0, 0]}>
      {terrain.regionGeometries.map((entry) => (
        <mesh key={entry.regionId} geometry={entry.geometry} material={materials[entry.regionId]} position={[0, 0.03, 0]} />
      ))}
      <mesh geometry={terrain.allGeometry} position={[0, -0.12, 0]}>
        <meshBasicMaterial color="#0b2b33" transparent opacity={0.62} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <lineSegments geometry={terrain.outlineGeometry} position={[0, 0.045, 0]}>
        <lineBasicMaterial vertexColors transparent opacity={0.62} depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
      <instancedMesh ref={markerRef} args={[undefined, undefined, markers.length]} frustumCulled={false}>
        <coneGeometry args={[0.34, 0.95, 6]} />
        <meshStandardMaterial color="#ffffff" emissive={HOLO_CYAN} emissiveIntensity={0.4} roughness={0.35} metalness={0.16} toneMapped={false} />
      </instancedMesh>
    </group>

    <pointLight position={[0, 1.4, 0]} color={HOLO_CYAN} intensity={0.55} distance={baseRadius * 3.4} decay={2} />
  </group>;
}

function HologramBase({ radius, floatHeight, ringRef }: { radius: number; floatHeight: number; ringRef: React.RefObject<THREE.Group> }) {
  const ticks = useMemo(() => Array.from({ length: 10 }, (_, index) => {
    const angle = (index / 10) * Math.PI * 2;
    return {
      key: index,
      x: Math.cos(angle) * radius * 0.84,
      z: Math.sin(angle) * radius * 0.84,
      rotation: -angle,
    };
  }), [radius]);

  return <group>
    <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius * 1.28, 40]} />
      <meshStandardMaterial color="#071018" roughness={0.96} metalness={0.05} />
    </mesh>
    <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[radius * 0.97, radius * 1.05, 0.4, 36, 1]} />
      <meshStandardMaterial color="#152430" roughness={0.52} metalness={0.55} />
    </mesh>
    <mesh position={[0, 0.42, 0]}>
      <cylinderGeometry args={[radius, radius * 0.97, 0.08, 36, 1]} />
      <meshStandardMaterial color="#274250" roughness={0.35} metalness={0.62} />
    </mesh>
    <mesh position={[0, 0.38, 0]}>
      <cylinderGeometry args={[radius * 1.015, radius * 1.05, 0.1, 36, 1]} />
      <meshStandardMaterial color="#6b4a2f" roughness={0.72} metalness={0.28} />
    </mesh>
    <mesh position={[0, 0.445, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 1.005, radius * 1.045, 56]} />
      <meshBasicMaterial color="#f0c36b" transparent opacity={0.78} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
    </mesh>

    <mesh position={[0, 0.47, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.9, radius * 0.965, 56]} />
      <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.475, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.55, radius * 0.59, 44]} />
      <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.44} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>

    <group ref={ringRef} position={[0, 0.49, 0]}>
      {ticks.map((tick) => <mesh key={tick.key} position={[tick.x, 0, tick.z]} rotation={[0, tick.rotation, 0]}>
        <boxGeometry args={[0.1, 0.05, 0.72]} />
        <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.68} depthWrite={false} toneMapped={false} />
      </mesh>)}
    </group>

    <mesh position={[0, 0.5 + (floatHeight - 0.5) / 2, 0]}>
      <cylinderGeometry args={[radius * 0.52, radius * 0.8, floatHeight - 0.5, 32, 1, true]} />
      <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.055} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>

    {[0, 1, 2, 3].map((index) => {
      const angle = Math.PI / 4 + (index / 4) * Math.PI * 2;
      return <group key={index} position={[Math.cos(angle) * radius * 0.98, 0, Math.sin(angle) * radius * 0.98]}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.1, 1.25, 6]} />
          <meshStandardMaterial color="#2c4350" roughness={0.6} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[0.28, 0.24, 0.28]} />
          <meshStandardMaterial color="#8c3c32" emissive={HOLO_CYAN} emissiveIntensity={0.6} roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[0.36, 0.32, 0.36]} />
          <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.13} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      </group>;
    })}
  </group>;
}

function ScanDisc({ radius, scanRef }: { radius: number; scanRef: React.RefObject<THREE.Mesh> }) {
  return <mesh ref={scanRef} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[radius * 0.86, 40]} />
    <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </mesh>;
}

interface TreeInstance {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotation: number;
  color: string;
}

interface LanternInstance {
  x: number;
  y: number;
  z: number;
  scale: number;
}

/**
 * 神社島戶外場景：
 * 入口大鳥居 → InstancedMesh 森林參道與石燈籠 → 石階 → 山頂拜殿。
 * 山丘高度與 islandLayout.shrineTerrainHeight 共用，角色可以真的走上階梯。
 */
export function ShrineLandmark({ walkMode, night }: { walkMode: boolean; night: boolean }) {
  const treeRefs = {
    trunk: useRef<THREE.InstancedMesh>(null),
    lower: useRef<THREE.InstancedMesh>(null),
    upper: useRef<THREE.InstancedMesh>(null),
  };
  const lanternRefs = {
    base: useRef<THREE.InstancedMesh>(null),
    post: useRef<THREE.InstancedMesh>(null),
    light: useRef<THREE.InstancedMesh>(null),
    roof: useRef<THREE.InstancedMesh>(null),
  };
  const stairRef = useRef<THREE.InstancedMesh>(null);

  const trees = useMemo<TreeInstance[]>(() => {
    const rows = walkMode ? 9 : 6;
    const columns = walkMode ? 6 : 4;
    const items: TreeInstance[] = [];
    for (let row = 0; row < rows; row += 1) {
      const z = 6.7 - (row / Math.max(1, rows - 1)) * 12.6;
      for (let column = 0; column < columns; column += 1) {
        const side = column % 2 === 0 ? -1 : 1;
        const layer = Math.floor(column / 2);
        const jitter = Math.sin(row * 12.9898 + column * 78.233) * 0.26;
        const x = side * (2.55 + layer * 1.05 + jitter);
        items.push({
          x,
          y: shrineTerrainHeight(x, z),
          z,
          scale: 0.74 + ((row * 7 + column * 13) % 11) / 24,
          rotation: (row * 1.7 + column * 0.9) % Math.PI,
          color: (row + column) % 2 === 0 ? '#2f6b43' : '#4f8f5c',
        });
      }
    }
    return items;
  }, [walkMode]);

  const lanterns = useMemo<LanternInstance[]>(() => {
    const rows = walkMode ? 8 : 5;
    const items: LanternInstance[] = [];
    for (let row = 0; row < rows; row += 1) {
      const z = 6.5 - row * 0.95;
      for (const side of [-1, 1]) {
        const x = side * 2.15;
        items.push({ x, y: shrineTerrainHeight(x, z), z, scale: 0.9 });
      }
    }
    return items;
  }, [walkMode]);

  const stepCount = 12;
  const stepDepth = (SHRINE_STAIR_START_Z - SHRINE_STAIR_END_Z) / stepCount;
  const stepRise = (SHRINE_PLATEAU_Y - ISLAND_SURFACE_Y) / stepCount;

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    trees.forEach((tree, index) => {
      const place = (mesh: THREE.InstancedMesh | null, y: number, scale: number) => {
        if (!mesh) return;
        dummy.position.set(tree.x, tree.y + y * tree.scale, tree.z);
        dummy.rotation.set(0, tree.rotation, 0);
        dummy.scale.setScalar(tree.scale * scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      };
      place(treeRefs.trunk.current, 0.35, 1);
      place(treeRefs.lower.current, 0.9, 1);
      place(treeRefs.upper.current, 1.3, 1);
      treeRefs.lower.current?.setColorAt(index, tint.set(tree.color));
      treeRefs.upper.current?.setColorAt(index, tint.set(tree.color).offsetHSL(0, 0, 0.08));
    });
    for (const mesh of [treeRefs.trunk.current, treeRefs.lower.current, treeRefs.upper.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [trees]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    lanterns.forEach((lantern, index) => {
      const place = (mesh: THREE.InstancedMesh | null, y: number, scale: THREE.Vector3) => {
        if (!mesh) return;
        dummy.position.set(lantern.x, lantern.y + y * lantern.scale, lantern.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.copy(scale).multiplyScalar(lantern.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      };
      place(lanternRefs.base.current, 0.06, new THREE.Vector3(1, 1, 1));
      place(lanternRefs.post.current, 0.4, new THREE.Vector3(1, 1, 1));
      place(lanternRefs.light.current, 0.82, new THREE.Vector3(1, 1, 1));
      place(lanternRefs.roof.current, 1.02, new THREE.Vector3(1, 1, 1));
    });
    for (const mesh of [lanternRefs.base.current, lanternRefs.post.current, lanternRefs.light.current, lanternRefs.roof.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [lanterns]);

  useLayoutEffect(() => {
    const mesh = stairRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let index = 0; index < stepCount; index += 1) {
      const height = (index + 1) * stepRise;
      dummy.position.set(0, ISLAND_SURFACE_Y + height / 2, SHRINE_STAIR_START_Z - (index + 0.5) * stepDepth);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, height, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [stepCount, stepDepth, stepRise]);

  const stairAngle = Math.atan2(SHRINE_PLATEAU_Y - ISLAND_SURFACE_Y, SHRINE_STAIR_START_Z - SHRINE_STAIR_END_Z);
  const stairLength = Math.hypot(SHRINE_PLATEAU_Y - ISLAND_SURFACE_Y, SHRINE_STAIR_START_Z - SHRINE_STAIR_END_Z);
  const stairMidZ = (SHRINE_STAIR_START_Z + SHRINE_STAIR_END_Z) / 2;

  return <group position={[0, ISLAND_SURFACE_Y, 0]}>
    {/* 入口大鳥居 */}
    <group position={[0, 0, 5.25]}>
      {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.27, 3.1, 8]} />
        <meshStandardMaterial color="#c2452f" roughness={0.86} flatShading />
      </mesh>)}
      <mesh position={[0, 3.2, 0]} castShadow><boxGeometry args={[5.2, 0.28, 0.44]} /><meshStandardMaterial color="#8c3327" roughness={0.85} flatShading /></mesh>
      <mesh position={[0, 2.78, 0]}><boxGeometry args={[4.3, 0.18, 0.34]} /><meshStandardMaterial color="#e26d51" roughness={0.85} flatShading /></mesh>
      <mesh position={[0, 3.02, 0]}><boxGeometry args={[1.1, 0.34, 0.18]} /><meshStandardMaterial color="#2f3439" roughness={0.7} /></mesh>
    </group>

    {/* 山丘與山頂平台 */}
    {[
      { radius: 5.6, top: 5.0, height: 0.5, y: 0.25, color: '#5b7a4e' },
      { radius: 5.0, top: 4.7, height: 0.5, y: 0.75, color: '#648a55' },
      { radius: 4.7, top: 4.4, height: 0.44, y: 1.22, color: '#6f9860' },
    ].map((tier, index) => <mesh key={`shrine-tier-${index}`} position={[0, tier.y, SHRINE_MOUND_Z]} castShadow receiveShadow>
      <cylinderGeometry args={[tier.top, tier.radius, tier.height, 10]} />
      <meshStandardMaterial color={tier.color} roughness={0.98} flatShading />
    </mesh>)}

    {/* 石階參道 */}
    <instancedMesh ref={stairRef} args={[undefined, undefined, stepCount]} castShadow receiveShadow frustumCulled={false}>
      <boxGeometry args={[3.0, 1, stepDepth]} />
      <meshStandardMaterial color="#c9c1ae" roughness={0.98} flatShading />
    </instancedMesh>
    {[-1.62, 1.62].map((x) => <mesh key={`stair-rail-${x}`} position={[x, ISLAND_SURFACE_Y + (SHRINE_PLATEAU_Y - ISLAND_SURFACE_Y) / 2 + 0.12, stairMidZ]} rotation={[stairAngle, 0, 0]} castShadow>
      <boxGeometry args={[0.18, 0.24, stairLength]} />
      <meshStandardMaterial color="#a89f8c" roughness={0.98} flatShading />
    </mesh>)}

    {/* 森系參道：InstancedMesh 深淺綠喬木 */}
    <instancedMesh ref={treeRefs.trunk} args={[undefined, undefined, trees.length]} castShadow frustumCulled={false}>
      <cylinderGeometry args={[0.1, 0.16, 0.7, 5]} />
      <meshStandardMaterial color="#5d4030" roughness={1} />
    </instancedMesh>
    <instancedMesh ref={treeRefs.lower} args={[undefined, undefined, trees.length]} castShadow frustumCulled={false}>
      <coneGeometry args={[0.62, 1.15, 6]} />
      <meshStandardMaterial color="#ffffff" roughness={0.94} flatShading />
    </instancedMesh>
    <instancedMesh ref={treeRefs.upper} args={[undefined, undefined, trees.length]} castShadow frustumCulled={false}>
      <coneGeometry args={[0.42, 0.9, 6]} />
      <meshStandardMaterial color="#ffffff" roughness={0.94} flatShading />
    </instancedMesh>

    {/* 石燈籠：四件式低面數幾何，以 InstancedMesh 共用材質 */}
    <instancedMesh ref={lanternRefs.base} args={[undefined, undefined, lanterns.length]} castShadow frustumCulled={false}>
      <cylinderGeometry args={[0.17, 0.22, 0.12, 6]} />
      <meshStandardMaterial color="#9a958a" roughness={0.98} flatShading />
    </instancedMesh>
    <instancedMesh ref={lanternRefs.post} args={[undefined, undefined, lanterns.length]} castShadow frustumCulled={false}>
      <cylinderGeometry args={[0.07, 0.1, 0.68, 6]} />
      <meshStandardMaterial color="#8f8a80" roughness={0.98} flatShading />
    </instancedMesh>
    <instancedMesh ref={lanternRefs.light} args={[undefined, undefined, lanterns.length]} frustumCulled={false}>
      <boxGeometry args={[0.24, 0.24, 0.24]} />
      <meshStandardMaterial color="#ffe9bd" emissive="#ffb347" emissiveIntensity={night ? 1.7 : 0.85} roughness={0.6} flatShading />
    </instancedMesh>
    <instancedMesh ref={lanternRefs.roof} args={[undefined, undefined, lanterns.length]} castShadow frustumCulled={false}>
      <coneGeometry args={[0.28, 0.2, 4]} />
      <meshStandardMaterial color="#6d675d" roughness={0.96} flatShading />
    </instancedMesh>

    {/* 山頂拜殿：屋頂、賽錢箱、鈴緒、注連繩 */}
    <group position={[0, SHRINE_PLATEAU_Y, SHRINE_MOUND_Z]}>
      <mesh position={[0, 0.11, 0]} receiveShadow>
        <boxGeometry args={[4.8, 0.22, 3.8]} />
        <meshStandardMaterial color="#b9b09c" roughness={0.98} flatShading />
      </mesh>
      <mesh position={[0, 0.28, 0.9]} castShadow>
        <boxGeometry args={[4.2, 0.16, 1.0]} />
        <meshStandardMaterial color="#8a5a3a" roughness={0.92} flatShading />
      </mesh>
      <mesh position={[0, 1.0, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 1.45, 2.6]} />
        <meshStandardMaterial color="#f3ead8" roughness={0.95} flatShading />
      </mesh>
      {[-1.55, -0.52, 0.52, 1.55].map((x) => <mesh key={`shrine-pillar-${x}`} position={[x, 0.95, 1.12]} castShadow>
        <boxGeometry args={[0.16, 1.5, 0.16]} />
        <meshStandardMaterial color="#8c3c32" roughness={0.9} flatShading />
      </mesh>)}
      <mesh position={[0, 0.95, 1.13]}>
        <boxGeometry args={[2.0, 1.1, 0.04]} />
        <meshStandardMaterial color={night ? '#ffdca0' : '#5a4032'} emissive={night ? '#ffb45a' : '#000000'} emissiveIntensity={night ? 0.7 : 0} />
      </mesh>

      <GabledRoof width={4.7} depth={3.5} rise={0.9} y={1.78} color="#3c4a50" />
      <GabledRoof width={3.5} depth={2.6} rise={0.62} y={2.32} color="#334247" />
      <mesh position={[0, 2.96, 0]}>
        <boxGeometry args={[2.9, 0.13, 0.18]} />
        <meshStandardMaterial color="#263238" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.14, 0]}>
        <coneGeometry args={[0.08, 0.4, 4]} />
        <meshStandardMaterial color="#d4a94a" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* 注連繩與紙垂 */}
      <mesh position={[0, 1.62, 1.32]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 3.2, 8]} />
        <meshStandardMaterial color="#d8c48c" roughness={0.9} />
      </mesh>
      {[-1.1, -0.35, 0.4, 1.15].map((x) => <group key={`shide-${x}`} position={[x, 1.52, 1.36]}>
        <mesh position={[0, -0.15, 0]}><boxGeometry args={[0.12, 0.3, 0.03]} /><meshStandardMaterial color="#fbf8ee" roughness={0.9} /></mesh>
        <mesh position={[0.05, -0.31, 0]} rotation={[0, 0, 0.35]}><boxGeometry args={[0.1, 0.24, 0.03]} /><meshStandardMaterial color="#fbf8ee" roughness={0.9} /></mesh>
      </group>)}

      {/* 鈴緒與鈴 */}
      <mesh position={[0.85, 1.24, 1.45]}>
        <cylinderGeometry args={[0.035, 0.045, 1.1, 6]} />
        <meshStandardMaterial color="#b83f32" roughness={0.85} />
      </mesh>
      {[0, 1, 2].map((index) => <mesh key={`bell-rope-${index}`} position={[0.85, 1.05 + index * 0.25, 1.45]}>
        <cylinderGeometry args={[0.052, 0.052, 0.05, 6]} />
        <meshStandardMaterial color="#fbf8ee" roughness={0.9} />
      </mesh>)}
      <mesh position={[0.85, 1.86, 1.45]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#d4a94a" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* 賽錢箱 */}
      <group position={[0, 0.34, 1.95]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.46, 0.6]} />
          <meshStandardMaterial color="#5b3f2c" roughness={0.92} flatShading />
        </mesh>
        {[-0.5, -0.25, 0, 0.25, 0.5].map((x) => <mesh key={`offering-slat-${x}`} position={[x, 0.25, 0]}>
          <boxGeometry args={[0.06, 0.05, 0.5]} />
          <meshStandardMaterial color="#3f2a1d" roughness={0.9} />
        </mesh>)}
        <mesh position={[0, 0.05, 0.32]}>
          <boxGeometry args={[0.6, 0.2, 0.02]} />
          <meshStandardMaterial color="#d4a94a" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>

      {/* 拜殿前石階 */}
      {[0, 1, 2].map((index) => <mesh key={`shrine-step-${index}`} position={[0, 0.12 - index * 0.08, 1.9 + index * 0.2]}>
        <boxGeometry args={[2.4, 0.16, 0.24]} />
        <meshStandardMaterial color="#c9c1ae" roughness={0.98} flatShading />
      </mesh>)}

      {[-2.0, 2.0].map((x) => <group key={`shrine-front-lantern-${x}`} position={[x, 0.22, 1.65]}>
        <mesh position={[0, 0.32, 0]}><cylinderGeometry args={[0.06, 0.08, 0.64, 6]} /><meshStandardMaterial color="#8f8a80" roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 0.7, 0]}><boxGeometry args={[0.22, 0.22, 0.22]} /><meshStandardMaterial color="#ffe9bd" emissive="#ffb347" emissiveIntensity={night ? 1.6 : 0.8} /></mesh>
      </group>)}
    </group>
  </group>;
}

function GabledRoof({ width, depth, rise, y, color }: { width: number; depth: number; rise: number; y: number; color: string }) {
  const planeLength = Math.hypot(depth / 2, rise);
  const angle = Math.atan2(rise, depth / 2);
  return <group position={[0, y, 0]}>
    {[-1, 1].map((side) => <mesh key={side} position={[0, rise / 2, (side * depth) / 4]} rotation={[side * angle, 0, 0]} castShadow>
      <boxGeometry args={[width, 0.12, planeLength]} />
      <meshStandardMaterial color={color} roughness={0.85} flatShading />
    </mesh>)}
    <mesh position={[0, rise, 0]}>
      <boxGeometry args={[width * 1.04, 0.14, 0.2]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  </group>;
}
