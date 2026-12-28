'use client';

import { CoralWall, OkinawaHouse } from '../../../../islands/okinawa/okinawaModels';
import { OKINAWA_HOUSE_RIDGE_TOP_Y } from '../../../../islands/okinawa/okinawaGableRoof';
import { ShisaStatue } from '../ShisaStatue';

const HOUSE_POSITION: [number, number, number] = [0, 0.04, -0.35];
const HOUSE_SCALE = 0.86;

/** 紅瓦古民家・民宿：赤瓦木屋、石敢當矮牆與屋頂迷你石獅子。 */
export function MinshukuLandmark() {
  return <group>
    <OkinawaHouse position={HOUSE_POSITION} scale={HOUSE_SCALE} roofColor="#a83a2a" />
    <CoralWall position={[0, 0.04, 0.9]} length={2.5} height={0.5} />
    <CoralWall position={[-1.16, 0.04, 0.35]} rotation={Math.PI / 2} length={1.1} height={0.45} />
    <CoralWall position={[1.16, 0.04, 0.35]} rotation={Math.PI / 2} length={1.1} height={0.45} />

    {/* 石敢當石碑 */}
    <group position={[0.86, 0.04, 1.02]} rotation={[0, -0.18, 0]}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[0.22, 0.5, 0.12]} />
        <meshStandardMaterial color="#b9b1a3" roughness={0.98} />
      </mesh>
      <mesh position={[0, 0.32, 0.065]}>
        <boxGeometry args={[0.13, 0.26, 0.01]} />
        <meshStandardMaterial color="#8f8678" roughness={0.9} />
      </mesh>
    </group>

    {/* 屋頂迷你石獅子：隨屋脊高度坐在壓條頂面，錯開屋宅中央那一尊 */}
    <ShisaStatue
      position={[0.62, HOUSE_POSITION[1] + HOUSE_SCALE * OKINAWA_HOUSE_RIDGE_TOP_Y, HOUSE_POSITION[2]]}
      scale={0.24}
      variant="closed"
      rotation={Math.PI}
    />
    <mesh position={[-0.72, 0.52, 0.66]}>
      <boxGeometry args={[0.42, 0.32, 0.03]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.85} />
    </mesh>
  </group>;
}
