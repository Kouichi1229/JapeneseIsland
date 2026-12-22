'use client';

import type { ThreeEvent } from '@react-three/fiber';
import { KNOWLEDGE_HALL, KNOWLEDGE_SURFACE_Y } from '../../../knowledgeIslandLayout';
import { KNOWLEDGE_MATERIALS as M } from './materials';
import { GoldPlaque, HipRoof, KaraHafu } from './roof';

const BASE = KNOWLEDGE_SURFACE_Y;
const FLOOR_Y = BASE + 0.5;
const BODY_HEIGHT = 2.4;
const BODY_TOP = FLOOR_Y + BODY_HEIGHT;

/**
 * 天滿宮主殿：銅綠入母屋大屋頂、正面唐破風向拝、朱紅柱列、
 * 白壁格窗、注連繩、金色搖鈴與賽錢箱。正面參拜空間保持開放，
 * 主殿本體與基壇不可穿越。
 */
export default function KnowledgeMainHall({ night, onOpen }: { night: boolean; onOpen?: () => void }) {
  const { x, z, halfWidth, depth } = KNOWLEDGE_HALL;
  const click = onOpen ? (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); onOpen(); } : undefined;
  const cursor = onOpen ? { onPointerOver: () => { document.body.style.cursor = 'pointer'; }, onPointerOut: () => { document.body.style.cursor = 'auto'; } } : {};

  return <group position={[x, 0, z]}>
    {/* 石造基壇與正面三階石階 */}
    <mesh position={[0, BASE + 0.25, 0]} material={M.stone} receiveShadow castShadow>
      <boxGeometry args={[halfWidth * 2 + 1.8, 0.5, depth * 2 + 1.6]} />
    </mesh>
    <mesh position={[0, BASE + 0.5, 0]} material={M.stoneLight} receiveShadow>
      <boxGeometry args={[halfWidth * 2 + 1.4, 0.06, depth * 2 + 1.2]} />
    </mesh>
    {[0, 1, 2].map((step) => <mesh key={step} position={[0, BASE + 0.08 + step * 0.13, depth + 0.95 - step * 0.32]} material={step % 2 ? M.stone : M.stoneLight} receiveShadow>
      <boxGeometry args={[3.8 - step * 0.3, 0.14, 0.44]} />
    </mesh>)}

    {/* 木造殿身、白壁上層與長押 */}
    <mesh position={[0, FLOOR_Y + BODY_HEIGHT / 2, 0]} material={M.wood} castShadow>
      <boxGeometry args={[halfWidth * 2, BODY_HEIGHT, depth * 2]} />
    </mesh>
    <mesh position={[0, BODY_TOP - 0.42, 0]} material={M.plaster}>
      <boxGeometry args={[halfWidth * 2 + 0.06, 0.84, depth * 2 + 0.06]} />
    </mesh>
    {[FLOOR_Y + 0.18, FLOOR_Y + 1.42, BODY_TOP - 0.05].map((beamY) => <mesh key={beamY} position={[0, beamY, depth + 0.01]} material={M.woodDark}>
      <boxGeometry args={[halfWidth * 2 + 0.2, 0.13, 0.12]} />
    </mesh>)}

    {/* 正面朱紅柱列：四柱落於石礎，撐起向拝與大屋頂 */}
    {[-2.9, -1.0, 1.0, 2.9].map((pillarX) => <group key={pillarX} position={[pillarX, 0, depth + 0.08]}>
      <mesh position={[0, FLOOR_Y + 0.02, 0]} material={M.stoneDark}><cylinderGeometry args={[0.24, 0.28, 0.16, 8]} /></mesh>
      <mesh position={[0, FLOOR_Y + BODY_HEIGHT / 2, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[0.15, 0.17, BODY_HEIGHT, 10]} />
      </mesh>
      <mesh position={[0, BODY_TOP - 0.18, 0]} material={M.gold}><boxGeometry args={[0.36, 0.14, 0.36]} /></mesh>
    </group>)}

    {/* 中央格子門與兩側格子窗 */}
    {[-0.52, 0.52].map((doorX) => <group key={doorX} position={[doorX, FLOOR_Y + 1.16, depth + 0.03]}>
      <mesh material={M.woodDark}><boxGeometry args={[0.94, 1.9, 0.06]} /></mesh>
      {[-0.28, -0.14, 0, 0.14, 0.28].map((slat) => <mesh key={slat} position={[slat, 0, 0.04]} material={night ? M.paper : M.wood}>
        <boxGeometry args={[0.055, 1.66, 0.02]} />
      </mesh>)}
      {[-0.55, 0, 0.55].map((bar) => <mesh key={bar} position={[0, bar, 0.045]} material={M.woodDark}>
        <boxGeometry args={[0.98, 0.05, 0.02]} />
      </mesh>)}
    </group>)}
    {[-2.4, 2.4].map((windowX) => <group key={windowX} position={[windowX, FLOOR_Y + 1.2, depth + 0.03]}>
      <mesh material={M.paper}><boxGeometry args={[0.84, 1.3, 0.05]} /></mesh>
      {[-0.24, 0, 0.24].map((slat) => <mesh key={slat} position={[slat, 0, 0.035]} material={M.woodDark}>
        <boxGeometry args={[0.06, 1.2, 0.02]} />
      </mesh>)}
    </group>)}
    {night && <pointLight position={[0, FLOOR_Y + 1.5, depth + 1.2]} color="#ffb74d" intensity={2.6} distance={8} decay={1.7} />}

    {/* 向拝：正面朱紅柱、銅綠小屋頂與唐破風曲線 */}
    {[-1.9, 1.9].map((porchX) => <group key={`porch-${porchX}`} position={[porchX, 0, depth + 1.45]}>
      <mesh position={[0, FLOOR_Y + 0.03, 0]} material={M.stoneDark}><cylinderGeometry args={[0.22, 0.26, 0.14, 8]} /></mesh>
      <mesh position={[0, FLOOR_Y + 1.02, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 2.02, 10]} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 2.0, 0]} material={M.gold}><boxGeometry args={[0.32, 0.12, 0.32]} /></mesh>
    </group>)}
    <group position={[0, 0, depth + 0.55]}>
      <HipRoof y={FLOOR_Y + 2.02} halfWidth={2.75} halfDepth={1.45} rise={0.62} topScale={0.28} />
      <mesh position={[0, FLOOR_Y + 2.72, 0]} material={M.gold}><sphereGeometry args={[0.12, 8, 6]} /></mesh>
    </group>
    <KaraHafu y={FLOOR_Y + 2.12} z={depth + 2.05} radius={1.62} />

    {/* 主屋頂：銅綠入母屋、脊梁與金色寶珠 */}
    <HipRoof y={BODY_TOP} halfWidth={4.9} halfDepth={4.5} rise={1.55} topScale={0.3} />
    <mesh position={[0, BODY_TOP + 1.66, 0]} material={M.copperDark} castShadow>
      <boxGeometry args={[halfWidth * 1.1, 0.2, 0.32]} />
    </mesh>
    <mesh position={[0, BODY_TOP + 1.8, 0]} material={M.gold}>
      <sphereGeometry args={[0.16, 8, 6]} />
    </mesh>
    <mesh position={[0, BODY_TOP + 1.98, 0]} material={M.gold}>
      <coneGeometry args={[0.1, 0.3, 6]} />
    </mesh>

    {/* 注連繩、紙垂、金色搖鈴與鈴緒 */}
    <mesh position={[0, FLOOR_Y + 2.12, depth + 2.0]} rotation={[0, 0, Math.PI / 2]} material={M.straw} castShadow>
      <cylinderGeometry args={[0.11, 0.11, 3.9, 10]} />
    </mesh>
    {[-1.45, -0.5, 0.5, 1.45].map((shideX) => <mesh key={`shide-${shideX}`} position={[shideX, FLOOR_Y + 1.78, depth + 2.0]} material={M.paper}>
      <boxGeometry args={[0.1, 0.34, 0.02]} />
    </mesh>)}
    <group position={[0, FLOOR_Y + 1.78, depth + 2.06]}>
      <mesh material={M.gold} castShadow><sphereGeometry args={[0.24, 12, 10]} /></mesh>
      <mesh position={[0, -0.02, 0]} material={M.gold}><torusGeometry args={[0.27, 0.032, 5, 16]} /></mesh>
      <mesh position={[0, -0.56, 0]} material={M.vermilion}><cylinderGeometry args={[0.045, 0.045, 0.95, 6]} /></mesh>
      <mesh position={[0, -1.06, 0]} material={M.vermilionDark}><cylinderGeometry args={[0.07, 0.07, 0.16, 6]} /></mesh>
    </group>

    {/* 賽錢箱：木箱、五條投幣口與金色奉納板 */}
    <group position={[0, BASE + 0.52, depth + 1.55]}>
      <mesh position={[0, 0.28, 0]} material={M.woodDark} castShadow><boxGeometry args={[1.65, 0.56, 0.66]} /></mesh>
      <mesh position={[0, 0.57, 0]} material={M.wood}><boxGeometry args={[1.72, 0.07, 0.72]} /></mesh>
      {[-0.55, -0.28, 0, 0.28, 0.55].map((slatX) => <mesh key={slatX} position={[slatX, 0.6, 0]} material={M.woodDark}>
        <boxGeometry args={[0.17, 0.05, 0.58]} />
      </mesh>)}
      <mesh position={[0, 0.4, 0.34]} material={M.gold}><boxGeometry args={[0.7, 0.12, 0.02]} /></mesh>
      <mesh position={[0, 0.4, 0.355]} material={M.ink}><boxGeometry args={[0.5, 0.05, 0.01]} /></mesh>
    </group>

    {/* 向拝下的金色匾額 */}
    <GoldPlaque y={FLOOR_Y + 2.0} z={depth + 2.12} width={1.15} height={0.4} />

    {onOpen && <mesh position={[0, BASE + 2.2, 0]} onClick={click} {...cursor}>
      <boxGeometry args={[halfWidth * 2 + 1.6, 4.6, depth * 2 + 1.4]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>}
  </group>;
}
