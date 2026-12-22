'use client';

import type { ThreeEvent } from '@react-three/fiber';
import { KNOWLEDGE_HALL, KNOWLEDGE_SURFACE_Y } from '../../../knowledgeIslandLayout';
import { KNOWLEDGE_MATERIALS as M } from './materials';

const BASE = KNOWLEDGE_SURFACE_Y;

/**
 * 天滿宮主殿：銅綠唐破風大屋頂、注連繩、金色搖鈴與賽錢箱。
 * 主殿本體不可穿越，但正面的參拜空間保持開放。
 */
export default function KnowledgeMainHall({ night, onOpen }: { night: boolean; onOpen?: () => void }) {
  const { x, z, halfWidth, depth, bodyHeight } = KNOWLEDGE_HALL;
  const click = onOpen ? (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); onOpen(); } : undefined;
  const cursor = onOpen ? { onPointerOver: () => { document.body.style.cursor = 'pointer'; }, onPointerOut: () => { document.body.style.cursor = 'auto'; } } : {};
  const floorY = BASE + 0.5;
  const roofY = floorY + bodyHeight;

  return <group position={[x, 0, z]}>
    {/* 石造基壇與正面三階石階 */}
    <mesh position={[0, BASE + 0.25, 0]} material={M.stone} receiveShadow castShadow>
      <boxGeometry args={[halfWidth * 2 + 1.8, 0.5, depth * 2 + 1.6]} />
    </mesh>
    {[0, 1, 2].map((step) => <mesh key={step} position={[0, BASE + 0.08 + step * 0.13, depth + 0.95 - step * 0.32]} material={M.stoneDark} receiveShadow>
      <boxGeometry args={[3.4 - step * 0.35, 0.14, 0.42]} />
    </mesh>)}

    {/* 木造殿身與白壁上層 */}
    <mesh position={[0, floorY + bodyHeight / 2, 0]} material={M.wood} castShadow>
      <boxGeometry args={[halfWidth * 2, bodyHeight, depth * 2]} />
    </mesh>
    <mesh position={[0, floorY + bodyHeight - 0.45, 0]} material={M.plaster}>
      <boxGeometry args={[halfWidth * 2 + 0.06, 0.9, depth * 2 + 0.06]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`hall-pillar-${side}`} position={[side * (halfWidth - 0.18), floorY + bodyHeight / 2, depth - 0.05]} material={M.vermilionDark} castShadow>
      <cylinderGeometry args={[0.16, 0.18, bodyHeight, 8]} />
    </mesh>)}
    {/* 格子門窗：夜間透出暖光 */}
    {[-1.9, -0.95, 0.95, 1.9].map((windowX) => <mesh key={windowX} position={[windowX, floorY + 1.05, depth + 0.03]} material={night ? M.paper : M.woodDark}>
      <boxGeometry args={[0.66, 1.15, 0.05]} />
    </mesh>)}
    {night && <pointLight position={[0, floorY + 1.3, depth + 1.1]} color="#ffb74d" intensity={2.4} distance={7} decay={1.7} />}

    {/* 銅綠大屋頂：入母屋主屋頂＋正面唐破風曲線 */}
    <mesh position={[0, roofY + 0.72, 0]} rotation={[0, Math.PI / 4, 0]} material={M.copper} castShadow>
      <coneGeometry args={[halfWidth * 1.55, 1.7, 4]} />
    </mesh>
    <mesh position={[0, roofY + 0.62, 0]} rotation={[0, Math.PI / 4, 0]} material={M.copperDark}>
      <coneGeometry args={[halfWidth * 1.62, 0.18, 4]} />
    </mesh>
    <mesh position={[0, roofY + 1.58, 0]} material={M.copperDark} castShadow>
      <boxGeometry args={[halfWidth * 1.1, 0.22, 0.3]} />
    </mesh>
    {/* 唐破風：正面半圓曲線屋簷 */}
    <mesh position={[0, roofY + 0.72, depth + 0.25]} material={M.copper}>
      <torusGeometry args={[halfWidth * 0.62, 0.2, 6, 18, Math.PI]} />
    </mesh>
    <mesh position={[0, roofY + 0.56, depth + 0.25]} material={M.copperDark}>
      <torusGeometry args={[halfWidth * 0.62, 0.06, 5, 18, Math.PI]} />
    </mesh>
    {/* 金色屋脊寶珠 */}
    <mesh position={[0, roofY + 1.82, 0]} material={M.gold}>
      <sphereGeometry args={[0.17, 8, 6]} />
    </mesh>

    {/* 注連繩與白色紙垂 */}
    <mesh position={[0, floorY + bodyHeight - 0.05, depth + 0.16]} rotation={[0, 0, Math.PI / 2]} material={M.straw}>
      <cylinderGeometry args={[0.1, 0.1, halfWidth * 1.8, 8]} />
    </mesh>
    {[-1.35, -0.45, 0.45, 1.35].map((shideX) => <mesh key={`shide-${shideX}`} position={[shideX, floorY + bodyHeight - 0.36, depth + 0.18]} material={M.paper}>
      <boxGeometry args={[0.1, 0.3, 0.02]} />
    </mesh>)}

    {/* 金色搖鈴與鈴緒 */}
    <group position={[0, floorY + bodyHeight - 0.42, depth + 0.3]}>
      <mesh material={M.gold} castShadow><sphereGeometry args={[0.26, 12, 10]} /></mesh>
      <mesh position={[0, -0.02, 0]} material={M.gold}><torusGeometry args={[0.3, 0.035, 5, 16]} /></mesh>
      <mesh position={[0, -0.6, 0]} material={M.vermilion}>
        <cylinderGeometry args={[0.045, 0.045, 1.05, 6]} />
      </mesh>
      <mesh position={[0, -1.12, 0]} material={M.vermilionDark}>
        <cylinderGeometry args={[0.07, 0.07, 0.16, 6]} />
      </mesh>
    </group>

    {/* 賽錢箱 */}
    <group position={[0, BASE + 0.52, depth + 0.85]}>
      <mesh position={[0, 0.28, 0]} material={M.woodDark} castShadow>
        <boxGeometry args={[1.5, 0.56, 0.62]} />
      </mesh>
      {[-0.5, -0.25, 0, 0.25, 0.5].map((slatX) => <mesh key={slatX} position={[slatX, 0.58, 0]} material={M.wood}>
        <boxGeometry args={[0.16, 0.06, 0.54]} />
      </mesh>)}
      <mesh position={[0, 0.4, 0.32]} material={M.gold}>
        <boxGeometry args={[0.62, 0.1, 0.02]} />
      </mesh>
    </group>

    {onOpen && <mesh position={[0, BASE + 2.2, 0]} onClick={click} {...cursor}>
      <boxGeometry args={[halfWidth * 2 + 1.2, 4.4, depth * 2 + 1.2]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>}
  </group>;
}
