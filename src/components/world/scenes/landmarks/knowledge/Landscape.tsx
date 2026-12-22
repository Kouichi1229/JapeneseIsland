'use client';

import {
  KNOWLEDGE_BRIDGE,
  KNOWLEDGE_EMA_RACKS,
  KNOWLEDGE_OX,
  KNOWLEDGE_PLUM_TREES,
  KNOWLEDGE_POND,
  KNOWLEDGE_SURFACE_Y,
  knowledgeBridgeDeckY,
} from '../../../knowledgeIslandLayout';
import { KNOWLEDGE_MATERIALS as M } from './materials';
import KnowledgeWisteria from './Wisteria';

const BASE = KNOWLEDGE_SURFACE_Y;

/** 御神牛臥牛雕像：石造牛身、金角、繩鼻緒與石台，讓人一眼認出是太宰府的臥牛。 */
function SacredOx() {
  const { x, z } = KNOWLEDGE_OX;
  return <group position={[x, BASE, z]} rotation={[0, 0.48, 0]}>
    <mesh position={[0, 0.1, 0]} material={M.stoneDark} receiveShadow><boxGeometry args={[2.45, 0.2, 1.85]} /></mesh>
    <mesh position={[0, 0.21, 0]} material={M.stoneLight}><boxGeometry args={[2.3, 0.06, 1.7]} /></mesh>
    <group position={[0, 0.24, 0]}>
      <mesh position={[0, 0.42, -0.02]} scale={[0.78, 0.5, 1.02]} material={M.stone} castShadow><sphereGeometry args={[0.92, 12, 9]} /></mesh>
      <mesh position={[0, 0.72, -0.16]} scale={[0.56, 0.34, 0.62]} material={M.stoneLight}><sphereGeometry args={[0.7, 10, 8]} /></mesh>
      <mesh position={[0, 0.62, 0.58]} scale={[0.4, 0.36, 0.36]} material={M.stone} castShadow><sphereGeometry args={[0.68, 10, 8]} /></mesh>
      <mesh position={[0, 0.76, 0.9]} scale={[0.34, 0.32, 0.4]} material={M.stoneLight} castShadow><sphereGeometry args={[0.62, 10, 8]} /></mesh>
      <mesh position={[0, 0.68, 1.14]} material={M.stoneDark}><boxGeometry args={[0.3, 0.24, 0.24]} /></mesh>
      {[-0.11, 0.11].map((nostrilX) => <mesh key={nostrilX} position={[nostrilX, 0.66, 1.27]} material={M.woodDark}>
        <sphereGeometry args={[0.035, 6, 4]} />
      </mesh>)}
      {[-0.17, 0.17].map((eyeX) => <mesh key={eyeX} position={[eyeX, 0.86, 1.02]} material={M.woodDark}>
        <sphereGeometry args={[0.04, 6, 4]} />
      </mesh>)}
      {[-1, 1].map((side) => <group key={side}>
        <mesh position={[side * 0.22, 1.0, 0.82]} rotation={[0.25, 0, side * -0.55]} material={M.gold} castShadow>
          <coneGeometry args={[0.055, 0.32, 6]} />
        </mesh>
        <mesh position={[side * 0.31, 0.92, 0.68]} rotation={[0, side * 0.5, side * -0.8]} material={M.stoneDark}>
          <boxGeometry args={[0.24, 0.1, 0.16]} />
        </mesh>
        <mesh position={[side * 0.45, 0.3, 0.36]} material={M.stoneDark}><boxGeometry args={[0.24, 0.24, 0.58]} /></mesh>
        <mesh position={[side * 0.42, 0.3, -0.48]} material={M.stoneDark}><boxGeometry args={[0.26, 0.24, 0.54]} /></mesh>
      </group>)}
      <mesh position={[0, 0.84, 0.6]} rotation={[Math.PI / 2, 0, 0]} material={M.straw}>
        <torusGeometry args={[0.34, 0.025, 5, 14]} />
      </mesh>
      <mesh position={[0, 0.48, -0.94]} rotation={[0.35, 0, 0]} material={M.stoneDark}><cylinderGeometry args={[0.03, 0.05, 0.62, 5]} /></mesh>
    </group>
    <mesh position={[0, 0.14, 0.94]} material={M.gold}><boxGeometry args={[0.42, 0.12, 0.02]} /></mesh>
  </group>;
}

/** 紅白梅：彎曲樹幹、五向分枝與成簇花朵，樹下散落花瓣與石砌花壇。 */
function PlumTree({ x, z, red, scale = 1 }: { x: number; z: number; red: boolean; scale?: number }) {
  const blossom = red ? M.plumRed : M.plumWhite;
  const accent = red ? M.plumWhite : M.plaster;
  const branches = [0.2, 0.95, 1.75, 2.55, 3.35];
  return <group position={[x, BASE, z]} scale={scale}>
    <mesh position={[0, 0.06, 0]} material={M.stoneDark}><cylinderGeometry args={[0.72, 0.8, 0.12, 12]} /></mesh>
    <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight}><ringGeometry args={[0.5, 0.66, 18]} /></mesh>
    <mesh position={[0.04, 0.9, 0]} rotation={[0.08, 0, 0.06]} material={M.trunk} castShadow><cylinderGeometry args={[0.12, 0.2, 1.8, 7]} /></mesh>
    <mesh position={[0.12, 1.72, 0.02]} rotation={[0.05, 0, -0.12]} material={M.trunk}><cylinderGeometry args={[0.07, 0.12, 0.85, 6]} /></mesh>
    {branches.map((angle, index) => {
      const lean = 0.62 + index * 0.06;
      const reach = 0.78 + (index % 2) * 0.2;
      const branchY = 1.42 + index * 0.14;
      return <group key={angle} rotation={[0, angle, 0]}>
        <mesh position={[0, branchY, reach * 0.5]} rotation={[lean, 0, 0]} material={M.trunk}>
          <cylinderGeometry args={[0.035, 0.07, reach, 5]} />
        </mesh>
        <mesh position={[0, branchY + 0.28, reach]} material={blossom}><icosahedronGeometry args={[0.34, 0]} /></mesh>
        <mesh position={[0.22, branchY + 0.18, reach * 0.82]} material={blossom}><icosahedronGeometry args={[0.24, 0]} /></mesh>
        <mesh position={[-0.2, branchY + 0.32, reach * 0.94]} material={accent}><icosahedronGeometry args={[0.14, 0]} /></mesh>
      </group>;
    })}
    <mesh position={[0, 2.12, 0]} material={blossom}><icosahedronGeometry args={[0.46, 0]} /></mesh>
    <mesh position={[0.3, 1.98, 0.14]} material={accent}><icosahedronGeometry args={[0.24, 0]} /></mesh>
    {[0.4, 0.95, 1.7, 2.3, 3.0, 3.7].map((angle, index) => <mesh key={angle} position={[Math.cos(angle) * (0.42 + index * 0.04), 0.18, Math.sin(angle) * (0.42 + index * 0.04)]} scale={[1, 0.35, 1]} material={index % 2 ? blossom : accent}>
      <sphereGeometry args={[0.05, 5, 4]} />
    </mesh>)}
  </group>;
}

/** 朱紅太鼓橋：平滑拱形橋板、紅欄杆、金擬寶珠與石造橋台。 */
function TaikoBridge() {
  const { x, z, halfWidth, halfLength } = KNOWLEDGE_BRIDGE;
  const segments = 18;
  return <group position={[x, 0, z]}>
    {[-1, 1].map((side) => <mesh key={`abutment-${side}`} position={[0, BASE + 0.14, side * (halfLength + 0.3)]} material={M.stone} receiveShadow castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.8, 0.28, 0.62]} />
    </mesh>)}
    {Array.from({ length: segments }, (_, index) => {
      const t = (index + 0.5) / segments;
      const deckZ = -halfLength + t * halfLength * 2;
      const deckY = knowledgeBridgeDeckY(z + deckZ);
      return <group key={index} position={[0, deckY, deckZ]}>
        <mesh material={index % 2 ? M.vermilion : M.vermilionLight} castShadow><boxGeometry args={[halfWidth * 2, 0.1, (halfLength * 2) / segments + 0.05]} /></mesh>
        {[-1, 1].map((side) => <group key={side}>
          <mesh position={[side * halfWidth, 0.32, 0]} material={M.vermilionDark}><boxGeometry args={[0.06, 0.06, (halfLength * 2) / segments + 0.08]} /></mesh>
          <mesh position={[side * halfWidth, 0.56, 0]} material={M.vermilion}><boxGeometry args={[0.09, 0.07, (halfLength * 2) / segments + 0.08]} /></mesh>
          <mesh position={[side * halfWidth, -0.1, 0]} material={M.vermilionDark}><boxGeometry args={[0.08, 0.16, (halfLength * 2) / segments + 0.05]} /></mesh>
        </group>)}
      </group>;
    })}
    {[-1, 1].map((side) => [-halfLength, -halfLength / 2, 0, halfLength / 2, halfLength].map((postZ) => <group key={`${side}-${postZ}`} position={[side * halfWidth, knowledgeBridgeDeckY(z + postZ), postZ]}>
      <mesh position={[0, 0.27, 0]} material={M.vermilion} castShadow><boxGeometry args={[0.1, 0.58, 0.1]} /></mesh>
      <mesh position={[0, 0.6, 0]} material={M.gold}><sphereGeometry args={[0.075, 8, 6]} /></mesh>
      <mesh position={[0, 0.7, 0]} material={M.gold}><coneGeometry args={[0.05, 0.14, 6]} /></mesh>
    </group>))}
  </group>;
}

/** 太鼓橋水池：水面、石砌池緣、荷葉、池石與水紋。 */
function TaikoPond({ night }: { night: boolean }) {
  const { x, z, radius } = KNOWLEDGE_POND;
  return <group position={[x, BASE, z]}>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.water}>
      <circleGeometry args={[radius, 32]} />
    </mesh>
    <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.stone}>
      <ringGeometry args={[radius, radius + 0.24, 36]} />
    </mesh>
    <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight}>
      <ringGeometry args={[radius + 0.06, radius + 0.12, 36]} />
    </mesh>
    {[[-1.2, 0.8], [1.1, -0.9], [0.4, 1.4], [-0.7, -1.3]].map(([padX, padZ], index) => <group key={index} position={[padX, 0.09, padZ]}>
      <mesh rotation={[-Math.PI / 2, 0, index]} material={M.copperDark}><circleGeometry args={[0.27, 9]} /></mesh>
      <mesh position={[0.02, 0.005, 0]} rotation={[-Math.PI / 2, 0, index]} material={M.leaf}><circleGeometry args={[0.1, 6]} /></mesh>
    </group>)}
    {[[-2.0, -0.6], [2.1, 0.9], [1.7, -1.5]].map(([rockX, rockZ], index) => <mesh key={index} position={[rockX, 0.16, rockZ]} rotation={[0, index * 1.3, 0]} material={M.stoneDark} castShadow>
      <dodecahedronGeometry args={[index === 2 ? 0.24 : 0.34, 0]} />
    </mesh>)}
    {[[-0.9, -1.5, 0.5], [1.4, 1.4, 0.38]].map(([ringX, ringZ, ringR], index) => <mesh key={`ring-${index}`} position={[ringX, 0.08, ringZ]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight}>
      <ringGeometry args={[ringR, ringR + 0.035, 20]} />
    </mesh>)}
    {night && <pointLight position={[0, 0.5, 0]} color="#8fd8ff" intensity={1.2} distance={4.2} decay={1.8} />}
  </group>;
}

/** 主殿兩側繪馬架：木架、小屋頂、成排繪馬與朱紅掛繩。 */
function EmaRacks() {
  return <>{KNOWLEDGE_EMA_RACKS.map((rack) => <group key={`${rack.x}-${rack.z}`} position={[rack.x, BASE, rack.z]} rotation={[0, rack.x > 0 ? -0.4 : 0.4, 0]}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 0.98, 1.02, 0]} material={M.wood} castShadow>
      <boxGeometry args={[0.12, 2.04, 0.12]} />
    </mesh>)}
    <mesh position={[0, 1.8, 0]} material={M.woodDark} castShadow><boxGeometry args={[2.18, 0.1, 0.12]} /></mesh>
    <mesh position={[0, 1.22, 0]} material={M.woodDark}><boxGeometry args={[2.18, 0.08, 0.1]} /></mesh>
    <mesh position={[0, 1.18, 0.01]} material={M.vermilion}><boxGeometry args={[1.94, 0.025, 0.03]} /></mesh>
    <mesh position={[0, 2.02, 0]} rotation={[0, 0, 0]} material={M.tileDark} castShadow>
      <boxGeometry args={[2.48, 0.08, 0.72]} />
    </mesh>
    {[-0.82, -0.41, 0, 0.41, 0.82].map((plaqueX) => <group key={plaqueX} position={[plaqueX, 1.5, 0.03]}>
      <mesh material={M.paper}><boxGeometry args={[0.26, 0.32, 0.03]} /></mesh>
      <mesh position={[0, 0.11, 0.022]} material={M.ink}><boxGeometry args={[0.18, 0.025, 0.005]} /></mesh>
      <mesh position={[0, 0.04, 0.022]} material={M.vermilion}><boxGeometry args={[0.12, 0.018, 0.005]} /></mesh>
    </group>)}
  </group>)}</>;
}

/** 參道兩側石燈籠。 */
function StoneLanterns({ night }: { night: boolean }) {
  return <>{[[-2.7, 3.6], [2.7, 3.6], [-2.9, -1.6], [2.9, -1.6]].map(([x, z]) => <group key={`${x}-${z}`} position={[x, BASE, z]}>
    <mesh position={[0, 0.1, 0]} material={M.stoneDark}><boxGeometry args={[0.36, 0.2, 0.36]} /></mesh>
    <mesh position={[0, 0.62, 0]} material={M.stone}><cylinderGeometry args={[0.085, 0.12, 0.84, 7]} /></mesh>
    <mesh position={[0, 1.08, 0]} material={M.stone}><boxGeometry args={[0.36, 0.26, 0.36]} /></mesh>
    <mesh position={[0, 1.26, 0]} material={M.stoneDark}><boxGeometry args={[0.42, 0.07, 0.42]} /></mesh>
    <mesh position={[0, 1.4, 0]} material={M.stone}><coneGeometry args={[0.3, 0.22, 4]} /></mesh>
    <mesh position={[0, 1.57, 0]} material={M.gold}><sphereGeometry args={[0.055, 6, 5]} /></mesh>
    <mesh position={[0, 1.08, 0.185]} material={night ? M.paper : M.woodDark}><boxGeometry args={[0.16, 0.18, 0.02]} /></mesh>
  </group>)}</>;
}

/** 知識之島的庭園與景觀：御神牛、紅白梅、紫藤花架、太鼓橋水池與繪馬架。 */
export default function KnowledgeLandscape({ night }: { night: boolean }) {
  return <>
    <SacredOx />
    {KNOWLEDGE_PLUM_TREES.map((tree) => <PlumTree key={tree.z + tree.x} x={tree.x} z={tree.z} red={tree.red} scale={1.02} />)}
    <KnowledgeWisteria night={night} />
    <TaikoPond night={night} />
    <TaikoBridge />
    <EmaRacks />
    <StoneLanterns night={night} />
  </>;
}
