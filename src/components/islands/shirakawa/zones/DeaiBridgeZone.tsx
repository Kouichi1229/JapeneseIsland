'use client';

import { SHIRAKAWA_MATS as M } from '../shirakawaPalette';
import ShirakawaZoneShell from './ShirakawaZoneShell';

/** 分區 D：相逢橋河岸夜景（莊川水面、倒影與兩岸合掌屋燈火）。 */
export default function DeaiBridgeZone({
  illuminated = false,
  illuminationElapsed = 0,
  onSelectBus,
}: {
  illuminated?: boolean;
  illuminationElapsed?: number;
  onSelectBus?: () => void;
}) {
  return <ShirakawaZoneShell
    zoneId="deai_bridge"
    illuminated={illuminated}
    illuminationElapsed={illuminationElapsed}
    onSelectBus={onSelectBus}
  >
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.river} receiveShadow>
      <planeGeometry args={[64, 9]} />
    </mesh>
    {[-2.6, 2.6, -8.5, 8.5, 0].map((x, index) => (
      <mesh
        key={`river-shine-${x}`}
        position={[x, 0.025, index % 2 === 0 ? -1.2 : 1.4]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={M.riverShine}
      >
        <planeGeometry args={[1.1, 3.4]} />
      </mesh>
    ))}
    {[-1, 1].map((side) => (
      <mesh key={`river-bank-${side}`} position={[side * 30, 4.5, -34]} material={M.snowShade}>
        <coneGeometry args={[20, 16, 6]} />
      </mesh>
    ))}
    {illuminated && <pointLight position={[0, 4, -12]} intensity={12} distance={30} color="#FFB84D" />}
  </ShirakawaZoneShell>;
}
