'use client';

import * as THREE from 'three';

/** 竹富島・星砂海灘：白沙灘、木棧道、遮陽傘與海藍淺水區。 */
export function TaketomiBeachLandmark() {
  const stars: [number, number, number][] = [
    [-0.7, 0.02, 0.3], [-0.2, 0.02, -0.3], [0.25, 0.02, 0.34], [0.7, 0.02, -0.12],
    [0.9, 0.02, 0.4], [-0.5, 0.02, 0.66],
  ];
  return <group>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[2.2, 32]} />
      <meshStandardMaterial color="#8ed8ea" roughness={0.28} metalness={0.05} transparent opacity={0.88} />
    </mesh>
    <mesh position={[0, 0.01, 0.12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.55, 32]} />
      <meshStandardMaterial color="#f7e6bf" roughness={1} />
    </mesh>
    <mesh position={[0, 0.02, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.18, 28]} />
      <meshStandardMaterial color="#fdf3d8" roughness={1} />
    </mesh>

    {/* 木棧道 */}
    {Array.from({ length: 7 }, (_, index) => <mesh key={`plank-${index}`} position={[-1.55, 0.05, 0.9 - index * 0.34]} rotation={[0, 0.08, 0]} receiveShadow>
      <boxGeometry args={[1.5, 0.06, 0.24]} />
      <meshStandardMaterial color={index % 2 ? '#b98a5a' : '#c99a68'} roughness={0.92} />
    </mesh>)}
    {[-1.2, 0.9].map((x) => <mesh key={`post-${x}`} position={[x, 0.2, 0.9]} castShadow>
      <cylinderGeometry args={[0.035, 0.045, 0.4, 6]} />
      <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
    </mesh>)}

    {/* 遮陽傘 */}
    <group position={[0.9, 0.03, 0.5]} rotation={[0, 0.4, 0.12]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.035, 1.1, 6]} />
        <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.08, 0]}>
        <coneGeometry args={[0.62, 0.34, 8]} />
        <meshStandardMaterial color="#e04f33" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>

    {stars.map(([x, y, z], index) => <mesh key={`star-${index}`} position={[x, y + 0.03, z]} rotation={[-Math.PI / 2, 0, index * 0.7]}>
      <octahedronGeometry args={[0.07, 0]} />
      <meshStandardMaterial color="#f2c14e" roughness={0.5} metalness={0.15} />
    </mesh>)}
  </group>;
}
