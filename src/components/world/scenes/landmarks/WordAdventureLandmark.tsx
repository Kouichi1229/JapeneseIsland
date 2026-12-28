'use client';

import { WORD_ADVENTURE_LANDMARK_PLAN } from '../../../../features/world/engine/islandLandmarkPlan';
import KotodamaKeep from './wordAdventure/KotodamaKeep';
import RunePillarRing from './wordAdventure/RunePillarRing';

const { baseRadius, bailey, surfaceY } = WORD_ADVENTURE_LANDMARK_PLAN;

/** 八角青石城垣：八段低矮石牆沿島基外緣圍出天守閣的城域。 */
const WALL_SEGMENTS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * Math.PI * 2 + Math.PI / 8;
  return { x: Math.cos(angle) * 9.6, z: Math.sin(angle) * 9.6, yaw: -angle };
});

/**
 * 世界地圖上的單字冒險島：八角青石靈脈岩盤鋪滿整座島基，
 * 青石城垣環抱三層言靈天守閣，朱紅鳥居與石階自碼頭入口迎賓，
 * 六根青藍靈石柱與旋轉法陣環繞全島，量體對齊知識之島（太宰府）。
 */
export default function WordAdventureLandmark({ hovered = false }: { hovered?: boolean }) {
  const glow = hovered ? 2.4 : 1.2;
  return <group>
    {/* 八角青石靈脈岩盤 */}
    <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[baseRadius * 0.97, baseRadius * 1.04, 0.66, 8]} />
      <meshStandardMaterial color="#4b7d85" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0, 0.41, 0]} receiveShadow>
      <cylinderGeometry args={[baseRadius, baseRadius, 0.1, 8]} />
      <meshStandardMaterial color="#7fd3d6" roughness={0.52} flatShading />
    </mesh>
    {/* 苔綠草地外圈 */}
    <mesh position={[0, 0.42, 0]} receiveShadow>
      <cylinderGeometry args={[11, 11, 0.16, 8]} />
      <meshStandardMaterial color="#7aa460" roughness={0.92} flatShading />
    </mesh>
    {/* 青石城垣基座：整座島面的高台 */}
    <mesh position={[0, 0.46, bailey.z]} receiveShadow>
      <cylinderGeometry args={[bailey.radius, bailey.radius, 0.2, 8]} />
      <meshStandardMaterial color="#8f9a86" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, surfaceY + 0.01, bailey.z]} receiveShadow>
      <cylinderGeometry args={[bailey.radius - 0.35, bailey.radius - 0.35, 0.06, 8]} />
      <meshStandardMaterial color="#6f9f5c" roughness={0.94} flatShading />
    </mesh>
    {/* 八段城垣石牆與牆頂青苔 */}
    {WALL_SEGMENTS.map((wall, index) => <group key={`wall-${index}`} position={[wall.x, surfaceY, wall.z]} rotation={[0, wall.yaw, 0]}>
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.64, 0.62]} />
        <meshStandardMaterial color="#7f8b78" roughness={0.94} flatShading />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[3.66, 0.1, 0.7]} />
        <meshStandardMaterial color="#6f9f5c" roughness={0.94} flatShading />
      </mesh>
    </group>)}

    <RunePillarRing glow={glow} />
    <KotodamaKeep glow={glow} />
  </group>;
}
