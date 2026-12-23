'use client';

import * as THREE from 'three';
import { ShisaGuardianPair, ShisaStatue } from '../ShisaStatue';

/** 壺屋通・石獅子工房：陶藝窯爐、展示架與多尊精緻石獅子。 */
export function TsuboyaWorkshopLandmark() {
  return <group>
    <mesh position={[0, 0.05, 0]} receiveShadow>
      <boxGeometry args={[2.7, 0.1, 1.9]} />
      <meshStandardMaterial color="#cdbda1" roughness={0.98} />
    </mesh>

    {/* 陶藝窯爐 */}
    <group position={[-0.82, 0.05, -0.32]}>
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.52, 1.0, 10]} />
        <meshStandardMaterial color="#8d5b3e" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 1.06, 0]} castShadow>
        <coneGeometry args={[0.44, 0.42, 10]} />
        <meshStandardMaterial color="#6f4630" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0.02, 1.42, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 0.5, 6]} />
        <meshStandardMaterial color="#7a5138" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.3, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.18, 12]} />
        <meshStandardMaterial color="#3a2418" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.3, 0.46]}>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshStandardMaterial color="#e07a3f" emissive="#c1572f" emissiveIntensity={0.6} roughness={0.6} />
      </mesh>
    </group>

    {/* 展示架 */}
    <group position={[0.62, 0.05, -0.15]}>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.08, 0.42]} />
        <meshStandardMaterial color="#6b4a35" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.92, 0.06, 0.36]} />
        <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
      </mesh>
      {[-0.42, 0.42].map((dx) => <mesh key={`shelf-leg-${dx}`} position={[dx, 0.32, 0]} castShadow>
        <boxGeometry args={[0.06, 0.6, 0.06]} />
        <meshStandardMaterial color="#5a3a24" roughness={0.9} />
      </mesh>)}
      <ShisaGuardianPair position={[0, 0.66, 0]} scale={0.42} spacing={0.5} />
      <ShisaStatue variant="open" position={[-0.3, 0.33, 0]} scale={0.3} rotation={0.3} bodyColor="#d8c7ac" />
      <ShisaStatue variant="closed" position={[0.06, 0.33, 0.02]} scale={0.26} rotation={-0.25} bodyColor="#c85a32" />
    </group>

    <mesh position={[1.1, 0.2, 0.62]} rotation={[0, -0.4, 0]}>
      <planeGeometry args={[0.34, 0.72]} />
      <meshStandardMaterial color="#2b5b84" roughness={0.9} side={THREE.DoubleSide} />
    </mesh>

    {/* 工房門口：成對守護石獅子，左閉口招福、右張口驅邪 */}
    <ShisaGuardianPair position={[0.55, 0, 1.02]} rotation={0.12} scale={0.62} spacing={1.1} />
  </group>;
}
