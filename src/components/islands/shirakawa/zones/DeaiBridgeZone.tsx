'use client';

import { shirakawaIlluminationProgress } from '../../../../features/shirakawa/engine/shirakawaIllumination';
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
  // 亮燈進行到哪裡，河面的金色燈影就跟著亮到哪裡。
  const reflection = illuminated ? shirakawaIlluminationProgress(illuminationElapsed) : 0;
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
    {reflection > 0 && [0, -4.4, 4.4, -8.8, 8.8, -13.2].map((z, index) => (
      <mesh
        key={`river-gold-${z}`}
        position={[index % 2 === 0 ? -1.7 : 2.1, 0.045, z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[0.5 + (index % 3) * 0.45, 2.1]} />
        <meshBasicMaterial
          color="#FFB84D"
          transparent
          opacity={reflection * (0.32 - index * 0.035)}
          depthWrite={false}
        />
      </mesh>
    ))}
    {illuminated && <pointLight
      position={[0, 4, -12]}
      intensity={12 * Math.max(0.2, reflection)}
      distance={30}
      color="#FFB84D"
    />}
  </ShirakawaZoneShell>;
}
