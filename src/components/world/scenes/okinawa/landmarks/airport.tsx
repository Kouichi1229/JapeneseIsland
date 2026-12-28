'use client';

import * as THREE from 'three';
import {
  OKINAWA_AIRPORT_RIDGE_CAP_HEIGHT,
  OKINAWA_AIRPORT_RIDGE_CAP_Y,
  OKINAWA_AIRPORT_ROOF,
} from '../../../../islands/okinawa/okinawaGableRoof';

const DOOR_FRAME = '#2f6fb0';
const DOOR_GLASS = '#bfe6ff';
const ROOF_BLUE = '#2f6fb0';

/**
 * 正門的藍白入境自動門：兩根門柱、上框與兩片玻璃橫拉門貼齊航廈前牆，
 * 只往前突出 2 公分，不佔用角色行走的廣場空間。
 */
function ArrivalSlidingDoor() {
  return <group position={[0, 0.12, 0.575]}>
    {[-0.38, 0.38].map((x) => <mesh key={`arrival-door-post-${x}`} position={[x, 0.34, 0]} castShadow>
      <boxGeometry args={[0.06, 0.68, 0.05]} />
      <meshStandardMaterial color={DOOR_FRAME} roughness={0.5} />
    </mesh>)}
    <mesh position={[0, 0.7, 0]} castShadow>
      <boxGeometry args={[0.82, 0.06, 0.06]} />
      <meshStandardMaterial color={DOOR_FRAME} roughness={0.5} />
    </mesh>
    {[-0.16, 0.16].map((x) => <mesh key={`arrival-door-panel-${x}`} position={[x, 0.37, 0]}>
      <boxGeometry args={[0.3, 0.6, 0.02]} />
      <meshStandardMaterial color={DOOR_GLASS} emissive={DOOR_GLASS} emissiveIntensity={0.18} transparent opacity={0.75} roughness={0.2} />
    </mesh>)}
    <mesh position={[0, 0.04, 0.01]}>
      <boxGeometry args={[0.82, 0.08, 0.04]} />
      <meshStandardMaterial color="#f7fbff" roughness={0.7} />
    </mesh>
  </group>;
}

/** 那霸機場・海關入境：藍白航廈屋頂、塔台與正門的入境自動門。 */
export function AirportLandmark() {
  return <group>
    <mesh position={[0, 0.06, 0]} receiveShadow>
      <boxGeometry args={[2.7, 0.12, 1.9]} />
      <meshStandardMaterial color="#cfd8dc" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.55, -0.1]} castShadow>
      <boxGeometry args={[2.2, 0.86, 1.3]} />
      <meshStandardMaterial color="#f4f7f9" roughness={0.7} />
    </mesh>
    {[-0.78, 0.78].map((x) => <mesh key={`window-${x}`} position={[x, 0.6, 0.56]}>
      <boxGeometry args={[0.36, 0.34, 0.03]} />
      <meshStandardMaterial color="#7cc6fe" emissive="#4a9fd8" emissiveIntensity={0.25} roughness={0.25} />
    </mesh>)}
    <ArrivalSlidingDoor />
    {/* 海關藍屋頂：屋脊在中央最高，兩片同色斜板向屋簷斜降 */}
    {OKINAWA_AIRPORT_ROOF.panels.map((panel, index) => (
      <mesh key={`terminal-roof-panel-${index}`} position={panel.position} rotation={[panel.rotationX, 0, 0]} castShadow>
        <boxGeometry args={[2.36, 0.1, 0.9]} />
        <meshStandardMaterial color={ROOF_BLUE} roughness={0.55} />
      </mesh>
    ))}
    <mesh position={[0, OKINAWA_AIRPORT_RIDGE_CAP_Y, 0]} castShadow>
      <boxGeometry args={[2.5, OKINAWA_AIRPORT_RIDGE_CAP_HEIGHT, 0.2]} />
      <meshStandardMaterial color="#f7fbff" roughness={0.6} />
    </mesh>

    {/* 塔台 */}
    <mesh position={[-0.95, 0.9, -0.5]} castShadow>
      <cylinderGeometry args={[0.12, 0.16, 1.6, 8]} />
      <meshStandardMaterial color="#e8eef2" roughness={0.8} />
    </mesh>
    <mesh position={[-0.95, 1.78, -0.5]} castShadow>
      <cylinderGeometry args={[0.26, 0.22, 0.24, 8]} />
      <meshStandardMaterial color="#263238" roughness={0.2} metalness={0.3} />
    </mesh>
    <mesh position={[-0.95, 1.94, -0.5]}>
      <cylinderGeometry args={[0.29, 0.29, 0.06, 8]} />
      <meshStandardMaterial color="#e8eef2" roughness={0.7} />
    </mesh>
    <mesh position={[-0.95, 2.02, -0.5]}>
      <sphereGeometry args={[0.05, 8, 6]} />
      <meshStandardMaterial color="#e0473c" emissive="#c0392b" emissiveIntensity={0.6} />
    </mesh>

    <mesh position={[0, 0.13, 0.86]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.4, 0.16]} />
      <meshStandardMaterial color="#5b6770" roughness={0.9} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}
