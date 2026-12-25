'use client';

import * as THREE from 'three';
import { sampleOkinawaRoute } from '../../../data/okinawaRoute';
import { SENAGA_TERRACE, SENAGA_TERRACE_BACK_Z } from '../../../features/okinawa/engine/okinawaWalkSurface';

const PATH_SAMPLES = sampleOkinawaRoute(0.52);
/** 海堤護欄所在的半徑，比可走邊界（10.8m）略往內收。 */
const COAST_RADIUS = 10.7;
const COAST_POSTS = 44;

const wrapAngle = (angle: number) => (angle < 0 ? angle + Math.PI * 2 : angle);
/** 瀨長島露台佔用的方位角區間；護欄在這裡留出缺口，避免與平台互相穿插。 */
const TERRACE_ARC_FROM = wrapAngle(Math.atan2(SENAGA_TERRACE_BACK_Z, SENAGA_TERRACE.x - SENAGA_TERRACE.halfWidth));
const TERRACE_ARC_TO = wrapAngle(Math.atan2(SENAGA_TERRACE_BACK_Z, SENAGA_TERRACE.x + SENAGA_TERRACE.halfWidth));
const RAIL_ARC = Math.PI * 2 - (TERRACE_ARC_TO - TERRACE_ARC_FROM);

function inTerraceGap(angle: number): boolean {
  const normalized = wrapAngle(angle);
  return normalized >= TERRACE_ARC_FROM && normalized <= TERRACE_ARC_TO;
}

/** 蜿蜒海岸觀光步道：沙色石板、淺灘海水與木樁繩欄。 */
export function CoastalWalkway() {
  return <group>
    <mesh position={[0, -0.42, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <ringGeometry args={[10.9, 12.2, 64]} />
      <meshStandardMaterial color="#8ed8ea" transparent opacity={0.85} roughness={0.28} metalness={0.05} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, -0.32, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <ringGeometry args={[10.45, 10.95, 64]} />
      <meshStandardMaterial color="#ecd9ac" roughness={1} />
    </mesh>
    {/* 海堤護欄：沿擴充後的海岸線圍一圈，實際可走邊界仍是 OKINAWA_SANDBOX_RADIUS */}
    <group rotation={[0, -TERRACE_ARC_TO, 0]}>
      <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[COAST_RADIUS, 0.035, 6, 72, RAIL_ARC]} />
        <meshStandardMaterial color="#8a6240" roughness={0.9} />
      </mesh>
    </group>
    {Array.from({ length: COAST_POSTS }, (_, index) => (index / COAST_POSTS) * Math.PI * 2)
      .filter((angle) => !inTerraceGap(angle))
      .map((angle) => <group key={`seawall-post-${angle.toFixed(4)}`} position={[Math.cos(angle) * COAST_RADIUS, -0.3, Math.sin(angle) * COAST_RADIUS]}>
        <mesh position={[0, 0.32, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 0.64, 6]} />
          <meshStandardMaterial color="#8a6240" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <sphereGeometry args={[0.055, 8, 6]} />
          <meshStandardMaterial color="#f7f1e3" roughness={0.8} />
        </mesh>
      </group>)}
    {PATH_SAMPLES.map((point, index) => <mesh key={`path-${index}`} position={[point.x, -0.31, point.z]} rotation={[0, point.angle, 0]} receiveShadow>
      <boxGeometry args={[1.35, 0.06, 0.56]} />
      <meshStandardMaterial color={index % 2 ? '#d9c39a' : '#e6d3a8'} roughness={1} />
    </mesh>)}
    {PATH_SAMPLES.filter((_, index) => index % 9 === 4).map((point, index) => {
      const sideX = Math.cos(point.angle) * 0.86;
      const sideZ = -Math.sin(point.angle) * 0.86;
      return [-1, 1].map((side) => <group key={`post-${index}-${side}`} position={[point.x + sideX * side, -0.28, point.z + sideZ * side]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 0.44, 6]} />
          <meshStandardMaterial color="#8a6240" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color="#f7f1e3" roughness={0.8} />
        </mesh>
      </group>);
    })}
  </group>;
}
