'use client';

/**
 * 彩蛋角色共用的幾何小零件：膚色、五官、四肢與揮手動畫。
 * 八位角色只共用這些單位零件，外形在 `creatureFigures`／`humanFigures`。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EasterEggCharacter } from '../../../data/easterEggNpcs';

export type FigureProps = { character: EasterEggCharacter; wave: boolean };

export const SKIN = '#f4cba7';
export const INK = '#241d22';

export function Limb({ position, rotation, color, length = 0.24, radius = 0.055 }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  length?: number;
  radius?: number;
}) {
  return <mesh position={position} rotation={rotation} castShadow>
    <capsuleGeometry args={[radius, length, 3, 6]} />
    <meshStandardMaterial color={color} roughness={0.85} flatShading />
  </mesh>;
}

export function Eyes({ y, z, spacing = 0.1, size = 0.038, color = INK }: { y: number; z: number; spacing?: number; size?: number; color?: string }) {
  return <>{[-spacing, spacing].map((x) => <mesh key={`eye-${x}`} position={[x, y, z]}>
    <sphereGeometry args={[size, 8, 6]} />
    <meshStandardMaterial color={color} roughness={0.4} />
  </mesh>)}</>;
}

export function Cheeks({ y, z, spacing = 0.18, color = '#e8735a', size = 0.055 }: { y: number; z: number; spacing?: number; color?: string; size?: number }) {
  return <>{[-spacing, spacing].map((x) => <mesh key={`cheek-${x}`} position={[x, y, z]} scale={[1, 0.62, 0.5]}>
    <sphereGeometry args={[size, 10, 8]} />
    <meshStandardMaterial color={color} roughness={0.75} />
  </mesh>)}</>;
}

/** 揮手的手：玩家走近時左右擺動，平常自然垂下。 */
export function WaveArm({ color, wave }: { color: string; wave: boolean }) {
  const arm = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (arm.current) arm.current.rotation.z = wave ? -2 + Math.sin(clock.elapsedTime * 7) * 0.35 : -0.2;
  });
  return <group ref={arm} position={[0.26, 0.82, 0]}>
    <Limb position={[0, 0.16, 0]} color={color} />
  </group>;
}
