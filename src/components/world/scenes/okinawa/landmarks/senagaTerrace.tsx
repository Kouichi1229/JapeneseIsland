'use client';

import * as THREE from 'three';

const TERRACES = [
  { y: 0.12, width: 2.5, depth: 1.7 },
  { y: 0.38, width: 2.0, depth: 1.3 },
  { y: 0.62, width: 1.5, depth: 0.95 },
];

/** 瀨長島・展望海角：白色階梯式海景露台與觀海欄杆。 */
export function SenagaTerraceLandmark() {
  return <group>
    <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[2.2, 32]} />
      <meshStandardMaterial color="#8ecae6" roughness={0.3} transparent opacity={0.75} />
    </mesh>
    <mesh position={[0, -0.02, 1.35]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.9, 24]} />
      <meshStandardMaterial color="#f4e8c1" roughness={1} />
    </mesh>

    {TERRACES.map((terrace, index) => <group key={`terrace-${index}`}>
      <mesh position={[0, terrace.y, -0.3 + index * 0.28]} castShadow receiveShadow>
        <boxGeometry args={[terrace.width, 0.1, terrace.depth]} />
        <meshStandardMaterial color={index % 2 ? '#fbfdff' : '#f2f6f8'} roughness={0.7} />
      </mesh>
      <mesh position={[0, terrace.y - 0.06, -0.3 + index * 0.28]}>
        <boxGeometry args={[terrace.width + 0.04, 0.04, terrace.depth + 0.04]} />
        <meshStandardMaterial color="#dbe6ea" roughness={0.8} />
      </mesh>
    </group>)}

    {/* 觀海欄杆 */}
    <group position={[0, 0.66, 0.15]}>
      <mesh position={[0, 0.32, 0]} castShadow>
        <boxGeometry args={[1.6, 0.05, 0.05]} />
        <meshStandardMaterial color="#f7fbff" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[1.6, 0.03, 0.03]} />
        <meshStandardMaterial color="#e2ebef" roughness={0.6} />
      </mesh>
      {[-0.75, -0.25, 0.25, 0.75].map((x) => <mesh key={`rail-${x}`} position={[x, 0.18, 0]}>
        <boxGeometry args={[0.04, 0.36, 0.04]} />
        <meshStandardMaterial color="#f7fbff" roughness={0.6} />
      </mesh>)}
    </group>

    {/* 白色矮牆與遮陽傘 */}
    <mesh position={[-0.95, 0.28, 0.5]} castShadow>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#fbfdff" roughness={0.75} />
    </mesh>
    <group position={[0.95, 0.1, 0.55]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.035, 0.9, 6]} />
        <meshStandardMaterial color="#f7f4eb" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <coneGeometry args={[0.45, 0.26, 8]} />
        <meshStandardMaterial color="#f7f4eb" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>

    {/* 夕陽海平線 */}
    <mesh position={[0, 0.62, -1.55]}>
      <sphereGeometry args={[0.18, 12, 10]} />
      <meshStandardMaterial color="#ffd27a" emissive="#ffb44d" emissiveIntensity={0.8} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.3, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.4, 0.5]} />
      <meshStandardMaterial color="#f0a868" roughness={0.4} transparent opacity={0.5} />
    </mesh>
  </group>;
}
