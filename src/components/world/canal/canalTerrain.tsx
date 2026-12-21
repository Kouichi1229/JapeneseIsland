'use client';

import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NIGHT_AMBER } from '../nightLighting';
import type { WorldTheme } from '../WorldScene';
import { CANAL_BRIDGES, CANAL_STAIRS, CANAL_STAIR_STEPS, canalBridgeDeckY } from '../islandLayout';
import {
  CANAL_HALF,
  CORNER_RADIUS,
  HALF_LENGTH,
  HALF_WIDTH,
  LOWER_OUTER,
  LOWER_Y,
  SEASON_STRIPS,
  SLOPE_OUTER,
  UPPER_OUTER,
  WALK_Y,
  WATER_Y,
} from './canalSceneConfig';

export function IslandBase({ theme }: { theme: WorldTheme }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const w = HALF_WIDTH;
    const l = HALF_LENGTH;
    const r = CORNER_RADIUS;
    shape.moveTo(-w + r, -l);
    shape.lineTo(w - r, -l);
    shape.quadraticCurveTo(w, -l, w, -l + r);
    shape.lineTo(w, l - r);
    shape.quadraticCurveTo(w, l, w - r, l);
    shape.lineTo(-w + r, l);
    shape.quadraticCurveTo(-w, l, -w, l - r);
    shape.lineTo(-w, -l + r);
    shape.quadraticCurveTo(-w, -l, -w + r, -l);
    const slab = new THREE.ExtrudeGeometry(shape, { depth: 4.2, bevelEnabled: false, curveSegments: 6 });
    slab.rotateX(-Math.PI / 2);
    return slab;
  }, []);
  const earth = theme === 'night' ? '#3b4257' : theme === 'sunset' ? '#8a655a' : '#8d7154';
  return <mesh geometry={geometry} position={[0, -2.9, 0]} castShadow receiveShadow>
    <meshStandardMaterial color={earth} roughness={0.97} flatShading />
  </mesh>;
}

/** 石階梯：由上層大道沿草坡下降到下層親水步道，踏面高度與 getCanalTerrainHeight 一致。 */
function CanalStairs({ theme }: { theme: WorldTheme }) {
  const rise = WALK_Y - LOWER_Y;
  const run = SLOPE_OUTER - LOWER_OUTER;
  const stepRun = run / CANAL_STAIR_STEPS;
  const stepRise = rise / CANAL_STAIR_STEPS;
  const slopeAngle = Math.atan2(rise, run);
  const stone = theme === 'night' ? '#7f8798' : '#d3c9b6';
  const stoneDark = theme === 'night' ? '#697184' : '#b9ad96';
  return <>
    {CANAL_STAIRS.map((stair) => <group key={`stair-${stair.side}-${stair.z}`} position={[0, 0, stair.z]}>
      {Array.from({ length: CANAL_STAIR_STEPS }, (_, index) => {
        const top = LOWER_Y + stepRise * (index + 1);
        const base = LOWER_Y - 0.28;
        const x = LOWER_OUTER + stepRun * (index + 0.5);
        return <mesh key={index} position={[stair.side * x, (top + base) / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[stepRun + 0.05, top - base, stair.halfWidth * 2]} />
          <meshStandardMaterial color={index % 2 ? stone : stoneDark} roughness={0.95} flatShading />
        </mesh>;
      })}
      {[1, -1].map((edge) => <mesh
        key={`rail-${edge}`}
        position={[stair.side * (LOWER_OUTER + run / 2), (LOWER_Y + WALK_Y) / 2 + 0.3, edge * (stair.halfWidth + 0.14)]}
        rotation={[0, 0, stair.side * slopeAngle]}
        castShadow
      >
        <boxGeometry args={[Math.hypot(run, rise) + 0.4, 0.52, 0.24]} />
        <meshStandardMaterial color={stoneDark} roughness={0.95} flatShading />
      </mesh>)}
      <mesh position={[stair.side * (LOWER_OUTER - 0.35), LOWER_Y - 0.12, 0]} receiveShadow>
        <boxGeometry args={[0.9, 0.24, stair.halfWidth * 2 + 0.3]} />
        <meshStandardMaterial color={stone} roughness={0.94} flatShading />
      </mesh>
    </group>)}
  </>;
}

export function Embankments({ theme }: { theme: WorldTheme }) {
  const rise = WALK_Y - LOWER_Y;
  const slopeRun = SLOPE_OUTER - LOWER_OUTER;
  const slopeAngle = Math.atan2(rise, slopeRun);
  const slopeWidth = Math.hypot(slopeRun, rise) + 0.12;
  const lowerWidth = LOWER_OUTER - CANAL_HALF;
  const upperWidth = UPPER_OUTER - SLOPE_OUTER;
  const stone = theme === 'night' ? '#6f7789' : '#d5cbb8';
  const stoneDark = theme === 'night' ? '#5d6577' : '#c2b7a1';
  const sand = theme === 'night' ? '#777263' : '#e5d3a9';
  return <>
    {SEASON_STRIPS.map((strip) => {
      const length = strip.to - strip.from;
      const centerZ = (strip.from + strip.to) / 2;
      const grass = theme === 'night' ? strip.nightGrass : strip.grass;
      return <group key={strip.key}>
        {[1, -1].map((side) => <group key={side}>
          {/* 下層親水石砌步道 */}
          <mesh position={[side * (CANAL_HALF + lowerWidth / 2), LOWER_Y - 0.4, centerZ]} receiveShadow>
            <boxGeometry args={[lowerWidth, 0.8, length]} />
            <meshStandardMaterial color={stone} roughness={0.94} flatShading />
          </mesh>
          {/* 緊鄰水面的親水砂岸 */}
          <mesh position={[side * (CANAL_HALF + 0.45), LOWER_Y - 0.02, centerZ]} receiveShadow>
            <boxGeometry args={[0.9, 0.08, length]} />
            <meshStandardMaterial color={sand} roughness={0.98} flatShading />
          </mesh>
          {/* 高起的綠草斜坡堤防 */}
          <mesh position={[side * (LOWER_OUTER + slopeRun / 2), (LOWER_Y + WALK_Y) / 2 - 0.15, centerZ]} rotation={[0, 0, side * slopeAngle]} receiveShadow>
            <boxGeometry args={[slopeWidth, 0.3, length]} />
            <meshStandardMaterial color={grass} roughness={0.97} flatShading />
          </mesh>
          {/* 上層四季樹林大道 */}
          <mesh position={[side * (SLOPE_OUTER + upperWidth / 2), WALK_Y - 0.6, centerZ]} receiveShadow>
            <boxGeometry args={[upperWidth, 1.2, length]} />
            <meshStandardMaterial color={stoneDark} roughness={0.95} flatShading />
          </mesh>
          {/* 島緣草地 */}
          <mesh position={[side * ((UPPER_OUTER + HALF_WIDTH) / 2), WALK_Y - 0.6, centerZ]} receiveShadow>
            <boxGeometry args={[HALF_WIDTH - UPPER_OUTER, 1.2, length]} />
            <meshStandardMaterial color={grass} roughness={0.97} flatShading />
          </mesh>
          {/* 親水步道的石砌接縫 */}
          {Array.from({ length: 11 }, (_, index) => <mesh key={`joint-${index}`} position={[side * (CANAL_HALF + lowerWidth / 2), LOWER_Y + 0.006, -HALF_LENGTH + 6 + index * 9]}>
            <boxGeometry args={[lowerWidth, 0.02, 0.09]} />
            <meshStandardMaterial color={stoneDark} roughness={0.95} />
          </mesh>)}
        </group>)}
      </group>;
    })}
    {/* 水岸石砌擋土牆（牆頂與下層步道齊平） */}
    {[1, -1].map((side) => <mesh key={`wall-${side}`} position={[side * (CANAL_HALF + 0.14), (WATER_Y + LOWER_Y) / 2 - 0.2, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.28, LOWER_Y - WATER_Y + 0.44, HALF_LENGTH * 2 - 1.6]} />
      <meshStandardMaterial color={stoneDark} roughness={0.95} flatShading />
    </mesh>)}
    {/* 河兩端的水閘石堰 */}
    {[-1, 1].map((side) => <mesh key={`weir-${side}`} position={[0, (WATER_Y + LOWER_Y) / 2 - 0.1, side * (HALF_LENGTH - 1.2)]} receiveShadow>
      <boxGeometry args={[CANAL_HALF * 2 + 1.6, LOWER_Y - WATER_Y + 0.7, 0.9]} />
      <meshStandardMaterial color="#9a9186" roughness={0.96} flatShading />
    </mesh>)}
    <CanalStairs theme={theme} />
  </>;
}

export function CanalWater({ theme }: { theme: WorldTheme }) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(CANAL_HALF * 2, HALF_LENGTH * 2 - 2, 8, 64), []);
  useFrame(({ clock }) => {
    const position = geometry.attributes.position;
    for (let index = 0; index < position.count; index++) {
      const x = position.getX(index);
      const y = position.getY(index);
      position.setZ(index, Math.sin(y * 0.32 + clock.elapsedTime * 1.1) * 0.03 + Math.cos(x * 1.6 + clock.elapsedTime * 0.7) * 0.018);
    }
    position.needsUpdate = true;
  });
  const color = theme === 'night' ? '#1b3b63' : theme === 'sunset' ? '#c9908f' : '#5fb7cd';
  return <group>
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_Y, 0]} receiveShadow>
      <meshStandardMaterial color={color} roughness={0.18} metalness={0.4} transparent opacity={0.95} />
    </mesh>
    {[-0.7, -0.3, 0.14, 0.52].map((offset, index) => <mesh key={index} position={[offset * CANAL_HALF, WATER_Y + 0.01, index * 17 - 30]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.7, 15]} />
      <meshBasicMaterial color="#eafcff" transparent opacity={theme === 'night' ? 0.12 : 0.24} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </group>;
}

export function CanalBridges({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  const segments = 14;
  return <>{CANAL_BRIDGES.map((bridge) => {
    const deck = theme === 'night' ? '#7d5b46' : '#a9734b';
    const rail = theme === 'night' ? '#7a352d' : '#8c3c32';
    const span = bridge.span;
    const segmentLength = (span * 2) / segments;
    return <group key={bridge.z} position={[0, 0, bridge.z]}>
      {Array.from({ length: segments }, (_, index) => {
        const x0 = -span + segmentLength * index;
        const x1 = x0 + segmentLength;
        const y0 = canalBridgeDeckY(x0, bridge);
        const y1 = canalBridgeDeckY(x1, bridge);
        const yc = canalBridgeDeckY((x0 + x1) / 2, bridge);
        const length = Math.hypot(x1 - x0, y1 - y0);
        const angle = Math.atan2(y1 - y0, x1 - x0);
        return <group key={index}>
          <mesh position={[(x0 + x1) / 2, yc - 0.06, 0]} rotation={[0, 0, angle]} castShadow receiveShadow>
            <boxGeometry args={[length * 0.94, 0.12, bridge.halfWidth * 2]} />
            <meshStandardMaterial color={deck} roughness={0.9} flatShading />
          </mesh>
          {[1, -1].map((edge) => <group key={edge}>
            <mesh position={[(x0 + x1) / 2, yc + 0.5, edge * bridge.halfWidth]} rotation={[0, 0, angle]} castShadow>
              <boxGeometry args={[length, 0.08, 0.09]} />
              <meshStandardMaterial color={rail} roughness={0.85} />
            </mesh>
            <mesh position={[(x0 + x1) / 2, yc + 0.26, edge * bridge.halfWidth]}>
              <boxGeometry args={[length, 0.05, 0.05]} />
              <meshStandardMaterial color={rail} roughness={0.85} />
            </mesh>
          </group>)}
        </group>;
      })}
      {Array.from({ length: 9 }, (_, index) => {
        const x = -span + (span * 2 / 8) * index;
        const y = canalBridgeDeckY(x, bridge);
        return [1, -1].map((edge) => <mesh key={`post-${index}-${edge}`} position={[x, y + 0.26, edge * bridge.halfWidth]} castShadow>
          <boxGeometry args={[0.1, 0.56, 0.1]} />
          <meshStandardMaterial color="#7d4b34" roughness={0.9} flatShading />
        </mesh>);
      })}
      {[-1, 1].map((edge) => [-1, 1].map((zEdge) => <mesh key={`pier-${edge}-${zEdge}`} position={[edge * (CANAL_HALF - 1.1), (WATER_Y + LOWER_Y) / 2 + 0.12, zEdge * (bridge.halfWidth - 0.3)]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, LOWER_Y - WATER_Y + 0.6, 6]} />
        <meshStandardMaterial color="#6f4c33" roughness={0.94} flatShading />
      </mesh>))}
      {[-1, 1].map((edge) => <group key={`bridge-lamp-${edge}`} position={[edge * (span - 0.2), canalBridgeDeckY(span - 0.2, bridge) + 0.72, bridge.halfWidth + 0.16]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 0.9, 5]} />
          <meshStandardMaterial color="#6f4c33" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <boxGeometry args={[0.24, 0.26, 0.24]} />
          <meshStandardMaterial color={night ? '#ffe4b0' : '#f6ecd6'} emissive={NIGHT_AMBER} emissiveIntensity={night ? 2.1 : 0.12} roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.22, 0.16, 4]} />
          <meshStandardMaterial color="#2f2b2c" roughness={0.9} flatShading />
        </mesh>
        {night && <pointLight position={[0, 0.32, 0]} color={NIGHT_AMBER} intensity={0.7} distance={4.5} decay={2} />}
      </group>)}
    </group>;
  })}</>;
}
