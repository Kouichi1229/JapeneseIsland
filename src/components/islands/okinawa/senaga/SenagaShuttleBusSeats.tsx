'use client';

/**
 * 接駁巴士的藍色絨布高背座椅：左右各六排，椅背頂端有頭枕，
 * 從中後排乘客視角往前看是一排排整齊的藍色頭枕。
 */
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';

const ROW_Z = [-1.42, -0.8, -0.18, 0.44, 1.06, 1.68] as const;

function BusSeat({ x, z }: { x: number; z: number }) {
  return <group position={[x, 0.1, z]}>
    <mesh position={[0, 0.36, 0.02]} material={M.clothBlue} castShadow>
      <boxGeometry args={[0.5, 0.12, 0.46]} />
    </mesh>
    <mesh position={[0, 0.72, -0.2]} material={M.clothBlue} castShadow>
      <boxGeometry args={[0.5, 0.62, 0.13]} />
    </mesh>
    <mesh position={[0, 1.05, -0.2]} rotation={[0, 0, Math.PI / 2]} material={M.clothBlue}>
      <cylinderGeometry args={[0.065, 0.065, 0.5, 10]} />
    </mesh>
    <mesh position={[0, 1.06, -0.2]} material={M.aegeanDeep} castShadow>
      <boxGeometry args={[0.34, 0.18, 0.12]} />
    </mesh>
    <mesh position={[0, 1.16, -0.2]} material={M.white}>
      <boxGeometry args={[0.3, 0.05, 0.13]} />
    </mesh>
    <mesh position={[0, 0.28, -0.02]} material={M.metal}>
      <cylinderGeometry args={[0.035, 0.04, 0.3, 5]} />
    </mesh>
  </group>;
}

export function SenagaShuttleBusSeats() {
  return <group>
    {ROW_Z.map((z) => <group key={`seat-row-${z}`}>
      <BusSeat x={-0.58} z={z} />
      <BusSeat x={0.58} z={z} />
    </group>)}
  </group>;
}

export default SenagaShuttleBusSeats;
