'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  FUJI_ASAMA_SHRINE,
  FUJI_MIHO_MATSUBARA,
  FUJI_SHIRAITO_FALLS,
  FUJI_SUMMIT_OKUMIYA,
  FUJI_VOLCANO,
  ISLAND_SURFACE_Y,
  fujiFallsPoint,
  fujiShrinePoint,
} from '../../islandLayout';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../nightLighting';
import { GlowingHalo, GlowOrb, Roof, Tree } from '../worldDecor';

/* ------------------------------------------------------------------ *
 * 靜岡・富士山島（N1～N5 綜合試煉神殿）
 * 中央是雲霧環繞的富士山，左前方是富士山本宮淺間大社（朱紅本殿、明神大鳥居、
 * 石燈籠參道與湧玉池），右前方是白絲瀑布的弧形熔岩峭壁與翡翠碧潭，
 * 左後方是三保松原的松林與駿河灣海岸線。座標全部來自 islandLayout 的 FUJI_* 常數。
 * ------------------------------------------------------------------ */

export const FUJI_COLORS = {
  vermilion: '#bf3a2b',
  vermilionDark: '#8d2a20',
  vermilionLight: '#d9573f',
  plaster: '#f4ecdb',
  roof: '#3c4a44',
  roofDark: '#2a332f',
  stone: '#c8c2b2',
  stoneMid: '#b3ac9b',
  stoneDark: '#8d8778',
  lava: '#3b3a3c',
  lavaWarm: '#4a423b',
  moss: '#4f7a3c',
  pine: '#2f6b3f',
  pineLight: '#3f7f4c',
} as const;

export function JaggedSnowCap() {
  const geometry = useMemo(() => {
    const shape = new THREE.ConeGeometry(1.16, 2.35, 12, 2);
    const positions = shape.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      const radius = Math.hypot(x, z);
      if (radius > 0.8 && y < -0.45) {
        const angle = Math.atan2(z, x);
        positions.setY(i, y + (0.1 + 0.18 * Math.sin(angle * 5) + 0.08 * Math.cos(angle * 9)));
      }
    }
    positions.needsUpdate = true;
    shape.computeVertexNormals();
    return shape;
  }, []);
  return <mesh geometry={geometry} position={[0, 6.1, 0]} castShadow receiveShadow><meshStandardMaterial color="#fbfdff" roughness={0.94} flatShading /></mesh>;
}

/** 石燈籠：淺間大社參道兩側成對排列，夜間透出琥珀燈火。 */
export function FujiStoneLantern({ position, night, scale = 1 }: { position: [number, number, number]; night: boolean; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.06, 0]} castShadow receiveShadow><cylinderGeometry args={[0.19, 0.23, 0.12, 6]} /><meshStandardMaterial color={FUJI_COLORS.stoneMid} roughness={0.98} flatShading /></mesh>
    <mesh position={[0, 0.32, 0]} castShadow><cylinderGeometry args={[0.075, 0.1, 0.4, 6]} /><meshStandardMaterial color={FUJI_COLORS.stone} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.2, 0.16, 0.14, 6]} /><meshStandardMaterial color={FUJI_COLORS.stoneMid} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.71, 0]}><cylinderGeometry args={[0.15, 0.15, 0.2, 6]} /><meshStandardMaterial color={night ? '#ffe2a8' : '#f7f1de'} emissive={night ? NIGHT_AMBER : '#ffd79a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.22} roughness={0.72} flatShading /></mesh>
    <mesh position={[0, 0.87, 0]} castShadow><coneGeometry args={[0.28, 0.17, 6]} /><meshStandardMaterial color={FUJI_COLORS.stoneDark} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.99, 0]}><sphereGeometry args={[0.055, 6, 5]} /><meshStandardMaterial color={FUJI_COLORS.stoneDark} roughness={0.9} flatShading /></mesh>
  </group>;
}

/**
 * 朱紅明神大鳥居：笠木反翹、貫與額束俱全，總高 3.55（約角色身高的 2.4 倍），
 * 淺間大社參道與富士山登山口共用同一座模型。
 */
export function FujiGrandTorii({ position, rotation = 0, scale = 1, night = false }: { position: [number, number, number]; rotation?: number; scale?: number; night?: boolean }) {
  const { halfWidth } = FUJI_ASAMA_SHRINE.torii;
  const plaqueColor = night ? '#ffe9c4' : '#e6c877';
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {[-1, 1].map((side) => <group key={`torii-pillar-${side}`} position={[side * halfWidth, 0, 0]}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow><cylinderGeometry args={[0.3, 0.34, 0.24, 8]} /><meshStandardMaterial color={FUJI_COLORS.stoneMid} roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 1.86, 0]} castShadow><cylinderGeometry args={[0.155, 0.205, 3.28, 8]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.8} flatShading /></mesh>
    </group>)}
    {/* 貫（第二道橫樑） */}
    <mesh position={[0, 2.94, 0]} castShadow><boxGeometry args={[halfWidth * 2.3, 0.22, 0.3]} /><meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.82} flatShading /></mesh>
    {/* 額束與金框匾額 */}
    <mesh position={[0, 3.2, 0]}><boxGeometry args={[0.34, 0.38, 0.22]} /><meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.8} flatShading /></mesh>
    <mesh position={[0, 3.2, 0.14]}><boxGeometry args={[0.5, 0.46, 0.05]} /><meshStandardMaterial color="#2f2a26" roughness={0.55} metalness={0.2} /></mesh>
    <mesh position={[0, 3.2, 0.175]}><boxGeometry args={[0.36, 0.32, 0.02]} /><meshStandardMaterial color={plaqueColor} metalness={0.55} roughness={0.34} emissive={night ? '#8a6a1e' : '#000000'} emissiveIntensity={night ? 0.5 : 0} /></mesh>
    {/* 島木與笠木：兩端微微上揚的明神鳥居曲線 */}
    <mesh position={[0, 3.48, 0]} castShadow><boxGeometry args={[halfWidth * 2.68, 0.26, 0.44]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.78} flatShading /></mesh>
    <mesh position={[0, 3.68, 0]} castShadow><boxGeometry args={[halfWidth * 2.87, 0.16, 0.5]} /><meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.76} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`torii-lift-${side}`} position={[side * halfWidth * 1.45, 3.77, 0]} rotation={[0, 0, side * -0.26]} castShadow><boxGeometry args={[0.52, 0.14, 0.5]} /><meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.76} flatShading /></mesh>)}
  </group>;
}

/** 屋頂：四角錐台（斜面朝四方），下層廡殿與上層千鳥破風共用。 */
export function FujiRoof({ position, bottomRadius, topRadius, height, depthRatio = 1 }: { position: [number, number, number]; bottomRadius: number; topRadius: number; height: number; depthRatio?: number }) {
  return <mesh position={position} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, depthRatio]} castShadow receiveShadow>
    <cylinderGeometry args={[topRadius, bottomRadius, height, 4, 1]} />
    <meshStandardMaterial color={FUJI_COLORS.roof} roughness={0.82} flatShading />
  </mesh>;
}

/** 千鳥破風：白色三角形山牆與兩側斜向破風板。 */
export function ChidoriHafu({ position, width, height }: { position: [number, number, number]; width: number; height: number }) {
  const radius = width / Math.sqrt(3);
  const boardAngle = Math.atan2(width / 2, height);
  const boardLength = Math.hypot(width / 2, height);
  return <group position={position}>
    <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, height / (radius * 1.5), 1]}>
      <circleGeometry args={[radius, 3]} />
      <meshStandardMaterial color={FUJI_COLORS.plaster} side={THREE.DoubleSide} roughness={0.92} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`hafu-board-${side}`} position={[side * width * 0.25, height * 0.5, 0.03]} rotation={[0, 0, side * boardAngle]} castShadow>
      <boxGeometry args={[0.07, boardLength, 0.11]} />
      <meshStandardMaterial color={FUJI_COLORS.roofDark} roughness={0.8} flatShading />
    </mesh>)}
  </group>;
}

/**
 * 富士山本宮淺間大社本殿：朱紅木造社殿、雙層千鳥破風屋頂、
 * 巨大白色注連繩、紙垂、鈴緒與賽錢箱，前方為石造基壇與石階。
 */
export function AsamaShrineHall({ night }: { night: boolean }) {
  const { halfWidth, halfDepth } = FUJI_ASAMA_SHRINE.hall;
  return <group>
    {/* 石造基壇與正面石階 */}
    <mesh position={[0, 0.11, 0]} castShadow receiveShadow><boxGeometry args={[halfWidth * 2 + 0.5, 0.22, halfDepth * 2 + 0.5]} /><meshStandardMaterial color={FUJI_COLORS.stone} roughness={0.96} flatShading /></mesh>
    {[0, 1, 2].map((index) => <mesh key={`hall-step-${index}`} position={[0, 0.15 - index * 0.05, halfDepth + 0.42 + index * 0.17]} receiveShadow>
      <boxGeometry args={[1.7, 0.09, 0.2]} />
      <meshStandardMaterial color={index % 2 ? FUJI_COLORS.stoneMid : FUJI_COLORS.stone} roughness={0.97} flatShading />
    </mesh>)}
    {/* 屋身：朱紅壁面與白色壁板 */}
    <mesh position={[0, 0.87, 0]} castShadow receiveShadow><boxGeometry args={[halfWidth * 2, 1.3, halfDepth * 2]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.86} flatShading /></mesh>
    <mesh position={[0, 0.96, halfDepth + 0.015]}><boxGeometry args={[halfWidth * 1.55, 0.52, 0.05]} /><meshStandardMaterial color={FUJI_COLORS.plaster} roughness={0.92} /></mesh>
    {/* 正面格子門與兩側窗 */}
    <mesh position={[0, 0.82, halfDepth + 0.04]}><boxGeometry args={[1.02, 0.86, 0.05]} /><meshStandardMaterial color={night ? '#ffe6b8' : '#f8f2e2'} emissive={night ? NIGHT_AMBER : '#ffe4ad'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.14} roughness={0.86} /></mesh>
    {[-1, 1].map((side) => <mesh key={`hall-window-${side}`} position={[side * halfWidth * 0.72, 0.98, halfDepth + 0.03]}>
      <boxGeometry args={[0.42, 0.4, 0.04]} />
      <meshStandardMaterial color={night ? '#ffdfa6' : '#efe6d2'} emissive={night ? NIGHT_AMBER : '#ffe0a8'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY * 0.8 : 0.1} roughness={0.9} />
    </mesh>)}
    {[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => <mesh key={`hall-post-${sideX}-${sideZ}`} position={[sideX * halfWidth, 0.87, sideZ * halfDepth]} castShadow>
      <boxGeometry args={[0.15, 1.32, 0.15]} />
      <meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.82} flatShading />
    </mesh>))}
    {/* 下層屋頂 */}
    <FujiRoof position={[0, 1.69, 0]} bottomRadius={2.35} topRadius={1.45} height={0.34} depthRatio={0.72} />
    <ChidoriHafu position={[0, 1.7, halfDepth * 1.02]} width={1.2} height={0.44} />
    {/* 上層社殿與千鳥破風屋頂 */}
    <mesh position={[0, 2.14, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 0.56, 1.3]} /><meshStandardMaterial color={FUJI_COLORS.plaster} roughness={0.9} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`upper-post-${side}`} position={[side * 0.92, 2.14, 0.63]}><boxGeometry args={[0.1, 0.58, 0.1]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.84} flatShading /></mesh>)}
    <mesh position={[0, 2.14, 0.66]}><boxGeometry args={[1.0, 0.34, 0.04]} /><meshStandardMaterial color={night ? '#ffe6b8' : '#f8f2e2'} emissive={night ? NIGHT_AMBER : '#ffe4ad'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.12} roughness={0.88} /></mesh>
    <FujiRoof position={[0, 2.56, 0]} bottomRadius={1.72} topRadius={0.56} height={0.3} depthRatio={0.78} />
    <ChidoriHafu position={[0, 2.58, 0.7]} width={1.0} height={0.38} />
    {/* 大棟與金色鬼瓦 */}
    <mesh position={[0, 2.74, 0]} castShadow><boxGeometry args={[1.05, 0.12, 0.22]} /><meshStandardMaterial color={FUJI_COLORS.roofDark} roughness={0.78} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`ridge-cap-${side}`} position={[side * 0.54, 2.78, 0]}><boxGeometry args={[0.14, 0.2, 0.26]} /><meshStandardMaterial color="#d9b45a" metalness={0.6} roughness={0.32} emissive={night ? '#6f5216' : '#000000'} emissiveIntensity={night ? 0.4 : 0} /></mesh>)}
    {/* 巨大白色注連繩、紙垂與鈴緒 */}
    <mesh position={[0, 1.44, halfDepth + 0.12]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.115, 0.115, halfWidth * 1.85, 10]} /><meshStandardMaterial color="#f8f3e5" roughness={0.95} flatShading /></mesh>
    {[-0.66, 0, 0.66].map((x) => <mesh key={`shimenawa-coil-${x}`} position={[x, 1.44, halfDepth + 0.12]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.135, 0.028, 5, 12]} /><meshStandardMaterial color="#e6dcc2" roughness={0.94} flatShading /></mesh>)}
    {[-0.78, -0.26, 0.26, 0.78].map((x, index) => <group key={`shide-${x}`} position={[x, 1.24 - (index % 2) * 0.04, halfDepth + 0.16]}>
      {[0, 1, 2].map((step) => <mesh key={`shide-step-${step}`} position={[(step % 2 ? 0.05 : -0.05), -step * 0.11, 0]} rotation={[0, 0, (step % 2 ? -0.32 : 0.32)]}>
        <boxGeometry args={[0.11, 0.11, 0.014]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>)}
    </group>)}
    <mesh position={[0, 1.16, halfDepth + 0.34]}><cylinderGeometry args={[0.032, 0.032, 0.58, 6]} /><meshStandardMaterial color="#efe7d2" roughness={0.9} /></mesh>
    <mesh position={[0, 0.9, halfDepth + 0.34]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#e0b64f" metalness={0.6} roughness={0.3} emissive={night ? '#7a5a17' : '#000000'} emissiveIntensity={night ? 0.5 : 0} /></mesh>
    {/* 賽錢箱 */}
    <mesh position={[0, 0.35, halfDepth + 0.92]} castShadow receiveShadow><boxGeometry args={[1.15, 0.44, 0.52]} /><meshStandardMaterial color="#5a3a28" roughness={0.92} flatShading /></mesh>
    {Array.from({ length: 6 }, (_, index) => <mesh key={`saisen-slat-${index}`} position={[-0.42 + index * 0.168, 0.58, halfDepth + 0.92]}>
      <boxGeometry args={[0.07, 0.03, 0.44]} />
      <meshStandardMaterial color="#7a5236" roughness={0.9} flatShading />
    </mesh>)}
    <mesh position={[0, 0.13, halfDepth + 0.92]}><boxGeometry args={[1.2, 0.06, 0.56]} /><meshStandardMaterial color={FUJI_COLORS.stoneMid} roughness={0.97} flatShading /></mesh>
  </group>;
}

/** 湧玉池：清澈湛藍的富士雪融靈泉，池上橫跨紅色和風小拱橋。 */
export function WakutamaPond({ radius, night }: { radius: number; night: boolean }) {
  const planks = 9;
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
      <circleGeometry args={[radius, 36]} />
      <meshStandardMaterial color="#2f9fd0" roughness={0.12} metalness={0.22} transparent opacity={0.95} emissive={night ? '#1c6d94' : '#1f7fae'} emissiveIntensity={night ? 0.42 : 0.16} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
      <circleGeometry args={[radius * 0.7, 30]} />
      <meshStandardMaterial color="#8adcf0" transparent opacity={0.45} roughness={0.1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
      <ringGeometry args={[radius, radius + 0.2, 36]} />
      <meshStandardMaterial color={FUJI_COLORS.stoneDark} roughness={0.98} flatShading />
    </mesh>
    {/* 紅色和風小拱橋：九片橋板沿正弦曲線拱起，兩側朱紅欄杆 */}
    {Array.from({ length: planks }, (_, index) => {
      const t = index / (planks - 1);
      const z = -radius * 1.18 + t * radius * 2.36;
      const lift = Math.sin(Math.PI * t) * 0.34;
      return <mesh key={`bridge-plank-${index}`} position={[0, 0.14 + lift, z]} rotation={[Math.cos(Math.PI * t) * 0.26, 0, 0]} castShadow>
        <boxGeometry args={[0.72, 0.07, radius * 0.3]} />
        <meshStandardMaterial color={index % 2 ? FUJI_COLORS.vermilionLight : FUJI_COLORS.vermilion} roughness={0.86} flatShading />
      </mesh>;
    })}
    {[-1, 1].map((side) => <group key={`bridge-rail-${side}`}>
      {Array.from({ length: 5 }, (_, index) => {
        const t = index / 4;
        const z = -radius * 1.12 + t * radius * 2.24;
        return <mesh key={`bridge-post-${index}`} position={[side * 0.36, 0.34 + Math.sin(Math.PI * t) * 0.34, z]} castShadow>
          <cylinderGeometry args={[0.035, 0.04, 0.34, 6]} />
          <meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.84} flatShading />
        </mesh>;
      })}
      <mesh position={[side * 0.36, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, radius * 2.2, 6]} />
        <meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.84} flatShading />
      </mesh>
    </group>)}
  </group>;
}

/** 富士山本宮淺間大社：境內廣場、石燈籠參道、朱紅本殿、湧玉池與明神大鳥居。 */
export function AsamaTaishaShrine({ night }: { night: boolean }) {
  const shrine = FUJI_ASAMA_SHRINE;
  return <group position={[shrine.x, ISLAND_SURFACE_Y, shrine.z]} rotation={[0, shrine.yaw, 0]}>
    {/* 境內白砂石廣場與參道 */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0.35]} receiveShadow>
      <circleGeometry args={[3.15, 34]} />
      <meshStandardMaterial color="#ded7c6" roughness={0.97} />
    </mesh>
    {[0.5, 1.3, 2.1, 2.9].map((z) => <mesh key={`approach-slab-${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, z]} receiveShadow>
      <circleGeometry args={[0.62, 8]} />
      <meshStandardMaterial color={FUJI_COLORS.stone} roughness={0.98} flatShading />
    </mesh>)}
    <group position={[0, 0, shrine.hall.localZ]}><AsamaShrineHall night={night} /></group>
    {shrine.lanternZ.flatMap((z) => [-1, 1].map((side) => <FujiStoneLantern key={`shrine-lantern-${side}-${z}`} position={[side * shrine.lanternX, 0, z]} night={night} />))}
    <FujiGrandTorii position={[0, 0, shrine.torii.localZ]} night={night} />
    <group position={[shrine.pond.localX, 0, shrine.pond.localZ]}><WakutamaPond radius={shrine.pond.radius} night={night} /></group>
    <Tree position={[-2.9, 0, -1.9]} scale={1.05} sakura />
    <Tree position={[2.85, 0, -1.7]} scale={0.92} sakura />
  </group>;
}

/**
 * 白絲瀑布：寬闊半圓弧的深灰熔岩峭壁，崖頂覆蓋翠綠樹林與苔蘚，
 * 十餘道銀白絲絹水簾垂落入翡翠碧潭。
 */
export function ShiraitoFalls({ night }: { night: boolean }) {
  const falls = FUJI_SHIRAITO_FALLS;
  const cliffGeometry = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(
      falls.cliffTopRadius, falls.cliffRadius, falls.cliffHeight, 34, 5, true,
      -falls.cliffSpan / 2, falls.cliffSpan,
    );
    const positions = geometry.attributes.position;
    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index);
      const y = positions.getY(index);
      const z = positions.getZ(index);
      const radius = Math.hypot(x, z);
      if (radius < 0.01) continue;
      const angle = Math.atan2(x, z);
      // 沿弧面與高度加入低頻起伏，讓熔岩崖壁不再是一圈平滑的圓筒。
      const wobble = 1 + Math.sin(angle * 7 + y * 1.6) * 0.055 + Math.sin(angle * 3.3 - y * 2.2) * 0.035;
      positions.setX(index, x * wobble);
      positions.setZ(index, z * wobble);
      if (y > 0) positions.setY(index, y + Math.sin(angle * 6) * 0.13);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  }, [falls]);
  const streams = useMemo(() => Array.from({ length: falls.streams }, (_, index) => {
    const t = index / (falls.streams - 1);
    const theta = -falls.cliffSpan * 0.4 + falls.cliffSpan * 0.8 * t;
    return {
      theta,
      radius: falls.streamRadius + Math.sin(index * 1.9) * 0.06,
      width: 0.05 + (index % 3) * 0.024,
      height: 1.72 + ((index * 3) % 5) * 0.1,
      bright: index % 4 === 0,
    };
  }), [falls]);
  const mossPatches = useMemo(() => Array.from({ length: 16 }, (_, index) => {
    const theta = -falls.cliffSpan * 0.46 + falls.cliffSpan * 0.92 * (((index * 7) % 16) / 15);
    const ratio = 0.2 + ((index * 5) % 10) * 0.078;
    return {
      theta,
      radius: falls.cliffRadius + (falls.cliffTopRadius - falls.cliffRadius) * ratio + 0.02,
      y: falls.cliffHeight * ratio,
      scale: 0.26 + ((index * 3) % 4) * 0.07,
    };
  }), [falls]);
  const rimTrees = useMemo(() => Array.from({ length: 12 }, (_, index) => {
    const theta = -falls.cliffSpan / 2 + (falls.cliffSpan * index) / 11;
    return { theta, radius: falls.cliffRadius - 0.12 + Math.sin(index * 1.4) * 0.24, scale: 0.82 + ((index * 3) % 4) * 0.11 };
  }), [falls]);
  const boulders = useMemo(() => Array.from({ length: 16 }, (_, index) => {
    const theta = -falls.cliffSpan * 0.52 + falls.cliffSpan * index / 15;
    return { theta, radius: falls.cliffRadius + 0.05 + Math.sin(index * 2.3) * 0.16, scale: 0.3 + ((index * 5) % 4) * 0.09 };
  }), [falls]);
  const ellipse = [falls.cliffScaleX, 1, falls.cliffScaleZ] as [number, number, number];
  return <group position={[falls.x, ISLAND_SURFACE_Y, falls.z]} rotation={[0, falls.yaw, 0]}>
    <group scale={ellipse}>
      {/* 半圓弧熔岩峭壁：上窄下寬、岩面起伏的開口弧牆，開口迎向入口廣場 */}
      <mesh position={[0, falls.cliffHeight / 2, 0]} geometry={cliffGeometry} castShadow receiveShadow>
        <meshStandardMaterial color={FUJI_COLORS.lava} roughness={0.99} flatShading side={THREE.DoubleSide} />
      </mesh>
      {/* 崖壁斑駁的岩層：沿弧線疊上不規則岩塊 */}
      {boulders.map((rock, index) => <mesh key={`falls-rock-${index}`} position={[Math.sin(rock.theta) * rock.radius, 0.18 + ((index * 3) % 5) * 0.16, Math.cos(rock.theta) * rock.radius]} rotation={[index * 0.4, index * 0.7, index * 0.3]} scale={[rock.scale, rock.scale * 0.8, rock.scale]} castShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={index % 3 === 0 ? FUJI_COLORS.lavaWarm : FUJI_COLORS.lava} roughness={0.99} flatShading />
      </mesh>)}
      {/* 苔蘚：貼著崖面的翠綠斑塊 */}
      {mossPatches.map((patch, index) => <mesh key={`falls-moss-${index}`} position={[Math.sin(patch.theta) * patch.radius, patch.y, Math.cos(patch.theta) * patch.radius]} rotation={[0, patch.theta, 0]} scale={[patch.scale, patch.scale * 0.55, 0.07]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={index % 2 ? FUJI_COLORS.moss : '#3f6b34'} roughness={0.98} flatShading />
      </mesh>)}
      {/* 崖頂茂密的翠綠樹林 */}
      {rimTrees.map((tree, index) => <group key={`falls-tree-${index}`} position={[Math.sin(tree.theta) * tree.radius, falls.cliffHeight - 0.04, Math.cos(tree.theta) * tree.radius]} scale={tree.scale}>
        <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.045, 0.065, 0.34, 5]} /><meshStandardMaterial color="#4a3a2c" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.5, 0]} castShadow><coneGeometry args={[0.32, 0.64, 6]} /><meshStandardMaterial color={FUJI_COLORS.pine} roughness={0.96} flatShading /></mesh>
        <mesh position={[0, 0.82, 0]}><coneGeometry args={[0.21, 0.44, 6]} /><meshStandardMaterial color={FUJI_COLORS.pineLight} roughness={0.96} flatShading /></mesh>
      </group>)}
      {/* 絲絹水簾：十餘道銀白細流沿岩壁內側垂落，底部濺起白色水花 */}
      {streams.map((stream, index) => <group key={`falls-stream-${index}`} position={[Math.sin(stream.theta) * stream.radius, 0.72 + stream.height / 2, Math.cos(stream.theta) * stream.radius]} rotation={[0, stream.theta, 0]}>
        <mesh>
          <boxGeometry args={[stream.width, stream.height, 0.035]} />
          <meshStandardMaterial color={stream.bright ? '#ffffff' : '#dff7ff'} transparent opacity={stream.bright ? 0.92 : 0.76} roughness={0.16} metalness={0.1} emissive={night ? '#bfe9ff' : '#e6f8ff'} emissiveIntensity={night ? 0.75 : 0.28} toneMapped={false} />
        </mesh>
        <mesh position={[0, -stream.height / 2 + 0.06, 0.01]}>
          <sphereGeometry args={[stream.width * 1.9, 6, 5]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.55} roughness={0.4} depthWrite={false} />
        </mesh>
      </group>)}
      {/* 翡翠碧潭與潭面白沫 */}
      <group position={[0, 0, falls.pool.localZ]} scale={[1, 1, 0.9]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} receiveShadow>
          <circleGeometry args={[falls.pool.radius, 44]} />
          <meshStandardMaterial color="#0a7f6c" roughness={0.08} metalness={0.34} transparent opacity={0.97} emissive={night ? '#0a5c52' : '#0f9683'} emissiveIntensity={night ? 0.45 : 0.24} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <circleGeometry args={[falls.pool.radius * 0.66, 34]} />
          <meshStandardMaterial color="#33c9ad" transparent opacity={0.34} roughness={0.06} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[falls.pool.radius * 0.9, falls.pool.radius, 40]} />
          <meshStandardMaterial color="#eafcff" transparent opacity={0.4} roughness={0.5} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[falls.pool.radius - 0.05, falls.pool.radius + 0.16, 44]} />
          <meshStandardMaterial color={FUJI_COLORS.stoneDark} roughness={0.98} flatShading />
        </mesh>
      </group>
      {[-1.5, -0.85, -0.2, 0.45, 1.1].map((theta, index) => <mesh key={`foam-${theta}`} position={[Math.sin(theta) * (falls.streamRadius - 0.35), 0.06, Math.cos(theta) * (falls.streamRadius - 0.35) + falls.pool.localZ * 0.5]} scale={[0.3, 0.06, 0.22]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.5 - index * 0.04} roughness={0.7} depthWrite={false} />
      </mesh>)}
    </group>
  </group>;
}

/** 富士山山腰雲帶：多團輕柔半透明的白色浮雲緩緩環繞，取代原本的實體圓環。 */
export function FujiCloudBelt() {
  const belt = useRef<THREE.Group>(null);
  const puffs = useMemo(() => Array.from({ length: FUJI_VOLCANO.cloudCount }, (_, index) => {
    const angle = (index / FUJI_VOLCANO.cloudCount) * Math.PI * 2 + (index % 2) * 0.24;
    const radius = FUJI_VOLCANO.cloudRadius + Math.sin(index * 1.7) * 0.32;
    return {
      x: Math.sin(angle) * radius,
      z: Math.cos(angle) * radius,
      y: FUJI_VOLCANO.cloudY + Math.sin(index * 2.3) * 0.32,
      scale: 0.72 + (index % 4) * 0.12,
    };
  }), []);
  useFrame(({ clock }) => { if (belt.current) belt.current.rotation.y = clock.elapsedTime * 0.035; });
  return <group ref={belt}>
    {puffs.map((puff, index) => <group key={`fuji-cloud-${index}`} position={[puff.x, puff.y, puff.z]}>
      {[[0, 0, 0, 1], [0.34, 0.12, 0.1, 0.72], [-0.3, -0.06, -0.12, 0.66]].map(([dx, dy, dz, size], sub) => <mesh key={`puff-${sub}`} position={[dx * puff.scale, dy * puff.scale, dz * puff.scale]} scale={[size * puff.scale * 1.5, size * puff.scale * 0.6, size * puff.scale * 1.15]}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={sub === 0 ? 0.4 : 0.28} roughness={1} depthWrite={false} />
      </mesh>)}
    </group>)}
  </group>;
}

/** 三保松原的黑松：微傾的樹幹與層層平展的松針。 */
export function FujiBlackPine({ position, scale = 1, lean = 0 }: { position: [number, number, number]; scale?: number; lean?: number }) {
  return <group position={position} rotation={[0, 0, lean]} scale={scale}>
    <mesh position={[0, 0.5, 0]} rotation={[0, 0, lean * 0.6]} castShadow><cylinderGeometry args={[0.055, 0.09, 1.0, 6]} /><meshStandardMaterial color="#5a4636" roughness={0.95} flatShading /></mesh>
    {[0, 1, 2].map((index) => <mesh key={`pine-foliage-${index}`} position={[Math.sin(index * 1.9) * 0.14, 0.98 + index * 0.24, Math.cos(index * 2.4) * 0.1]} scale={[0.62 - index * 0.1, 0.2, 0.56 - index * 0.09]} castShadow>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial color={index % 2 ? FUJI_COLORS.pine : FUJI_COLORS.pineLight} roughness={0.95} flatShading />
    </mesh>)}
  </group>;
}

/** 三保松原：左後方的砂濱、黑松林與駿河灣海岸線，與富士山遠景對望。 */
export function MihoMatsubara() {
  const matsubara = FUJI_MIHO_MATSUBARA;
  const surfWidth = matsubara.surf.outerRadius - matsubara.surf.innerRadius;
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]} receiveShadow>
      <ringGeometry args={[matsubara.beach.innerRadius, matsubara.beach.outerRadius, 34, 1, matsubara.beach.thetaStart, matsubara.beach.thetaLength]} />
      <meshStandardMaterial color="#e8d8b4" roughness={1} flatShading />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
      <ringGeometry args={[matsubara.surf.innerRadius, matsubara.surf.outerRadius, 34, 1, matsubara.beach.thetaStart, matsubara.beach.thetaLength]} />
      <meshStandardMaterial color="#2f8fb0" roughness={0.22} metalness={0.24} transparent opacity={0.9} />
    </mesh>
    {[0.32, 0.62, 0.9].map((ratio) => <mesh key={`surf-${ratio}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.034, 0]}>
      <ringGeometry args={[matsubara.surf.innerRadius + surfWidth * ratio - 0.05, matsubara.surf.innerRadius + surfWidth * ratio, 34, 1, matsubara.beach.thetaStart + 0.08, matsubara.beach.thetaLength - 0.16]} />
      <meshStandardMaterial color="#f2fbff" transparent opacity={0.42} roughness={0.6} depthWrite={false} />
    </mesh>)}
    {matsubara.pines.map((pine, index) => <FujiBlackPine key={`miho-pine-${index}`} position={[pine.x, ISLAND_SURFACE_Y, pine.z]} scale={pine.scale} lean={pine.lean} />)}
  </group>;
}

/** 富士山山頂奧宮：山體後方的岩丘與小社殿，與山頂打卡點共用座標。 */
export function FujiSummitOkuMiya({ night }: { night: boolean }) {
  return <group position={[FUJI_SUMMIT_OKUMIYA.x, ISLAND_SURFACE_Y, FUJI_SUMMIT_OKUMIYA.z]}>
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow><coneGeometry args={[1.55, 0.7, 9]} /><meshStandardMaterial color="#4a6a94" roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.62, 0]} castShadow><cylinderGeometry args={[0.72, 0.82, 0.14, 8]} /><meshStandardMaterial color={FUJI_COLORS.stone} roughness={0.97} flatShading /></mesh>
    <mesh position={[0, 1.0, -0.1]} castShadow receiveShadow><boxGeometry args={[1.16, 0.62, 0.9]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.86} flatShading /></mesh>
    <mesh position={[0, 1.02, 0.36]}><boxGeometry args={[0.56, 0.34, 0.04]} /><meshStandardMaterial color={night ? '#ffe6b8' : '#f8f2e2'} emissive={night ? NIGHT_AMBER : '#ffe4ad'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.12} roughness={0.88} /></mesh>
    <FujiRoof position={[0, 1.42, -0.1]} bottomRadius={1.15} topRadius={0.36} height={0.26} depthRatio={0.84} />
    <mesh position={[0, 1.58, -0.1]}><boxGeometry args={[0.7, 0.09, 0.16]} /><meshStandardMaterial color={FUJI_COLORS.roofDark} roughness={0.8} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`okumiya-cap-${side}`} position={[side * 0.36, 1.61, -0.1]}><boxGeometry args={[0.1, 0.15, 0.2]} /><meshStandardMaterial color="#d9b45a" metalness={0.6} roughness={0.32} /></mesh>)}
    {[-1, 1].map((side) => <FujiStoneLantern key={`okumiya-lantern-${side}`} position={[side * 1.0, 0.55, 0.55]} night={night} scale={0.72} />)}
  </group>;
}

/** 石板參道：由入口廣場放射到淺間大社與白絲瀑布。 */
export function FujiStonePath({ from, to, width = 1.1 }: { from: [number, number]; to: [number, number]; width?: number }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return <group position={[(from[0] + to[0]) / 2, ISLAND_SURFACE_Y + 0.012, (from[1] + to[1]) / 2]} rotation={[0, yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, length]} />
      <meshStandardMaterial color="#cfc6b2" roughness={0.98} />
    </mesh>
  </group>;
}

/** 富士山本體：山麓石階、登山口明神大鳥居、山頂奧宮與山腰雲帶。 */
export function FujiVolcano({ night }: { night: boolean }) {
  return <group>
    <mesh position={[0, 3.85, 0]} castShadow><coneGeometry args={[FUJI_VOLCANO.radius, FUJI_VOLCANO.height, 12, 5]} /><meshStandardMaterial color="#405a83" roughness={0.95} flatShading /></mesh>
    <JaggedSnowCap />
    <FujiCloudBelt />
    {/* 山麓參道石階：沿圓錐表面高度配置，不再埋入山體 */}
    {Array.from({ length: 7 }, (_, index) => {
      const y = 0.66 + index * 0.18;
      const surfaceZ = FUJI_VOLCANO.radius * (7.4 - y) / FUJI_VOLCANO.height;
      return <mesh key={`fuji-step-${index}`} position={[0, y, surfaceZ + 0.12]} castShadow>
        <boxGeometry args={[0.56, 0.12, 0.35]} />
        <meshStandardMaterial color="#c4b99e" roughness={0.94} />
      </mesh>;
    })}
    {/* 登山口明神大鳥居：全島僅存的第二座大鳥居 */}
    <FujiGrandTorii position={[0, ISLAND_SURFACE_Y, 3.8]} scale={0.86} night={night} />
    {/* 山頂奧宮與雲端神光 */}
    <group position={[0, 7.15, -0.1]} scale={0.58}>
      <mesh position={[0, 0.3, 0]}><boxGeometry args={[1, 0.6, 0.9]} /><meshStandardMaterial color="#f6ecd6" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.74, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.15, 1, 0.95]}><coneGeometry args={[0.5, 0.28, 4]} /><meshStandardMaterial color="#b83f32" roughness={0.85} flatShading /></mesh>
      <mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.03, 0.04, 0.18, 5]} /><meshStandardMaterial color="#d9b45a" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position={[0, 0.38, 0.46]}><boxGeometry args={[0.28, 0.34, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#5a4032'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} /></mesh>
    </group>
    <GlowingHalo position={[0, 8.75, 0]} />
    <GlowOrb position={[0, 7.4, 0]} color="#ffdf8a" size={0.46} />
  </group>;
}

/** 富士山島全景：中央富士山、左前方淺間大社、右前方白絲瀑布、左後方三保松原。 */
export function ShizuokaFujiLandmark({ night }: { night: boolean }) {
  const toriiPoint = fujiShrinePoint(0, FUJI_ASAMA_SHRINE.torii.localZ);
  const poolFront = fujiFallsPoint(0, FUJI_SHIRAITO_FALLS.pool.localZ - FUJI_SHIRAITO_FALLS.pool.radius);
  return <group>
    <FujiVolcano night={night} />
    <AsamaTaishaShrine night={night} />
    <ShiraitoFalls night={night} />
    <FujiSummitOkuMiya night={night} />
    <MihoMatsubara />
    <FujiStonePath from={[-1.8, 9.3]} to={[toriiPoint.x + 0.2, toriiPoint.z - 0.2]} width={1.25} />
    <FujiStonePath from={[0.9, 9.1]} to={[poolFront.x + 0.3, poolFront.z + 0.3]} width={1.15} />
  </group>;
}
