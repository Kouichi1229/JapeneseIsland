'use client';

import * as THREE from 'three';

const AWNING_COLORS = ['#e04f33', '#f6c844', '#2b5b84'];

function Stall({ x, color, rotation }: { x: number; color: string; rotation: number }) {
  return <group position={[x, 0, 0.1]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.72, 0.1, 0.5]} />
      <meshStandardMaterial color="#6b4a35" roughness={0.9} />
    </mesh>
    {[-0.28, 0.28].map((dx) => <mesh key={`stall-leg-${x}-${dx}`} position={[dx, 0.16, 0]} castShadow>
      <boxGeometry args={[0.06, 0.32, 0.4]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 1.16, 0]} rotation={[0.18, 0, 0]} castShadow>
      <boxGeometry args={[0.82, 0.05, 0.62]} />
      <meshStandardMaterial color={color} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 1.11, 0.28]}>
      <boxGeometry args={[0.78, 0.08, 0.04]} />
      <meshStandardMaterial color="#f7f4eb" roughness={0.9} />
    </mesh>
    {[-0.24, 0, 0.24].map((dx, index) => <mesh key={`goods-${x}-${index}`} position={[dx, 0.44, 0.04]} castShadow>
      <boxGeometry args={[0.16, 0.12, 0.14]} />
      <meshStandardMaterial color={index % 2 ? '#f6c844' : color} roughness={0.8} />
    </mesh>)}
  </group>;
}

function Pineapple({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.11, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.08, 0.22, 8]} />
      <meshStandardMaterial color="#e8b938" roughness={0.7} />
    </mesh>
    {[0, 1, 2, 3, 4].map((index) => {
      const angle = (index / 5) * Math.PI * 2;
      return <mesh key={`leaf-${index}`} position={[Math.cos(angle) * 0.05, 0.27, Math.sin(angle) * 0.05]} rotation={[0.3, -angle, 0.3]}>
        <coneGeometry args={[0.03, 0.16, 4]} />
        <meshStandardMaterial color="#4f8a44" roughness={0.85} flatShading />
      </mesh>;
    })}
  </group>;
}

/** 國際通・伴手禮街：彩色遮雨棚商店街、紅型布旗與鳳梨攤位。 */
export function KokusaiStreetLandmark() {
  return <group>
    <mesh position={[0, 0.04, 0]} receiveShadow>
      <boxGeometry args={[2.8, 0.08, 1.5]} />
      <meshStandardMaterial color="#d9c39a" roughness={1} />
    </mesh>
    {AWNING_COLORS.map((color, index) => <Stall key={color} x={-0.92 + index * 0.92} color={color} rotation={(index - 1) * 0.12} />)}
    {AWNING_COLORS.map((color, index) => <mesh key={`banner-${color}`} position={[-0.8 + index * 0.8, 1.5, -0.42]}>
      <planeGeometry args={[0.26, 0.58]} />
      <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>)}
    <mesh position={[0, 1.82, -0.42]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, 2.5, 5]} />
      <meshStandardMaterial color="#6b4a35" roughness={0.9} />
    </mesh>
    <Pineapple position={[0.62, 0.5, 0.18]} />
    <Pineapple position={[0.34, 0.5, 0.24]} />
    <mesh position={[-0.62, 0.5, 0.18]} castShadow>
      <boxGeometry args={[0.26, 0.18, 0.2]} />
      <meshStandardMaterial color="#f7f1e3" roughness={0.85} />
    </mesh>
  </group>;
}
