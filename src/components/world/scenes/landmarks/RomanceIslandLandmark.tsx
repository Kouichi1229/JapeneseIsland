'use client';

import * as THREE from 'three';
import { LOVE_LANDMARK_PLAN } from '../../../../features/world/engine/islandLandmarkPlan';
import HeartGarden from './romance/HeartGarden';
import SakuraGrove from './romance/SakuraGrove';
import SeasideCathedral from './romance/SeasideCathedral';

const { baseRadius, lawnRadius, surfaceY } = LOVE_LANDMARK_PLAN;

/**
 * 世界地圖上的戀愛心動島：粉綠草地與暖白石板庭園鋪滿整座八角島基，
 * 純白海誓鐘樓教堂坐鎮中後部，中庭心形玫瑰噴泉與三座花拱門延伸至碼頭，
 * 兩側 12 棵大型粉櫻與庭園燈籠填滿左右，量體對齊知識之島（太宰府）。
 */
export default function RomanceIslandLandmark({ hovered = false }: { hovered?: boolean }) {
  const glow = hovered ? 2.4 : 1.15;
  return <group>
    {/* 島基：粉綠草地、暖白沙灘外圈與八角岩盤 */}
    <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[baseRadius * 0.97, baseRadius * 1.04, 0.66, 8]} />
      <meshStandardMaterial color="#e8cfae" roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, 0.44, 0]} receiveShadow>
      <cylinderGeometry args={[baseRadius, baseRadius, 0.2, 8]} />
      <meshStandardMaterial color="#fff3e2" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 0.47, 0]} receiveShadow>
      <cylinderGeometry args={[lawnRadius, lawnRadius, 0.18, 8]} />
      <meshStandardMaterial color="#d9e8bf" roughness={0.92} flatShading />
    </mesh>
    {/* 草地外緣的暖白石板收邊 */}
    <mesh position={[0, surfaceY + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <ringGeometry args={[lawnRadius - 0.5, lawnRadius - 0.16, 8]} />
      <meshStandardMaterial color="#fff4e4" roughness={0.9} side={THREE.DoubleSide} />
    </mesh>

    <SeasideCathedral glow={glow} />
    <HeartGarden />
    <SakuraGrove />
  </group>;
}
