'use client';

import { SHIRAKAWA_MATS as M } from '../shirakawaPalette';
import ShirakawaZoneShell from './ShirakawaZoneShell';

/** 分區 C：白川八幡神社與忠兵衛三小屋拍照點（雪田留白、三棟斜向一字排開）。 */
export default function ShrineThreeHousesZone({ onSelectBus }: { onSelectBus?: () => void }) {
  return <ShirakawaZoneShell zoneId="shrine_three_houses" onSelectBus={onSelectBus}>
    <mesh position={[14, 0.04, -2]} rotation={[-Math.PI / 2, 0, 0]} material={M.snowLight} receiveShadow>
      <circleGeometry args={[11, 32]} />
    </mesh>
    {[-1, 1].map((side) => (
      <mesh key={`shrine-ridge-${side}`} position={[side * 30, 7, -32]} material={M.snowShade}>
        <coneGeometry args={[16, 20, 6]} />
      </mesh>
    ))}
  </ShirakawaZoneShell>;
}
