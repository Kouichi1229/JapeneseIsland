'use client';

import * as THREE from 'three';
import { sampleOkinawaRoute } from '../../../data/okinawaRoute';

const PATH_SAMPLES = sampleOkinawaRoute(0.52);

/** 蜿蜒海岸觀光步道：沙色石板、淺灘海水與木樁繩欄。 */
export function CoastalWalkway() {
  return <group>
    <mesh position={[0, -0.42, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <ringGeometry args={[8.45, 9.6, 56]} />
      <meshStandardMaterial color="#8ed8ea" transparent opacity={0.85} roughness={0.28} metalness={0.05} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <ringGeometry args={[8.15, 8.5, 56]} />
      <meshStandardMaterial color="#ecd9ac" roughness={1} />
    </mesh>
    {PATH_SAMPLES.map((point, index) => <mesh key={`path-${index}`} position={[point.x, -0.31, point.z]} rotation={[0, point.angle, 0]} receiveShadow>
      <boxGeometry args={[1.35, 0.06, 0.56]} />
      <meshStandardMaterial color={index % 2 ? '#d9c39a' : '#e6d3a8'} roughness={1} />
    </mesh>)}
    {PATH_SAMPLES.filter((_, index) => index % 9 === 4).map((point, index) => {
      const sideX = Math.cos(point.angle) * 0.86;
      const sideZ = -Math.sin(point.angle) * 0.86;
      return [-1, 1].map((side) => <group key={`post-${index}-${side}`} position={[point.x + sideX * side, -0.28, point.z + sideZ * side]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 0.44, 6]} />
          <meshStandardMaterial color="#8a6240" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color="#f7f1e3" roughness={0.8} />
        </mesh>
      </group>);
    })}
  </group>;
}
