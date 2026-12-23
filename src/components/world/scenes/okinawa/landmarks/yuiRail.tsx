'use client';

import * as THREE from 'three';

/** ゆいレール・高架月台：架高灰色單軌軌道、紅白列車與月台雨棚。 */
export function YuiRailLandmark() {
  return <group>
    <mesh position={[0, 0.05, 0]} receiveShadow>
      <boxGeometry args={[2.6, 0.1, 2.0]} />
      <meshStandardMaterial color="#c9c2b4" roughness={0.95} />
    </mesh>
    {[-1.2, 0, 1.2].map((z) => <group key={`column-${z}`} position={[0, 0, z]}>
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 1.9, 6]} />
        <meshStandardMaterial color="#b9b1a3" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.3, 0.2, 0.3]} />
        <meshStandardMaterial color="#a79d8d" roughness={0.95} />
      </mesh>
    </group>)}
    <mesh position={[0, 1.94, 0]} castShadow>
      <boxGeometry args={[0.52, 0.16, 3.6]} />
      <meshStandardMaterial color="#9b9385" roughness={0.9} />
    </mesh>
    <mesh position={[0, 2.06, 0]}>
      <boxGeometry args={[0.14, 0.06, 3.5]} />
      <meshStandardMaterial color="#6e737b" metalness={0.35} roughness={0.5} />
    </mesh>

    {/* 紅白單軌列車 */}
    <group position={[0, 2.32, -0.45]}>
      <mesh castShadow>
        <boxGeometry args={[0.4, 0.38, 1.9]} />
        <meshStandardMaterial color="#f8f9fa" roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.42, 0.1, 1.92]} />
        <meshStandardMaterial color="#d93829" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[0.42, 0.11, 1.6]} />
        <meshStandardMaterial color="#263238" roughness={0.18} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.07, 0.96]}>
        <boxGeometry args={[0.26, 0.11, 0.02]} />
        <meshStandardMaterial color="#263238" roughness={0.18} />
      </mesh>
    </group>

    {/* 月台與雨棚 */}
    <mesh position={[0.62, 1.12, 0.55]} castShadow receiveShadow>
      <boxGeometry args={[1.1, 0.1, 1.2]} />
      <meshStandardMaterial color="#d8d2c6" roughness={0.9} />
    </mesh>
    <mesh position={[0.62, 1.55, 0.55]}>
      <boxGeometry args={[0.06, 0.8, 0.06]} />
      <meshStandardMaterial color="#6e737b" metalness={0.3} />
    </mesh>
    <mesh position={[0.62, 1.98, 0.55]} rotation={[0, 0, 0.12]} castShadow>
      <boxGeometry args={[1.2, 0.08, 1.25]} />
      <meshStandardMaterial color="#d93829" roughness={0.7} />
    </mesh>
    <mesh position={[0.62, 1.93, 0.55]}>
      <boxGeometry args={[1.1, 0.04, 1.15]} />
      <meshStandardMaterial color="#f7f4eb" roughness={0.8} />
    </mesh>
    <mesh position={[0.62, 1.4, 1.12]}>
      <boxGeometry args={[0.5, 0.24, 0.03]} />
      <meshStandardMaterial color="#f4ead8" roughness={0.8} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}
