'use client';

import type { ThreeEvent } from '@react-three/fiber';
import { KNOWLEDGE_GATE, KNOWLEDGE_SURFACE_Y } from '../../../knowledgeIslandLayout';
import { KNOWLEDGE_MATERIALS as M } from './materials';

const BASE = KNOWLEDGE_SURFACE_Y;

function WisteriaDrape({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return <group position={[x, BASE + 3.4, z]} scale={scale}>
    {[0, 1, 2].map((index) => <mesh key={index} position={[index * 0.16 - 0.16, -0.22 - index * 0.05, 0]} material={index % 2 ? M.wisteriaLight : M.wisteria}>
      <coneGeometry args={[0.1, 0.55 + index * 0.12, 5]} />
    </mesh>)}
  </group>;
}

/**
 * 知識之島入口：朱紅柱列、金色斗拱、雙層入母屋瓦頂與掛燈籠。
 * 中央通道淨空，玩家可直接穿過樓門走向主殿。
 */
export default function KnowledgeGate({ night, onOpen }: { night: boolean; onOpen?: () => void }) {
  const { x, z, halfWidth, depth, pillarHeight, pillarRadius, roofHalfWidth } = KNOWLEDGE_GATE;
  const click = onOpen ? (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); onOpen(); } : undefined;
  const cursor = onOpen ? { onPointerOver: () => { document.body.style.cursor = 'pointer'; }, onPointerOut: () => { document.body.style.cursor = 'auto'; } } : {};

  return <group position={[x, 0, z]}>
    {/* 石造基壇與正面石階 */}
    <mesh position={[0, BASE + 0.15, 0]} material={M.stone} receiveShadow castShadow>
      <boxGeometry args={[halfWidth * 2 + 2.2, 0.3, depth + 1.1]} />
    </mesh>
    <mesh position={[0, BASE + 0.05, depth / 2 + 0.9]} material={M.stoneDark} receiveShadow>
      <boxGeometry args={[halfWidth * 2 + 0.6, 0.14, 0.6]} />
    </mesh>

    {/* 四根朱紅柱：前後各一列，中央 4.1 公尺寬的通道完全淨空 */}
    {[-1, 1].map((side) => [-1, 1].map((row) => <group key={`${side}-${row}`} position={[side * halfWidth, 0, row * (depth / 2 - 0.35)]}>
      <mesh position={[0, BASE + 0.36, 0]} material={M.stoneDark} castShadow>
        <boxGeometry args={[0.52, 0.2, 0.52]} />
      </mesh>
      <mesh position={[0, BASE + 0.2 + pillarHeight / 2, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[pillarRadius, pillarRadius * 1.08, pillarHeight, 8]} />
      </mesh>
      {/* 金色斗拱 */}
      <mesh position={[0, BASE + pillarHeight + 0.12, 0]} material={M.gold} castShadow>
        <boxGeometry args={[0.5, 0.2, 0.5]} />
      </mesh>
      <mesh position={[0, BASE + pillarHeight + 0.28, 0]} material={M.gold}>
        <boxGeometry args={[0.72, 0.12, 0.34]} />
      </mesh>
    </group>))}

    {/* 前後橫樑與樓板 */}
    {[-1, 1].map((row) => <mesh key={`beam-${row}`} position={[0, BASE + pillarHeight + 0.42, row * (depth / 2 - 0.35)]} material={M.vermilionDark} castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.9, 0.26, 0.34]} />
    </mesh>)}
    <mesh position={[0, BASE + pillarHeight + 0.58, 0]} material={M.woodDark} castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.4, 0.22, depth + 0.4]} />
    </mesh>

    {/* 二層樓身：白壁、朱紅框與迴欄 */}
    <mesh position={[0, BASE + pillarHeight + 1.42, 0]} material={M.plaster} castShadow>
      <boxGeometry args={[halfWidth * 2 - 0.4, 1.4, depth - 0.2]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`frame-${side}`} position={[side * (halfWidth - 0.1), BASE + pillarHeight + 1.42, 0]} material={M.vermilion}>
      <boxGeometry args={[0.16, 1.4, depth - 0.1]} />
    </mesh>)}
    <mesh position={[0, BASE + pillarHeight + 1.42, depth / 2 - 0.02]} material={M.vermilionDark}>
      <boxGeometry args={[halfWidth * 2 - 0.2, 0.16, 0.1]} />
    </mesh>
    {/* 正面格窗 */}
    {[-1.05, -0.35, 0.35, 1.05].map((windowX) => <mesh key={windowX} position={[windowX, BASE + pillarHeight + 1.4, depth / 2 - 0.06]} material={M.woodDark}>
      <boxGeometry args={[0.46, 0.82, 0.04]} />
    </mesh>)}

    {/* 下層入母屋瓦頂 */}
    <mesh position={[0, BASE + pillarHeight + 2.18, 0]} rotation={[0, Math.PI / 4, 0]} material={M.tile} castShadow>
      <coneGeometry args={[roofHalfWidth, 0.95, 4]} />
    </mesh>
    <mesh position={[0, BASE + pillarHeight + 2.16, 0]} rotation={[0, Math.PI / 4, 0]} material={M.tileDark}>
      <coneGeometry args={[roofHalfWidth + 0.12, 0.16, 4]} />
    </mesh>
    {/* 上層入母屋瓦頂 */}
    <mesh position={[0, BASE + pillarHeight + 2.98, 0]} rotation={[0, Math.PI / 4, 0]} material={M.tile} castShadow>
      <coneGeometry args={[roofHalfWidth * 0.72, 0.86, 4]} />
    </mesh>
    <mesh position={[0, BASE + pillarHeight + 3.46, 0]} material={M.gold}>
      <sphereGeometry args={[0.16, 8, 6]} />
    </mesh>
    <mesh position={[0, BASE + pillarHeight + 3.66, 0]} material={M.gold}>
      <coneGeometry args={[0.11, 0.34, 5]} />
    </mesh>

    {/* 金色匾額 */}
    <mesh position={[0, BASE + pillarHeight + 0.86, depth / 2 - 0.12]} material={M.gold}>
      <boxGeometry args={[1.2, 0.42, 0.08]} />
    </mesh>
    <mesh position={[0, BASE + pillarHeight + 0.86, depth / 2 - 0.07]} material={M.ink}>
      <boxGeometry args={[0.96, 0.26, 0.02]} />
    </mesh>

    {/* 掛燈籠 */}
    {[-1.45, 1.45].map((lanternX) => <group key={lanternX} position={[lanternX, BASE + pillarHeight + 1.0, depth / 2 + 0.16]}>
      <mesh position={[0, 0.3, 0]} material={M.woodDark}><cylinderGeometry args={[0.012, 0.012, 0.42, 4]} /></mesh>
      <mesh material={M.vermilion}><cylinderGeometry args={[0.19, 0.19, 0.34, 10]} /></mesh>
      <mesh position={[0, 0.2, 0]} material={M.woodDark}><cylinderGeometry args={[0.2, 0.2, 0.05, 10]} /></mesh>
      <mesh position={[0, -0.2, 0]} material={M.woodDark}><cylinderGeometry args={[0.2, 0.2, 0.05, 10]} /></mesh>
      <mesh position={[0, 0, 0.17]} material={M.paper}><boxGeometry args={[0.12, 0.16, 0.02]} /></mesh>
      {night && <pointLight position={[0, 0, 0.25]} color="#ffb74d" intensity={1.6} distance={3.2} decay={1.8} />}
    </group>)}

    {/* 樓門兩側垂掛紫藤 */}
    <WisteriaDrape x={-roofHalfWidth * 0.72} z={depth / 2 + 0.1} scale={1.1} />
    <WisteriaDrape x={roofHalfWidth * 0.72} z={depth / 2 + 0.1} scale={0.95} />

    {onOpen && <mesh position={[0, BASE + 2.4, 0]} onClick={click} {...cursor}>
      <boxGeometry args={[halfWidth * 2 + 0.6, 4.6, depth + 0.8]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>}
  </group>;
}
