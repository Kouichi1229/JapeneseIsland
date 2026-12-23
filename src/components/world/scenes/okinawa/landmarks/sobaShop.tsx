'use client';

import * as THREE from 'three';
import { SobaStand } from '../../../../islands/okinawa/okinawaModels';

/** 首里・沖繩そば屋：暖簾店面、木桌椅與拉麵碗模型。 */
export function ShuriSobaLandmark() {
  return <group>
    <SobaStand position={[0, 0.04, -0.15]} rotation={0.04} />
    <mesh position={[0, 0.34, 0.78]} castShadow receiveShadow>
      <boxGeometry args={[1.0, 0.08, 0.6]} />
      <meshStandardMaterial color="#8a5632" roughness={0.9} />
    </mesh>
    {[-0.36, 0.36].map((x) => <mesh key={`table-leg-${x}`} position={[x, 0.16, 0.78]} castShadow>
      <cylinderGeometry args={[0.035, 0.045, 0.3, 6]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.9} />
    </mesh>)}
    {[-0.62, 0.62].map((x) => <group key={`chair-${x}`} position={[x, 0.04, 0.9]}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.26, 0.05, 0.26]} />
        <meshStandardMaterial color="#b83f32" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.36, -0.11]} castShadow>
        <boxGeometry args={[0.26, 0.26, 0.04]} />
        <meshStandardMaterial color="#b83f32" roughness={0.8} />
      </mesh>
      {[-0.09, 0.09].map((dx) => <mesh key={`chair-leg-${x}-${dx}`} position={[dx, 0.11, 0]}>
        <cylinderGeometry args={[0.016, 0.02, 0.2, 5]} />
        <meshStandardMaterial color="#6e737b" roughness={0.7} />
      </mesh>)}
    </group>)}
    {[[-0.16, 0.42, 0.72], [0.18, 0.42, 0.84]].map(([x, y, z], index) => <group key={`bowl-${index}`} position={[x, y, z]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.11, 0.08, 0.08, 14]} />
        <meshStandardMaterial color="#f7f1e3" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.086, 0.086, 0.012, 14]} />
        <meshStandardMaterial color="#c97b3d" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.07, 0.025, 0.07]} />
        <meshStandardMaterial color="#f4c95d" roughness={0.7} />
      </mesh>
    </group>)}
    <mesh position={[0.9, 1.1, 0.42]} rotation={[0, -0.5, 0]}>
      <planeGeometry args={[0.4, 0.72]} />
      <meshStandardMaterial color="#d94a38" roughness={0.9} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}
