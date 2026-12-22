'use client';

import {
  KNOWLEDGE_BRIDGE,
  KNOWLEDGE_EMA_RACKS,
  KNOWLEDGE_OX,
  KNOWLEDGE_PLUM_TREES,
  KNOWLEDGE_POND,
  KNOWLEDGE_SURFACE_Y,
  KNOWLEDGE_WISTERIA,
  knowledgeBridgeDeckY,
} from '../../../knowledgeIslandLayout';
import { KNOWLEDGE_MATERIALS as M } from './materials';

const BASE = KNOWLEDGE_SURFACE_Y;

/** 御神牛臥牛雕像：石造牛身、牛角與折起的四足。 */
function SacredOx() {
  const { x, z } = KNOWLEDGE_OX;
  return <group position={[x, BASE, z]} rotation={[0, 0.45, 0]}>
    <mesh position={[0, 0.09, 0]} material={M.stoneDark} receiveShadow><boxGeometry args={[2.1, 0.18, 1.5]} /></mesh>
    <mesh position={[0, 0.52, 0]} scale={[0.72, 0.5, 1.0]} material={M.stone} castShadow><sphereGeometry args={[0.9, 10, 8]} /></mesh>
    <mesh position={[0, 0.72, 0.72]} scale={[0.46, 0.44, 0.5]} material={M.stone} castShadow><sphereGeometry args={[0.62, 10, 8]} /></mesh>
    <mesh position={[0, 0.66, 1.06]} material={M.stoneDark}><boxGeometry args={[0.34, 0.3, 0.26]} /></mesh>
    {[-0.28, 0.28].map((hornX) => <mesh key={hornX} position={[hornX, 1.02, 0.82]} rotation={[0.2, 0, hornX > 0 ? -0.5 : 0.5]} material={M.gold}>
      <coneGeometry args={[0.05, 0.3, 5]} />
    </mesh>)}
    {[-0.24, 0.24].map((earX) => <mesh key={earX} position={[earX, 0.95, 0.6]} rotation={[0, 0, earX > 0 ? -0.9 : 0.9]} material={M.stoneDark}>
      <boxGeometry args={[0.22, 0.08, 0.14]} />
    </mesh>)}
    {[-0.42, 0.42].map((legX) => <mesh key={legX} position={[legX, 0.28, 0.34]} material={M.stoneDark}>
      <boxGeometry args={[0.22, 0.22, 0.5]} />
    </mesh>)}
    <mesh position={[0, 0.42, -0.95]} rotation={[0.4, 0, 0]} material={M.stoneDark}><cylinderGeometry args={[0.035, 0.05, 0.55, 5]} /></mesh>
  </group>;
}

/** 紅白梅：紅梅在左、白梅在右，樹下各有一圈石砌花壇。 */
function PlumTree({ x, z, red, scale = 1 }: { x: number; z: number; red: boolean; scale?: number }) {
  const blossom = red ? M.plumRed : M.plumWhite;
  return <group position={[x, BASE, z]} scale={scale}>
    <mesh position={[0, 0.06, 0]} material={M.stoneDark}><cylinderGeometry args={[0.75, 0.8, 0.12, 10]} /></mesh>
    <mesh position={[0, 0.9, 0]} material={M.trunk} castShadow><cylinderGeometry args={[0.13, 0.2, 1.8, 6]} /></mesh>
    {[0.6, 1.35, 2.1].map((angle, index) => <group key={angle} rotation={[0, angle, 0]}>
      <mesh position={[0, 1.55 + index * 0.16, 0.42]} rotation={[0.7, 0, 0]} material={M.trunk}>
        <cylinderGeometry args={[0.045, 0.075, 0.85, 5]} />
      </mesh>
      <mesh position={[0, 1.95 + index * 0.16, 0.72]} material={blossom}><icosahedronGeometry args={[0.42, 0]} /></mesh>
      <mesh position={[0.26, 1.8 + index * 0.16, 0.58]} material={blossom}><icosahedronGeometry args={[0.3, 0]} /></mesh>
    </group>)}
    <mesh position={[0, 2.15, 0]} material={blossom}><icosahedronGeometry args={[0.52, 0]} /></mesh>
    <mesh position={[0.34, 1.98, 0.16]} material={blossom}><icosahedronGeometry args={[0.36, 0]} /></mesh>
  </group>;
}

/** 紫藤花架：木柱、格柵頂棚與垂掛的紫藤花穗。 */
function WisteriaTrellis({ night }: { night: boolean }) {
  const { x, z, halfWidth, halfLength } = KNOWLEDGE_WISTERIA;
  const posts = [-2.4, 0, 2.4];
  return <group position={[x, BASE, z]}>
    {[-1, 1].map((side) => posts.map((postZ) => <group key={`${side}-${postZ}`} position={[side * halfWidth, 0, postZ]}>
      <mesh position={[0, 0.08, 0]} material={M.stoneDark}><boxGeometry args={[0.3, 0.16, 0.3]} /></mesh>
      <mesh position={[0, 1.4, 0]} material={M.wood} castShadow><cylinderGeometry args={[0.075, 0.09, 2.6, 6]} /></mesh>
    </group>))}
    {[-1, 1].map((side) => <mesh key={`rail-${side}`} position={[side * halfWidth, 2.62, 0]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.14, 0.14, halfLength * 2 + 0.4]} />
    </mesh>)}
    {[-1.6, -0.55, 0.55, 1.6].map((beamZ) => <mesh key={beamZ} position={[0, 2.68, beamZ]} material={M.woodDark} castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.3, 0.1, 0.1]} />
    </mesh>)}
    {Array.from({ length: 18 }, (_, index) => {
      const clusterX = -halfWidth + 0.25 + ((index * 7) % 13) / 13 * (halfWidth * 2 - 0.5);
      const clusterZ = -halfLength + 0.35 + ((index * 5) % 11) / 11 * (halfLength * 2 - 0.7);
      return <mesh key={index} position={[clusterX, 2.36 - (index % 3) * 0.1, clusterZ]} material={index % 2 ? M.wisteriaLight : M.wisteria}>
        <coneGeometry args={[0.11, 0.55 + (index % 4) * 0.1, 5]} />
      </mesh>;
    })}
    {/* 花架下的長椅 */}
    <mesh position={[0, 0.42, 0.2]} material={M.wood} castShadow><boxGeometry args={[1.8, 0.1, 0.42]} /></mesh>
    {[-0.7, 0.7].map((benchX) => <mesh key={benchX} position={[benchX, 0.22, 0.2]} material={M.woodDark}><boxGeometry args={[0.12, 0.42, 0.36]} /></mesh>)}
    {night && <pointLight position={[0, 2.1, 0]} color="#c9a6ff" intensity={1.4} distance={4.5} decay={1.8} />}
  </group>;
}

/** 朱紅太鼓橋：沿拱形排列的橋板與紅欄杆。 */
function TaikoBridge() {
  const { x, z, halfWidth, halfLength } = KNOWLEDGE_BRIDGE;
  const segments = 12;
  return <group position={[x, 0, z]}>
    {Array.from({ length: segments }, (_, index) => {
      const t = (index + 0.5) / segments;
      const deckZ = -halfLength + t * halfLength * 2;
      const deckY = knowledgeBridgeDeckY(z + deckZ);
      return <group key={index} position={[0, deckY, deckZ]}>
        <mesh material={M.vermilion} castShadow><boxGeometry args={[halfWidth * 2, 0.1, (halfLength * 2) / segments + 0.06]} /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * halfWidth, 0.42, 0]} material={M.vermilionDark}>
          <boxGeometry args={[0.07, 0.07, (halfLength * 2) / segments + 0.1]} />
        </mesh>)}
      </group>;
    })}
    {[-1, 1].map((side) => [-halfLength, -halfLength / 2, 0, halfLength / 2, halfLength].map((postZ) => <mesh key={`${side}-${postZ}`} position={[side * halfWidth, knowledgeBridgeDeckY(z + postZ) + 0.24, postZ]} material={M.vermilion} castShadow>
      <boxGeometry args={[0.1, 0.56, 0.1]} />
    </mesh>))}
    {[-1, 1].map((side) => <mesh key={`cap-${side}`} position={[side * halfWidth, knowledgeBridgeDeckY(z) + 0.55, 0]} material={M.gold}>
      <sphereGeometry args={[0.09, 8, 6]} />
    </mesh>)}
  </group>;
}

/** 太鼓橋水池：水面、石砌池緣、荷葉與池畔石燈籠。 */
function TaikoPond({ night }: { night: boolean }) {
  const { x, z, radius } = KNOWLEDGE_POND;
  return <group position={[x, BASE, z]}>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.water}>
      <circleGeometry args={[radius, 28]} />
    </mesh>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.stone}>
      <ringGeometry args={[radius, radius + 0.22, 32]} />
    </mesh>
    {[[-1.2, 0.8], [1.1, -0.9], [0.4, 1.4]].map(([padX, padZ], index) => <mesh key={index} position={[padX, 0.09, padZ]} rotation={[-Math.PI / 2, 0, index]} material={M.copperDark}>
      <circleGeometry args={[0.26, 8]} />
    </mesh>)}
    {[[-2.0, -0.6], [2.1, 0.9]].map(([rockX, rockZ], index) => <mesh key={index} position={[rockX, 0.16, rockZ]} material={M.stoneDark} castShadow>
      <dodecahedronGeometry args={[0.34, 0]} />
    </mesh>)}
    {night && <pointLight position={[0, 0.5, 0]} color="#8fd8ff" intensity={1.2} distance={4.2} decay={1.8} />}
  </group>;
}

/** 主殿兩側繪馬架：木架與成排小繪馬。 */
function EmaRacks() {
  return <>{KNOWLEDGE_EMA_RACKS.map((rack) => <group key={`${rack.x}-${rack.z}`} position={[rack.x, BASE, rack.z]} rotation={[0, rack.x > 0 ? -0.4 : 0.4, 0]}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 0.95, 1.0, 0]} material={M.wood} castShadow>
      <boxGeometry args={[0.12, 2.0, 0.12]} />
    </mesh>)}
    <mesh position={[0, 1.78, 0]} material={M.woodDark} castShadow><boxGeometry args={[2.1, 0.1, 0.12]} /></mesh>
    <mesh position={[0, 1.2, 0]} material={M.woodDark}><boxGeometry args={[2.1, 0.08, 0.1]} /></mesh>
    <mesh position={[0, 2.0, 0]} material={M.tileDark} castShadow><boxGeometry args={[2.4, 0.08, 0.7]} /></mesh>
    {[-0.7, -0.35, 0, 0.35, 0.7].map((plaqueX) => <mesh key={plaqueX} position={[plaqueX, 1.5, 0.02]} material={M.paper}>
      <boxGeometry args={[0.24, 0.3, 0.03]} />
    </mesh>)}
  </group>)}</>;
}

/** 參道兩側石燈籠。 */
function StoneLanterns({ night }: { night: boolean }) {
  return <>{[[-2.7, 3.6], [2.7, 3.6], [-2.9, -1.6], [2.9, -1.6]].map(([x, z]) => <group key={`${x}-${z}`} position={[x, BASE, z]}>
    <mesh position={[0, 0.12, 0]} material={M.stoneDark}><boxGeometry args={[0.34, 0.24, 0.34]} /></mesh>
    <mesh position={[0, 0.62, 0]} material={M.stone}><cylinderGeometry args={[0.09, 0.12, 0.8, 6]} /></mesh>
    <mesh position={[0, 1.1, 0]} material={M.stone}><boxGeometry args={[0.34, 0.3, 0.34]} /></mesh>
    <mesh position={[0, 1.3, 0]} material={M.tileDark}><coneGeometry args={[0.28, 0.2, 4]} /></mesh>
    <mesh position={[0, 1.1, 0.17]} material={night ? M.paper : M.woodDark}><boxGeometry args={[0.16, 0.18, 0.02]} /></mesh>
  </group>)}</>;
}

/** 知識之島的庭園與景觀：御神牛、紅白梅、紫藤花架、太鼓橋水池與繪馬架。 */
export default function KnowledgeLandscape({ night }: { night: boolean }) {
  return <>
    <SacredOx />
    {KNOWLEDGE_PLUM_TREES.map((tree) => <PlumTree key={tree.z + tree.x} x={tree.x} z={tree.z} red={tree.red} scale={1.05} />)}
    <WisteriaTrellis night={night} />
    <TaikoPond night={night} />
    <TaikoBridge />
    <EmaRacks />
    <StoneLanterns night={night} />
  </>;
}
