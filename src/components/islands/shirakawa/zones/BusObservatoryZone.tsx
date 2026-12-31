'use client';

import { SHIRAKAWA_OBSERVATORY } from '../../../../data/shirakawa/zones';
import { SHIRAKAWA_MATS as M } from '../shirakawaPalette';
import ShirakawaZoneShell from './ShirakawaZoneShell';

const STEPS = 8;

/** 分區 A：山腳雪夜巴士站與荻町城跡展望台（木棧雪階、平台與俯瞰山谷）。 */
export default function BusObservatoryZone({ onSelectBus }: { onSelectBus?: () => void }) {
  const rise = SHIRAKAWA_OBSERVATORY.height / STEPS;
  const run = (SHIRAKAWA_OBSERVATORY.stairFromZ - SHIRAKAWA_OBSERVATORY.stairToZ) / STEPS;
  return <ShirakawaZoneShell zoneId="bus_observatory" onSelectBus={onSelectBus}>
    <group position={[SHIRAKAWA_OBSERVATORY.x, 0, SHIRAKAWA_OBSERVATORY.z]}>
      <mesh position={[0, SHIRAKAWA_OBSERVATORY.height / 2 - 0.02, 0]} material={M.snowShade} castShadow receiveShadow>
        <cylinderGeometry args={[SHIRAKAWA_OBSERVATORY.radius, SHIRAKAWA_OBSERVATORY.radius, SHIRAKAWA_OBSERVATORY.height, 32]} />
      </mesh>
      <mesh position={[0, SHIRAKAWA_OBSERVATORY.height + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.snow} receiveShadow>
        <circleGeometry args={[SHIRAKAWA_OBSERVATORY.radius, 40]} />
      </mesh>
      {Array.from({ length: STEPS }, (_, index) => {
        const z = SHIRAKAWA_OBSERVATORY.stairFromZ - run * (index + 0.5);
        const height = rise * (index + 1);
        return <group key={`snow-step-${index}`}>
          <mesh position={[0, height / 2, z]} material={M.woodDark} castShadow receiveShadow>
            <boxGeometry args={[SHIRAKAWA_OBSERVATORY.stairWidth, height, run + 0.1]} />
          </mesh>
          <mesh position={[0, height + 0.03, z]} material={M.snow} castShadow>
            <boxGeometry args={[SHIRAKAWA_OBSERVATORY.stairWidth, 0.06, run + 0.12]} />
          </mesh>
        </group>;
      })}
    </group>
    <mesh position={[0, 0.012, -31]} rotation={[-Math.PI / 2, 0, 0]} material={M.river} receiveShadow>
      <planeGeometry args={[64, 7]} />
    </mesh>
    {[-8, 0, 8].map((x) => (
      <mesh key={`valley-river-shine-${x}`} position={[x, 0.03, -31]} rotation={[-Math.PI / 2, 0, 0]} material={M.riverShine}>
        <planeGeometry args={[2.4, 5.6]} />
      </mesh>
    ))}
    {[-1, 1].map((side) => (
      <mesh key={`valley-ridge-${side}`} position={[side * 26, 6, -34]} rotation={[0, 0, side * 0.08]} material={M.snowShade}>
        <coneGeometry args={[18, 22, 7]} />
      </mesh>
    ))}
  </ShirakawaZoneShell>;
}
