'use client';

import { shirakawaPropById } from '../../../../data/shirakawa/worldProps';
import { SHIRAKAWA_MATS as M } from '../shirakawaPalette';
import ShirakawaZoneShell from './ShirakawaZoneShell';

/** 分區 B：和田家聚落與可進屋的圍爐裏座敷（大門在屋身東側面向雪道）。 */
export default function WadaVillageZone({ onSelectBus }: { onSelectBus?: () => void }) {
  const wada = shirakawaPropById('b-wada-house');
  const doorX = wada ? wada.x + wada.width / 2 + 0.02 : -4;
  const doorZ = wada ? wada.z : -4;
  return <ShirakawaZoneShell zoneId="wada_village" onSelectBus={onSelectBus}>
    <group position={[doorX, 0, doorZ]}>
      <mesh position={[0, 0.95, 0]} rotation={[0, Math.PI / 2, 0]} material={M.wood} castShadow>
        <boxGeometry args={[2.1, 1.9, 0.12]} />
      </mesh>
      <mesh position={[0.07, 0.95, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.8, 1.6]} />
        <meshStandardMaterial color="#FFB84D" emissive="#FFB84D" emissiveIntensity={0.75} roughness={0.45} />
      </mesh>
      <mesh position={[0.1, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} material={M.plaster}>
        <planeGeometry args={[2.0, 0.55]} />
      </mesh>
      <mesh position={[0, 0.06, 0]} material={M.snow}>
        <boxGeometry args={[2.4, 0.12, 0.9]} />
      </mesh>
    </group>
    {[-11, 11].map((x) => (
      <mesh key={`village-backdrop-${x}`} position={[x, 5, -30]} material={M.snowShade}>
        <coneGeometry args={[14, 18, 6]} />
      </mesh>
    ))}
  </ShirakawaZoneShell>;
}
