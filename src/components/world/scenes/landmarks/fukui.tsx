'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import {
  FUKUI_MUSEUM,
  FUKUI_TOJINBO_POSITION,
  FUKUI_TOJINBO_ROCKS,
  FUKUI_TREX_POSITION,
  FUKUI_TREX_SCALE,
  ISLAND_SURFACE_Y,
} from '../../islandLayout';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../nightLighting';

/* ------------------------------------------------------------------ *
 * 福井・勝山恐龍王國（原因與理由島）
 * 銀色橢圓巨蛋、藍色玻璃入口長廊、立體暴龍與東尋坊柱狀節理岩場；三大地標拉開成三角形；座標與 islandLayout 的
 * FUKUI_MUSEUM／FUKUI_TREX_POSITION／FUKUI_TOJINBO_POSITION 共用。
 * ------------------------------------------------------------------ */

export const TOJINBO_LOCAL_ROCKS = FUKUI_TOJINBO_ROCKS.map((rock) => ({
  x: rock.x - FUKUI_TOJINBO_POSITION[0],
  z: rock.z - FUKUI_TOJINBO_POSITION[1],
  radius: rock.radius,
}));

/** 低面數暴龍：綠色身體、長尾、大頭與小前肢，站在草地上面向入口。腳掌底面貼齊 y=0。 */
export function Tyrannosaurus({ position, rotation = 0, scale = 1, night = false }: { position: [number, number, number]; rotation?: number; scale?: number; night?: boolean }) {
  const body = '#4f8f3f';
  const dark = '#356b2f';
  const belly = '#8dbb63';
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {[-1, 1].map((side) => <group key={`leg-${side}`} position={[side * 0.24, 0, 0.06]}>
      <mesh position={[0, 0.37, 0]} castShadow><cylinderGeometry args={[0.1, 0.13, 0.54, 5]} /><meshStandardMaterial color={dark} roughness={0.92} flatShading /></mesh>
      <mesh position={[0, 0.06, 0.1]} castShadow><boxGeometry args={[0.22, 0.12, 0.34]} /><meshStandardMaterial color={body} roughness={0.92} flatShading /></mesh>
    </group>)}
    <mesh position={[0, 0.82, -0.06]} scale={[0.42, 0.5, 0.62]} castShadow>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color={body} roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 0.72, 0.16]} scale={[0.3, 0.3, 0.4]}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={belly} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, 0.79, -0.9]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <coneGeometry args={[0.23, 1.15, 6]} />
      <meshStandardMaterial color={dark} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 1.16, 0.36]} rotation={[0.5, 0, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.2, 0.56, 5]} />
      <meshStandardMaterial color={body} roughness={0.92} flatShading />
    </mesh>
    <group position={[0, 1.42, 0.62]}>
      <mesh castShadow><boxGeometry args={[0.34, 0.3, 0.52]} /><meshStandardMaterial color={body} roughness={0.9} flatShading /></mesh>
      <mesh position={[0, -0.09, 0.3]} castShadow><boxGeometry args={[0.3, 0.16, 0.34]} /><meshStandardMaterial color={dark} roughness={0.92} flatShading /></mesh>
      {[-0.09, 0, 0.09].map((x) => <mesh key={`tooth-${x}`} position={[x, -0.15, 0.45]}>
        <coneGeometry args={[0.028, 0.09, 4]} />
        <meshStandardMaterial color="#f3ecd9" roughness={0.85} flatShading />
      </mesh>)}
      {[-0.16, 0.16].map((x) => <mesh key={`eye-${x}`} position={[x, 0.06, 0.18]}>
        <sphereGeometry args={[0.042, 6, 5]} />
        <meshStandardMaterial color="#f6d24a" emissive={night ? '#ffb020' : '#000000'} emissiveIntensity={night ? 1.6 : 0} roughness={0.5} />
      </mesh>)}
    </group>
    {[-1, 1].map((side) => <mesh key={`arm-${side}`} position={[side * 0.34, 0.96, 0.26]} rotation={[0.8, 0, side * 0.4]}>
      <cylinderGeometry args={[0.04, 0.055, 0.28, 4]} />
      <meshStandardMaterial color={dark} roughness={0.92} flatShading />
    </mesh>)}
    {[-0.28, -0.04, 0.2].map((z, index) => <mesh key={`spike-${z}`} position={[0, 1.28 - index * 0.04, z]} rotation={[-0.3, 0, 0]}>
      <coneGeometry args={[0.07, 0.2, 4]} />
      <meshStandardMaterial color={dark} roughness={0.9} flatShading />
    </mesh>)}
  </group>;
}

/** 東尋坊：日本海柱狀節理斷崖，以六角柱玄武岩與白色浪花組成。 */
export function TojinboCliffs({ scale = 1, rotation = 0 }: { scale?: number; rotation?: number }) {
  const columns = useMemo(() => TOJINBO_LOCAL_ROCKS.flatMap((rock, index) => Array.from({ length: 3 }, (_, i) => {
    const angle = (i / 3) * Math.PI * 2 + index * 1.3;
    return {
      x: rock.x + Math.cos(angle) * rock.radius * 0.42,
      z: rock.z + Math.sin(angle) * rock.radius * 0.42,
      height: 0.55 + ((index + i) % 3) * 0.18,
      radius: 0.14 + (i % 2) * 0.035,
      rotation: angle,
    };
  })), []);
  return <group scale={scale} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.65, 14]} />
      <meshStandardMaterial color="#1d4f66" roughness={0.2} metalness={0.28} />
    </mesh>
    {columns.map((column, index) => <mesh key={`basalt-${index}`} position={[column.x, column.height / 2, column.z]} rotation={[0, column.rotation, 0]} castShadow>
      <cylinderGeometry args={[column.radius, column.radius * 1.08, column.height, 6]} />
      <meshStandardMaterial color={index % 3 === 0 ? '#6d7274' : index % 3 === 1 ? '#7c8182' : '#5d6366'} roughness={0.98} flatShading />
    </mesh>)}
    {Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * Math.PI * 2;
      return <mesh key={`foam-${index}`} position={[Math.cos(angle) * 1.45, 0.04, Math.sin(angle) * 1.45]}>
        <icosahedronGeometry args={[0.075 + (index % 3) * 0.02, 0]} />
        <meshStandardMaterial color="#e9f8fc" transparent opacity={0.72} roughness={1} depthWrite={false} />
      </mesh>;
    })}
  </group>;
}

/** 「DINOSAUR MUSEUM」招牌貼圖：以 CanvasTexture 快取，整頁只建立一次。 */
export let museumSignTexture: THREE.CanvasTexture | null = null;

export function getMuseumSignTexture(): THREE.CanvasTexture | null {
  if (museumSignTexture) return museumSignTexture;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 132;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#0f2c44';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#8fd3f0';
  context.lineWidth = 5;
  context.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
  context.fillStyle = '#f2fbff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = 'bold 48px "Helvetica Neue", Arial, sans-serif';
  context.fillText('DINOSAUR MUSEUM', canvas.width / 2, 62);
  context.fillStyle = '#8fd3f0';
  context.fillRect(canvas.width / 2 - 110, 100, 220, 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  museumSignTexture = texture;
  return texture;
}

/** 銀色巨蛋：飽滿高大的半橢球穹頂、金屬環肋、頂部採光冠與藍色玻璃正門。 */
export function DinosaurMuseumDome({ night }: { night: boolean }) {
  const { domeRadius: radius, domeHeight: height, domeDepthRatio: depth, drumHeight } = FUKUI_MUSEUM;
  const shellScale: [number, number, number] = [1, height / radius, depth];
  const rings = [0.3, 0.64].map((t) => ({
    y: drumHeight + height * t,
    radius: radius * Math.sqrt(1 - t * t) * 0.995,
  }));
  return <group>
    {/* 貼合金屬裙板：穹頂與平台之間的收邊 */}
    <mesh position={[0, drumHeight / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[radius * 1.045, radius * 1.075, drumHeight, 32]} />
      <meshStandardMaterial color="#9aa7ad" metalness={0.55} roughness={0.34} flatShading />
    </mesh>
    {/* 銀色半橢球穹頂本體 */}
    <mesh position={[0, drumHeight, 0]} scale={shellScale} castShadow receiveShadow>
      <sphereGeometry args={[radius, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#c7d2d8" metalness={0.58} roughness={0.26} flatShading emissive={night ? '#3f7f9c' : '#000000'} emissiveIntensity={night ? 0.45 : 0} />
    </mesh>
    {/* 板片接縫：夜間透出淡藍色網格 */}
    <mesh position={[0, drumHeight, 0]} scale={shellScale}>
      <sphereGeometry args={[radius * 1.002, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshBasicMaterial color="#eaf7ff" wireframe transparent opacity={night ? 0.24 : 0.14} toneMapped={false} />
    </mesh>
    {/* 環繞穹頂的金屬環肋 */}
    {rings.map((ring) => <mesh key={ring.y} position={[0, ring.y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, depth, 1]}>
      <torusGeometry args={[ring.radius, 0.045, 6, 40]} />
      <meshStandardMaterial color="#d7e1e5" metalness={0.62} roughness={0.28} />
    </mesh>)}
    {/* 頂部採光冠與夜間航空障礙燈 */}
    <mesh position={[0, drumHeight + height - 0.04, 0]}>
      <cylinderGeometry args={[0.2, 0.27, 0.14, 16]} />
      <meshStandardMaterial color="#e4edf0" metalness={0.6} roughness={0.3} flatShading />
    </mesh>
    <mesh position={[0, drumHeight + height + 0.08, 0]}>
      <sphereGeometry args={[0.12, 12, 9]} />
      <meshStandardMaterial color="#eef8ff" metalness={0.4} roughness={0.25} emissive={night ? '#6fd0f2' : '#000000'} emissiveIntensity={night ? 1.4 : 0} />
    </mesh>
    {/* 正門：藍色玻璃門與銀色門框 */}
    <group position={[0, 0, radius * depth * 0.985]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[1.62, 1, 0.12]} />
        <meshStandardMaterial color="#a9b6bd" metalness={0.55} roughness={0.34} flatShading />
      </mesh>
      <mesh position={[0, 0.48, 0.07]}>
        <boxGeometry args={[1.28, 0.8, 0.06]} />
        <meshStandardMaterial color="#2f6f9c" emissive={night ? '#5fb8d8' : '#123a52'} emissiveIntensity={night ? 0.95 : 0.25} metalness={0.2} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.48, 0.11]}>
        <boxGeometry args={[0.05, 0.8, 0.02]} />
        <meshStandardMaterial color="#dbe4e7" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  </group>;
}

/** 入口藍色玻璃採光長廊：與斜坡同坡度銜接巨蛋正門，並在廊道口立「DINOSAUR MUSEUM」招牌門面。 */
export function MuseumEntranceCorridor({ night }: { night: boolean }) {
  const { x, z, platformY, stairHalfWidth, stairStartZ, stairEndZ, corridorHeight, signPostHeight, signBoardY } = FUKUI_MUSEUM;
  const { domeRadius, domeDepthRatio } = FUKUI_MUSEUM;
  const run = stairStartZ - stairEndZ;
  const rise = platformY - ISLAND_SURFACE_Y;
  const slope = Math.atan2(rise, run);
  const length = Math.hypot(run, rise);
  const domeFrontZ = z + domeRadius * domeDepthRatio * 0.985;
  const porchNear = domeFrontZ - 0.2;
  const porchFar = stairEndZ + 0.18;
  const signTexture = useMemo(() => getMuseumSignTexture(), []);
  const glassProps = {
    color: '#3f93c9',
    transparent: true,
    metalness: 0.2,
    roughness: 0.12,
    emissive: night ? '#3d9fd6' : '#0f3450',
    side: THREE.DoubleSide,
    depthWrite: false,
  } as const;
  return <group position={[x, 0, 0]}>
    {/* 斜坡上的玻璃廊道：金屬縱樑、橫肋、扶手與藍色玻璃採光頂 */}
    <group position={[0, ISLAND_SURFACE_Y + rise / 2, (stairStartZ + stairEndZ) / 2]} rotation={[slope, 0, 0]}>
      <mesh position={[0, corridorHeight, 0]}>
        <boxGeometry args={[stairHalfWidth * 2 + 0.14, 0.05, length]} />
        <meshStandardMaterial {...glassProps} opacity={0.55} emissiveIntensity={night ? 0.9 : 0.24} />
      </mesh>
      {[-1, 1].map((side) => <group key={`side-${side}`}>
        <mesh position={[side * stairHalfWidth, corridorHeight, 0]}>
          <boxGeometry args={[0.09, 0.1, length]} />
          <meshStandardMaterial color="#d7e1e5" metalness={0.6} roughness={0.28} flatShading />
        </mesh>
        <mesh position={[side * stairHalfWidth, 0.92, 0]}>
          <boxGeometry args={[0.05, 0.05, length]} />
          <meshStandardMaterial color="#cfd9dd" metalness={0.6} roughness={0.3} flatShading />
        </mesh>
      </group>)}
      {Array.from({ length: 5 }, (_, index) => <mesh key={`rib-${index}`} position={[0, corridorHeight, -length / 2 + (length / 4) * index]}>
        <boxGeometry args={[stairHalfWidth * 2 + 0.2, 0.09, 0.06]} />
        <meshStandardMaterial color="#c2ced3" metalness={0.55} roughness={0.32} flatShading />
      </mesh>)}
    </group>
    {/* 垂直鋼柱：柱腳沿斜坡落地，柱頂撐起玻璃頂 */}
    {[0, 0.25, 0.5, 0.75, 1].map((t) => {
      const z = stairStartZ + (stairEndZ - stairStartZ) * t;
      const base = ISLAND_SURFACE_Y + rise * t;
      return [-1, 1].map((side) => <mesh key={`post-${t}-${side}`} position={[side * stairHalfWidth, base + corridorHeight / 2, z]} castShadow>
        <boxGeometry args={[0.08, corridorHeight, 0.08]} />
        <meshStandardMaterial color="#cfd9dd" metalness={0.55} roughness={0.3} flatShading />
      </mesh>);
    })}
    {/* 巨蛋正門前的門廊採光罩：與斜坡玻璃頂銜接，後緣收進穹頂 */}
    <mesh position={[0, platformY + corridorHeight, (porchNear + porchFar) / 2]}>
      <boxGeometry args={[stairHalfWidth * 2 + 0.14, 0.05, porchFar - porchNear]} />
      <meshStandardMaterial {...glassProps} opacity={0.55} emissiveIntensity={night ? 0.9 : 0.24} />
    </mesh>
    {/* 「DINOSAUR MUSEUM」招牌門面 */}
    <group position={[0, 0, stairStartZ + 0.22]}>
      {[-1, 1].map((side) => <mesh key={`sign-post-${side}`} position={[side * (stairHalfWidth + 0.3), signPostHeight / 2, 0]} castShadow>
        <boxGeometry args={[0.12, signPostHeight, 0.12]} />
        <meshStandardMaterial color="#b9c4c9" metalness={0.6} roughness={0.3} flatShading />
      </mesh>)}
      <mesh position={[0, signBoardY, 0]} castShadow>
        <boxGeometry args={[(stairHalfWidth + 0.42) * 2, 0.7, 0.1]} />
        <meshStandardMaterial color="#123a56" metalness={0.35} roughness={0.42} />
      </mesh>
      {signTexture && <mesh position={[0, signBoardY, 0.056]}>
        <planeGeometry args={[3, 0.62]} />
        <meshStandardMaterial map={signTexture} emissiveMap={signTexture} emissive={night ? '#ffffff' : '#000000'} emissiveIntensity={night ? 0.5 : 0} roughness={0.5} metalness={0.08} toneMapped={false} />
      </mesh>}
    </group>
  </group>;
}

/** 化石挖掘坑：砂地、白色骨骼與解說牌。 */
export function FossilDig({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.95, 10]} />
      <meshStandardMaterial color="#cbbd9a" roughness={1} flatShading />
    </mesh>
    {[[-0.3, 0.1, 0.55], [0.26, -0.2, 0.4], [0.05, 0.35, 0.62]].map(([x, z, rot], index) => <mesh key={`bone-${index}`} position={[x, 0.06, z]} rotation={[0, rot, Math.PI / 2]}>
      <cylinderGeometry args={[0.045, 0.055, 0.34, 5]} />
      <meshStandardMaterial color="#efe9d8" roughness={0.9} flatShading />
    </mesh>)}
    <mesh position={[0.7, 0.3, 0.4]}><boxGeometry args={[0.42, 0.5, 0.06]} /><meshStandardMaterial color="#f0e8d6" roughness={0.94} flatShading /></mesh>
    <mesh position={[0.7, 0.34, 0.435]}><boxGeometry args={[0.32, 0.16, 0.02]} /><meshStandardMaterial color="#7a5a3e" roughness={0.9} /></mesh>
  </group>;
}

/** 大本山永平寺：杉木環抱的木造伽藍與石階。 */
export function EiheijiTemple({ scale = 1, night = false }: { scale?: number; night?: boolean }) {
  return <group scale={scale}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.15, 10]} />
      <meshStandardMaterial color="#c8c2b4" roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.32, -0.05]} castShadow>
      <boxGeometry args={[1.2, 0.62, 0.9]} />
      <meshStandardMaterial color="#7a5a3f" roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, 0.69, -0.05]} rotation={[0, Math.PI / 4, 0]} scale={[1.25, 1, 1]}>
      <coneGeometry args={[0.72, 0.32, 4]} />
      <meshStandardMaterial color="#2f3a3a" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 0.35, 0.42]}><boxGeometry args={[0.42, 0.44, 0.04]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#3d2f24'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} /></mesh>
    {[-1, 1].map((side) => <mesh key={`step-${side}`} position={[side * 0.3, 0.07, 0.65]}>
      <boxGeometry args={[0.5, 0.1, 0.3]} />
      <meshStandardMaterial color="#b3ac9b" roughness={0.98} flatShading />
    </mesh>)}
    {[-0.9, 0.9].map((x) => <group key={`cedar-${x}`} position={[x, 0, -0.2]}>
      <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.045, 0.065, 1.24, 5]} /><meshStandardMaterial color="#5b4033" roughness={0.96} /></mesh>
      <mesh position={[0, 1.28, 0]}><coneGeometry args={[0.38, 0.95, 6]} /><meshStandardMaterial color="#3f6b4a" roughness={0.95} flatShading /></mesh>
      <mesh position={[0, 1.65, 0]}><coneGeometry args={[0.26, 0.65, 6]} /><meshStandardMaterial color="#4d7d55" roughness={0.95} flatShading /></mesh>
    </group>)}
    {[-1, 1].map((side) => <mesh key={`lantern-${side}`} position={[side * 1.15, 0.18, 0.55]}>
      <boxGeometry args={[0.18, 0.36, 0.18]} />
      <meshStandardMaterial color="#a7a196" roughness={0.96} flatShading emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? 0.4 : 0} />
    </mesh>)}
  </group>;
}

/** 原因與理由島：銀色巨蛋博物館（正後方）、藍色玻璃長廊、右後方的巨獸暴龍與左前方的東尋坊。 */
export function FukuiDinosaurLandmark({ night }: { night: boolean }) {
  const platformHeight = FUKUI_MUSEUM.platformY - ISLAND_SURFACE_Y;
  const rampRun = FUKUI_MUSEUM.stairStartZ - FUKUI_MUSEUM.stairEndZ;
  const rampLength = Math.hypot(rampRun, platformHeight);
  const rampAngle = Math.atan2(platformHeight, rampRun);
  return <group>
    <mesh position={[FUKUI_MUSEUM.x, ISLAND_SURFACE_Y + platformHeight / 2, FUKUI_MUSEUM.z]} receiveShadow castShadow>
      <cylinderGeometry args={[FUKUI_MUSEUM.radius, FUKUI_MUSEUM.radius, platformHeight, 32]} />
      <meshStandardMaterial color="#b7c0c4" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[FUKUI_MUSEUM.x, FUKUI_MUSEUM.platformY, FUKUI_MUSEUM.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[FUKUI_MUSEUM.radius, 0.035, 6, 40]} />
      <meshStandardMaterial color="#cfd8db" metalness={0.5} roughness={0.35} />
    </mesh>
    <mesh position={[FUKUI_MUSEUM.x, ISLAND_SURFACE_Y + platformHeight / 2, (FUKUI_MUSEUM.stairStartZ + FUKUI_MUSEUM.stairEndZ) / 2]} rotation={[rampAngle, 0, 0]} receiveShadow>
      <boxGeometry args={[FUKUI_MUSEUM.stairHalfWidth * 2, 0.06, rampLength]} />
      <meshStandardMaterial color="#c9d0d2" roughness={0.92} flatShading />
    </mesh>
    <group position={[FUKUI_MUSEUM.x, FUKUI_MUSEUM.platformY, FUKUI_MUSEUM.z]}>
      <DinosaurMuseumDome night={night} />
    </group>
    <MuseumEntranceCorridor night={night} />
    <Tyrannosaurus position={[FUKUI_TREX_POSITION[0], ISLAND_SURFACE_Y, FUKUI_TREX_POSITION[1]]} rotation={-0.25} scale={FUKUI_TREX_SCALE} night={night} />
  </group>;
}

export function FukuiSpotProp({ spotId, night }: { spotId: string; night: boolean }) {
  switch (spotId) {
    case 'reason-spot-1': return <FossilDig scale={0.92} />;
    case 'reason-spot-2': return <TojinboCliffs scale={1.05} rotation={0.4} />;
    case 'reason-spot-3': return <EiheijiTemple scale={0.76} night={night} />;
    default: return null;
  }
}
