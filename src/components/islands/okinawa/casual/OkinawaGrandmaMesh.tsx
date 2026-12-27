'use client';

/**
 * 慢步老奶奶的專屬 3D 幾何外觀（`OkinawaGrandmaMesh`）。
 *
 * 不使用年輕島民的預設模型：整體 0.88 倍身高、上半身前傾 20°、
 * 銀白髮髻、琉球藍開襟上衣、深色長裙、右手拐杖、左手捧著微光手機，
 * 臉部以動態 Canvas 貼圖畫出彎月眯眼與皺紋。沿 Zone 2 步道以 0.35x 速度散步。
 */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { okinawaGrandmaPatrolPoint } from '../../../../features/okinawa/engine/okinawaGrandmaPatrol';
import { okinawaHeightAt } from '../../../../features/okinawa/engine/okinawaWalkSurface';
import { createGrandmaFaceTexture, createPhoneScreenTexture } from './grandmaTextures';

export function OkinawaGrandmaMesh({ near = false, bubble }: { near?: boolean; bubble?: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const lookUp = useRef(0);

  const faceTexture = useMemo(() => createGrandmaFaceTexture(), []);
  const screenTexture = useMemo(() => createPhoneScreenTexture(), []);
  const materials = useMemo(() => ({
    skin: new THREE.MeshStandardMaterial({ color: '#f2d5c0', roughness: 0.92 }),
    hair: new THREE.MeshStandardMaterial({ color: '#E5E7EB', roughness: 0.8 }),
    haori: new THREE.MeshStandardMaterial({ color: '#2f4a7a', roughness: 0.85 }),
    haoriInner: new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.9 }),
    skirt: new THREE.MeshStandardMaterial({ color: '#3b3f4d', roughness: 0.9 }),
    wood: new THREE.MeshStandardMaterial({ color: '#8a5a2b', roughness: 0.7 }),
    phone: new THREE.MeshStandardMaterial({ color: '#23262f', roughness: 0.55 }),
  }), []);

  useEffect(() => () => {
    faceTexture.dispose();
    screenTexture.dispose();
    Object.values(materials).forEach((material) => material.dispose());
  }, [faceTexture, screenTexture, materials]);

  useFrame((state) => {
    const clock = state.clock.elapsedTime;
    const point = okinawaGrandmaPatrolPoint(clock);
    const groundY = okinawaHeightAt(point.x, point.z);
    if (group.current) {
      // 極慢步伐搭配輕微上下起伏與左右擺動，看起來像真的在散步。
      const bob = Math.abs(Math.sin(clock * 3.1)) * 0.014;
      group.current.position.set(point.x, groundY + bob, point.z);
      group.current.rotation.y = point.yaw;
      group.current.rotation.z = Math.sin(clock * 1.6) * 0.018;
    }
    lookUp.current += ((near ? 1 : 0) - lookUp.current) * 0.08;
    if (torso.current) torso.current.rotation.x = 0.35 + Math.sin(clock * 1.2) * 0.012;
    if (head.current) head.current.rotation.x = -0.28 - lookUp.current * 0.12;
  });

  return <group ref={group} scale={0.88}>
    {bubble}
    {/* 深色長裙 */}
    <mesh position={[0, 0.4, 0]} material={materials.skirt} castShadow receiveShadow>
      <cylinderGeometry args={[0.27, 0.35, 0.74, 14]} />
    </mesh>
    <mesh position={[0, 0.06, 0.05]} material={materials.wood} castShadow>
      <boxGeometry args={[0.16, 0.06, 0.3]} />
    </mesh>

    {/* 前傾 20° 的上半身群組 */}
    <group ref={torso} position={[0, 0.76, 0]} rotation={[0.35, 0, 0]}>
      <mesh position={[0, 0.29, 0]} material={materials.haori} castShadow>
        <boxGeometry args={[0.6, 0.58, 0.4]} />
      </mesh>
      {/* 琉球藍開襟上衣的淺色內襟 */}
      <mesh position={[0, 0.3, 0.205]} material={materials.haoriInner}>
        <boxGeometry args={[0.16, 0.48, 0.02]} />
      </mesh>
      {[-1, 1].map((side) => <mesh key={`lapel-${side}`} position={[side * 0.12, 0.3, 0.212]} rotation={[0, 0, side * 0.12]} material={materials.haori}>
        <boxGeometry args={[0.14, 0.5, 0.02]} />
      </mesh>)}

      {/* 右手垂放、握著拐杖 */}
      <group position={[0.33, 0.48, 0.02]} rotation={[0.22, 0, 0.18]}>
        <mesh position={[0, -0.14, 0]} material={materials.haori} castShadow>
          <boxGeometry args={[0.16, 0.34, 0.16]} />
        </mesh>
        <mesh position={[0, -0.34, 0.02]} material={materials.skin} castShadow>
          <boxGeometry args={[0.13, 0.16, 0.13]} />
        </mesh>
      </group>

      {/* 左手彎起、捧著發亮的手機 */}
      <group position={[-0.3, 0.42, 0.06]} rotation={[0.9, 0, -0.28]}>
        <mesh position={[0, -0.1, 0]} material={materials.haori} castShadow>
          <boxGeometry args={[0.15, 0.3, 0.15]} />
        </mesh>
        <mesh position={[0.03, -0.03, 0.3]} material={materials.skin} castShadow>
          <boxGeometry args={[0.12, 0.12, 0.12]} />
        </mesh>
      </group>
      <group position={[-0.1, 0.36, 0.44]} rotation={[-0.55, 0.12, 0]}>
        <mesh material={materials.phone} castShadow>
          <boxGeometry args={[0.15, 0.24, 0.02]} />
        </mesh>
        <mesh position={[0, 0, 0.013]}>
          <planeGeometry args={[0.125, 0.205]} />
          <meshBasicMaterial map={screenTexture} toneMapped={false} />
        </mesh>
      </group>

      {/* 頭部：從前傾軀幹微微抬起看向手機 */}
      <group ref={head} position={[0, 0.63, -0.01]} rotation={[-0.28, 0, 0]}>
        <mesh material={materials.skin} castShadow>
          <sphereGeometry args={[0.235, 24, 20]} />
        </mesh>
        {/* 銀白頭髮的上半球與後腦勺髮髻 */}
        <mesh position={[0, 0.03, -0.02]} rotation={[-0.18, 0, 0]} material={materials.hair} castShadow>
          <sphereGeometry args={[0.247, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.44]} />
        </mesh>
        <mesh position={[0, 0.1, -0.235]} material={materials.hair} castShadow>
          <sphereGeometry args={[0.1, 16, 14]} />
        </mesh>
        <mesh position={[0, 0.02, -0.2]} material={materials.hair}>
          <torusGeometry args={[0.045, 0.018, 8, 14]} />
        </mesh>
        {/* 動態 Canvas 臉部貼圖 */}
        <mesh position={[0, 0.005, 0.238]}>
          <planeGeometry args={[0.34, 0.34]} />
          <meshStandardMaterial map={faceTexture} transparent depthWrite={false} roughness={0.92} />
        </mesh>
      </group>
    </group>

    {/* 細木拐杖：從右手延伸到地面 */}
    <group position={[0.34, 0.5, 0.18]} rotation={[0.05, 0, -0.05]}>
      <mesh material={materials.wood} castShadow>
        <cylinderGeometry args={[0.021, 0.026, 1.02, 8]} />
      </mesh>
      <mesh position={[0, 0.51, 0]} material={materials.wood} castShadow>
        <sphereGeometry args={[0.038, 10, 8]} />
      </mesh>
    </group>
  </group>;
}
