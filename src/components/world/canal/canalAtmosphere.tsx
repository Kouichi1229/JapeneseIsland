'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NIGHT_FOG } from '../nightLighting';
import { canvasShadowMapSize } from '../../../utils/canvasQuality';
import type { WorldTheme } from '../WorldScene';
import { WALK_Y } from './canalSceneConfig';

const THEME_COLORS: Record<WorldTheme, { sky: string; ground: string; ambient: number; directional: number; fog: string }> = {
  day: { sky: '#e5faff', ground: '#a4b990', ambient: 0.7, directional: 2.4, fog: '#d8eef5' },
  sunset: { sky: '#ffe0b4', ground: '#a37972', ambient: 0.52, directional: 1.5, fog: '#ed9a9d' },
  night: { sky: '#8da4e0', ground: '#2d365c', ambient: 0.56, directional: 0.9, fog: NIGHT_FOG },
};

const CANAL_SKY_GRADIENT: Record<WorldTheme, { top: string; bottom: string }> = {
  day: { top: '#8fd0ec', bottom: '#d8eef5' },
  sunset: { top: '#7d6b93', bottom: '#ed9a9d' },
  night: { top: '#04070f', bottom: NIGHT_FOG },
};

const CANAL_SUN_COLOR: Record<WorldTheme, string> = {
  day: '#fff4dc',
  sunset: '#ffc08b',
  night: '#cfe0ff',
};

/**
 * 運河島專用的平滑天候層：切換白天／黃昏／黑夜時，
 * 天空盒漸層、霧色與環境光色溫會在約一秒內過渡，不會瞬間跳色。
 */
export function SmoothCanalAtmosphere({ theme, mobile }: { theme: WorldTheme; mobile: boolean }) {
  const fog = useRef<THREE.Fog>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const dir = useRef<THREE.DirectionalLight>(null);
  const sky = useMemo(() => {
    const geometry = new THREE.SphereGeometry(560, 24, 18);
    const position = geometry.attributes.position;
    const heights = new Float32Array(position.count);
    const colors = new Float32Array(position.count * 3);
    const dayTop = new THREE.Color(CANAL_SKY_GRADIENT.day.top);
    const dayBottom = new THREE.Color(CANAL_SKY_GRADIENT.day.bottom);
    const mixed = new THREE.Color();
    for (let index = 0; index < position.count; index += 1) {
      const height = THREE.MathUtils.clamp((position.getY(index) / 560 + 0.42) / 1.42, 0, 1);
      heights[index] = Math.pow(height, 0.85);
      mixed.copy(dayBottom).lerp(dayTop, heights[index]);
      colors[index * 3] = mixed.r;
      colors[index * 3 + 1] = mixed.g;
      colors[index * 3 + 2] = mixed.b;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry, heights };
  }, []);
  const current = useRef({
    top: new THREE.Color(CANAL_SKY_GRADIENT.day.top),
    bottom: new THREE.Color(CANAL_SKY_GRADIENT.day.bottom),
  });
  const target = useMemo(() => ({
    top: new THREE.Color(CANAL_SKY_GRADIENT[theme].top),
    bottom: new THREE.Color(CANAL_SKY_GRADIENT[theme].bottom),
    fog: new THREE.Color(THEME_COLORS[theme].fog),
    sky: new THREE.Color(THEME_COLORS[theme].sky),
    ground: new THREE.Color(THEME_COLORS[theme].ground),
    sun: new THREE.Color(CANAL_SUN_COLOR[theme]),
    ambient: THEME_COLORS[theme].ambient,
    directional: THEME_COLORS[theme].directional,
  }), [theme]);
  const initialized = useRef(false);

  useFrame((_, delta) => {
    const k = initialized.current ? 1 - Math.exp(-delta * 2.8) : 1;
    initialized.current = true;
    current.current.top.lerp(target.top, k);
    current.current.bottom.lerp(target.bottom, k);
    const colors = sky.geometry.getAttribute('color') as THREE.BufferAttribute;
    const mixed = new THREE.Color();
    for (let index = 0; index < sky.heights.length; index += 1) {
      mixed.copy(current.current.bottom).lerp(current.current.top, sky.heights[index]);
      colors.setXYZ(index, mixed.r, mixed.g, mixed.b);
    }
    colors.needsUpdate = true;
    if (ambient.current) ambient.current.intensity = THREE.MathUtils.lerp(ambient.current.intensity, target.ambient, k);
    if (hemi.current) {
      hemi.current.intensity = THREE.MathUtils.lerp(hemi.current.intensity, 1.75, k);
      hemi.current.color.lerp(target.sky, k);
      hemi.current.groundColor.lerp(target.ground, k);
    }
    if (dir.current) {
      dir.current.intensity = THREE.MathUtils.lerp(dir.current.intensity, target.directional, k);
      dir.current.color.lerp(target.sun, k);
    }
    if (fog.current) fog.current.color.lerp(target.fog, k);
  });

  return <>
    <fog ref={fog} attach="fog" args={[THEME_COLORS.day.fog, 70, 260]} />
    <mesh geometry={sky.geometry} renderOrder={-2} frustumCulled={false}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
    <hemisphereLight ref={hemi} args={[THEME_COLORS.day.sky, THEME_COLORS.day.ground, 1.75]} />
    <ambientLight ref={ambient} intensity={THEME_COLORS.day.ambient} />
    <directionalLight
      ref={dir}
      castShadow
      position={[-26, 44, 20]}
      intensity={THEME_COLORS.day.directional}
      color={CANAL_SUN_COLOR.day}
      shadow-mapSize-width={canvasShadowMapSize(mobile)}
      shadow-mapSize-height={canvasShadowMapSize(mobile)}
      shadow-camera-left={-34}
      shadow-camera-right={34}
      shadow-camera-top={60}
      shadow-camera-bottom={-60}
      shadow-bias={-0.0004}
    />
  </>;
}

export function SeasonParticles({ theme, mobile }: { theme: WorldTheme; mobile: boolean }) {
  const petals = useRef<THREE.InstancedMesh>(null);
  const leaves = useRef<THREE.InstancedMesh>(null);
  const snow = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const petalCount = mobile ? 16 : 30;
  const leafCount = mobile ? 14 : 26;
  const snowCount = mobile ? 18 : 36;
  const seeds = useMemo(() => ({
    petals: Array.from({ length: petalCount }, (_, index) => ({ phase: (index * 0.618) % 1, x: ((index * 37) % 100) / 100, z: 27 + ((index * 17) % 24) })),
    leaves: Array.from({ length: leafCount }, (_, index) => ({ phase: (index * 0.618) % 1, x: ((index * 53) % 100) / 100, z: -25 + ((index * 19) % 23) })),
    snow: Array.from({ length: snowCount }, (_, index) => ({ phase: (index * 0.618) % 1, x: ((index * 41) % 100) / 100, z: -50 + ((index * 13) % 22) })),
  }), [leafCount, petalCount, snowCount]);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (petals.current) {
      seeds.petals.forEach((seed, index) => {
        const fall = (seed.phase + time * 0.055) % 1;
        dummy.position.set((seed.x * 2 - 1) * 16 + Math.sin(time * 0.8 + index) * 1.4, WALK_Y + 7 - fall * 6.4, seed.z + Math.cos(time * 0.5 + index) * 0.7);
        dummy.rotation.set(time * 1.2 + index, time * 1.5, time * 0.9);
        dummy.scale.setScalar(0.16);
        dummy.updateMatrix();
        petals.current!.setMatrixAt(index, dummy.matrix);
      });
      petals.current.instanceMatrix.needsUpdate = true;
    }
    if (leaves.current) {
      seeds.leaves.forEach((seed, index) => {
        const fall = (seed.phase + time * 0.045) % 1;
        dummy.position.set((seed.x * 2 - 1) * 16 + Math.sin(time * 0.6 + index) * 1.8, WALK_Y + 6.5 - fall * 5.6, seed.z + Math.cos(time * 0.4 + index) * 0.9);
        dummy.rotation.set(time * 1.6 + index, time * 1.1, time * 1.9);
        dummy.scale.setScalar(0.15);
        dummy.updateMatrix();
        leaves.current!.setMatrixAt(index, dummy.matrix);
      });
      leaves.current.instanceMatrix.needsUpdate = true;
    }
    if (snow.current) {
      seeds.snow.forEach((seed, index) => {
        const fall = (seed.phase + time * 0.03) % 1;
        dummy.position.set((seed.x * 2 - 1) * 17 + Math.sin(time * 0.5 + index) * 0.8, WALK_Y + 9 - fall * 8, seed.z + Math.cos(time * 0.3 + index) * 0.5);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.1 + (index % 3) * 0.025);
        dummy.updateMatrix();
        snow.current!.setMatrixAt(index, dummy.matrix);
      });
      snow.current.instanceMatrix.needsUpdate = true;
    }
  });
  return <>
    <instancedMesh ref={petals} args={[undefined, undefined, petalCount]} frustumCulled={false}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#ffc2d3" roughness={0.8} transparent opacity={0.95} />
    </instancedMesh>
    <instancedMesh ref={leaves} args={[undefined, undefined, leafCount]} frustumCulled={false}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={theme === 'night' ? '#a86438' : '#e0712f'} roughness={0.85} />
    </instancedMesh>
    <instancedMesh ref={snow} args={[undefined, undefined, snowCount]} frustumCulled={false}>
      <sphereGeometry args={[1, 5, 4]} />
      <meshStandardMaterial color="#ffffff" roughness={0.9} transparent opacity={0.9} />
    </instancedMesh>
  </>;
}

export function NightStars({ mobile }: { mobile: boolean }) {
  const geometry = useMemo(() => {
    const count = mobile ? 180 : 380;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index++) {
      const a = Math.sin(index * 127.1) * 43758.5453;
      const b = Math.sin(index * 311.7 + 1.2) * 24634.6345;
      const u = (a - Math.floor(a)) * 2 - 1;
      const v = (b - Math.floor(b)) * Math.PI * 2;
      const radius = 180 + ((index * 17) % 50);
      const ring = Math.sqrt(1 - u * u);
      positions[index * 3] = Math.cos(v) * ring * radius;
      positions[index * 3 + 1] = Math.abs(u) * radius * 0.9 + 30;
      positions[index * 3 + 2] = Math.sin(v) * ring * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [mobile]);
  return <points geometry={geometry} frustumCulled={false}>
    <pointsMaterial color="#e8f4ff" size={0.9} sizeAttenuation transparent opacity={0.8} depthWrite={false} />
  </points>;
}
