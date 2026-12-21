'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY, NIGHT_FOG } from '../nightLighting';
import { GlowOrb } from './worldDecor';
import type { WorldTheme } from './worldConfig';

export function Boat({ index, theme }: { index: number; theme: WorldTheme }) {
  const ref = useRef<THREE.Group>(null);
  const paths = [[0, 0, 142, 132], [0, 0, 158, 150], [0, 0, 128, 140]][index];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.12 + index * 2;
    ref.current.position.set(paths[0] + Math.cos(t) * paths[2], -2.82 + Math.sin(t * 2) * 0.045, paths[1] + Math.sin(t) * paths[3]);
    ref.current.rotation.y = -t;
    ref.current.rotation.z = Math.sin(t * 2) * 0.04;
  });
  return <group ref={ref}>
    <mesh><boxGeometry args={[0.95, 0.18, 0.4]} /><meshStandardMaterial color={index === 1 ? '#b65345' : '#765340'} /></mesh>
    <mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.025, 0.03, 0.95, 5]} /><meshStandardMaterial color="#f4eee2" /></mesh>
    <mesh position={[-0.16, 0.5, 0]}><coneGeometry args={[0.27, 0.62, 3]} /><meshStandardMaterial color="#fff4dc" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.19, 0.36, 0.02]}><coneGeometry args={[0.21, 0.44, 3]} /><meshStandardMaterial color="#df8067" side={THREE.DoubleSide} /></mesh>
    {theme === 'night' && <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={NIGHT_AMBER_INTENSITY} /></mesh>}
  </group>;
}

export const SKY_GRADIENT: Record<WorldTheme, { top: string; bottom: string }> = {
  day: { top: '#8fd0ec', bottom: '#d8eef5' },
  sunset: { top: '#7d6b93', bottom: '#ed9a9d' },
  night: { top: '#04070f', bottom: NIGHT_FOG },
};

/**
 * 夜空／天穹：半徑遠大於海面與遠山，且球心在地面，
 * 底部一路延伸到海平面以下，任何鏡頭角度都不會露出頁面底色。
 */
export function SkyDome({ theme }: { theme: WorldTheme }) {
  const geometry = useMemo(() => {
    const dome = new THREE.SphereGeometry(560, 24, 18);
    const position = dome.attributes.position;
    const colors = new Float32Array(position.count * 3);
    const top = new THREE.Color(SKY_GRADIENT[theme].top);
    const bottom = new THREE.Color(SKY_GRADIENT[theme].bottom);
    const mixed = new THREE.Color();
    for (let i = 0; i < position.count; i++) {
      const height = THREE.MathUtils.clamp((position.getY(i) / 560 + 0.42) / 1.42, 0, 1);
      mixed.copy(bottom).lerp(top, Math.pow(height, 0.85));
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }
    dome.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return dome;
  }, [theme]);
  return <mesh geometry={geometry} renderOrder={-2} frustumCulled={false}>
    <meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} fog={false} toneMapped={false} />
  </mesh>;
}

/** 純自然景點的螢火蟲：單一 Points 批次，零 draw call 成長 */
export function Fireflies({ position, radius = 1.9, height = 1.7, count = 16 }: { position?: [number, number, number]; radius?: number; height?: number; count?: number }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.3999632297;
      const spread = radius * (0.35 + ((i * 7) % 11) / 14);
      positions[i * 3] = Math.cos(angle) * spread;
      positions[i * 3 + 1] = 0.35 + ((i * 5) % 9) / 9 * height;
      positions[i * 3 + 2] = Math.sin(angle) * spread;
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return result;
  }, [count, height, radius]);
  useFrame(({ clock }) => {
    if (!points.current) return;
    points.current.rotation.y = clock.elapsedTime * 0.11;
    (points.current.material as THREE.PointsMaterial).opacity = 0.4 + Math.sin(clock.elapsedTime * 1.5) * 0.22;
  });
  return <points ref={points} position={position} geometry={geometry} frustumCulled={false}>
    <pointsMaterial color="#d9ff9e" size={0.1} sizeAttenuation transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </points>;
}

export const BALLOON_PALETTES = [
  { body: '#d9554a', accent: '#f8e7c6' },
  { body: '#3f7fbf', accent: '#ffd873' },
  { body: '#5f9a4e', accent: '#f6c9d6' },
];

export function TourBalloon({ index, theme, spread, height, scale }: { index: number; theme: WorldTheme; spread: number; height: number; scale: number }) {
  const ref = useRef<THREE.Group>(null);
  const palette = BALLOON_PALETTES[index % BALLOON_PALETTES.length];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.052 + index * 2.3;
    ref.current.position.set(
      Math.cos(t) * (46 + index * 13) * spread,
      height + Math.sin(t * 0.8 + index) * 1.7 + Math.sin(clock.elapsedTime * 0.27 + index) * 0.5,
      Math.sin(t) * (30 + index * 8) * spread,
    );
    ref.current.rotation.y = -t * 0.5;
    ref.current.rotation.z = Math.sin(t * 1.3) * 0.035;
  });
  return <group ref={ref} scale={scale}>
    <mesh><sphereGeometry args={[2.2, 12, 9]} /><meshStandardMaterial color={palette.body} flatShading roughness={0.78} /></mesh>
    <mesh position={[0, -0.72, 0]} scale={[1.004, 0.74, 1.004]}><sphereGeometry args={[1.98, 12, 8]} /><meshStandardMaterial color={palette.accent} flatShading roughness={0.78} /></mesh>
    <mesh position={[0, -2.02, 0]}><cylinderGeometry args={[1.02, 0.5, 0.5, 12, 1, true]} /><meshStandardMaterial color={palette.accent} flatShading side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 2.16, 0]}><coneGeometry args={[0.28, 0.5, 8]} /><meshStandardMaterial color={palette.body} flatShading /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={`rope-${i}`} position={[Math.cos(i * Math.PI / 2) * 0.52, -2.68, Math.sin(i * Math.PI / 2) * 0.52]}>
      <boxGeometry args={[0.03, 0.92, 0.03]} /><meshStandardMaterial color="#6b5a45" />
    </mesh>)}
    <mesh position={[0, -3.24, 0]}><boxGeometry args={[0.8, 0.55, 0.8]} /><meshStandardMaterial color="#a5794c" flatShading roughness={0.92} /></mesh>
    <mesh position={[0, -3.02, 0]}><sphereGeometry args={[0.2, 8, 6]} /><meshStandardMaterial color="#f4cba7" flatShading /></mesh>
    <mesh position={[0, -3.12, 0]}><sphereGeometry args={[0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6]} /><meshStandardMaterial color="#2b2733" flatShading /></mesh>
    {theme === 'night' && <>
      <mesh position={[0, -2.6, 0]}><sphereGeometry args={[0.18, 8, 6]} /><meshStandardMaterial color="#ffd08a" emissive="#ff9a3c" emissiveIntensity={2.4} /></mesh>
      <GlowOrb position={[0, -2.6, 0]} color="#ffab52" size={0.6} />
    </>}
  </group>;
}

/** 天空觀光熱氣球：橢圓航線緩慢飄行，夜晚燃燒器亮起暖橘光 */
export function TourBalloons({ theme, mobile = false, spread = 1, height = 30, scale = 1.6 }: { theme: WorldTheme; mobile?: boolean; spread?: number; height?: number; scale?: number }) {
  const count = mobile ? 2 : 3;
  return <>{Array.from({ length: count }, (_, index) => <TourBalloon key={index} index={index} theme={theme} spread={spread} height={height} scale={scale} />)}</>;
}

export function Clouds({ theme }: { theme: WorldTheme }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => refs.current.forEach((group, index) => {
    if (group) {
      group.position.x = ((index * 29 + clock.elapsedTime * 0.24) % 142) - 71;
      group.position.y = 13 + Math.sin(clock.elapsedTime * 0.35 + index) * 0.22;
    }
  }));
  return <>{Array.from({ length: 6 }, (_, index) => <group key={index} ref={(node) => { refs.current[index] = node; }} position={[index * 23 - 58, 13, (index % 2) * 34 - 17]}>
    {[-0.65, 0, 0.65].map((x, part) => <mesh key={part} position={[x, 0.1 * (part % 2), 0]}>
      <dodecahedronGeometry args={[0.62, 0]} /><meshStandardMaterial color={theme === 'night' ? '#aab9d5' : '#fffdf7'} flatShading opacity={theme === 'night' ? 0.65 : 1} transparent />
    </mesh>)}
  </group>)}</>;
}

export function TwinkleStars({ mobile = false }: { mobile?: boolean }) {
  const points = useRef<THREE.Points>(null);
  const count = mobile ? 280 : 620;
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.sin(i * 127.1) * 43758.5453;
      const b = Math.sin(i * 311.7 + 1.2) * 24634.6345;
      const u = (a - Math.floor(a)) * 2 - 1;
      const v = (b - Math.floor(b)) * Math.PI * 2;
      const radius = 105 + ((i * 17) % 35);
      const ring = Math.sqrt(1 - u * u);
      positions[i * 3] = Math.cos(v) * ring * radius;
      positions[i * 3 + 1] = Math.abs(u) * radius * 0.9 + 14;
      positions[i * 3 + 2] = Math.sin(v) * ring * radius;
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return result;
  }, [count]);
  useFrame(({ clock }) => { if (points.current) (points.current.material as THREE.PointsMaterial).opacity = 0.66 + (Math.sin(clock.elapsedTime * 1.7) + 1) * 0.14; });
  return <points ref={points} geometry={geometry}><pointsMaterial color="#e8f4ff" size={0.68} sizeAttenuation transparent opacity={0.78} depthWrite={false} /></points>;
}

export function CelestialBody({ theme }: { theme: WorldTheme }) {
  if (theme === 'day') return null;
  const isNight = theme === 'night';
  return <group position={[-38, isNight ? 48 : 24, -62]}>
    <mesh><sphereGeometry args={[isNight ? 4.2 : 7, 20, 14]} /><meshBasicMaterial color={isNight ? '#fff3d0' : '#ffb36d'} toneMapped={false} /></mesh>
    <mesh scale={isNight ? 1.22 : 1.28}><sphereGeometry args={[isNight ? 4.2 : 7, 20, 14]} /><meshBasicMaterial color={isNight ? '#d4e5ff' : '#ff9c76'} transparent opacity={0.12} depthWrite={false} toneMapped={false} /></mesh>
  </group>;
}

export function Birds() {
  const flocks = useRef<(THREE.Group | null)[]>([]);
  const wings = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    flocks.current.forEach((flock, index) => {
      if (flock) {
        const angle = t * 0.11 + index * 2.1;
        flock.position.set(Math.cos(angle) * (34 + index * 4), 20 + Math.sin(t * 0.45 + index) * 0.75, Math.sin(angle) * (25 + index * 3));
        flock.rotation.y = -angle;
      }
    });
    wings.current.forEach((wing, index) => { if (wing) wing.rotation.z = Math.sin(t * 8 + index) * 0.45; });
  });
  return <>{[0, 1, 2].map((i) => <group key={i} ref={(node) => { flocks.current[i] = node; }}>
    {[0, 1, 2].map((j) => <group key={j} position={[(j - 1) * 0.55, (j % 2) * 0.12, 0]}>
      <mesh rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.08, 0.34, 4]} /><meshStandardMaterial color="#586771" /></mesh>
      <group ref={(node) => { wings.current[i * 3 + j] = node; }}><mesh position={[0, 0.05, 0]}><boxGeometry args={[0.62, 0.04, 0.12]} /><meshStandardMaterial color="#586771" /></mesh></group>
    </group>)}
  </group>)}</>;
}

export function Ocean({ theme, mobile = false, y = -3.2 }: { theme: WorldTheme; mobile?: boolean; y?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const frame = useRef(0);
  useFrame(({ clock }) => {
    const geometry = ref.current?.geometry as THREE.PlaneGeometry | undefined;
    if (!geometry) return;
    if (mobile) {
      // 手機端每 2 幀才重算海面頂點（約 30 FPS），大幅降低長時間漫遊的發熱
      frame.current = (frame.current + 1) % 2;
      if (frame.current !== 0) return;
    }
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      positions.setZ(i, Math.sin(x * 0.2 + clock.elapsedTime * 0.4) * 0.07 + Math.cos(y * 0.24 + clock.elapsedTime * 0.3) * 0.05);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  });
  return <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <circleGeometry args={[260, mobile ? 48 : 128]} />
    <meshStandardMaterial color={theme === 'night' ? '#1e355a' : theme === 'sunset' ? '#d98c8b' : '#78c8d5'} metalness={theme === 'sunset' ? 0.24 : 0.16} roughness={theme === 'sunset' ? 0.25 : 0.3} />
  </mesh>;
}

export function SunsetReflection({ theme }: { theme: WorldTheme }) {
  if (theme !== 'sunset') return null;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8, -3.11, 3]}><planeGeometry args={[8, 45]} /><meshBasicMaterial color="#ffd17a" transparent opacity={0.2} toneMapped={false} depthWrite={false} /></mesh>;
}

export function Sailboat({ index, theme }: { index: number; theme: WorldTheme }) {
  const ref = useRef<THREE.Group>(null);
  const routes = [[0, 0, 168, 152], [0, 0, 148, 166], [0, 0, 176, 144], [0, 0, 136, 158], [0, 0, 186, 172]][index % 5];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.075 + index * 1.9;
    ref.current.position.set(routes[0] + Math.cos(t) * routes[2], -2.86 + Math.sin(t * 2.2) * 0.07, routes[1] + Math.sin(t) * routes[3]);
    ref.current.rotation.y = -t;
    ref.current.rotation.z = Math.sin(t * 2.2) * 0.05;
  });
  return <group ref={ref} scale={1.1}>
    <mesh><boxGeometry args={[1.1, 0.22, 0.44]} /><meshStandardMaterial color="#e9e2d2" roughness={0.8} /></mesh>
    <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.96, 0.12, 0.3]} /><meshStandardMaterial color={index % 2 ? '#b65345' : '#4a6f92'} roughness={0.8} /></mesh>
    <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.03, 0.035, 1.5, 5]} /><meshStandardMaterial color="#f4eee2" /></mesh>
    <mesh position={[0.02, 0.92, 0.26]} rotation={[0, 0, 0.1]}><coneGeometry args={[0.34, 1.1, 3]} /><meshStandardMaterial color="#fffaf0" side={THREE.DoubleSide} flatShading /></mesh>
    <mesh position={[0.02, 0.8, -0.24]} rotation={[0, 0, -0.08]}><coneGeometry args={[0.26, 0.8, 3]} /><meshStandardMaterial color="#f2e6d0" side={THREE.DoubleSide} flatShading /></mesh>
    {theme === 'night' && <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={NIGHT_AMBER_INTENSITY} /></mesh>}
  </group>;
}

export function ReefWaves({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const foam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!foam.current) return;
    const p = (clock.elapsedTime * 0.4) % 1;
    foam.current.scale.setScalar(0.6 + p * 1.5);
    foam.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.55 * (1 - p);
    });
  });
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.35, 0]} castShadow><dodecahedronGeometry args={[0.75, 0]} /><meshStandardMaterial color="#6b6a63" roughness={0.98} flatShading /></mesh>
    <mesh position={[0.4, 0.15, 0.25]}><dodecahedronGeometry args={[0.4, 0]} /><meshStandardMaterial color="#57564f" roughness={0.98} flatShading /></mesh>
    <group ref={foam} position={[0, 0.06, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.8, 1.05, 20]} /><meshBasicMaterial color="#f4fbff" transparent opacity={0.5} depthWrite={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[1.1, 1.25, 20]} /><meshBasicMaterial color="#e8f7ff" transparent opacity={0.35} depthWrite={false} /></mesh>
    </group>
  </group>;
}

export function IsletLighthouse({ position, scale = 1, theme }: { position: [number, number, number]; scale?: number; theme: WorldTheme }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.9, 0]} castShadow><coneGeometry args={[2.6, 3.6, 7]} /><meshStandardMaterial color="#6b7d74" roughness={0.98} flatShading /></mesh>
    <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.42, 0.62, 2.2, 8]} /><meshStandardMaterial color="#f3ead8" roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 3.75, 0]}><cylinderGeometry args={[0.46, 0.46, 0.55, 8]} /><meshStandardMaterial color="#ffe9a6" emissive="#ffbf52" emissiveIntensity={theme === 'night' ? 2 : 0.7} /></mesh>
    <mesh position={[0, 4.15, 0]}><coneGeometry args={[0.62, 0.5, 8]} /><meshStandardMaterial color="#d46d55" roughness={0.9} flatShading /></mesh>
    {theme === 'night' && <GlowOrb position={[0, 3.8, 0]} color="#ffd46b" size={0.7} />}
  </group>;
}

export function DistantRidge({ theme }: { theme: WorldTheme }) {
  const ridges: [number, number, number, number][] = [
    [-150, -170, 26, 16], [-60, -210, 34, 22], [40, -200, 30, 18],
    [150, -160, 24, 14], [210, -40, 22, 12], [-210, 60, 20, 11],
  ];
  return <>
    {ridges.map(([x, z, height, radius], i) => <mesh key={`ridge-${i}`} position={[x, -3.2 + height * 0.5, z]}>
      <coneGeometry args={[radius, height, 6]} />
      <meshStandardMaterial color={theme === 'night' ? '#2c3f63' : '#8fb3c4'} roughness={0.98} flatShading />
    </mesh>)}
    <group position={[0, -3.2, -228]}>
      <mesh position={[0, 18, 0]}><coneGeometry args={[58, 40, 9]} /><meshStandardMaterial color={theme === 'night' ? '#31476d' : '#88a9bd'} roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 33.5, 0]}><coneGeometry args={[17, 13, 9]} /><meshStandardMaterial color="#f4f9fc" roughness={0.96} flatShading /></mesh>
    </group>
  </>;
}
