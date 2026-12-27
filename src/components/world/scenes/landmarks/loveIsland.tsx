'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GlowOrb, Tree } from '../worldDecor';

/** 以貝茲曲線繪製的心形平面，作為白沙灘與粉櫻草地的雙層島基。 */
function heartShape(scale: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0.5 * scale);
  s.bezierCurveTo(0, 0.9 * scale, -0.6 * scale, 1.2 * scale, -0.9 * scale, 0.7 * scale);
  s.bezierCurveTo(-1.3 * scale, 0.1 * scale, -0.6 * scale, -0.4 * scale, 0, -0.9 * scale);
  s.bezierCurveTo(0.6 * scale, -0.4 * scale, 1.3 * scale, 0.1 * scale, 0.9 * scale, 0.7 * scale);
  s.bezierCurveTo(0.6 * scale, 1.2 * scale, 0, 0.9 * scale, 0, 0.5 * scale);
  return s;
}

export default function LoveIslandWorldLandmark({ hovered = false }: { hovered?: boolean }) {
  const sand = useMemo(() => heartShape(2.2), []);
  const grass = useMemo(() => heartShape(1.82), []);
  const bell = useRef<THREE.Mesh>(null);
  const glow = hovered ? 1.8 : 1.1;
  useFrame(({ clock }) => {
    if (bell.current) {
      bell.current.rotation.y = clock.elapsedTime * 0.8;
      bell.current.position.y = 1.82 + Math.sin(clock.elapsedTime * 1.6) * 0.04;
    }
  });

  return <group scale={1.05}>
    {/* 心形白沙灘島基 */}
    <mesh position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <extrudeGeometry args={[sand, { depth: 0.09, bevelEnabled: false, curveSegments: 18 }]} />
      <meshStandardMaterial color="#fff7e8" roughness={0.95} flatShading />
    </mesh>
    {/* 粉櫻草地第二層 */}
    <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <extrudeGeometry args={[grass, { depth: 0.07, bevelEnabled: false, curveSegments: 18 }]} />
      <meshStandardMaterial color="#f4b9cb" roughness={0.92} flatShading />
    </mesh>
    {/* 心形中央純白琉璃鐘樓／小教堂 */}
    <group position={[0, 0.7, -0.15]}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[0.92, 0.56, 0.72]} />
        <meshStandardMaterial color="#fffdf8" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[0.54, 0.72, 0.5]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh position={[0, 1.16, 0]}>
        <coneGeometry args={[0.42, 0.42, 4]} />
        <meshStandardMaterial color="#f7d7e2" roughness={0.25} metalness={0.18} emissive="#ffd9e8" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0.86, 0.27]}>
        <boxGeometry args={[0.2, 0.34, 0.04]} />
        <meshStandardMaterial color="#ffd8e6" emissive="#ff9ec4" emissiveIntensity={glow} toneMapped={false} />
      </mesh>
      <mesh ref={bell} position={[0, 1.82, 0]}>
        <sphereGeometry args={[0.15, 12, 10]} />
        <meshStandardMaterial color="#ffe9a8" emissive="#ffc75a" emissiveIntensity={glow + 0.6} metalness={0.55} roughness={0.25} />
      </mesh>
    </group>
    {/* 盛開粉櫻花樹 */}
    {[[-1.55, 0.3], [1.55, 0.3], [-1.15, -1.05], [1.15, -1.05]].map(([x, z], index) => (
      <Tree key={`sakura-${index}`} position={[x, 0.66, z]} scale={1.15} sakura />
    ))}
    <GlowOrb position={[0, 1.9, 0]} color="#ffb6ce" size={0.34} />
  </group>;
}
