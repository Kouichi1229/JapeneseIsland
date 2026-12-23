'use client';

import * as THREE from 'three';

/** 那霸機場・海關入境：藍白航廈屋頂、塔台與小飛機。 */
export function AirportLandmark() {
  return <group>
    <mesh position={[0, 0.06, 0]} receiveShadow>
      <boxGeometry args={[2.7, 0.12, 1.9]} />
      <meshStandardMaterial color="#cfd8dc" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.55, -0.1]} castShadow>
      <boxGeometry args={[2.2, 0.86, 1.3]} />
      <meshStandardMaterial color="#f4f7f9" roughness={0.7} />
    </mesh>
    {[-0.5, 0, 0.5].map((x) => <mesh key={`window-${x}`} position={[x, 0.56, 0.56]}>
      <boxGeometry args={[0.36, 0.34, 0.03]} />
      <meshStandardMaterial color="#7cc6fe" emissive="#4a9fd8" emissiveIntensity={0.25} roughness={0.25} />
    </mesh>)}
    <mesh position={[0, 1.06, -0.36]} rotation={[0.42, 0, 0]} castShadow>
      <boxGeometry args={[2.36, 0.1, 0.9]} />
      <meshStandardMaterial color="#2f6fb0" roughness={0.55} />
    </mesh>
    <mesh position={[0, 1.06, 0.36]} rotation={[-0.42, 0, 0]} castShadow>
      <boxGeometry args={[2.36, 0.1, 0.9]} />
      <meshStandardMaterial color="#3f86c9" roughness={0.55} />
    </mesh>
    <mesh position={[0, 1.2, 0]} castShadow>
      <boxGeometry args={[2.5, 0.09, 0.14]} />
      <meshStandardMaterial color="#f7fbff" roughness={0.6} />
    </mesh>

    {/* 塔台 */}
    <mesh position={[-0.95, 0.9, -0.5]} castShadow>
      <cylinderGeometry args={[0.12, 0.16, 1.6, 8]} />
      <meshStandardMaterial color="#e8eef2" roughness={0.8} />
    </mesh>
    <mesh position={[-0.95, 1.78, -0.5]} castShadow>
      <cylinderGeometry args={[0.26, 0.22, 0.24, 8]} />
      <meshStandardMaterial color="#263238" roughness={0.2} metalness={0.3} />
    </mesh>
    <mesh position={[-0.95, 1.94, -0.5]}>
      <cylinderGeometry args={[0.29, 0.29, 0.06, 8]} />
      <meshStandardMaterial color="#e8eef2" roughness={0.7} />
    </mesh>
    <mesh position={[-0.95, 2.02, -0.5]}>
      <sphereGeometry args={[0.05, 8, 6]} />
      <meshStandardMaterial color="#e0473c" emissive="#c0392b" emissiveIntensity={0.6} />
    </mesh>

    {/* 跑道上的小飛機 */}
    <group position={[0.72, 0.22, 0.62]} rotation={[0, -0.35, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.66, 10]} />
        <meshStandardMaterial color="#fbfdff" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.62, 0.04, 0.2]} />
        <meshStandardMaterial color="#e6edf2" roughness={0.6} />
      </mesh>
      <mesh position={[-0.28, 0.02, 0]} castShadow>
        <boxGeometry args={[0.12, 0.16, 0.04]} />
        <meshStandardMaterial color="#2f6fb0" roughness={0.6} />
      </mesh>
      <mesh position={[0.28, 0.04, 0]}>
        <boxGeometry args={[0.1, 0.08, 0.04]} />
        <meshStandardMaterial color="#7cc6fe" roughness={0.3} />
      </mesh>
    </group>

    <mesh position={[0, 0.13, 0.86]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.4, 0.16]} />
      <meshStandardMaterial color="#5b6770" roughness={0.9} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}
