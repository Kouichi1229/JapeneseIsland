'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance, CharacterHeadwear, CharacterPet, CharacterPose } from '../../types';
import { useAvatarTexture } from '../../hooks/useAvatarTexture';
import { AVATAR_PLANE_HEIGHT, AVATAR_PLANE_WIDTH } from '../../utils/avatarSpriteComposer';

const BLUSH = '#FF8FA3';
const EYE = '#2B1E1A';
// 444x700 圖層中的頭部中心約在 y=220；換算到立牌世界座標後，頭飾以 3D 形式掛在頭頂。
const HEADWEAR_CENTER_Y = AVATAR_PLANE_HEIGHT * (1 - 220 / 700);
const HEADWEAR_SCALE = 0.5;
const CONTACT_SHADOW_SIZE = 1.05;

function createContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(24, 32, 22, 0.55)');
  gradient.addColorStop(0.55, 'rgba(24, 32, 22, 0.3)');
  gradient.addColorStop(1, 'rgba(24, 32, 22, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function SpriteBillboard({ appearance }: { appearance: CharacterAppearance }) {
  const billboard = useRef<THREE.Group>(null);
  const worldPosition = useRef(new THREE.Vector3());
  const cameraFlat = useRef(new THREE.Vector3());
  const targetQuaternion = useRef(new THREE.Quaternion());
  const parentQuaternion = useRef(new THREE.Quaternion());
  const lookMatrix = useRef(new THREE.Matrix4());
  const up = useRef(new THREE.Vector3(0, 1, 0));
  const texture = useAvatarTexture(appearance);

  useFrame(({ camera }, delta) => {
    if (!billboard.current) return;
    billboard.current.getWorldPosition(worldPosition.current);
    cameraFlat.current.set(camera.position.x, worldPosition.current.y, camera.position.z);
    // 以世界座標算出「+Z 朝向相機」的四元數，再扣掉父層旋轉，才能真正抵銷轉盤／移動方向。
    lookMatrix.current.lookAt(cameraFlat.current, worldPosition.current, up.current);
    targetQuaternion.current.setFromRotationMatrix(lookMatrix.current);
    if (billboard.current.parent) {
      billboard.current.parent.getWorldQuaternion(parentQuaternion.current);
      targetQuaternion.current.premultiply(parentQuaternion.current.invert());
    }
    billboard.current.quaternion.slerp(targetQuaternion.current, 1 - Math.exp(-10 * delta));
  });

  return <group ref={billboard}>
    {texture && <mesh position={[0, AVATAR_PLANE_HEIGHT / 2, 0]}>
      <planeGeometry args={[AVATAR_PLANE_WIDTH, AVATAR_PLANE_HEIGHT]} />
      <meshBasicMaterial map={texture} transparent alphaTest={0.1} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>}
    {texture && <group position={[0, HEADWEAR_CENTER_Y, 0.06]} scale={HEADWEAR_SCALE}>
      {/* 舊頭飾模型以頭部中心 y=1.0 為基準，扣掉後才能對齊 2.5D 立牌的頭頂。 */}
      <group position={[0, -1, 0]}>
        <Headwear kind={appearance.headwear} />
      </group>
    </group>}
  </group>;
}

function Headwear({ kind }: { kind: CharacterHeadwear }) {
  switch (kind) {
    case 'none':
      return null;
    case 'straw-hat':
      return <group position={[0, 1.3, 0]}>
        <mesh><cylinderGeometry args={[0.46, 0.4, 0.035, 14]} /><meshStandardMaterial color="#d9a04f" roughness={0.92} flatShading /></mesh>
        <mesh position={[0, 0.09, 0]}><coneGeometry args={[0.24, 0.2, 12]} /><meshStandardMaterial color="#e5b267" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.03, 0]}><torusGeometry args={[0.26, 0.025, 5, 16]} /><meshStandardMaterial color="#b5473c" roughness={0.7} /></mesh>
      </group>;
    case 'headband':
      return <group position={[0, 1.13, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.35, 0.032, 5, 20]} /><meshStandardMaterial color="#c34a3e" roughness={0.72} /></mesh>
        <mesh position={[-0.3, 0.02, -0.16]} rotation={[0, 0.5, 0.6]}><boxGeometry args={[0.16, 0.05, 0.02]} /><meshStandardMaterial color="#c34a3e" roughness={0.72} /></mesh>
      </group>;
    case 'fox-mask':
    case 'fushimi-fox-mask':
      return <group position={[0.3, 1.12, 0.1]} rotation={[0, 0.75, -0.15]}>
        <mesh scale={[1, 1.15, 0.45]}><sphereGeometry args={[0.19, 10, 8]} /><meshStandardMaterial color="#f7f1e6" roughness={0.86} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.1, 0.17, 0]} rotation={[0, 0, side * -0.28]}>
          <coneGeometry args={[0.055, 0.16, 4]} /><meshStandardMaterial color="#c8453a" roughness={0.7} flatShading />
        </mesh>)}
        {[-1, 1].map((side) => <mesh key={`eye-${side}`} position={[side * 0.07, 0.03, 0.08]} scale={[1, 0.6, 0.4]}>
          <sphereGeometry args={[0.032, 8, 6]} /><meshStandardMaterial color={kind === 'fushimi-fox-mask' ? '#b63c34' : '#2c2731'} />
        </mesh>)}
        <mesh position={[0, -0.1, 0.07]} scale={[1.4, 0.35, 0.4]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#c8453a" /></mesh>
      </group>;
    case 'sakura-pin':
      return <group position={[0.27, 1.2, 0.1]} rotation={[0.2, 0, 0.2]}>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * Math.PI * 0.4) * 0.075, Math.sin(i * Math.PI * 0.4) * 0.075, 0]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.065, 7, 6]} /><meshStandardMaterial color="#f4a6bd" roughness={0.7} flatShading />
        </mesh>)}
        <mesh><sphereGeometry args={[0.04, 6, 5]} /><meshStandardMaterial color="#f6d76b" /></mesh>
      </group>;
    case 'samurai-topknot':
      return <group position={[0, 1.33, -0.08]}>
        <mesh scale={[1, 0.8, 1]}><sphereGeometry args={[0.15, 8, 7]} /><meshStandardMaterial color="#26232e" roughness={0.8} flatShading /></mesh>
        <mesh position={[0, 0.13, 0]} rotation={[0.2, 0, 0]}><cylinderGeometry args={[0.05, 0.085, 0.2, 5]} /><meshStandardMaterial color="#221f28" roughness={0.8} /></mesh>
      </group>;
    case 'gold-kabuto':
      return <group position={[0, 1.2, 0]}>
        <mesh scale={[1, 0.85, 1]}><sphereGeometry args={[0.4, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#e6b32e" metalness={0.62} roughness={0.3} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.36, -0.02, 0]} rotation={[0, 0, side * 0.5]}><boxGeometry args={[0.22, 0.28, 0.05]} /><meshStandardMaterial color="#c99a24" metalness={0.55} roughness={0.34} flatShading /></mesh>)}
        <mesh position={[0, 0.15, 0.26]}><coneGeometry args={[0.06, 0.3, 4]} /><meshStandardMaterial color="#f6d35a" metalness={0.7} roughness={0.24} /></mesh>
        {[-1, 1].map((side) => <mesh key={`horn-${side}`} position={[side * 0.13, 0.2, 0.22]} rotation={[0, 0, side * 0.5]}><boxGeometry args={[0.3, 0.05, 0.03]} /><meshStandardMaterial color="#f8dd6d" metalness={0.7} roughness={0.22} /></mesh>)}
      </group>;
    case 'ninja-hood':
      return <group>
        <mesh position={[0, 0.99, 0]} scale={[1.02, 1.02, 1.02]}><sphereGeometry args={[0.375, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color="#20242f" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 1.04, 0.3]}><boxGeometry args={[0.5, 0.1, 0.06]} /><meshStandardMaterial color="#151922" roughness={0.9} /></mesh>
        <mesh position={[0, 0.845, 0.29]}><boxGeometry args={[0.42, 0.14, 0.07]} /><meshStandardMaterial color="#151922" roughness={0.9} /></mesh>
      </group>;
    case 'fuji-crown':
      return <group position={[0, 1.32, 0]}>
        <mesh><cylinderGeometry args={[0.22, 0.19, 0.13, 8]} /><meshStandardMaterial color="#3f7fbe" metalness={0.4} roughness={0.36} flatShading /></mesh>
        <mesh position={[0, 0.1, 0]}><coneGeometry args={[0.16, 0.16, 8]} /><meshStandardMaterial color="#fbfdff" roughness={0.5} flatShading /></mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.23, 0.02, 5, 18]} /><meshStandardMaterial color="#f6d05a" emissive="#e8b93a" emissiveIntensity={0.6} metalness={0.5} /></mesh>
      </group>;
    case 'momiji-hairpin':
      return <group position={[0.3, 1.18, 0.1]} rotation={[0.1, 0.2, 0.25]}>
        {[0, 1, 2].map((i) => <mesh key={i} position={[i * 0.07 - 0.06, i * 0.04, 0]} rotation={[0, 0, i * 0.7]} scale={[1, 1, 0.3]}>
          <dodecahedronGeometry args={[0.09, 0]} /><meshStandardMaterial color={i === 1 ? '#e2582f' : '#ef8a3c'} roughness={0.7} flatShading />
        </mesh>)}
        <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.012, 0.012, 0.14, 4]} /><meshStandardMaterial color="#8a5a3b" /></mesh>
      </group>;
    case 'shirasagi-kabuto':
      return <group position={[0, 1.2, 0]}>
        <mesh scale={[1, 0.9, 1]}><sphereGeometry args={[0.4, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshStandardMaterial color="#fbf8f1" roughness={0.6} metalness={0.12} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.37, -0.04, 0]} rotation={[0, 0, side * 0.55]}><boxGeometry args={[0.2, 0.3, 0.05]} /><meshStandardMaterial color="#f3efe4" roughness={0.62} flatShading /></mesh>)}
        <mesh position={[0, 0.14, 0.27]}><coneGeometry args={[0.075, 0.3, 4]} /><meshStandardMaterial color="#e8c04c" metalness={0.68} roughness={0.26} /></mesh>
        <mesh position={[0, 0.2, 0.22]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.4]}><torusGeometry args={[0.12, 0.025, 5, 14, Math.PI]} /><meshStandardMaterial color="#f2cf62" metalness={0.7} roughness={0.24} /></mesh>
      </group>;
    case 'lavender-wreath':
      return <group position={[0, 1.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh><torusGeometry args={[0.34, 0.045, 5, 18]} /><meshStandardMaterial color="#7f9b5c" roughness={0.85} flatShading /></mesh>
        {Array.from({ length: 9 }, (_, i) => {
          const angle = (i / 9) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(angle) * 0.34, Math.sin(angle) * 0.34, 0.02]} scale={[1, 1, 0.7]}>
            <icosahedronGeometry args={[0.062, 0]} /><meshStandardMaterial color={i % 2 ? '#b9a0e0' : '#a48ad6'} roughness={0.7} flatShading />
          </mesh>;
        })}
      </group>;
    case 'deer-antler':
      return <group position={[0, 1.26, 0]}>
        {[-1, 1].map((side) => <group key={side} position={[side * 0.2, 0, -0.02]}>
          <mesh position={[0, 0.06, 0]} rotation={[0, 0, side * -0.25]}><cylinderGeometry args={[0.026, 0.038, 0.2, 5]} /><meshStandardMaterial color="#8a5f3c" roughness={0.9} flatShading /></mesh>
          <mesh position={[side * 0.06, 0.2, 0]} rotation={[0, 0, side * -0.5]}><cylinderGeometry args={[0.018, 0.028, 0.16, 5]} /><meshStandardMaterial color="#96683f" roughness={0.9} flatShading /></mesh>
          <mesh position={[side * 0.11, 0.27, 0]} rotation={[0, 0, side * -0.75]}><cylinderGeometry args={[0.014, 0.022, 0.13, 5]} /><meshStandardMaterial color="#a3744a" roughness={0.9} flatShading /></mesh>
          <mesh position={[side * 0.1, 0.06, 0.02]} rotation={[0, 0, side * 0.4]} scale={[0.7, 1, 0.45]}><sphereGeometry args={[0.075, 7, 6]} /><meshStandardMaterial color="#c99a6d" roughness={0.9} flatShading /></mesh>
        </group>)}
      </group>;
    case 'edo-tenugui':
      return <group position={[0, 1.15, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.35, 0.05, 5, 18]} /><meshStandardMaterial color="#3f6fa8" roughness={0.85} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.02, 0.34]} rotation={[0, 0, i * 0.3 - 0.3]}><boxGeometry args={[0.05, 0.02, 0.01]} /><meshStandardMaterial color="#f4f7fb" roughness={0.8} /></mesh>)}
        <mesh position={[-0.33, 0.02, -0.18]} rotation={[0.2, 0.4, 0.5]}><boxGeometry args={[0.14, 0.07, 0.03]} /><meshStandardMaterial color="#3f6fa8" roughness={0.85} /></mesh>
      </group>;
    case 'silver-goggles':
      return <group position={[0, 1.12, 0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.34, 0.028, 5, 18]} /><meshStandardMaterial color="#9aa8b4" metalness={0.7} roughness={0.3} /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.14, 0, 0.13]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.75, 1]}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 10]} /><meshStandardMaterial color="#cfe6f5" metalness={0.85} roughness={0.16} emissive="#7fd4ef" emissiveIntensity={0.28} />
        </mesh>)}
        <mesh position={[0, 0, 0.16]}><boxGeometry args={[0.08, 0.03, 0.03]} /><meshStandardMaterial color="#8b98a3" metalness={0.7} /></mesh>
      </group>;
    case 'snow-beanie':
      return <group position={[0, 1.24, 0]}>
        <mesh scale={[1, 0.95, 1]}><sphereGeometry args={[0.4, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#e9eef5" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.055, 5, 18]} /><meshStandardMaterial color="#cfd9e6" roughness={0.95} /></mesh>
        <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.075, 8, 7]} /><meshStandardMaterial color="#f7fbff" roughness={0.95} /></mesh>
        <mesh position={[0, -0.02, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.6, 1]}><cylinderGeometry args={[0.13, 0.13, 0.04, 10]} /><meshStandardMaterial color="#f2b64c" metalness={0.35} roughness={0.28} emissive="#e09a2a" emissiveIntensity={0.2} /></mesh>
      </group>;
    case 'bamboo-hat':
      return <group position={[0, 1.28, 0]}>
        <mesh><coneGeometry args={[0.52, 0.24, 14]} /><meshStandardMaterial color="#6f9a4e" roughness={0.86} flatShading /></mesh>
        <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.4, 0.02, 4, 18]} /><meshStandardMaterial color="#527a39" roughness={0.9} /></mesh>
        <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.06, 0.1, 0.08, 6]} /><meshStandardMaterial color="#4f7236" roughness={0.9} /></mesh>
      </group>;
    case 'eboshi':
      return <group position={[0, 1.28, -0.02]} rotation={[-0.16, 0, 0]}>
        <mesh position={[0, 0.16, 0]} rotation={[0.1, 0, 0]}><coneGeometry args={[0.24, 0.42, 8]} /><meshStandardMaterial color="#1d1c24" roughness={0.62} flatShading /></mesh>
        <mesh position={[0, 0.03, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.3, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.6]} /><meshStandardMaterial color="#23222b" roughness={0.62} flatShading /></mesh>
      </group>;
    case 'fuji-goraiko-crown':
      return <group position={[0, 1.3, 0]}>
        <mesh><cylinderGeometry args={[0.25, 0.22, 0.08, 10]} /><meshStandardMaterial color="#c9a54a" metalness={0.72} roughness={0.24} /></mesh>
        <mesh position={[0, 0.12, 0]}><coneGeometry args={[0.19, 0.24, 9]} /><meshStandardMaterial color="#4a7fb5" roughness={0.5} metalness={0.3} flatShading /></mesh>
        <mesh position={[0, 0.22, 0]}><coneGeometry args={[0.11, 0.11, 9]} /><meshStandardMaterial color="#fbfdff" roughness={0.5} flatShading /></mesh>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.022, 5, 20]} /><meshStandardMaterial color="#ffd75e" emissive="#f3b93a" emissiveIntensity={1.1} metalness={0.55} roughness={0.24} /></mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const angle = (i / 6) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(angle) * 0.24, 0.09, Math.sin(angle) * 0.24]}><sphereGeometry args={[0.03, 6, 5]} /><meshStandardMaterial color="#ffe38a" emissive="#f7c948" emissiveIntensity={0.8} /></mesh>;
        })}
      </group>;
    case 'sakura-wagashi':
      return <group position={[-0.27, 1.2, 0.1]} rotation={[0.2, 0, -0.2]}>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * Math.PI * 0.4) * 0.08, Math.sin(i * Math.PI * 0.4) * 0.08, 0]} scale={[1, 0.7, 0.55]}>
          <sphereGeometry args={[0.07, 7, 6]} /><meshStandardMaterial color="#f7c3d2" roughness={0.62} flatShading />
        </mesh>)}
        <mesh><sphereGeometry args={[0.042, 6, 5]} /><meshStandardMaterial color="#f3dd8e" roughness={0.6} /></mesh>
        <mesh position={[0.08, -0.09, -0.01]} rotation={[0, 0, -0.6]}><boxGeometry args={[0.09, 0.03, 0.012]} /><meshStandardMaterial color="#8aa86a" roughness={0.8} /></mesh>
      </group>;
    default:
      return null;
  }
}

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

export interface CharacterModelProps {
  appearance: CharacterAppearance;
  moving?: boolean;
  celebrate?: number;
  stateRef?: React.MutableRefObject<{ moving: boolean }>;
  /** 觀光 NPC 打招呼：加快左右搖擺 */
  wave?: boolean;
  /** 拍照模式姿勢：比耶、舉雙手、坐在河堤 */
  pose?: CharacterPose;
  showPet?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: number;
}

export default function CharacterModel({
  appearance,
  moving = false,
  celebrate = 0,
  stateRef,
  wave = false,
  pose = 'none',
  showPet = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = 0,
}: CharacterModelProps) {
  const bounce = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const celebrateStart = useRef(-10);
  const celebrateSeen = useRef(celebrate);
  const walkAmount = useRef(0);
  const shadowTexture = useMemo(() => createContactShadowTexture(), []);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (celebrate !== celebrateSeen.current) {
      celebrateSeen.current = celebrate;
      celebrateStart.current = t;
    }
    const elapsed = t - celebrateStart.current;
    const celebrating = elapsed >= 0 && elapsed < 0.95;
    const isMoving = stateRef?.current.moving ?? moving;
    const walkTarget = isMoving && !celebrating && pose === 'none' ? 1 : 0;
    walkAmount.current = THREE.MathUtils.damp(walkAmount.current, walkTarget, 9, delta);
    const walk = walkAmount.current;
    if (!bounce.current) return;

    // 紙片瑪利歐風 Q 彈小跳步：外層 group 只做位移、搖擺與呼吸縮放，立牌本身始終面向鏡頭。
    const phase = t * 11;
    const hop = celebrating ? Math.sin((elapsed / 0.95) * Math.PI) * 0.3 : 0;
    const step = Math.abs(Math.sin(phase)) * 0.08 * walk;
    const breath = Math.sin(t * 1.8) * 0.012 * (1 - walk);
    const targetY = (pose === 'sit' ? -0.17 : 0) + hop + step + breath;
    const targetSway = pose === 'cheer'
      ? Math.sin(t * 4) * 0.05
      : wave
        ? Math.sin(t * 6) * 0.06
        : Math.sin(phase) * 0.06 * walk;
    const targetTilt = 0.035 * walk;

    const settle = 1 - Math.exp(-delta * 14);
    bounce.current.position.y = THREE.MathUtils.lerp(bounce.current.position.y, targetY, settle);
    bounce.current.rotation.x = THREE.MathUtils.lerp(bounce.current.rotation.x, targetTilt, settle);
    bounce.current.rotation.z = THREE.MathUtils.lerp(bounce.current.rotation.z, targetSway, settle);
    const breathScale = 1 + breath;
    bounce.current.scale.y = THREE.MathUtils.lerp(bounce.current.scale.y, breathScale, settle);
    bounce.current.scale.x = THREE.MathUtils.lerp(bounce.current.scale.x, 1 - breath * 0.35, settle);

    if (shadow.current) {
      const shadowScale = 1 + Math.abs(Math.sin(phase)) * 0.06 * walk;
      shadow.current.scale.set(shadowScale, shadowScale * 0.62, 1);
    }
  });

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <group ref={bounce}>
      <SpriteBillboard appearance={appearance} />
    </group>
    {shadowTexture && <mesh ref={shadow} position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[CONTACT_SHADOW_SIZE, CONTACT_SHADOW_SIZE]} />
      <meshBasicMaterial map={shadowTexture} transparent opacity={0.7} depthWrite={false} toneMapped={false} />
    </mesh>}
    {showPet && appearance.pet !== 'none' && <PetCompanion pet={appearance.pet} />}
  </group>;
}
