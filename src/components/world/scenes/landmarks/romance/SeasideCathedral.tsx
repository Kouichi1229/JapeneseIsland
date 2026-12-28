'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOVE_LANDMARK_PLAN } from '../../../../../features/world/engine/islandLandmarkPlan';
import { GlowOrb } from '../../worldDecor';

const { cathedral, bellTower, surfaceY } = LOVE_LANDMARK_PLAN;

const ROOF_ANGLE = Math.atan2(cathedral.roofRise, cathedral.depth / 2);
const ROOF_SLAB = Math.hypot(cathedral.depth / 2 + 0.55, cathedral.roofRise + 0.35);
const BODY_TOP = surfaceY + 0.34 + cathedral.bodyHeight;
const TOWER_TOP = surfaceY + 0.3 + bellTower.shaftHeight;

/** 教堂山牆三角面（依主殿實際寬度與屋頂高度建立）。 */
const GABLE = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(-cathedral.width / 2, 0);
  shape.lineTo(cathedral.width / 2, 0);
  shape.lineTo(0, cathedral.roofRise);
  shape.closePath();
  return shape;
})();

const GLASS_TONES = ['#ffb7d5', '#ffe2a8', '#bcd7ff'] as const;

/** 純白琉璃海誓大教堂：寬闊大殿、粉香檳斜屋頂、彩繪高窗與高聳鐘樓。 */
export default function SeasideCathedral({ glow }: { glow: number }) {
  const bell = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (bell.current) bell.current.rotation.z = Math.sin(clock.elapsedTime * 1.3) * 0.2;
  });
  const frontZ = cathedral.depth / 2;
  const sideWindows = useMemo(() => [-1.6, 0, 1.6], []);

  return <group position={[cathedral.x, 0, cathedral.z]}>
    {/* 石造基壇與正面三段石階 */}
    <mesh position={[0, surfaceY + 0.17, 0]} receiveShadow castShadow>
      <boxGeometry args={[cathedral.width + 1.2, 0.34, cathedral.depth + 1.2]} />
      <meshStandardMaterial color="#f4e8db" roughness={0.9} flatShading />
    </mesh>
    {[0, 1, 2].map((step) => <mesh key={`step-${step}`} position={[0, surfaceY + 0.05 + step * 0.1, frontZ + 0.9 - step * 0.26]} receiveShadow>
      <boxGeometry args={[3.6 - step * 0.24, 0.1, 0.44]} />
      <meshStandardMaterial color={step % 2 ? '#efe1cf' : '#fff7ea'} roughness={0.92} />
    </mesh>)}

    {/* 純白大殿與正面彩繪琉璃高窗 */}
    <mesh position={[0, surfaceY + 0.34 + cathedral.bodyHeight / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[cathedral.width, cathedral.bodyHeight, cathedral.depth]} />
      <meshStandardMaterial color="#fffdf8" roughness={0.66} />
    </mesh>
    {[-1.9, 1.9].map((x) => <group key={`front-glass-${x}`}>
      <mesh position={[x, surfaceY + 2.3, frontZ + 0.02]}>
        <boxGeometry args={[0.86, 2.6, 0.06]} />
        <meshStandardMaterial color="#ffd9e8" emissive="#ff9ec4" emissiveIntensity={glow} toneMapped={false} />
      </mesh>
      <mesh position={[x, surfaceY + 3.62, frontZ + 0.03]}>
        <circleGeometry args={[0.43, 16, 0, Math.PI]} />
        <meshStandardMaterial color="#ffe6f0" emissive="#ffb5d2" emissiveIntensity={glow} toneMapped={false} />
      </mesh>
    </group>)}
    {[-1, 1].map((side) => sideWindows.map((offset, index) => <mesh key={`side-glass-${side}-${offset}`} position={[side * (cathedral.width / 2 + 0.02), surfaceY + 2.4, offset]}>
      <boxGeometry args={[0.06, 2.4, 0.7]} />
      <meshStandardMaterial color={GLASS_TONES[index]} emissive={GLASS_TONES[index]} emissiveIntensity={glow * 0.7} toneMapped={false} />
    </mesh>))}

    {/* 粉紅／香檳金雙坡屋頂、脊樑與山牆 */}
    {[-1, 1].map((side) => <mesh key={`roof-${side}`} position={[0, BODY_TOP + cathedral.roofRise / 2, side * (cathedral.depth / 4)]} rotation={[side * ROOF_ANGLE, 0, 0]} castShadow>
      <boxGeometry args={[cathedral.width + 0.5, 0.22, ROOF_SLAB]} />
      <meshStandardMaterial color={side > 0 ? '#f6b8cd' : '#f3a9c2'} roughness={0.64} flatShading />
    </mesh>)}
    <mesh position={[0, BODY_TOP + cathedral.roofRise, 0]} castShadow>
      <boxGeometry args={[cathedral.width + 0.6, 0.28, 0.42]} />
      <meshStandardMaterial color="#e8b25f" metalness={0.35} roughness={0.34} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`gable-${side}`} position={[0, BODY_TOP, side * (cathedral.depth / 2 + 0.03)]} rotation={[0, side > 0 ? 0 : Math.PI, 0]}>
      <shapeGeometry args={[GABLE]} />
      <meshStandardMaterial color="#fffdf8" side={THREE.DoubleSide} roughness={0.7} />
    </mesh>)}

    {/* 正面玫瑰窗、拱形大門與香檳金門框 */}
    <mesh position={[0, surfaceY + 3.9, frontZ + 0.06]}>
      <circleGeometry args={[0.95, 26]} />
      <meshStandardMaterial color="#fff0f6" emissive="#ff8fc0" emissiveIntensity={glow * 0.9} toneMapped={false} />
    </mesh>
    <mesh position={[0, surfaceY + 3.9, frontZ + 0.08]}>
      <torusGeometry args={[0.98, 0.1, 6, 26]} />
      <meshStandardMaterial color="#e8bd71" metalness={0.4} roughness={0.36} />
    </mesh>
    <mesh position={[0, surfaceY + 1.5, frontZ + 0.03]}>
      <boxGeometry args={[2.05, 2.7, 0.1]} />
      <meshStandardMaterial color="#f6e3ea" roughness={0.68} />
    </mesh>
    <mesh position={[0, surfaceY + 2.85, frontZ + 0.04]}>
      <circleGeometry args={[1.02, 22, 0, Math.PI]} />
      <meshStandardMaterial color="#f6e3ea" roughness={0.68} />
    </mesh>
    <mesh position={[0, surfaceY + 1.55, frontZ + 0.1]}>
      <boxGeometry args={[1.62, 2.3, 0.04]} />
      <meshStandardMaterial color="#ffd9e8" emissive="#ff9ec4" emissiveIntensity={glow} toneMapped={false} />
    </mesh>
    <GlowOrb position={[0, surfaceY + 2.4, frontZ + 0.45]} color="#ffb6ce" size={0.42} />

    {/* 高聳純白鐘樓：鐘面、金鐘、粉紅尖頂與金球 */}
    <group position={[bellTower.x - cathedral.x, 0, bellTower.z - cathedral.z]}>
      <mesh position={[0, surfaceY + 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[bellTower.width + 0.9, 0.3, bellTower.depth + 0.9]} />
        <meshStandardMaterial color="#f1e5d4" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, surfaceY + 0.3 + bellTower.shaftHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[bellTower.width, bellTower.shaftHeight, bellTower.depth]} />
        <meshStandardMaterial color="#ffffff" roughness={0.46} metalness={0.04} />
      </mesh>
      {[3.4, 6.6, 8.7].map((y) => <mesh key={`tower-trim-${y}`} position={[0, surfaceY + y, 0]}>
        <boxGeometry args={[bellTower.width + 0.16, 0.16, bellTower.depth + 0.16]} />
        <meshStandardMaterial color="#f7d7e2" roughness={0.6} />
      </mesh>)}
      <mesh position={[0, surfaceY + 7.4, bellTower.depth / 2 + 0.02]}>
        <circleGeometry args={[0.78, 24]} />
        <meshStandardMaterial color="#fff6e2" emissive="#ffce85" emissiveIntensity={glow * 0.5} roughness={0.6} />
      </mesh>
      <mesh position={[0, surfaceY + 7.4, bellTower.depth / 2 + 0.04]}>
        <torusGeometry args={[0.8, 0.075, 6, 24]} />
        <meshStandardMaterial color="#e8bd71" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, surfaceY + 7.55, bellTower.depth / 2 + 0.07]}>
        <boxGeometry args={[0.07, 0.5, 0.03]} />
        <meshStandardMaterial color="#7a5a3c" />
      </mesh>
      <mesh position={[0.16, surfaceY + 7.4, bellTower.depth / 2 + 0.07]}>
        <boxGeometry args={[0.32, 0.07, 0.03]} />
        <meshStandardMaterial color="#7a5a3c" />
      </mesh>
      {[-1, 1].map((side) => <mesh key={`belfry-${side}`} position={[0, surfaceY + 8.75, side * (bellTower.depth / 2 + 0.01)]}>
        <boxGeometry args={[1.0, 1.5, 0.06]} />
        <meshStandardMaterial color="#6b4f5c" emissive="#ffcf9c" emissiveIntensity={glow * 0.4} roughness={0.85} />
      </mesh>)}
      <group ref={bell} position={[0, TOWER_TOP - 0.9, 0]}>
        <mesh position={[0, -0.5, 0]} castShadow>
          <sphereGeometry args={[0.62, 18, 14]} />
          <meshStandardMaterial color="#f7d774" emissive="#ffc24f" emissiveIntensity={glow + 0.35} metalness={0.62} roughness={0.24} />
        </mesh>
        <mesh position={[0, -1.0, 0]}>
          <cylinderGeometry args={[0.11, 0.16, 0.22, 8]} />
          <meshStandardMaterial color="#e8b84a" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      <mesh position={[0, TOWER_TOP + 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.1, 2.0, 4]} />
        <meshStandardMaterial color="#f4aec6" roughness={0.62} flatShading />
      </mesh>
      <mesh position={[0, TOWER_TOP + 2.05, 0]}>
        <sphereGeometry args={[0.24, 14, 12]} />
        <meshStandardMaterial color="#ffe9a8" emissive="#ffc75a" emissiveIntensity={glow} metalness={0.5} roughness={0.26} />
      </mesh>
      <GlowOrb position={[0, TOWER_TOP + 2.05, 0]} color="#ffd98a" size={0.55} />
    </group>
  </group>;
}
