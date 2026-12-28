'use client';

/**
 * 接駁巴士窗外的流動風景：藍天白雲、椰子樹、海岸公路護欄與沖繩街景
 * 沿著兩側車窗與前擋風玻璃持續向後流動，讓車內過場（長度對齊廣播）有真實行駛感。
 *
 * 所有物件都是低面數幾何，透過 `useFrame` 循環位移，不載入任何貼圖或模型。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { MeshStandardMaterial } from 'three';
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';

const SPAN = 4.8;

type SceneryKind = 'cloud' | 'palm' | 'guardrail' | 'building';

const SIDE_ITEMS: readonly { kind: SceneryKind; z: number; y: number; scale: number }[] = [
  { kind: 'cloud', z: -2.0, y: 1.46, scale: 1.0 },
  { kind: 'palm', z: -1.1, y: 0.92, scale: 0.95 },
  { kind: 'building', z: -0.2, y: 0.9, scale: 0.9 },
  { kind: 'guardrail', z: 0.7, y: 0.9, scale: 1.0 },
  { kind: 'cloud', z: 1.5, y: 1.44, scale: 0.8 },
  { kind: 'palm', z: 2.2, y: 0.92, scale: 0.8 },
];

function Cloud({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    {[[-0.16, 0, 0.1], [0.1, 0.03, 0], [0.3, -0.02, 0.05]].map(([x, y, z], index) => <mesh key={`cloud-${index}`} position={[x, y, z]} material={M.white}>
      <sphereGeometry args={[index === 1 ? 0.16 : 0.12, 8, 6]} />
    </mesh>)}
  </group>;
}

function SceneryItem({ kind, scale }: { kind: SceneryKind; scale: number }) {
  if (kind === 'cloud') return <Cloud scale={scale} />;
  if (kind === 'palm') return <group scale={scale}>
    <mesh position={[0, 0.22, 0]} material={M.wood}><cylinderGeometry args={[0.025, 0.035, 0.44, 5]} /></mesh>
    {[0, 1, 2, 3].map((index) => <mesh
      key={`palm-leaf-${index}`}
      position={[Math.cos(index * 1.6) * 0.13, 0.46, Math.sin(index * 1.6) * 0.13]}
      rotation={[0.3, index * 1.6, 0]}
      material={M.leaf}
    >
      <boxGeometry args={[0.28, 0.02, 0.08]} />
    </mesh>)}
  </group>;
  if (kind === 'guardrail') return <group scale={scale}>
    {[-0.32, 0.32].map((x) => <mesh key={`guard-post-${x}`} position={[x, 0.14, 0]} material={M.white}>
      <boxGeometry args={[0.05, 0.28, 0.05]} />
    </mesh>)}
    <mesh position={[0, 0.26, 0]} material={M.aegean}><boxGeometry args={[0.86, 0.05, 0.06]} /></mesh>
    <mesh position={[0, 0.1, 0]} material={M.stoneLight}><boxGeometry args={[0.86, 0.05, 0.05]} /></mesh>
  </group>;
  return <group scale={scale}>
    <mesh position={[0, 0.18, 0]} material={M.plaster}><boxGeometry args={[0.42, 0.44, 0.14]} /></mesh>
    <mesh position={[0, 0.42, 0]} material={M.roof}><boxGeometry args={[0.46, 0.06, 0.18]} /></mesh>
    <mesh position={[-0.09, 0.2, 0.08]} material={M.glass as MeshStandardMaterial}><boxGeometry args={[0.12, 0.14, 0.02]} /></mesh>
    <mesh position={[0.1, 0.2, 0.08]} material={M.glass as MeshStandardMaterial}><boxGeometry args={[0.12, 0.14, 0.02]} /></mesh>
  </group>;
}

function SideScenery({ side }: { side: 1 | -1 }) {
  const refs = useRef<(Group | null)[]>([]);
  useFrame(({ clock }) => {
    const travel = clock.elapsedTime * 4.1;
    SIDE_ITEMS.forEach((item, index) => {
      const group = refs.current[index];
      if (!group) return;
      const z = ((((item.z - travel) % SPAN) + SPAN) % SPAN) - SPAN / 2;
      group.position.z = z;
    });
  });
  return <group>
    <mesh position={[side * 1.12, 1.22, 0]} rotation={[0, -side * Math.PI / 2, 0]} material={M.sky}>
      <planeGeometry args={[SPAN, 1.3]} />
    </mesh>
    <mesh position={[side * 1.11, 1.02, 0]} rotation={[0, -side * Math.PI / 2, 0]} material={M.sea}>
      <planeGeometry args={[SPAN, 0.22]} />
    </mesh>
    {SIDE_ITEMS.map((item, index) => <group
      key={`side-scenery-${side}-${index}`}
      ref={(node) => { refs.current[index] = node; }}
      position={[side * 1.1, item.y, item.z]}
    >
      <SceneryItem kind={item.kind} scale={item.scale} />
    </group>)}
  </group>;
}

const FRONT_CLOUDS = [-0.7, 0, 0.7];
const FRONT_PALMS = [-0.85, 0.25, 0.9];
const FRONT_DASHES = [0, 0.18, 0.36, 0.54];

function FrontScenery() {
  const clouds = useRef<(Group | null)[]>([]);
  const palms = useRef<(Group | null)[]>([]);
  const dashes = useRef<(Group | null)[]>([]);
  useFrame(({ clock }) => {
    const travel = clock.elapsedTime * 4.1;
    clouds.current.forEach((group, index) => {
      if (group) group.position.x = ((((FRONT_CLOUDS[index] - travel * 0.12) + 1) % 2) + 2) % 2 - 1;
    });
    palms.current.forEach((group, index) => {
      if (!group) return;
      const x = ((((FRONT_PALMS[index] + travel * 0.9) + 1.2) % 2.4) + 2.4) % 2.4 - 1.2;
      group.position.x = x;
    });
    dashes.current.forEach((group, index) => {
      if (!group) return;
      const t = ((travel * 0.5 + FRONT_DASHES[index]) % 1);
      group.position.y = 0.92 + t * 0.52;
      group.scale.setScalar(0.4 + t * 0.8);
    });
  });
  return <group>
    <mesh position={[0, 1.22, 2.37]} rotation={[0, Math.PI, 0]} material={M.sky}>
      <planeGeometry args={[2.1, 1.3]} />
    </mesh>
    <mesh position={[0, 1.0, 2.36]} rotation={[0, Math.PI, 0]} material={M.sea}>
      <planeGeometry args={[2.1, 0.16]} />
    </mesh>
    {FRONT_CLOUDS.map((x, index) => <group key={`front-cloud-${index}`} ref={(node) => { clouds.current[index] = node; }} position={[x, 1.46, 2.35]}>
      <Cloud scale={0.7} />
    </group>)}
    {FRONT_PALMS.map((x, index) => <group key={`front-palm-${index}`} ref={(node) => { palms.current[index] = node; }} position={[x, 0.92, 2.34]} scale={0.7}>
      <SceneryItem kind="palm" scale={1} />
    </group>)}
    {FRONT_DASHES.map((offset) => <group key={`front-dash-${offset}`} ref={(node) => { dashes.current[FRONT_DASHES.indexOf(offset)] = node; }} position={[0, 0.9 + offset, 2.33]}>
      <mesh material={M.white}><boxGeometry args={[0.07, 0.12, 0.02]} /></mesh>
    </group>)}
  </group>;
}

export function SenagaShuttleBusScenery() {
  return <group>
    <SideScenery side={-1} />
    <SideScenery side={1} />
    <FrontScenery />
  </group>;
}

export default SenagaShuttleBusScenery;
