'use client';

import { KNOWLEDGE_SURFACE_Y, KNOWLEDGE_WISTERIA } from '../../../knowledgeIslandLayout';
import { KNOWLEDGE_MATERIALS as M } from './materials';

const BASE = KNOWLEDGE_SURFACE_Y;
const CLUSTERS = 27;
const LEAVES = 26;

/** 一串紫藤：細花梗下垂三層花房，越往下越小，避免變成尖錐。 */
function WisteriaRaceme({ x, y, z, length, tone }: { x: number; y: number; z: number; length: number; tone: number }) {
  const material = tone % 3 === 0 ? M.wisteriaDeep : tone % 3 === 1 ? M.wisteria : M.wisteriaLight;
  const scale = length / 0.72;
  return <group position={[x, y, z]}>
    <mesh position={[0, -0.07, 0]} material={M.leafLight}><cylinderGeometry args={[0.012, 0.012, 0.16, 4]} /></mesh>
    <mesh position={[0.012, -0.2 * scale, 0.008]} scale={[1, 0.82, 1]} material={material}>
      <sphereGeometry args={[0.118, 7, 5]} />
    </mesh>
    <mesh position={[-0.02, -0.38 * scale, 0.016]} scale={[1, 0.86, 1]} material={material}>
      <sphereGeometry args={[0.091, 7, 5]} />
    </mesh>
    <mesh position={[0.012, -0.55 * scale, 0.004]} scale={[1, 0.9, 1]} material={material}>
      <sphereGeometry args={[0.062, 6, 5]} />
    </mesh>
    <mesh position={[0.006, -0.64 * scale, 0]} material={M.wisteriaLight}>
      <sphereGeometry args={[0.036, 5, 4]} />
    </mesh>
  </group>;
}

/**
 * 紫藤花架：六根木柱、格柵頂棚、綠葉棚頂與成串垂掛的紫藤花房。
 * 紫藤只生長在花架上，樓門本體與門柱旁不再垂掛。
 */
export default function KnowledgeWisteria({ night }: { night: boolean }) {
  const { x, z, halfWidth, halfLength } = KNOWLEDGE_WISTERIA;
  return <group position={[x, BASE, z]}>
    {[-1, 1].map((side) => [-2.4, 0, 2.4].map((postZ) => <group key={`${side}-${postZ}`} position={[side * halfWidth, 0, postZ]}>
      <mesh position={[0, 0.08, 0]} material={M.stoneDark}><boxGeometry args={[0.32, 0.16, 0.32]} /></mesh>
      <mesh position={[0, 1.4, 0]} material={M.wood} castShadow><cylinderGeometry args={[0.075, 0.09, 2.6, 7]} /></mesh>
    </group>))}

    {/* 頂棚：縱向橫樑＋橫向格柵 */}
    {[-1, 1].map((side) => <mesh key={`rail-${side}`} position={[side * halfWidth, 2.62, 0]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.14, 0.14, halfLength * 2 + 0.4]} />
    </mesh>)}
    {[-2.4, -1.2, 0, 1.2, 2.4].map((beamZ) => <mesh key={beamZ} position={[0, 2.68, beamZ]} material={M.woodDark} castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.3, 0.1, 0.1]} />
    </mesh>)}
    {[-0.9, 0, 0.9].map((beamX) => <mesh key={beamX} position={[beamX, 2.73, 0]} material={M.wood} castShadow>
      <boxGeometry args={[0.08, 0.08, halfLength * 2]} />
    </mesh>)}

    {/* 棚頂綠葉：壓扁的葉團交錯鋪滿格柵 */}
    {Array.from({ length: LEAVES }, (_, index) => {
      const leafX = -halfWidth + 0.18 + ((index * 5) % LEAVES) / (LEAVES - 1) * (halfWidth * 2 - 0.36);
      const leafZ = -halfLength + 0.2 + ((index * 11) % LEAVES) / (LEAVES - 1) * (halfLength * 2 - 0.4);
      return <mesh key={`leaf-${index}`} position={[leafX, 2.79 + (index % 3) * 0.035, leafZ]} scale={[0.46 - (index % 4) * 0.04, 0.11, 0.38]} material={index % 2 ? M.leafLight : M.leaf}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>;
    })}

    {/* 垂掛紫藤：三列九排錯落，長度與花色交錯 */}
    {Array.from({ length: CLUSTERS }, (_, index) => {
      const column = index % 3;
      const row = Math.floor(index / 3);
      const clusterX = (column - 1) * 0.92 + Math.sin(index * 1.7) * 0.16;
      const clusterZ = -halfLength + 0.45 + row * ((halfLength * 2 - 0.9) / 8) + Math.cos(index * 2.1) * 0.1;
      const length = 0.6 + ((index * 7) % 5) * 0.075;
      return <WisteriaRaceme key={`raceme-${index}`} x={clusterX} y={2.62 - (index % 2) * 0.04} z={clusterZ} length={length} tone={index} />;
    })}

    {/* 花架下的長椅 */}
    <mesh position={[0, 0.42, 0.7]} material={M.wood} castShadow><boxGeometry args={[1.9, 0.1, 0.44]} /></mesh>
    {[-0.72, 0.72].map((benchX) => <mesh key={benchX} position={[benchX, 0.22, 0.7]} material={M.woodDark}><boxGeometry args={[0.12, 0.42, 0.38]} /></mesh>)}
    {night && <pointLight position={[0, 2.1, 0]} color="#c9a6ff" intensity={1.5} distance={4.8} decay={1.8} />}
  </group>;
}
