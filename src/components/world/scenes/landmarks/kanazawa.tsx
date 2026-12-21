'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ISLAND_SURFACE_Y,
  KANAZAWA_21C,
  KANAZAWA_HIGASHI_CHAYA,
  KANAZAWA_KENROKUEN,
  KANAZAWA_TSUZUMI_GATE,
} from '../../islandLayout';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../nightLighting';

/* ------------------------------------------------------------------ *
 * 石川・金澤（敬語與正式書面島）
 * 入口正前方是金澤車站鼓門，左前方是兼六園，右後方是東茶屋街，
 * 左後方是 21 世紀美術館；四區之間以雪白石板步道串連。
 * ------------------------------------------------------------------ */

/** 雪白石板步道：由入口廣場放射到三大景區，讓中央不再是一片空白。 */
export function KanazawaSnowPath({ from, to, width = 1.6 }: { from: [number, number]; to: [number, number]; width?: number }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return <group position={[(from[0] + to[0]) / 2, ISLAND_SURFACE_Y + 0.02, (from[1] + to[1]) / 2]} rotation={[0, yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, length]} />
      <meshStandardMaterial color="#cdd9de" roughness={0.97} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={side} position={[side * width * 0.5, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.12, length]} />
      <meshStandardMaterial color="#b9c8ce" roughness={0.98} />
    </mesh>)}
  </group>;
}

export function KanazawaSnowPaths() {
  const paths: { from: [number, number]; to: [number, number]; width: number }[] = [
    { from: [0, 6.6], to: [0, 1.3], width: 2.2 },
    { from: [0, 1.3], to: [-3.3, 1.5], width: 1.7 },
    { from: [0, 1.3], to: [3.6, 2.6], width: 1.7 },
    { from: [0, 1.3], to: [-0.8, -0.6], width: 1.7 },
  ];
  return <>{paths.map((path, index) => <KanazawaSnowPath key={`kanazawa-path-${index}`} {...path} />)}</>;
}

/**
 * 金澤車站鼓門（つづみもん）：兩側由交織木柱撐起的巨型朱紅木門，
 * 屋頂為寬大微彎的木格柵，中央通道淨空，是玩家登島後第一個穿過的迎賓大門。
 */
export function KanazawaTsuzumiGate({ night }: { night: boolean }) {
  const { x, z, halfWidth, columnRadius, height, roofHalfWidth, roofHalfDepth } = KANAZAWA_TSUZUMI_GATE;
  const vermilion = '#b5402f';
  const vermilionDeep = '#8d2f22';
  const lattice = '#a13a2a';
  const roofY = height;
  const arch = 0.3;
  const curve = (px: number) => roofY + arch * (1 - (px / roofHalfWidth) ** 2);
  const slope = (px: number) => Math.atan((-2 * arch * px) / roofHalfWidth ** 2);
  const rafters = Array.from({ length: 11 }, (_, i) => -roofHalfWidth + (i * roofHalfWidth * 2) / 10);
  const beams = [-roofHalfDepth * 0.85, 0, roofHalfDepth * 0.85];
  const beamSegments = 6;
  const segmentWidth = (roofHalfWidth * 2) / beamSegments;
  return <group position={[x, 0, z]}>
    {/* 兩側基座石壇 */}
    {[-1, 1].map((side) => <mesh key={`plinth-${side}`} position={[side * halfWidth, ISLAND_SURFACE_Y + 0.06, 0]} receiveShadow castShadow>
      <cylinderGeometry args={[columnRadius + 0.42, columnRadius + 0.5, 0.12, 8]} />
      <meshStandardMaterial color="#b9b3a6" roughness={0.97} flatShading />
    </mesh>)}
    {/* 交織木柱：每側四根微微傾斜的朱紅柱，內外錯開成螺旋狀 */}
    {[-1, 1].flatMap((side) => [[0.36, 0.36], [-0.36, 0.36], [0.36, -0.36], [-0.36, -0.36]].map(([dx, dz], index) => (
      <mesh key={`column-${side}-${index}`}
        position={[side * halfWidth + dx, ISLAND_SURFACE_Y + height / 2, dz]}
        rotation={[dz * 0.16, 0, side * dx * 0.22]}
        castShadow>
        <cylinderGeometry args={[columnRadius * 0.62, columnRadius * 0.78, height, 7]} />
        <meshStandardMaterial color={index % 2 ? vermilion : vermilionDeep} roughness={0.86} flatShading />
      </mesh>
    )))}
    {/* 柱身金屬箍環 */}
    {[-1, 1].flatMap((side) => [0.95, 1.85, 2.75].map((y) => (
      <mesh key={`band-${side}-${y}`} position={[side * halfWidth, ISLAND_SURFACE_Y + y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.44, 0.045, 5, 14]} />
        <meshStandardMaterial color="#6d6a63" metalness={0.55} roughness={0.42} flatShading />
      </mesh>
    )))}
    {/* 螺旋斜撐：四向斜木繞著柱群盤旋而上，形成鼓門招牌的交織柱身 */}
    {[-1, 1].flatMap((side) => [0, 1].flatMap((tier) => [0, 1, 2, 3].map((index) => (
      <group key={`spiral-${side}-${tier}-${index}`} position={[side * halfWidth, ISLAND_SURFACE_Y + 0.95 + tier * 1.35, 0]} rotation={[0, (index * Math.PI) / 2 + tier * 0.6, 0]}>
        <mesh position={[0.34, 0, 0]} rotation={[0, 0, tier ? -0.62 : 0.62]} castShadow>
          <boxGeometry args={[0.09, 1.5, 0.09]} />
          <meshStandardMaterial color={index % 2 ? vermilion : vermilionDeep} roughness={0.87} flatShading />
        </mesh>
      </group>
    ))))}
    {/* 貫（ぬき）：橫向大樑 */}
    <mesh position={[0, ISLAND_SURFACE_Y + height - 0.42, 0]} castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.5, 0.24, 0.3]} />
      <meshStandardMaterial color={vermilionDeep} roughness={0.84} flatShading />
    </mesh>
    {/* 門額（島名看板） */}
    <mesh position={[0, ISLAND_SURFACE_Y + height - 0.82, 0]}>
      <boxGeometry args={[1.35, 0.5, 0.09]} />
      <meshStandardMaterial color={night ? '#f5e3b8' : '#efe0c0'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} />
    </mesh>
    {/* 微彎木格柵屋頂：橫向椽木沿拋物線排列 */}
    {rafters.map((rx) => <mesh key={`rafter-${rx}`} position={[rx, curve(rx), 0]} rotation={[0, 0, slope(rx)]} castShadow>
      <boxGeometry args={[0.12, 0.1, roofHalfDepth * 2 + 0.5]} />
      <meshStandardMaterial color={lattice} roughness={0.88} flatShading />
    </mesh>)}
    {/* 屋頂縱樑：以六段折線近似拋物線 */}
    {beams.map((bz) => Array.from({ length: beamSegments }, (_, i) => {
      const start = -roofHalfWidth + segmentWidth * i;
      const mid = start + segmentWidth / 2;
      return <mesh key={`beam-${bz}-${i}`} position={[mid, curve(mid) + 0.09, bz]} rotation={[0, 0, slope(mid)]} castShadow>
        <boxGeometry args={[segmentWidth + 0.02, 0.1, 0.13]} />
        <meshStandardMaterial color={vermilion} roughness={0.86} flatShading />
      </mesh>;
    }))}
    {/* 屋頂積雪：格柵上緣覆上一層薄雪 */}
    {rafters.filter((_, index) => index % 2 === 0).map((rx) => <mesh key={`snow-${rx}`} position={[rx, curve(rx) + 0.07, 0]} rotation={[0, 0, slope(rx)]}>
      <boxGeometry args={[0.11, 0.035, roofHalfDepth * 1.7]} />
      <meshStandardMaterial color="#f7fbfd" roughness={0.98} flatShading />
    </mesh>)}
    {/* 夜間照明：門柱上的兩盞燈籠 */}
    {[-1, 1].map((side) => <mesh key={`gate-lamp-${side}`} position={[side * halfWidth, ISLAND_SURFACE_Y + 2.15, 0.42]}>
      <boxGeometry args={[0.22, 0.3, 0.22]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#e8d8b8'} emissive={night ? NIGHT_AMBER : '#ffcf7a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.35} />
    </mesh>)}
  </group>;
}

/** 巨蛋內部旋轉的舞台雷射光束（透過半透明防護罩隱約可見） */
export function DomeLightBeams({ radius }: { radius: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (group.current) group.current.rotation.y += delta * 0.22; });
  return <group ref={group} position={[0, 0.7, 0]}>
    {Array.from({ length: 6 }, (_, index) => {
      const angle = (index / 6) * Math.PI * 2;
      const color = ['#ff7ad0', '#7f8cff', '#ffd35c', '#6ef2d0'][index % 4];
      return <group key={index} rotation={[0, angle, 0]}>
        <mesh position={[0, radius * 0.32, radius * 0.3]} rotation={[Math.PI * 0.3, 0, 0]}>
          <coneGeometry args={[radius * 0.05, radius * 0.62, 7, 1, true]} />
          <meshBasicMaterial color={color} transparent opacity={0.13} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      </group>;
    })}
  </group>;
}

/**
 * 兼六園徽軫燈籠：兩腳石燈籠，因形似琴柱「徽軫」而得名。
 * 總高約 1.45（與角色身高 1.41 相當），笠寬僅 0.7，維持真實燈籠的纖細比例。
 */
export function KotojiLantern({ position, rotation = 0, night }: { position: [number, number, number]; rotation?: number; night: boolean }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 0.24, 0.47, 0]} rotation={[0, 0, side * 0.16]}>
      <cylinderGeometry args={[0.05, 0.075, 0.94, 6]} />
      <meshStandardMaterial color={side > 0 ? '#9a958a' : '#8f8a7e'} roughness={0.96} flatShading />
    </mesh>)}
    <mesh position={[0, 1.04, 0]}><cylinderGeometry args={[0.2, 0.23, 0.3, 6]} /><meshStandardMaterial color="#a7a196" roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 1.04, 0]}><cylinderGeometry args={[0.13, 0.15, 0.2, 6]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d9cfb8'} emissive={night ? NIGHT_AMBER : '#ffcf7a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.3} /></mesh>
    <mesh position={[0, 1.26, 0]} rotation={[0, Math.PI / 6, 0]}><cylinderGeometry args={[0.35, 0.28, 0.13, 6]} /><meshStandardMaterial color="#8f8a7e" roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 1.38, 0]}><sphereGeometry args={[0.075, 6, 5]} /><meshStandardMaterial color="#8f8a7e" roughness={0.95} /></mesh>
  </group>;
}

/** 兼六園唐崎松雪吊：翠綠松樹上以放射狀木柱與金色草繩架起圓錐防雪結構。 */
export function YukitsuriPine({ position, night }: { position: [number, number, number]; night: boolean }) {
  const topY = 2.55;
  const ringY = 1.05;
  const ringR = 0.92;
  const ropes = useMemo(() => Array.from({ length: 10 }, (_, index) => {
    const angle = (index / 10) * Math.PI * 2;
    return { angle, x: ringR / 2, y: (topY + ringY) / 2, tilt: Math.atan2(-ringR, ringY - topY), length: Math.hypot(ringR, topY - ringY) };
  }), []);
  return <group position={position}>
    <mesh position={[0, 0.02, 0]}><dodecahedronGeometry args={[0.48, 0]} /><meshStandardMaterial color="#8f8a7e" roughness={0.98} flatShading /></mesh>
    <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.08, 0.14, 0.5, 5]} /><meshStandardMaterial color="#6b4a32" roughness={0.95} /></mesh>
    {[[0.62, 0.62, 0.62], [0.98, 0.46, 0.5], [1.3, 0.3, 0.4]].map(([y, r, h], index) => <mesh key={index} position={[0, y, 0]}>
      <coneGeometry args={[r, h, 6]} />
      <meshStandardMaterial color={index % 2 ? '#4f7d4e' : '#5f8f58'} flatShading />
    </mesh>)}
    <mesh position={[0, 1.7, 0]}><cylinderGeometry args={[0.035, 0.05, 2.4, 5]} /><meshStandardMaterial color="#8a6a45" roughness={0.95} /></mesh>
    <mesh position={[0, 2.92, 0]}><sphereGeometry args={[0.07, 6, 5]} /><meshStandardMaterial color="#d9b45a" metalness={0.35} roughness={0.5} /></mesh>
    {ropes.map(({ angle, x, y, tilt, length }, index) => <group key={index} rotation={[0, angle, 0]}>
      <mesh position={[x, y, 0]} rotation={[0, 0, tilt]}>
        <cylinderGeometry args={[0.013, 0.013, length, 4]} />
        <meshStandardMaterial color="#c9a85c" emissive={night ? '#3a2c10' : '#000000'} emissiveIntensity={night ? 0.35 : 0} roughness={0.9} />
      </mesh>
    </group>)}
    <mesh position={[0, 1.8, 0]}><coneGeometry args={[0.94, 2.05, 10, 1, true]} /><meshStandardMaterial color="#d9b45a" transparent opacity={0.16} side={THREE.DoubleSide} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.9, 0.02, 4, 28]} /><meshStandardMaterial color="#c9a85c" roughness={0.9} /></mesh>
  </group>;
}

/** 兼六園：霞ヶ池、内橋亭、徽軫燈籠與唐崎松雪吊，整體推進到左前方並略微放大池面。 */
export function KenrokuenGarden({ night }: { night: boolean }) {
  const { x, z, pondRadius, lantern, pine } = KANAZAWA_KENROKUEN;
  return <group>
    <group position={[x, 0, z]}>
      <mesh position={[0, ISLAND_SURFACE_Y + 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[pondRadius, 32]} />
        <meshStandardMaterial color="#6fb7c4" roughness={0.16} metalness={0.18} transparent opacity={0.94} />
      </mesh>
      <mesh position={[0, ISLAND_SURFACE_Y + 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[pondRadius - 0.05, pondRadius + 0.15, 32]} />
        <meshStandardMaterial color="#9b958a" roughness={0.96} flatShading />
      </mesh>
      {/* 池畔點景石：草地上不再散落碎石 */}
      {[[1.92, 1.58], [-1.62, 1.9], [-2.08, -0.92]].map(([rx, rz], index) => <mesh key={`pond-rock-${index}`} position={[rx, ISLAND_SURFACE_Y + 0.04, rz]}>
        <dodecahedronGeometry args={[0.17 + (index % 2) * 0.05, 0]} />
        <meshStandardMaterial color={index % 2 ? '#8f8a7e' : '#a7a196'} roughness={0.98} flatShading />
      </mesh>)}
      {/* 内橋亭：霞ヶ池上唯一的木造水榭 */}
      <group position={[0, ISLAND_SURFACE_Y + 0.04, -0.55]}>
        <mesh position={[0, 0.06, 0]} castShadow><boxGeometry args={[1.5, 0.12, 1.26]} /><meshStandardMaterial color="#9a6a45" roughness={0.92} flatShading /></mesh>
        {[-0.62, 0.62].flatMap((px) => [-0.5, 0.5].map((pz) => <mesh key={`tei-post-${px}-${pz}`} position={[px, 0.62, pz]}>
          <cylinderGeometry args={[0.055, 0.065, 1.0, 6]} />
          <meshStandardMaterial color="#7a5236" roughness={0.94} flatShading />
        </mesh>))}
        <mesh position={[0, 1.16, 0]} castShadow><boxGeometry args={[1.7, 0.09, 1.44]} /><meshStandardMaterial color="#3f4f4a" roughness={0.86} flatShading /></mesh>
        <mesh position={[0, 1.28, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.24, 0.5, 4]} /><meshStandardMaterial color="#33433f" roughness={0.82} flatShading /></mesh>
        <mesh position={[0, 1.6, 0]}><sphereGeometry args={[0.09, 6, 5]} /><meshStandardMaterial color="#d9b45a" metalness={0.5} roughness={0.45} /></mesh>
        <mesh position={[0, 0.68, 0.62]}><boxGeometry args={[1.5, 0.06, 0.1]} /><meshStandardMaterial color="#a9744b" roughness={0.92} /></mesh>
        {[-1, 1].map((side) => <mesh key={`tei-side-rail-${side}`} position={[side * 0.72, 0.86, 0]}><boxGeometry args={[0.05, 0.05, 1.3]} /><meshStandardMaterial color="#8a5a3a" roughness={0.92} /></mesh>)}
        <mesh position={[0, 0.88, 0.7]}><boxGeometry args={[0.36, 0.24, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#efe2c6'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} /></mesh>
      </group>
      {/* 木橋：從水榭通往霞ヶ池畔 */}
      {Array.from({ length: 5 }, (_, index) => <mesh key={`tei-bridge-${index}`} position={[0, ISLAND_SURFACE_Y + 0.055, 0.32 + index * 0.24]}>
        <boxGeometry args={[0.66, 0.06, 0.22]} />
        <meshStandardMaterial color={index % 2 ? '#a9744b' : '#bd8759'} roughness={0.94} flatShading />
      </mesh>)}
      {[-0.38, 0.38].map((px) => <mesh key={`tei-rail-${px}`} position={[px, ISLAND_SURFACE_Y + 0.16, 0.86]}>
        <boxGeometry args={[0.045, 0.05, 1.1]} />
        <meshStandardMaterial color="#8a5a3a" roughness={0.92} />
      </mesh>)}
      {[-0.38, 0.38].flatMap((px) => [0.32, 0.86, 1.4].map((pz) => <mesh key={`tei-railpost-${px}-${pz}`} position={[px, ISLAND_SURFACE_Y + 0.11, pz]}>
        <boxGeometry args={[0.045, 0.22, 0.045]} />
        <meshStandardMaterial color="#7a4f34" roughness={0.92} />
      </mesh>))}
    </group>
    {/* 全島唯一的徽軫燈籠：立於霞ヶ池東側池畔 */}
    <KotojiLantern position={[lantern[0], ISLAND_SURFACE_Y, lantern[1]]} rotation={-0.62} night={night} />
    {/* 唐崎松雪吊：退到池畔西南側，與燈籠之間留出池岸步道 */}
    <YukitsuriPine position={[pine[0], ISLAND_SURFACE_Y, pine[1]]} night={night} />
  </group>;
}

/** 垂枝櫻：粉色枝條由樹冠垂落，點綴東茶屋街門前。 */
export function WeepingCherry({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.07, 0.13, 0.9, 5]} /><meshStandardMaterial color="#6f4f38" roughness={0.95} /></mesh>
    <mesh position={[0, 1.18, 0]}><icosahedronGeometry args={[0.46, 0]} /><meshStandardMaterial color="#f7b8c9" flatShading /></mesh>
    {Array.from({ length: 12 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2;
      const radius = 0.42 + (index % 3) * 0.11;
      return <mesh key={`weep-${index}`} position={[Math.cos(angle) * radius, 0.74, Math.sin(angle) * radius]}>
        <cylinderGeometry args={[0.055, 0.1, 0.92, 4]} />
        <meshStandardMaterial color={index % 2 ? '#f4aac0' : '#ffd3de'} flatShading />
      </mesh>;
    })}
  </group>;
}

/** 東茶屋街的雙層木格柵町家：一樓千本格子、二樓蟲籠格子與黑瓦屋頂。 */
export function HigashiChayaMachiya({ x, z, rotation, night }: { x: number; z: number; rotation: number; night: boolean }) {
  const { halfWidth: width, halfDepth: depth, height } = KANAZAWA_HIGASHI_CHAYA;
  return <group position={[x, ISLAND_SURFACE_Y, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, height * 0.26, 0]} castShadow receiveShadow>
      <boxGeometry args={[width * 2, height * 0.52, depth * 2]} />
      <meshStandardMaterial color="#6b4a33" roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, height * 0.72, 0]} castShadow>
      <boxGeometry args={[width * 2, height * 0.42, depth * 2]} />
      <meshStandardMaterial color="#efe6d4" roughness={0.94} flatShading />
    </mesh>
    {/* 一樓千本格子（木虫籠） */}
    {Array.from({ length: 7 }, (_, index) => <mesh key={`lattice-low-${index}`} position={[-width + (width * 2 / 7) * (index + 0.5), height * 0.27, depth + 0.012]}>
      <boxGeometry args={[0.05, height * 0.4, 0.03]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#4b3524'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} />
    </mesh>)}
    {/* 二樓蟲籠格子窗 */}
    {Array.from({ length: 5 }, (_, index) => <mesh key={`lattice-high-${index}`} position={[-width * 0.6 + (width * 1.2 / 5) * (index + 0.5), height * 0.74, depth + 0.012]}>
      <boxGeometry args={[0.06, height * 0.24, 0.03]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#6d5136'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} />
    </mesh>)}
    {/* 暖簾與木門 */}
    <mesh position={[0, height * 0.22, depth + 0.02]}>
      <boxGeometry args={[0.52, height * 0.26, 0.02]} />
      <meshStandardMaterial color="#8c3a33" roughness={0.9} />
    </mesh>
    {/* 黑瓦屋頂（兩坡）與積雪 */}
    {[-1, 1].map((side) => <mesh key={`roof-${side}`} position={[0, height * 1.08, side * depth * 0.5]} rotation={[side * 0.3, 0, 0]} castShadow>
      <boxGeometry args={[width * 2.24, 0.07, depth * 1.3]} />
      <meshStandardMaterial color="#39424b" roughness={0.9} flatShading />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`roof-snow-${side}`} position={[0, height * 1.08 + 0.05, side * depth * 0.5]} rotation={[side * 0.3, 0, 0]}>
      <boxGeometry args={[width * 2.1, 0.03, depth * 1.15]} />
      <meshStandardMaterial color="#f4f9fb" roughness={0.98} flatShading />
    </mesh>)}
    {/* 一樓挑出的庇簷 */}
    <mesh position={[0, height * 0.53, depth + 0.16]} rotation={[0.28, 0, 0]}>
      <boxGeometry args={[width * 2.1, 0.05, 0.42]} />
      <meshStandardMaterial color="#4a3b2c" roughness={0.92} flatShading />
    </mesh>
  </group>;
}

/** 東茶屋街：三棟町家排成一列，門前垂枝櫻與紅白和風燈籠步道。 */
export function HigashiChayaStreet({ night }: { night: boolean }) {
  const { houses, cherries, lanterns } = KANAZAWA_HIGASHI_CHAYA;
  return <group>
    {houses.map((house, index) => <HigashiChayaMachiya key={`chaya-${index}`} x={house.x} z={house.z} rotation={-0.06 + index * 0.03} night={night} />)}
    {cherries.map((cherry, index) => <WeepingCherry key={`chaya-cherry-${index}`} position={[cherry.x, ISLAND_SURFACE_Y, cherry.z]} scale={cherry.scale} />)}
    {lanterns.map((lantern, index) => <group key={`chaya-lantern-${index}`} position={[lantern.x, ISLAND_SURFACE_Y, lantern.z]}>
      <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.035, 0.05, 0.84, 5]} /><meshStandardMaterial color="#5f4634" /></mesh>
      <mesh position={[0, 0.94, 0]}><cylinderGeometry args={[0.15, 0.15, 0.34, 10]} /><meshStandardMaterial color={index % 2 ? '#f4f2ea' : '#c8412f'} emissive={night ? NIGHT_AMBER : '#ff8a5c'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.35} roughness={0.8} /></mesh>
      <mesh position={[0, 1.14, 0]}><cylinderGeometry args={[0.17, 0.17, 0.04, 10]} /><meshStandardMaterial color="#3f342a" flatShading /></mesh>
    </group>)}
  </group>;
}

/** 金澤 21 世紀美術館《Colour Activity House》：黃、青藍、洋紅三段半透明玻璃弧牆迷宮。 */
export function ColourActivityHouse({ night }: { night: boolean }) {
  const { height, rings } = KANAZAWA_21C.colourHouse;
  return <group>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[2.05, 36]} />
      <meshStandardMaterial color="#f2f5f4" roughness={0.95} />
    </mesh>
    {rings.map((ring) => <group key={`ring-${ring.radius}`}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[ring.radius, ring.radius, height, 36, 1, true, ring.start, ring.span]} />
        <meshPhysicalMaterial
          color={ring.color}
          transparent
          opacity={0.42}
          roughness={0.08}
          metalness={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
          emissive={ring.color}
          emissiveIntensity={night ? 0.8 : 0.14}
          toneMapped={false}
        />
      </mesh>
      {[0.03, height - 0.03].map((y) => <mesh key={`frame-${ring.radius}-${y}`} position={[0, y, 0]}>
        <cylinderGeometry args={[ring.radius, ring.radius, 0.06, 36, 1, true, ring.start, ring.span]} />
        <meshStandardMaterial color="#f8fbfc" metalness={0.4} roughness={0.32} side={THREE.DoubleSide} flatShading />
      </mesh>)}
    </group>)}
  </group>;
}

/** 金澤 21 世紀美術館：純白低矮幾何方塊、玻璃入口與彩色玻璃環。 */
export function Kanazawa21CMuseum({ night }: { night: boolean }) {
  const museum = KANAZAWA_21C;
  const { x, z, halfWidth, halfDepth, height, wing, colourHouse } = museum;
  return <group>
    <group position={[x, ISLAND_SURFACE_Y, z]}>
      {/* 淺灰石基座：讓純白方塊在雪地上仍有清楚的水平收邊 */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[halfWidth * 2 + 0.24, 0.08, halfDepth * 2 + 0.24]} />
        <meshStandardMaterial color="#d3dade" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[halfWidth * 2, height, halfDepth * 2]} />
        <meshStandardMaterial color="#f7f8f6" roughness={0.86} flatShading />
      </mesh>
      {/* 深色水平窗帶：白色量體的主要立面語彙 */}
      <mesh position={[0, height * 0.52, halfDepth + 0.006]}>
        <boxGeometry args={[halfWidth * 1.86, height * 0.2, 0.02]} />
        <meshStandardMaterial color={night ? '#ffe9c4' : '#31505c'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.6} />
      </mesh>
      {[-1, 1].map((side) => <mesh key={`band-side-${side}`} position={[side * (halfWidth + 0.006), height * 0.52, 0]}>
        <boxGeometry args={[0.02, height * 0.2, halfDepth * 1.5]} />
        <meshStandardMaterial color={night ? '#ffe9c4' : '#31505c'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.6} />
      </mesh>)}
      {/* 屋頂採光帶 */}
      <mesh position={[0, height + 0.02, 0]}>
        <boxGeometry args={[halfWidth * 1.2, 0.06, halfDepth * 1.15]} />
        <meshStandardMaterial color="#cfe3ea" transparent opacity={0.85} roughness={0.3} metalness={0.2} emissive={night ? '#8fd6ee' : '#000000'} emissiveIntensity={night ? 0.6 : 0} />
      </mesh>
      {/* 玻璃入口：面向中央廣場 */}
      <mesh position={[-halfWidth * 0.5, height * 0.45, halfDepth + 0.012]}>
        <boxGeometry args={[1.1, height * 0.78, 0.06]} />
        <meshStandardMaterial color="#9fd7e8" transparent opacity={0.62} roughness={0.15} metalness={0.2} emissive={night ? '#6fc6e6' : '#1d4a5c'} emissiveIntensity={night ? 0.7 : 0.15} />
      </mesh>
      {/* 圓形展廳凸塊 */}
      <mesh position={[halfWidth * 0.62, height * 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, height * 1.24, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.82} flatShading />
      </mesh>
    </group>
    {/* 側翼方塊 */}
    <mesh position={[wing.x, ISLAND_SURFACE_Y + wing.height / 2, wing.z]} castShadow receiveShadow>
      <boxGeometry args={[wing.halfWidth * 2, wing.height, wing.halfDepth * 2]} />
      <meshStandardMaterial color="#f2f4f2" roughness={0.88} flatShading />
    </mesh>
    <group position={[colourHouse.x, ISLAND_SURFACE_Y, colourHouse.z]}>
      <ColourActivityHouse night={night} />
    </group>
  </group>;
}
