'use client';

import { useMemo } from 'react';
import { loveSakuraCrown } from '../../../features/love/selectors/loveSakuraSeason';
import { LOVE_GEO, LoveInstanced, loveGlowMaterial, loveStandardMaterial, type LoveInstance } from './loveInstancing';

type Vec3 = [number, number, number];

/**
 * 櫻花樹：樹幹與枝條保留獨立網格，七團花冠合併成一次 InstancedMesh 繪製。
 * 全島永久春季，花冠在白天與夜晚都完整存在，晝夜只換花色與夜櫻自發光。
 */
export function SakuraTree({ position, scale = 1, night = false }: {
  position: Vec3; scale?: number; night?: boolean;
}) {
  const crown = loveSakuraCrown(night);
  const blossoms = useMemo(() => ([
    [0, 3.1, 0, 1.35], [-0.9, 2.6, 0.3, 0.9], [0.85, 2.7, -0.2, 0.95],
    [0.2, 3.5, 0.7, 0.8], [-0.4, 3.3, -0.75, 0.75], [1.3, 2.2, 0.5, 0.7],
    [-1.25, 2.3, -0.4, 0.68],
  ] as Array<[number, number, number, number]>).map(([x, y, z, radius], index): LoveInstance => ({
    position: [x, y, z],
    scale: radius,
    color: crown.colors[index % crown.colors.length],
  })), [crown]);
  const blossomMaterial = useMemo(
    () => loveStandardMaterial('#ffffff', { vertexColors: true,
      emissive: crown.emissive,
      emissiveIntensity: crown.emissiveIntensity,
      roughness: 0.9,
      flatShading: true,
    }),
    [crown],
  );
  const trunkMaterial = useMemo(() => loveStandardMaterial('#6b4634', { roughness: 0.95 }), []);
  const branchMaterial = useMemo(() => loveStandardMaterial('#7a5140', { roughness: 0.95 }), []);
  return <group position={position} scale={scale}>
    <mesh position={[0, 1.7, 0]} castShadow material={trunkMaterial} dispose={null}>
      <cylinderGeometry args={[0.22, 0.42, 3.4, 9]} />
    </mesh>
    {[[-0.55, 2.55, 0.15, 0.55], [0.5, 2.4, -0.2, -0.5], [0.1, 2.9, 0.5, 0.2]].map(([x, y, z, rot], index) => <mesh
      key={index}
      position={[x, y, z]}
      rotation={[0.5, rot, 0.7]}
      castShadow
      material={branchMaterial}
      dispose={null}
    >
      <cylinderGeometry args={[0.08, 0.16, 1.5, 7]} />
    </mesh>)}
    <LoveInstanced geometry={LOVE_GEO.leaf} material={blossomMaterial} instances={blossoms} castShadow />
    {/* 樹根僅有平貼地面的土壤陰影圓盤，沒有任何立體積雪球，角色可直接走過。 */}
    <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={loveStandardMaterial(night ? '#3b2b3a' : '#d9c3a0', { roughness: 1 })} dispose={null}>
      <circleGeometry args={[2.1, 20]} />
    </mesh>
  </group>;
}

/** 灌木：三團葉片＋三朵小花都合併為兩次 InstancedMesh。 */
export function ShrubCluster({ position, scale = 1, night = false, bloom = false }: {
  position: Vec3; scale?: number; night?: boolean; bloom?: boolean;
}) {
  const leaves = useMemo((): LoveInstance[] => [
    { position: [0, 0.42, 0], scale: 0.56, color: night ? '#2d4d42' : '#6ec458' },
    { position: [-0.42, 0.32, 0.18], scale: 0.4, color: night ? '#385d4f' : '#84d46c' },
    { position: [0.4, 0.3, -0.14], scale: 0.38, color: night ? '#244037' : '#5cb048' },
  ], [night]);
  const blooms = useMemo((): LoveInstance[] => [
    { position: [-0.2, 0.72, 0.28], scale: 0.12, color: '#ffd6e4' },
    { position: [0.28, 0.65, 0.16], scale: 0.12, color: '#fff5de' },
    { position: [0.05, 0.85, -0.12], scale: 0.12, color: '#ffd6e4' },
  ], []);
  const leafMaterial = useMemo(() => loveStandardMaterial('#ffffff', { vertexColors: true, roughness: 0.92, flatShading: true }), []);
  const bloomMaterial = useMemo(
    () => loveStandardMaterial('#ffffff', { vertexColors: true,
      emissive: night ? '#6e455c' : '#000000',
      emissiveIntensity: night ? 0.25 : 0,
      roughness: 0.8,
      flatShading: true,
    }),
    [night],
  );
  return <group position={position} scale={scale}>
    <LoveInstanced geometry={LOVE_GEO.leaf} material={leafMaterial} instances={leaves} castShadow receiveShadow />
    {bloom && <LoveInstanced geometry={LOVE_GEO.blob} material={bloomMaterial} instances={blooms} />}
  </group>;
}

/** 花叢：五朵花與花莖各自一次 InstancedMesh，取代十一顆獨立網格。 */
export function FlowerPatch({ position, scale = 1, night = false, variant = 'pastel' }: {
  position: Vec3; scale?: number; night?: boolean; variant?: 'pastel' | 'warm' | 'sakura';
}) {
  const palette = useMemo(() => variant === 'sakura'
    ? ['#ffd1e1', '#ffe8f0', '#f7b6cc', '#fff7e8']
    : variant === 'warm'
      ? ['#ffe08c', '#ffb6b9', '#fff4d2', '#ffcf96']
      : ['#ffb8d0', '#ffe699', '#d6c6ff', '#fff6e8'], [variant]);
  const spots: Array<[number, number, number]> = [
    [0, 0.16, 0], [-0.36, 0.14, 0.24], [0.34, 0.15, 0.2], [-0.24, 0.14, -0.32], [0.28, 0.13, -0.26],
  ];
  const stems = useMemo((): LoveInstance[] => spots.map(([x, y, z]) => ({
    position: [x, y - 0.05, z],
    scale: [0.025, 0.12, 0.025],
    color: night ? '#294436' : '#4e9644',
  })), [night]);
  const blossoms = useMemo((): LoveInstance[] => spots.map(([x, y, z], index) => ({
    position: [x, y + 0.04, z],
    scale: 0.13,
    color: palette[index % palette.length],
  })), [night, palette]);
  const stemMaterial = useMemo(() => loveStandardMaterial('#ffffff', { vertexColors: true, roughness: 0.9 }), []);
  const blossomMaterial = useMemo(
    () => loveStandardMaterial('#ffffff', { vertexColors: true,
      emissive: night ? '#5a435c' : '#000000',
      emissiveIntensity: night ? 0.22 : 0,
      roughness: 0.78,
      flatShading: true,
    }),
    [night],
  );
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={loveStandardMaterial(night ? '#2c473e' : '#73be5b', { roughness: 0.95 })} dispose={null}>
      <circleGeometry args={[0.68, 12]} />
    </mesh>
    <LoveInstanced geometry={LOVE_GEO.cylinder} material={stemMaterial} instances={stems} />
    <LoveInstanced geometry={LOVE_GEO.blob} material={blossomMaterial} instances={blossoms} />
  </group>;
}

/** 圓形花壇：八朵環狀小花合併成一次 InstancedMesh。 */
export function CircularFlowerBed({ position, radius = 2.3, night = false }: {
  position: Vec3; radius?: number; night?: boolean;
}) {
  const colors = ['#ffb6cc', '#ffe38e', '#fff6e8', '#d4c2ff'];
  const flowers = useMemo((): LoveInstance[] => Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2;
    const r = radius - 0.62;
    return {
      position: [Math.cos(angle) * r, 0.44, Math.sin(angle) * r],
      scale: 0.18,
      color: colors[index % colors.length],
    };
  }), [radius]);
  const flowerMaterial = useMemo(
    () => loveStandardMaterial('#ffffff', { vertexColors: true,
      emissive: night ? '#59425c' : '#000000',
      emissiveIntensity: night ? 0.24 : 0,
      roughness: 0.8,
      flatShading: true,
    }),
    [night],
  );
  return <group position={position}>
    <mesh position={[0, 0.16, 0]} receiveShadow castShadow material={loveStandardMaterial(night ? '#5a4d62' : '#d6b692', { roughness: 0.9 })} dispose={null}>
      <cylinderGeometry args={[radius, radius + 0.15, 0.32, 20]} />
    </mesh>
    <mesh position={[0, 0.33, 0]} receiveShadow material={loveStandardMaterial(night ? '#2c473e' : '#6ebe58', { roughness: 0.95 })} dispose={null}>
      <cylinderGeometry args={[radius - 0.22, radius - 0.2, 0.06, 20]} />
    </mesh>
    <ShrubCluster position={[0, 0.32, 0]} scale={0.78} night={night} bloom />
    <LoveInstanced geometry={LOVE_GEO.blob} material={flowerMaterial} instances={flowers} />
  </group>;
}

/** 木柵欄：所有立柱合併成一次 InstancedMesh，只留兩條橫桿。 */
export function WoodenFence({ position, rotation = 0, length = 6, night = false }: {
  position: Vec3; rotation?: number; length?: number; night?: boolean;
}) {
  const postCount = Math.max(2, Math.round(length / 1.5) + 1);
  const posts = useMemo((): LoveInstance[] => Array.from({ length: postCount }, (_, index) => ({
    position: [-length / 2 + (index / (postCount - 1)) * length, 0.44, 0],
    scale: [0.07, 0.88, 0.07],
  })), [length, postCount]);
  const postMaterial = useMemo(
    () => loveStandardMaterial(night ? '#5c463d' : '#8a5c3e', { roughness: 0.92 }),
    [night],
  );
  const railMaterial = useMemo(
    () => loveStandardMaterial(night ? '#73574b' : '#b27c55', { roughness: 0.9 }),
    [night],
  );
  return <group position={position} rotation={[0, rotation, 0]}>
    <LoveInstanced geometry={LOVE_GEO.cylinder} material={postMaterial} instances={posts} castShadow />
    {[0.32, 0.68].map((y) => <mesh key={y} position={[0, y, 0]} castShadow material={railMaterial} dispose={null}>
      <boxGeometry args={[length + 0.08, 0.08, 0.07]} />
    </mesh>)}
  </group>;
}

type StreetLampSpec = { position: Vec3; scale?: number };

/** 路燈群：底座、燈桿、橫桿、燈罩、燈頂與夜間光暈各一次 InstancedMesh。 */
export function LoveStreetLamps({ lamps, night }: { lamps: StreetLampSpec[]; night: boolean }) {
  const parts = useMemo(() => {
    const base: LoveInstance[] = [];
    const pole: LoveInstance[] = [];
    const bar: LoveInstance[] = [];
    const head: LoveInstance[] = [];
    const cap: LoveInstance[] = [];
    const glow: LoveInstance[] = [];
    for (const { position: [x, y, z], scale = 1 } of lamps) {
      base.push({ position: [x, y + 0.16 * scale, z], scale: [0.22 * scale, 0.32 * scale, 0.22 * scale] });
      pole.push({ position: [x, y + 1.55 * scale, z], scale: [0.075 * scale, 2.55 * scale, 0.075 * scale] });
      bar.push({ position: [x, y + 2.75 * scale, z], scale: [0.48 * scale, 0.07 * scale, 0.09 * scale] });
      head.push({
        position: [x, y + 3.05 * scale, z],
        scale: [0.18 * scale, 0.36 * scale, 0.18 * scale],
        color: night ? '#ffe9b8' : '#fff7e6',
      });
      cap.push({ position: [x, y + 3.3 * scale, z], scale: [0.25 * scale, 0.18 * scale, 0.25 * scale] });
      glow.push({ position: [x, y + 3.05 * scale, z], scale: 0.5 * scale });
    }
    return { base, pole, bar, head, cap, glow };
  }, [lamps, night]);
  const metal = useMemo(() => loveStandardMaterial('#3c3a45', { roughness: 0.75, metalness: 0.25 }), []);
  const poleMaterial = useMemo(() => loveStandardMaterial('#45434f', { roughness: 0.75, metalness: 0.25 }), []);
  const headMaterial = useMemo(() => loveStandardMaterial('#ffffff', {
    vertexColors: true,
    emissive: night ? '#ffc56b' : '#ffe3a8',
    emissiveIntensity: night ? 1.8 : 0.25,
    roughness: 0.35,
    toneMapped: false,
  }), [night]);
  return <group>
    <LoveInstanced geometry={LOVE_GEO.cylinder} material={metal} instances={parts.base} castShadow />
    <LoveInstanced geometry={LOVE_GEO.cylinder} material={poleMaterial} instances={parts.pole} castShadow />
    <LoveInstanced geometry={LOVE_GEO.box} material={metal} instances={parts.bar} />
    <LoveInstanced geometry={LOVE_GEO.cylinder} material={headMaterial} instances={parts.head} castShadow />
    <LoveInstanced geometry={LOVE_GEO.cone} material={metal} instances={parts.cap} castShadow />
    {night && <LoveInstanced geometry={LOVE_GEO.sphere} material={loveGlowMaterial('#ffc56b', 0.3)} instances={parts.glow} />}
  </group>;
}
