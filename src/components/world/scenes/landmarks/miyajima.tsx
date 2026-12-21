'use client';

import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { IslandSpot } from '../../../../types';
import { GameIcon } from '../../../ui/GameIcons';
import {
  ISLAND_SURFACE_Y,
  MIYAJIMA_BASE_RADIUS,
  MIYAJIMA_LOOKOUT_RADIUS,
  MIYAJIMA_OFFSET,
  MIYAJIMA_STAIR_HALF_WIDTH,
  MIYAJIMA_STAIR_OUTSET,
  MIYAJIMA_STAIR_STEPS,
  MIYAJIMA_SUMMIT_RADIUS,
  MIYAJIMA_SUMMIT_Y,
  getMiyajimaTerrainHeight,
} from '../../islandLayout';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../nightLighting';
import { SPOT_LANDMARK_CLASS } from '../../WorldFloatLabel';
import { Lantern, Tree } from '../worldDecor';

/**
 * 廣島宮島・彌山：放大約 2 倍的山體、正面石階、環山斜坡與山頂木造瞭望台。
 * 山體半徑、階高與平台高度全部取自 islandLayout 的 MIYAJIMA_* 常數，
 * 角色與 NPC 的站立高度則由 getMiyajimaTerrainHeight 回傳，兩者同源不穿模。
 */
export function MiyajimaMountain({ night, onVisit }: { night: boolean; onVisit: () => void }) {
  const [cx, cz] = MIYAJIMA_OFFSET;
  const rise = MIYAJIMA_SUMMIT_Y - ISLAND_SURFACE_Y;
  const stairSpan = MIYAJIMA_BASE_RADIUS - MIYAJIMA_SUMMIT_RADIUS;
  const stepDepth = stairSpan / MIYAJIMA_STAIR_STEPS;
  const stepRise = rise / MIYAJIMA_STAIR_STEPS;
  const stairOuter = MIYAJIMA_BASE_RADIUS + MIYAJIMA_STAIR_OUTSET;
  const stairInner = MIYAJIMA_SUMMIT_RADIUS + MIYAJIMA_STAIR_OUTSET;
  const trees = useMemo(() => {
    const items: { x: number; z: number; y: number; scale: number }[] = [];
    for (let index = 0; index < 10; index += 1) {
      const angle = 0.9 + index * 0.6283;
      const distance = MIYAJIMA_BASE_RADIUS * (0.46 + (index % 3) * 0.14);
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      // 石階走廊與山頂平台一律不種樹，避免松樹從階梯中間或瞭望台長出來。
      if (z > -0.35 && Math.abs(x) < MIYAJIMA_STAIR_HALF_WIDTH + 0.9) continue;
      if (Math.hypot(x, z) < MIYAJIMA_SUMMIT_RADIUS + 0.3) continue;
      items.push({ x, z, y: getMiyajimaTerrainHeight(cx + x, cz + z) - ISLAND_SURFACE_Y, scale: 0.5 + (index % 3) * 0.07 });
    }
    return items;
  }, [cx, cz]);
  return <group position={[cx, ISLAND_SURFACE_Y, cz]} onClick={(event) => { event.stopPropagation(); onVisit(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    {/* 山體：截頭圓錐的側面斜率與 getMiyajimaTerrainHeight 完全一致，山腳貼齊地面 */}
    <mesh position={[0, rise / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[MIYAJIMA_SUMMIT_RADIUS - 0.04, MIYAJIMA_BASE_RADIUS - 0.04, rise, 9, 1]} />
      <meshStandardMaterial color="#4f7a4f" roughness={0.96} flatShading />
    </mesh>
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[MIYAJIMA_BASE_RADIUS + 0.2, 20]} />
      <meshStandardMaterial color="#6a9459" roughness={0.98} flatShading />
    </mesh>
    {trees.map((tree, index) => <Tree key={`miyajima-tree-${index}`} position={[tree.x, tree.y, tree.z]} scale={tree.scale} />)}
    {/*
      正面石階：整條走廊沿 +Z 外推 MIYAJIMA_STAIR_OUTSET，
      每一階的踏面都完整落在山體多邊形之外，山壁不會從階梯中間穿出來。
    */}
    {Array.from({ length: MIYAJIMA_STAIR_STEPS }, (_, index) => {
      const outer = stairOuter - index * stepDepth;
      const inner = outer - stepDepth;
      const topY = (index + 1) * stepRise;
      const height = stepRise + 0.55;
      return <group key={`miyajima-step-${index}`}>
        <mesh position={[0, topY - height / 2, (outer + inner) / 2]} castShadow receiveShadow>
          <boxGeometry args={[MIYAJIMA_STAIR_HALF_WIDTH * 2 + 0.12, height, stepDepth + 0.02]} />
          <meshStandardMaterial color={index % 2 ? '#d5cebd' : '#c7c0ae'} roughness={0.96} flatShading />
        </mesh>
        {[-1, 1].map((side) => <mesh key={`miyajima-step-wall-${side}`} position={[side * (MIYAJIMA_STAIR_HALF_WIDTH + 0.1), topY - 0.12, (outer + inner) / 2]} castShadow>
          <boxGeometry args={[0.12, 0.26, stepDepth + 0.02]} />
          <meshStandardMaterial color="#8d8779" roughness={0.98} flatShading />
        </mesh>)}
      </group>;
    })}
    {/* 石階口與山頂平台之間的頂部平台，避免最後一階與山頂之間出現缺口 */}
    <mesh position={[0, rise - 0.3, (stairInner + MIYAJIMA_SUMMIT_RADIUS) / 2]} castShadow receiveShadow>
      <boxGeometry args={[MIYAJIMA_STAIR_HALF_WIDTH * 2 + 0.12, 0.6, stairInner - MIYAJIMA_SUMMIT_RADIUS + 0.3]} />
      <meshStandardMaterial color="#c7c0ae" roughness={0.96} flatShading />
    </mesh>
    {/* 山頂平台與木造瞭望台 */}
    <mesh position={[0, rise + 0.02, 0]} receiveShadow>
      <cylinderGeometry args={[MIYAJIMA_LOOKOUT_RADIUS, MIYAJIMA_LOOKOUT_RADIUS, 0.1, 14]} />
      <meshStandardMaterial color="#b3854f" roughness={0.92} flatShading />
    </mesh>
    {Array.from({ length: 12 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2;
      return <mesh key={`lookout-post-${index}`} position={[Math.cos(angle) * (MIYAJIMA_LOOKOUT_RADIUS - 0.08), rise + 0.28, Math.sin(angle) * (MIYAJIMA_LOOKOUT_RADIUS - 0.08)]} castShadow>
        <boxGeometry args={[0.06, 0.44, 0.06]} />
        <meshStandardMaterial color="#7d5a38" roughness={0.94} flatShading />
      </mesh>;
    })}
    {[rise + 0.5, rise + 0.34].map((y) => <mesh key={`lookout-rail-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[MIYAJIMA_LOOKOUT_RADIUS - 0.08, 0.035, 5, 26]} />
      <meshStandardMaterial color="#8f6a44" roughness={0.9} flatShading />
    </mesh>)}
    <group position={[0, rise + 0.06, -0.5]}>
      {[-0.3, 0.3].map((x) => [-0.22, 0.22].map((z) => <mesh key={`hut-post-${x}-${z}`} position={[x, 0.42, z]} castShadow>
        <boxGeometry args={[0.07, 0.84, 0.07]} />
        <meshStandardMaterial color="#6d4d31" roughness={0.94} flatShading />
      </mesh>))}
      <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.66, 0.34, 4]} />
        <meshStandardMaterial color="#4b3a2c" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[0.56, 0.4, 0.02]} />
        <meshStandardMaterial color={night ? '#ffe9c4' : '#e9dcc2'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} />
      </mesh>
    </group>
    {[-0.56, 0.56].map((x) => <Lantern key={`miyajima-lantern-${x}`} position={[x, rise + 0.06, 0.56]} night={night} />)}
    {night && <pointLight position={[0, rise + 1.2, 0]} color={NIGHT_AMBER} intensity={1.8} distance={6} decay={1.8} />}
  </group>;
}

/** 彌山山頂展望台的景點光球與打卡標籤（位於瞭望台上方）。 */
export function MiyajimaSummitMarker({ spot, visited, onVisit }: { spot: IslandSpot; visited: boolean; onVisit: () => void }) {
  const marker = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (marker.current) marker.current.position.y = MIYAJIMA_SUMMIT_Y + 1.95 + Math.sin(clock.elapsedTime * 1.9) * 0.08; });
  return <group position={[MIYAJIMA_OFFSET[0], 0, MIYAJIMA_OFFSET[1]]} onClick={(event) => { event.stopPropagation(); onVisit(); }}>
    <group ref={marker} position={[0, MIYAJIMA_SUMMIT_Y + 1.95, 0]}>
      <mesh>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshBasicMaterial color={visited ? '#facc15' : '#38bdf8'} toneMapped={false} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[0.19, 0.025, 5, 16]} />
        <meshBasicMaterial color={visited ? '#fde68a' : '#bae6fd'} transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <Html position={[0, 0.38, 0]} center distanceFactor={17} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
        <span className={`${SPOT_LANDMARK_CLASS} ${visited ? 'visited' : ''}`} title={spot.name}>
          <GameIcon name="camera" size={12} />
          {visited ? <GameIcon name="check" size={11} /> : null}
          <span className="spot-name-text">{spot.name}</span>
        </span>
      </Html>
    </group>
  </group>;
}
