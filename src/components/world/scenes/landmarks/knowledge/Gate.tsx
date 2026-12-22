'use client';

import type { ThreeEvent } from '@react-three/fiber';
import { KNOWLEDGE_GATE, KNOWLEDGE_SURFACE_Y } from '../../../knowledgeIslandLayout';
import { KNOWLEDGE_MATERIALS as M } from './materials';
import { GoldPlaque, HangingLantern, HipRoof } from './roof';

const BASE = KNOWLEDGE_SURFACE_Y;
const LOWER_ROOF_Y = BASE + KNOWLEDGE_GATE.pillarHeight + 0.52;

/**
 * 知識之島入口：太宰府天滿宮風格的朱紅雙層樓門。
 * 下層四柱、金色斗拱與注連繩，上層白壁格窗與迴欄，頂上兩重綠瓦屋頂。
 * 中央通道淨空，玩家可直接穿過樓門走向主殿；紫藤只留在左側花架。
 */
export default function KnowledgeGate({ night, onOpen }: { night: boolean; onOpen?: () => void }) {
  const { x, z, halfWidth, depth, pillarHeight, pillarRadius } = KNOWLEDGE_GATE;
  const click = onOpen ? (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); onOpen(); } : undefined;
  const cursor = onOpen ? { onPointerOver: () => { document.body.style.cursor = 'pointer'; }, onPointerOut: () => { document.body.style.cursor = 'auto'; } } : {};

  return <group position={[x, 0, z]}>
    {/* 石造基壇與正面三段石階 */}
    <mesh position={[0, BASE + 0.15, 0]} material={M.stone} receiveShadow castShadow>
      <boxGeometry args={[halfWidth * 2 + 2.2, 0.3, depth + 1.1]} />
    </mesh>
    {[0, 1, 2].map((step) => <mesh key={step} position={[0, BASE + 0.04 + step * 0.09, depth / 2 + 1.02 - step * 0.26]} material={step % 2 ? M.stone : M.stoneLight} receiveShadow>
      <boxGeometry args={[3.6 - step * 0.2, 0.09, 0.42]} />
    </mesh>)}

    {/* 四根朱紅柱：前後各一列，中央通道完全淨空 */}
    {[-1, 1].map((side) => [-1, 1].map((row) => <group key={`${side}-${row}`} position={[side * halfWidth, 0, row * (depth / 2 - 0.35)]}>
      <mesh position={[0, BASE + 0.38, 0]} material={M.stoneDark} castShadow>
        <boxGeometry args={[0.56, 0.22, 0.56]} />
      </mesh>
      <mesh position={[0, BASE + 0.26, 0]} material={M.goldDark}><cylinderGeometry args={[pillarRadius * 1.25, pillarRadius * 1.25, 0.08, 8]} /></mesh>
      <mesh position={[0, BASE + 0.22 + pillarHeight / 2, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[pillarRadius, pillarRadius * 1.08, pillarHeight, 10]} />
      </mesh>
      {/* 金色斗拱：兩層斗與橫肘木 */}
      <mesh position={[0, BASE + pillarHeight + 0.14, 0]} material={M.gold} castShadow>
        <boxGeometry args={[0.5, 0.18, 0.5]} />
      </mesh>
      <mesh position={[0, BASE + pillarHeight + 0.3, 0]} material={M.gold}>
        <boxGeometry args={[0.78, 0.12, 0.3]} />
      </mesh>
      <mesh position={[0, BASE + pillarHeight + 0.42, 0]} material={M.goldDark}>
        <boxGeometry args={[0.34, 0.12, 0.86]} />
      </mesh>
    </group>))}

    {/* 前後橫樑、中央貫與樓板 */}
    {[-1, 1].map((row) => <mesh key={`beam-${row}`} position={[0, BASE + pillarHeight + 0.5, row * (depth / 2 - 0.35)]} material={M.vermilionDark} castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.9, 0.28, 0.32]} />
    </mesh>)}
    <mesh position={[0, BASE + 2.35, depth / 2 - 0.35]} material={M.vermilionDark}>
      <boxGeometry args={[halfWidth * 2 + 0.4, 0.2, 0.18]} />
    </mesh>
    <mesh position={[0, BASE + pillarHeight + 0.66, 0]} material={M.woodDark} castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.5, 0.22, depth + 0.3]} />
    </mesh>

    {/* 下層綠瓦屋頂：蓋住一層柱列，第二層樓身由屋頂中央升起 */}
    <HipRoof y={LOWER_ROOF_Y} halfWidth={3.55} halfDepth={2.25} rise={0.88} topScale={0.42} />

    {/* 二層樓身：白壁、朱紅框、迴欄與正面格窗 */}
    <mesh position={[0, LOWER_ROOF_Y + 0.72, 0]} material={M.plaster} castShadow>
      <boxGeometry args={[halfWidth * 2 - 1.05, 1.35, depth - 0.1]} />
    </mesh>
    {[-1, 1].map((side) => <group key={`upper-${side}`}>
      <mesh position={[side * (halfWidth - 0.52), LOWER_ROOF_Y + 0.72, 0]} material={M.vermilion} castShadow>
        <boxGeometry args={[0.16, 1.4, depth - 0.05]} />
      </mesh>
      <mesh position={[side * (halfWidth - 0.52), LOWER_ROOF_Y + 0.72, depth / 2 - 0.02]} material={M.vermilionDark}>
        <boxGeometry args={[0.14, 1.4, 0.1]} />
      </mesh>
    </group>)}
    <mesh position={[0, LOWER_ROOF_Y + 1.34, 0]} material={M.vermilionDark}>
      <boxGeometry args={[halfWidth * 2 - 0.85, 0.15, depth + 0.04]} />
    </mesh>
    <mesh position={[0, LOWER_ROOF_Y + 0.05, 0]} material={M.vermilionDark}>
      <boxGeometry args={[halfWidth * 2 - 0.85, 0.14, depth + 0.04]} />
    </mesh>
    {[-1.05, -0.35, 0.35, 1.05].map((windowX) => <group key={windowX} position={[windowX, LOWER_ROOF_Y + 0.7, depth / 2 - 0.03]}>
      <mesh material={M.woodDark}><boxGeometry args={[0.5, 0.86, 0.05]} /></mesh>
      {[-0.16, 0, 0.16].map((slat) => <mesh key={slat} position={[slat, 0, 0.035]} material={M.paper}>
        <boxGeometry args={[0.06, 0.74, 0.02]} />
      </mesh>)}
    </group>)}
    {/* 迴欄：欄杆與五根欄柱 */}
    <mesh position={[0, LOWER_ROOF_Y + 0.12, depth / 2 + 0.16]} material={M.vermilion}>
      <boxGeometry args={[halfWidth * 2 - 1.2, 0.07, 0.07]} />
    </mesh>
    {[-1.35, -0.8, 0, 0.8, 1.35].map((railX) => <mesh key={railX} position={[railX, LOWER_ROOF_Y + 0.02, depth / 2 + 0.16]} material={M.vermilionDark}>
      <boxGeometry args={[0.055, 0.26, 0.055]} />
    </mesh>)}

    {/* 上層綠瓦屋頂與金色寶珠 */}
    <HipRoof y={LOWER_ROOF_Y + 1.42} halfWidth={2.55} halfDepth={1.72} rise={0.82} topScale={0.3} />
    <mesh position={[0, LOWER_ROOF_Y + 2.36, 0]} material={M.gold} castShadow>
      <sphereGeometry args={[0.15, 8, 6]} />
    </mesh>
    <mesh position={[0, LOWER_ROOF_Y + 2.55, 0]} material={M.gold}>
      <coneGeometry args={[0.1, 0.32, 6]} />
    </mesh>

    {/* 金色匾額與注連繩 */}
    <GoldPlaque y={BASE + pillarHeight + 0.86} z={depth / 2 + 0.22} width={1.3} height={0.44} />
    <mesh position={[0, BASE + pillarHeight - 0.04, depth / 2 + 0.12]} rotation={[0, 0, Math.PI / 2]} material={M.straw} castShadow>
      <cylinderGeometry args={[0.075, 0.075, halfWidth * 1.7, 8]} />
    </mesh>
    {[-1.2, -0.4, 0.4, 1.2].map((shideX) => <mesh key={`shide-${shideX}`} position={[shideX, BASE + pillarHeight - 0.34, depth / 2 + 0.14]} material={M.paper}>
      <boxGeometry args={[0.09, 0.28, 0.02]} />
    </mesh>)}

    {/* 門前朱紅提燈 */}
    {[-1.45, 1.45].map((lanternX) => <HangingLantern key={lanternX} x={lanternX} y={BASE + pillarHeight - 0.06} z={depth / 2 + 0.34} night={night} scale={1.05} />)}

    {onOpen && <mesh position={[0, BASE + 2.4, 0]} onClick={click} {...cursor}>
      <boxGeometry args={[halfWidth * 2 + 0.6, 4.8, depth + 0.8]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>}
  </group>;
}
