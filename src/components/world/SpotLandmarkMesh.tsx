'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { IslandSpot } from '../../types';
import { SpotDistrict } from './spotDistricts';

export default function SpotLandmarkMesh({ spot, visited, onVisit, groundY = 0.57, districtRadius }: { spot: IslandSpot; visited: boolean; onVisit: () => void; groundY?: number; districtRadius?: number }) {
  const marker = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (marker.current) marker.current.position.y = 2.9 + Math.sin(clock.elapsedTime * 1.9 + spot.offset[0]) * 0.08;
  });
  return <group position={[spot.offset[0], groundY, spot.offset[1]]} onClick={(event) => { event.stopPropagation(); onVisit(); }}>
    <SpotDistrict id={spot.id} radius={districtRadius} />
    <group ref={marker} position={[0, 2.9, 0]}>
      <mesh>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshBasicMaterial color={visited ? '#facc15' : '#38bdf8'} toneMapped={false} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[0.19, 0.025, 5, 16]} />
        <meshBasicMaterial color={visited ? '#fde68a' : '#bae6fd'} transparent opacity={0.9} toneMapped={false} />
      </mesh>
    </group>
  </group>;
}
