'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GlowOrb } from '../worldDecor';

/** 雙層島基：暖白沙灘外圈與粉櫻草地內圈。 */
const SAND_RADIUS = 5.2;
const GRASS_RADIUS = 4.4;
const GRASS_TOP = 0.78;

/** 海誓鐘樓教堂的主殿與鐘樓尺寸（寬 × 高 × 深）。 */
const MAIN_HALL = { width: 3.2, height: 2.6, depth: 2.4 };
const BELL_TOWER = { width: 1.2, height: 4.6, depth: 1.2 };

/** 7 棵球冠粉櫻樹：沿草地外緣環繞，避開教堂、鐘樓與入口花拱門。 */
const SAKURA_TREES: Array<{ x: number; z: number; scale: number }> = [
  { x: -3.85, z: 0.65, scale: 1.05 },
  { x: 3.85, z: 0.65, scale: 1.05 },
  { x: -3.6, z: -2.45, scale: 0.92 },
  { x: 3.6, z: -2.45, scale: 0.92 },
  { x: -2.85, z: 3.05, scale: 0.82 },
  { x: 2.85, z: 3.05, scale: 0.82 },
  { x: 0, z: -3.75, scale: 0.88 },
];

/** 教堂山牆三角面（單位：z 向 2.4、高 1.05）。 */
const GABLE_SHAPE = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(-1.2, 0);
  shape.lineTo(1.2, 0);
  shape.lineTo(0, 1.05);
  shape.closePath();
  return shape;
})();

/** 球冠粉櫻樹：木質樹幹加上兩層球體樹冠。 */
function SakuraBallTree({ x, z, scale }: { x: number; z: number; scale: number }) {
  return <group position={[x, GRASS_TOP, z]} scale={scale}>
    <mesh position={[0, 0.55, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.2, 1.1, 6]} />
      <meshStandardMaterial color="#8a5a44" roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 1.55, 0]} castShadow>
      <sphereGeometry args={[0.88, 16, 12]} />
      <meshStandardMaterial color="#f6b4cb" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0.44, 1.96, 0.18]} castShadow>
      <sphereGeometry args={[0.54, 14, 10]} />
      <meshStandardMaterial color="#ffcede" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[-0.5, 1.82, -0.2]} castShadow>
      <sphereGeometry args={[0.46, 14, 10]} />
      <meshStandardMaterial color="#f8abc6" roughness={0.86} flatShading />
    </mesh>
  </group>;
}

/** 粉色花拱門：半圓花環加上兩側立柱與點綴的小花。 */
function FlowerArch({ glow }: { glow: number }) {
  const flowers = useMemo(() => Array.from({ length: 9 }, (_, index) => {
    const angle = (index / 8) * Math.PI;
    return { x: Math.cos(angle) * 1.15, y: 1.2 + Math.sin(angle) * 1.15, tone: index % 3 };
  }), []);
  return <group position={[0, GRASS_TOP, 2.95]}>
    {[-1.15, 1.15].map((x) => <mesh key={`arch-post-${x}`} position={[x, 0.6, 0]} castShadow>
      <boxGeometry args={[0.16, 1.2, 0.16]} />
      <meshStandardMaterial color="#f6a8c4" roughness={0.78} />
    </mesh>)}
    <mesh position={[0, 1.2, 0]} castShadow>
      <torusGeometry args={[1.15, 0.11, 8, 28, Math.PI]} />
      <meshStandardMaterial color="#f5a8c6" emissive="#ff9ec4" emissiveIntensity={glow * 0.35} roughness={0.72} />
    </mesh>
    {flowers.map((flower, index) => <mesh key={`arch-flower-${index}`} position={[flower.x, flower.y, 0]}>
      <dodecahedronGeometry args={[flower.tone === 1 ? 0.13 : 0.1, 0]} />
      <meshStandardMaterial color={flower.tone === 0 ? '#fff2f7' : flower.tone === 1 ? '#f48fb4' : '#ffc4d8'} flatShading />
    </mesh>)}
  </group>;
}

/**
 * 世界地圖上的戀愛心動島：暖白沙灘與粉櫻草地雙層島基，
 * 中央為佔滿島面的純白海誓鐘樓教堂，入口立粉色花拱門，四周環繞 7 棵球冠粉櫻樹。
 */
export default function RomanceIslandLandmark({ hovered = false }: { hovered?: boolean }) {
  const bell = useRef<THREE.Group>(null);
  const glow = hovered ? 2.4 : 1.15;
  useFrame(({ clock }) => {
    if (bell.current) bell.current.rotation.z = Math.sin(clock.elapsedTime * 1.4) * 0.22;
  });

  return <group>
    {/* 暖白沙灘島基 */}
    <mesh position={[0, 0.25, 0]} receiveShadow>
      <cylinderGeometry args={[SAND_RADIUS, SAND_RADIUS * 0.93, 0.62, 48]} />
      <meshStandardMaterial color="#fdf2e0" roughness={0.96} />
    </mesh>
    <mesh position={[0, 0.53, 0]} receiveShadow>
      <cylinderGeometry args={[SAND_RADIUS, SAND_RADIUS, 0.07, 48]} />
      <meshStandardMaterial color="#fff8ec" roughness={0.9} />
    </mesh>
    {/* 粉櫻草地第二層 */}
    <mesh position={[0, 0.65, 0]} receiveShadow>
      <cylinderGeometry args={[GRASS_RADIUS, GRASS_RADIUS, 0.26, 48]} />
      <meshStandardMaterial color="#f7c3d4" roughness={0.9} />
    </mesh>

    {/* 純白海誓鐘樓教堂 */}
    <group position={[0, GRASS_TOP, -0.45]}>
      <mesh position={[0, 0.07, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.7, 0.14, 2.9]} />
        <meshStandardMaterial color="#f4e8d8" roughness={0.9} flatShading />
      </mesh>
      {/* 主殿 */}
      <mesh position={[0, 0.14 + MAIN_HALL.height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[MAIN_HALL.width, MAIN_HALL.height, MAIN_HALL.depth]} />
        <meshStandardMaterial color="#fffdf9" roughness={0.72} />
      </mesh>
      {/* 粉紅斜屋頂（雙坡） */}
      {[0.56, -0.56].map((z) => <mesh key={`roof-${z}`} position={[0, 3.3, z]} rotation={[z > 0 ? 0.62 : -0.62, 0, 0]} castShadow>
        <boxGeometry args={[3.55, 0.16, 1.8]} />
        <meshStandardMaterial color="#f4aec6" roughness={0.68} flatShading />
      </mesh>)}
      <mesh position={[0, 3.82, 0]} castShadow>
        <boxGeometry args={[3.62, 0.12, 0.2]} />
        <meshStandardMaterial color="#e890ad" roughness={0.7} />
      </mesh>
      {[-1.6, 1.6].map((x) => <mesh key={`gable-${x}`} position={[x, 2.74, 0]} rotation={[0, Math.PI / 2, 0]}>
        <shapeGeometry args={[GABLE_SHAPE]} />
        <meshStandardMaterial color="#fffdf9" side={THREE.DoubleSide} roughness={0.72} />
      </mesh>)}
      {/* 入口拱門、玫瑰窗與側窗 */}
      <mesh position={[0, 0.9, 1.21]} castShadow>
        <boxGeometry args={[0.86, 1.52, 0.08]} />
        <meshStandardMaterial color="#f6e3ea" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.64, 1.21]}>
        <circleGeometry args={[0.43, 18, 0, Math.PI]} />
        <meshStandardMaterial color="#f6e3ea" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.86, 1.26]}>
        <boxGeometry args={[0.52, 1.22, 0.04]} />
        <meshStandardMaterial color="#ffd9e8" emissive="#ff9ec4" emissiveIntensity={glow} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.22, 1.22]}>
        <circleGeometry args={[0.33, 20]} />
        <meshStandardMaterial color="#ffe4ef" emissive="#ff86b8" emissiveIntensity={glow * 0.9} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.22, 1.23]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.34, 0.045, 5, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
      {[-1.08, 1.08].map((x) => <mesh key={`side-window-${x}`} position={[x, 1.72, 1.22]}>
        <boxGeometry args={[0.32, 0.68, 0.04]} />
        <meshStandardMaterial color="#ffeaf2" emissive="#ffb0cf" emissiveIntensity={glow * 0.8} toneMapped={false} />
      </mesh>)}

      {/* 純白鐘樓 */}
      <group position={[-2.05, 0, 0.42]}>
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.4, 0.2, 1.4]} />
          <meshStandardMaterial color="#f1e5d4" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 0.2 + BELL_TOWER.height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[BELL_TOWER.width, BELL_TOWER.height, BELL_TOWER.depth]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} metalness={0.04} />
        </mesh>
        {[2.6, 3.95].map((y) => <mesh key={`tower-trim-${y}`} position={[0, y, 0]}>
          <boxGeometry args={[1.34, 0.12, 1.34]} />
          <meshStandardMaterial color="#f7d7e2" roughness={0.62} />
        </mesh>)}
        <mesh position={[0, 3.55, 0.61]}>
          <boxGeometry args={[0.64, 0.98, 0.06]} />
          <meshStandardMaterial color="#6b4f5c" emissive="#ffcf9c" emissiveIntensity={glow * 0.5} roughness={0.85} />
        </mesh>
        <group ref={bell} position={[0, 4.08, 0.36]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <sphereGeometry args={[0.3, 16, 12]} />
            <meshStandardMaterial color="#f7d774" emissive="#ffc24f" emissiveIntensity={glow + 0.4} metalness={0.6} roughness={0.24} />
          </mesh>
          <mesh position={[0, -0.56, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.12, 8]} />
            <meshStandardMaterial color="#e8b84a" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
        <mesh position={[0, 5.22, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.95, 0.85, 4]} />
          <meshStandardMaterial color="#f4aec6" roughness={0.66} flatShading />
        </mesh>
        <mesh position={[0, 5.68, 0]}>
          <sphereGeometry args={[0.12, 12, 10]} />
          <meshStandardMaterial color="#ffe9a8" emissive="#ffc75a" emissiveIntensity={glow} metalness={0.5} roughness={0.26} />
        </mesh>
      </group>
      <GlowOrb position={[0, 2.3, 1.4]} color="#ffb6ce" size={0.3} />
    </group>

    <FlowerArch glow={glow} />
    {SAKURA_TREES.map((tree, index) => <SakuraBallTree key={`sakura-${index}`} x={tree.x} z={tree.z} scale={tree.scale} />)}
  </group>;
}
