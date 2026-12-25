'use client';

/**
 * 竹富島星砂海灘的共用零件：弧形浪花帶、星砂結晶、海星、貝殼與遮陽傘。
 *
 * 浪花帶以島心為圓心的環狀扇區鋪設，半透明度由內往外遞減，
 * 讓白沙自然接到海水，而不是在平地上貼一片藍色圓盤。
 */

import { useMemo } from 'react';
import * as THREE from 'three';

export const BEACH_PALETTE = {
  drySand: '#fdf6e3',
  sand: '#f7ecd2',
  wetSand: '#e6d9b8',
  shallow: '#bfe9f2',
  surf: '#a2dff0',
  foam: '#ffffff',
  starSand: '#f7e3a1',
  starSandGlow: '#f2c14e',
  starfish: '#ef8354',
  shell: '#fbf7ee',
  rope: '#c9a878',
  deck: '#b98a5a',
  deckAlt: '#c99a68',
} as const;

/** 環狀扇區：`from`／`to` 為世界方位角（`atan2(z, x)`）。 */
export function ArcBand({
  inner,
  outer,
  from,
  to,
  y,
  color,
  opacity = 1,
  renderOrder = 0,
  segments = 56,
}: {
  inner: number;
  outer: number;
  from: number;
  to: number;
  y: number;
  color: string;
  opacity?: number;
  renderOrder?: number;
  segments?: number;
}) {
  const transparent = opacity < 1;
  return <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={renderOrder} receiveShadow>
    {/* ringGeometry 以 +X 起算逆時針，鋪平後世界方位角為 -theta */}
    <ringGeometry args={[inner, outer, segments, 1, -to, to - from]} />
    <meshStandardMaterial
      color={color}
      roughness={0.32}
      metalness={0.05}
      transparent={transparent}
      opacity={opacity}
      depthWrite={!transparent}
      side={THREE.DoubleSide}
    />
  </mesh>;
}

function starShape(outer: number, inner: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (index / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/** 五角星砂結晶：平貼沙面、帶一點自發光的金色。 */
export function StarCrystal({
  position,
  rotation = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  const shape = useMemo(() => starShape(0.062, 0.024), []);
  return <group position={position} rotation={[-Math.PI / 2, 0, rotation]} scale={scale}>
    <mesh castShadow>
      <extrudeGeometry args={[shape, { depth: 0.014, bevelEnabled: false }]} />
      <meshStandardMaterial
        color={BEACH_PALETTE.starSand}
        emissive={BEACH_PALETTE.starSandGlow}
        emissiveIntensity={0.55}
        roughness={0.42}
        metalness={0.15}
      />
    </mesh>
  </group>;
}

function seeded(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

/** 散落在沙面上的一片星砂；位置由種子決定，重繪不會跳動。 */
export function StarSandCluster({
  position = [0, 0, 0],
  rotation = 0,
  radius = 0.9,
  count = 10,
  seed = 7,
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: number;
  radius?: number;
  count?: number;
  seed?: number;
  scale?: number;
}) {
  const items = useMemo(() => {
    const random = seeded(seed);
    return Array.from({ length: count }, () => {
      const distance = Math.sqrt(random()) * radius;
      const angle = random() * Math.PI * 2;
      return {
        position: [Math.cos(angle) * distance, 0.012 + random() * 0.006, Math.sin(angle) * distance] as [number, number, number],
        rotation: random() * Math.PI,
        scale: 0.7 + random() * 0.6,
      };
    });
  }, [count, radius, seed]);

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {items.map((item, index) => <StarCrystal key={`star-sand-${seed}-${index}`} {...item} />)}
  </group>;
}

/** 海星：五條放射狀腕足與中央圓盤。 */
export function Starfish({
  position,
  rotation = 0,
  scale = 1,
  color = BEACH_PALETTE.starfish,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
  color?: string;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {Array.from({ length: 5 }, (_, index) => {
      const angle = (index / 5) * Math.PI * 2;
      return <mesh key={`arm-${index}`} position={[Math.cos(angle) * 0.07, 0.016, Math.sin(angle) * 0.07]} rotation={[0, -angle, 0]} scale={[0.085, 0.02, 0.032]} castShadow>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color={color} roughness={0.78} flatShading />
      </mesh>;
    })}
    <mesh position={[0, 0.024, 0]} scale={[1, 0.5, 1]}>
      <sphereGeometry args={[0.05, 10, 8]} />
      <meshStandardMaterial color="#f6a982" roughness={0.7} />
    </mesh>
  </group>;
}

/** 白色貝殼：半圓殼面加上放射狀殼紋。 */
export function Shell({
  position,
  rotation = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.004, 0]} scale={[1, 0.62, 0.86]} castShadow receiveShadow>
      <sphereGeometry args={[0.062, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color={BEACH_PALETTE.shell} roughness={0.5} side={THREE.DoubleSide} />
    </mesh>
    {[-0.4, 0, 0.4].map((tilt) => <mesh key={`ridge-${tilt}`} position={[tilt * 0.06, 0.022, 0]} rotation={[0, 0, tilt * 0.6]}>
      <boxGeometry args={[0.012, 0.012, 0.09]} />
      <meshStandardMaterial color="#e9e0cd" roughness={0.6} />
    </mesh>)}
  </group>;
}

/** 海灘遮陽傘：木桿、紅白相間的傘面與傘骨。 */
export function BeachParasol({
  position,
  rotation = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  return <group position={position} rotation={[0, rotation, 0.1]} scale={scale}>
    <mesh position={[0, 0.72, 0]} castShadow>
      <cylinderGeometry args={[0.03, 0.038, 1.44, 8]} />
      <meshStandardMaterial color="#8a6240" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.46, 0]} castShadow>
      <coneGeometry args={[0.74, 0.4, 12]} />
      <meshStandardMaterial color="#e04f33" roughness={0.82} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 1.28, 0]}>
      <torusGeometry args={[0.7, 0.022, 6, 20]} />
      <meshStandardMaterial color="#f7f1e3" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.7, 0]}>
      <sphereGeometry args={[0.05, 8, 6]} />
      <meshStandardMaterial color="#f7f1e3" roughness={0.6} />
    </mesh>
  </group>;
}
