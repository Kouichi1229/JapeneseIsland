/**
 * 玩家角色的小跟班寵物：程序化幾何搭配呼吸與擺尾動畫。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterPet } from '../../../types';

const EYE = '#2B1E1A';
const BLUSH = '#FF8FA3';

function BeadEyes({ y, z, spread, size = 0.032 }: { y: number; z: number; spread: number; size?: number }) {
  return <group>
    {[-1, 1].map((side) => (
      <group key={`bead-${side}`}>
        <mesh position={[side * spread, y, z]} scale={[1, 1.2, 0.6]}>
          <sphereGeometry args={[size, 8, 8]} />
          <meshStandardMaterial color={EYE} roughness={0.3} />
        </mesh>
        <mesh position={[side * spread - size * 0.35, y + size * 0.45, z + size * 0.45]}>
          <sphereGeometry args={[size * 0.36, 6, 6]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      </group>
    ))}
  </group>;
}

function PetCompanion({ pet }: { pet: CharacterPet }) {
  const group = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (group.current) {
      group.current.position.y = Math.abs(Math.sin(t * 2.6)) * 0.035;
      group.current.rotation.y = Math.sin(t * 0.8) * 0.22;
    }
    if (tail.current) tail.current.rotation.z = Math.sin(t * 6.5) * 0.5;
  });
  return <group ref={group} position={[-0.52, 0, -0.38]} scale={0.62}>
    {pet === 'shiba' && <group>
      <mesh position={[0, 0.28, 0]}><dodecahedronGeometry args={[0.29, 0]} /><meshStandardMaterial color="#d98d4e" roughness={0.88} flatShading /></mesh>
      <mesh position={[0, 0.5, 0.16]}><icosahedronGeometry args={[0.2, 0]} /><meshStandardMaterial color="#df9858" roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 0.5, 0.29]} scale={[1, 0.75, 0.6]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#f7efdf" roughness={0.9} flatShading /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.13, 0.68, 0.14]} rotation={[0, 0, side * -0.25]}>
        <coneGeometry args={[0.075, 0.2, 4]} /><meshStandardMaterial color="#b96e42" roughness={0.88} flatShading />
      </mesh>)}
      <BeadEyes y={0.52} z={0.32} spread={0.07} />
      {[-1, 1].map((side) => <mesh key={`blush-${side}`} position={[side * 0.13, 0.46, 0.3]} scale={[1, 0.5, 0.3]}>
        <sphereGeometry args={[0.04, 6, 5]} /><meshStandardMaterial color={BLUSH} transparent opacity={0.6} depthWrite={false} />
      </mesh>)}
      <group ref={tail} position={[-0.2, 0.34, -0.16]}>
        <mesh rotation={[0, 0, -0.9]}><coneGeometry args={[0.075, 0.28, 5]} /><meshStandardMaterial color="#e7b27a" roughness={0.9} flatShading /></mesh>
      </group>
    </group>}
    {pet === 'rabbit' && <group>
      <mesh position={[0, 0.27, 0]}><dodecahedronGeometry args={[0.27, 0]} /><meshStandardMaterial color="#f6f1e7" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.48, 0.14]}><icosahedronGeometry args={[0.19, 0]} /><meshStandardMaterial color="#fffaf2" roughness={0.9} flatShading /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.075, 0.72, 0.1]} rotation={[0.1, 0, side * -0.12]}>
        <capsuleGeometry args={[0.045, 0.24, 3, 5]} /><meshStandardMaterial color="#f8ecdf" roughness={0.92} />
      </mesh>)}
      <BeadEyes y={0.5} z={0.29} spread={0.065} size={0.028} />
      <mesh position={[0, 0.44, 0.3]} scale={[1.4, 0.7, 0.5]}><sphereGeometry args={[0.026, 6, 5]} /><meshStandardMaterial color="#e48f9c" roughness={0.7} /></mesh>
      {[-1, 1].map((side) => <mesh key={`blush-${side}`} position={[side * 0.115, 0.45, 0.27]} scale={[1, 0.5, 0.3]}>
        <sphereGeometry args={[0.038, 6, 5]} /><meshStandardMaterial color={BLUSH} transparent opacity={0.6} depthWrite={false} />
      </mesh>)}
      <group ref={tail} position={[-0.18, 0.3, -0.18]}>
        <mesh><sphereGeometry args={[0.09, 7, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.95} flatShading /></mesh>
      </group>
    </group>}
    {pet === 'seagull' && <group>
      <mesh position={[0, 0.38, 0]}><sphereGeometry args={[0.2, 8, 7]} /><meshStandardMaterial color="#f8f6ee" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.45, 0.18]}><sphereGeometry args={[0.12, 8, 7]} /><meshStandardMaterial color="#fdfcf7" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.44, 0.31]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.045, 0.12, 4]} /><meshStandardMaterial color="#e6a14b" roughness={0.8} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.24, 0.4, 0]} rotation={[0, 0, side * 0.25]}>
        <boxGeometry args={[0.3, 0.045, 0.14]} /><meshStandardMaterial color="#dfe7e5" roughness={0.9} />
      </mesh>)}
      <BeadEyes y={0.48} z={0.28} spread={0.055} size={0.024} />
      <group ref={tail} position={[0, 0.34, -0.2]}>
        <mesh rotation={[0.5, 0, 0]}><coneGeometry args={[0.06, 0.14, 4]} /><meshStandardMaterial color="#e3e9e6" roughness={0.9} /></mesh>
      </group>
    </group>}
    {pet === 'kitsune' && <group>
      <mesh position={[0, 0.3, 0]}><dodecahedronGeometry args={[0.3, 0]} /><meshStandardMaterial color="#fff7ed" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.52, 0.16]}><icosahedronGeometry args={[0.2, 0]} /><meshStandardMaterial color="#ffedd5" roughness={0.88} flatShading /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.12, 0.7, 0.14]} rotation={[0, 0, side * -0.24]}>
        <coneGeometry args={[0.075, 0.22, 4]} /><meshStandardMaterial color="#ea580c" roughness={0.82} flatShading />
      </mesh>)}
      <BeadEyes y={0.54} z={0.31} spread={0.07} />
      {[-1, 1].map((side) => <mesh key={`blush-${side}`} position={[side * 0.13, 0.48, 0.29]} scale={[1, 0.5, 0.3]}>
        <sphereGeometry args={[0.04, 6, 5]} /><meshStandardMaterial color={BLUSH} transparent opacity={0.6} depthWrite={false} />
      </mesh>)}
      <group ref={tail}>
        {[-0.4, 0, 0.4].map((angle, index) => <mesh key={index} position={[-0.26, 0.42 + index * 0.03, angle * 0.35]} rotation={[angle, 0, 0.75]}>
          <coneGeometry args={[0.085, 0.42, 5]} /><meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={0.28} roughness={0.8} flatShading />
        </mesh>)}
      </group>
    </group>}
    {pet === 'matcha-bowl' && <group>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.26, 0.2, 0.22, 12]} /><meshStandardMaterial color="#e8ddc4" roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 0.335, 0]}><cylinderGeometry args={[0.235, 0.235, 0.03, 12]} /><meshStandardMaterial color="#6f9e57" roughness={0.68} flatShading /></mesh>
      <mesh position={[0, 0.38, 0]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.19, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#8fbf74" roughness={0.6} flatShading /></mesh>
      <BeadEyes y={0.46} z={0.13} spread={0.07} size={0.028} />
      <mesh position={[0.11, 0.52, 0]}><sphereGeometry args={[0.035, 6, 5]} /><meshStandardMaterial color="#f7fbff" roughness={0.45} transparent opacity={0.9} /></mesh>
      <mesh position={[-0.08, 0.56, 0]}><sphereGeometry args={[0.026, 6, 5]} /><meshStandardMaterial color="#f7fbff" roughness={0.45} transparent opacity={0.85} /></mesh>
    </group>}
  </group>;
}

export default PetCompanion;
