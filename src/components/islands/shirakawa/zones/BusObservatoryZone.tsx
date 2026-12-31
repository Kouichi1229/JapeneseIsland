'use client';

import { SHIRAKAWA_OBSERVATORY } from '../../../../data/shirakawa/zones';
import { observatoryStairSteps } from '../../../../features/shirakawa/engine/shirakawaObservatoryStairs';
import { SHIRAKAWA_MATS as M } from '../shirakawaPalette';
import ShirakawaZoneShell from './ShirakawaZoneShell';

/** 分區 A：山腳雪夜巴士站與荻町城跡展望台（木棧雪階、平台與俯瞰山谷）。 */
export default function BusObservatoryZone({ onSelectBus }: { onSelectBus?: () => void }) {
  // 階梯一律用世界座標擺位：正面朝向巴士總站，玩家從巴士站往前走就看得到。
  const steps = observatoryStairSteps();
  return <ShirakawaZoneShell zoneId="bus_observatory" onSelectBus={onSelectBus}>
    <group position={[SHIRAKAWA_OBSERVATORY.x, 0, SHIRAKAWA_OBSERVATORY.z]}>
      <mesh position={[0, SHIRAKAWA_OBSERVATORY.height / 2 - 0.02, 0]} material={M.snowShade} castShadow receiveShadow>
        <cylinderGeometry args={[SHIRAKAWA_OBSERVATORY.radius, SHIRAKAWA_OBSERVATORY.radius, SHIRAKAWA_OBSERVATORY.height, 32]} />
      </mesh>
      <mesh position={[0, SHIRAKAWA_OBSERVATORY.height + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.snow} receiveShadow>
        <circleGeometry args={[SHIRAKAWA_OBSERVATORY.radius, 40]} />
      </mesh>
    </group>
    <group>
      {steps.map((step) => <group key={`snow-step-${step.index}`}>
        <mesh position={[step.x, step.height / 2, step.z]} material={M.woodDark} castShadow receiveShadow>
          <boxGeometry args={[SHIRAKAWA_OBSERVATORY.stairWidth, step.height, step.depth]} />
        </mesh>
        <mesh position={[step.x, step.height + 0.03, step.z]} material={M.snow} castShadow>
          <boxGeometry args={[SHIRAKAWA_OBSERVATORY.stairWidth, 0.06, step.depth + 0.02]} />
        </mesh>
        {/* 兩側木扶手：沿斜坡排開，玩家一眼就知道可以走上去。 */}
        {[-1, 1].map((side) => <mesh
          key={`snow-step-rail-${step.index}-${side}`}
          position={[step.x + side * (SHIRAKAWA_OBSERVATORY.stairWidth / 2 - 0.08), step.height + 0.55, step.z]}
          material={M.woodDark}
          castShadow
        >
          <boxGeometry args={[0.1, 1.1, 0.1]} />
        </mesh>)}
      </group>)}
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
