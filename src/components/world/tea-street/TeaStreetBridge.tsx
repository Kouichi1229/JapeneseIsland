'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  TEA_STREET_BRIDGE,
  bridgeDeckYAt,
  bridgeLampPositions,
  bridgePierTopY,
  bridgePierXs,
  bridgeProfilePoints,
  bridgeRailPostXs,
} from '../../../features/world/engine/teaStreetBridge';
import InstancedBoxes, { type BoxInstance } from './teaStreetInstancing';

const BRIDGE = TEA_STREET_BRIDGE;

function BridgeDeck() {
  const geometry = useMemo(() => {
    const points = bridgeProfilePoints(28);
    const shape = new THREE.Shape();
    shape.moveTo(points[0].x, points[0].y);
    for (const point of points.slice(1)) shape.lineTo(point.x, point.y);
    for (let index = points.length - 1; index >= 0; index -= 1) {
      shape.lineTo(points[index].x, points[index].undersideY);
    }
    shape.closePath();
    const extruded = new THREE.ExtrudeGeometry(shape, {
      depth: BRIDGE.deckWidth,
      bevelEnabled: false,
      steps: 1,
      curveSegments: 1,
    });
    extruded.translate(0, 0, -BRIDGE.deckWidth / 2);
    return extruded;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} position={[0, 0, BRIDGE.z]} castShadow receiveShadow>
    <meshStandardMaterial color={BRIDGE.colors.deck} roughness={0.94} />
  </mesh>;
}

function BridgeRails() {
  const posts = useMemo(() => {
    const xs = bridgeRailPostXs();
    const items: BoxInstance[] = [];
    for (const side of [-1, 1]) {
      const z = BRIDGE.z + side * (BRIDGE.deckWidth / 2 - 0.08);
      for (const x of xs) {
        items.push({ position: [x, bridgeDeckYAt(x) + BRIDGE.railHeight / 2, z], scale: [0.1, BRIDGE.railHeight, 0.1] });
      }
    }
    return items;
  }, []);
  const bars = useMemo(() => {
    const xs = bridgeRailPostXs();
    const items: BoxInstance[] = [];
    for (const side of [-1, 1]) {
      const z = BRIDGE.z + side * (BRIDGE.deckWidth / 2 - 0.08);
      for (let index = 0; index < xs.length - 1; index += 1) {
        const x1 = xs[index];
        const x2 = xs[index + 1];
        const y1 = bridgeDeckYAt(x1);
        const y2 = bridgeDeckYAt(x2);
        const length = Math.hypot(x2 - x1, y2 - y1);
        const rotation: [number, number, number] = [0, 0, Math.atan2(y2 - y1, x2 - x1)];
        for (const offset of [BRIDGE.railHeight - 0.06, BRIDGE.railHeight * 0.56]) {
          items.push({ position: [(x1 + x2) / 2, (y1 + y2) / 2 + offset, z], scale: [length, 0.07, 0.07], rotation });
        }
      }
    }
    return items;
  }, []);
  const curbs = useMemo(() => {
    const xs = bridgeRailPostXs();
    const items: BoxInstance[] = [];
    for (const side of [-1, 1]) {
      const z = BRIDGE.z + side * (BRIDGE.deckWidth / 2 - 0.05);
      for (let index = 0; index < xs.length - 1; index += 1) {
        const x1 = xs[index];
        const x2 = xs[index + 1];
        const y1 = bridgeDeckYAt(x1);
        const y2 = bridgeDeckYAt(x2);
        items.push({
          position: [(x1 + x2) / 2, (y1 + y2) / 2 - 0.06, z],
          scale: [Math.hypot(x2 - x1, y2 - y1), 0.18, 0.14],
          rotation: [0, 0, Math.atan2(y2 - y1, x2 - x1)],
        });
      }
    }
    return items;
  }, []);
  const railMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: BRIDGE.colors.rail, roughness: 0.86, metalness: 0.08 }), []);
  const curbMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: BRIDGE.colors.deckEdge, roughness: 0.95 }), []);
  return <group>
    <InstancedBoxes items={curbs} material={curbMaterial} />
    <InstancedBoxes items={posts} material={railMaterial} />
    <InstancedBoxes items={bars} material={railMaterial} castShadow={false} />
  </group>;
}

function BridgePiers() {
  const piers = useMemo(() => bridgePierXs().map((x) => {
    const top = bridgePierTopY(x);
    return { x, top, height: top - BRIDGE.riverbedY };
  }), []);
  return <group>
    {piers.map((pier) => <group key={`pier-${pier.x}`}>
      <mesh position={[pier.x, BRIDGE.riverbedY + pier.height / 2, BRIDGE.z]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <cylinderGeometry args={[BRIDGE.pierRadius * 0.86, BRIDGE.pierRadius * 1.16, pier.height, 4]} />
        <meshStandardMaterial color={BRIDGE.colors.pier} roughness={0.97} flatShading />
      </mesh>
      <mesh position={[pier.x, pier.top - 0.05, BRIDGE.z]} rotation={[0, Math.PI / 4, 0]}>
        <cylinderGeometry args={[BRIDGE.pierRadius * 1.04, BRIDGE.pierRadius * 1.04, 0.12, 4]} />
        <meshStandardMaterial color={BRIDGE.colors.abutment} roughness={0.96} flatShading />
      </mesh>
    </group>)}
  </group>;
}

function BridgeAbutments() {
  const height = BRIDGE.abutmentTopY - BRIDGE.riverbedY;
  const centerY = (BRIDGE.abutmentTopY + BRIDGE.riverbedY) / 2;
  const quayHeight = BRIDGE.quayTopY - BRIDGE.riverbedY;
  return <group>
    <mesh position={[BRIDGE.nearX + 0.12, centerY, BRIDGE.z]} receiveShadow castShadow>
      <boxGeometry args={[BRIDGE.abutmentHalfDepthX * 2, height, BRIDGE.abutmentHalfWidthZ * 2]} />
      <meshStandardMaterial color={BRIDGE.colors.abutment} roughness={0.97} flatShading />
    </mesh>
    <mesh position={[BRIDGE.farX - 0.12, centerY, BRIDGE.z]} receiveShadow castShadow>
      <boxGeometry args={[BRIDGE.abutmentHalfDepthX * 2, height, BRIDGE.abutmentHalfWidthZ * 2]} />
      <meshStandardMaterial color={BRIDGE.colors.abutment} roughness={0.97} flatShading />
    </mesh>
    {/* 對岸石堤：橋端整段埋進堤體，不會停在半空。 */}
    <mesh position={[(BRIDGE.quayNearX + BRIDGE.quayFarX) / 2, BRIDGE.riverbedY + quayHeight / 2, BRIDGE.z]} receiveShadow castShadow>
      <boxGeometry args={[BRIDGE.quayNearX - BRIDGE.quayFarX, quayHeight, BRIDGE.quayHalfLength * 2]} />
      <meshStandardMaterial color={BRIDGE.colors.quay} roughness={0.98} flatShading />
    </mesh>
    <mesh position={[(BRIDGE.quayNearX + BRIDGE.quayFarX) / 2, BRIDGE.quayTopY + 0.035, BRIDGE.z]} receiveShadow>
      <boxGeometry args={[BRIDGE.quayNearX - BRIDGE.quayFarX + 0.16, 0.07, BRIDGE.quayHalfLength * 2 + 0.16]} />
      <meshStandardMaterial color={BRIDGE.colors.deckEdge} roughness={0.94} />
    </mesh>
  </group>;
}

function BridgeLamp({ x, y, z }: { x: number; y: number; z: number }) {
  return <group position={[x, y, z]}>
    <mesh position={[0, 0.08, 0]} castShadow>
      <boxGeometry args={[0.34, 0.16, 0.34]} />
      <meshStandardMaterial color={BRIDGE.colors.lamp} roughness={0.96} flatShading />
    </mesh>
    <mesh position={[0, 0.52, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.09, 0.74, 6]} />
      <meshStandardMaterial color={BRIDGE.colors.lamp} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, 0.99, 0]}>
      <boxGeometry args={[0.3, 0.3, 0.3]} />
      <meshStandardMaterial color="#ffe6b8" emissive={BRIDGE.colors.lampGlow} emissiveIntensity={1.5} roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.22, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.28, 0.22, 4]} />
      <meshStandardMaterial color={BRIDGE.colors.lamp} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, 1.36, 0]}>
      <sphereGeometry args={[0.055, 8, 6]} />
      <meshStandardMaterial color={BRIDGE.colors.lamp} roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.99, 0]}>
      <sphereGeometry args={[0.32, 10, 8]} />
      <meshBasicMaterial color={BRIDGE.colors.lampGlow} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  </group>;
}

/** 淺野川石橋：連續拱形橋面、雙側欄杆立柱、兩座水中橋墩、兩端橋台與四顆橋頭燈。 */
export default function TeaStreetBridge() {
  const lamps = useMemo(() => bridgeLampPositions(), []);
  return <group>
    <BridgeAbutments />
    <BridgePiers />
    <BridgeDeck />
    <BridgeRails />
    {lamps.map((lamp) => <BridgeLamp key={`bridge-lamp-${lamp.x}-${lamp.z}`} x={lamp.x} y={lamp.y} z={lamp.z} />)}
  </group>;
}
