'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { wetClayBodyProfile } from '../../../../../../features/okinawa/engine/yachimunPotteryProfiles';
import { YACHIMUN_COLORS } from './yachimunPalette';

/** 拉坯機的小木圓凳：三隻斜腳撐起圓座面，放在師傅這一側。 */
function WoodenStool() {
  const legs = [0, 2.09, 4.19];
  return <group position={[0, 0, -0.62]}>
    <mesh position={[0, 0.33, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.18, 0.16, 0.06, 14]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodStool} roughness={0.88} />
    </mesh>
    {legs.map((angle, index) => <mesh
      key={`stool-leg-${index}`}
      position={[Math.sin(angle) * 0.12, 0.16, Math.cos(angle) * 0.12]}
      rotation={[Math.cos(angle) * 0.16, 0, -Math.sin(angle) * 0.16]}
      castShadow
    >
      <cylinderGeometry args={[0.018, 0.022, 0.32, 8]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodBeam} roughness={0.9} />
    </mesh>)}
  </group>;
}

export function PotteryWheel({
  x,
  z,
  yaw = 0,
  baseY,
  claySeed = 0,
}: {
  x: number;
  z: number;
  yaw?: number;
  baseY: number;
  claySeed?: number;
}) {
  const head = useRef<THREE.Mesh>(null);
  const clay = useRef<THREE.Mesh>(null);
  const clayPoints = useMemo(() => wetClayBodyProfile({
    baseRadius: 0.082 + (claySeed % 3) * 0.006,
    height: 0.24 + (claySeed % 2) * 0.03,
    ridgeCount: 5 + (claySeed % 3),
  }).map(([radius, height]) => new THREE.Vector2(radius, height)), [claySeed]);

  useFrame((_, delta) => {
    if (head.current) head.current.rotation.y += delta * 1.7;
    if (clay.current) clay.current.rotation.y += delta * 1.7;
  });

  return <group position={[x, baseY, z]} rotation={[0, yaw, 0]}>
    {/* 木製機身工具台：四腳框架＋厚工作板 */}
    {[-0.24, 0.24].flatMap((dx) => [-0.24, 0.24].map((dz) => <mesh
      key={`wheel-leg-${dx}-${dz}`}
      position={[dx, 0.24, dz]}
      castShadow
    >
      <boxGeometry args={[0.07, 0.48, 0.07]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodPost} roughness={0.92} />
    </mesh>))}
    <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.62, 0.07, 0.62]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodShelf} roughness={0.86} />
    </mesh>
    <mesh position={[0, 0.2, 0]} castShadow>
      <boxGeometry args={[0.52, 0.05, 0.52]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodBeam} roughness={0.9} />
    </mesh>

    {/* 防濺水盆外框：金屬盆沿與灰色集水底盤 */}
    <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.34, 0.032, 8, 24]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.basin} metalness={0.35} roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.545, 0]} receiveShadow>
      <cylinderGeometry args={[0.33, 0.28, 0.04, 20]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.basin} metalness={0.25} roughness={0.55} />
    </mesh>

    {/* 深灰金屬圓盤轉輪 */}
    <mesh ref={head} position={[0, 0.6, 0]} castShadow>
      <cylinderGeometry args={[0.25, 0.24, 0.055, 24]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.wheelMetal} metalness={0.6} roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.58, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.11, 0.1, 12]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.wheelMetal} metalness={0.55} roughness={0.4} />
    </mesh>

    {/* 濕潤紅褐陶土坯體：LatheGeometry 車削，表面帶手拉坯指痕 */}
    <mesh ref={clay} position={[0, 0.63, 0]} castShadow receiveShadow>
      <latheGeometry args={[clayPoints, 32]} />
      <meshStandardMaterial
        color={YACHIMUN_COLORS.wetClay}
        roughness={0.9}
        metalness={0}
        side={THREE.DoubleSide}
      />
    </mesh>

    <WoodenStool />
  </group>;
}
