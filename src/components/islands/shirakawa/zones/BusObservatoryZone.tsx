'use client';

import { SHIRAKAWA_OBSERVATORY } from '../../../../data/shirakawa/zones';
import {
  SHIRAKAWA_OBSERVATORY_STAIR,
  observatoryStairSteps,
} from '../../../../features/shirakawa/engine/shirakawaObservatoryStairs';
import { SHIRAKAWA_MATS as M } from '../shirakawaPalette';
import ShirakawaZoneShell from './ShirakawaZoneShell';

/** 階梯兩側的低矮木扶手：沿坡度連續一根，與走面的扶手牆碰撞同源。 */
function StairHandrails() {
  const { footZ, topZ, width } = SHIRAKAWA_OBSERVATORY_STAIR;
  const run = footZ - topZ;
  const rise = SHIRAKAWA_OBSERVATORY.height;
  const length = Math.hypot(run, rise);
  // 繞 x 軸傾斜：+z 端（階梯腳）較低，-z 端（階梯頂）較高。
  const tilt = Math.atan2(rise, run);
  const railX = width / 2 - 0.07;
  const steps = observatoryStairSteps();
  return <>
    {[-1, 1].map((side) => <group key={`stair-handrail-${side}`}>
      <mesh
        position={[side * railX, rise / 2 + 0.42, (footZ + topZ) / 2]}
        rotation={[tilt, 0, 0]}
        material={M.woodDark}
        castShadow
      >
        <boxGeometry args={[0.09, 0.09, length]} />
      </mesh>
      {steps.map((step) => <mesh
        key={`stair-handrail-post-${side}-${step.index}`}
        position={[side * railX, step.height + 0.2, step.z]}
        material={M.woodDark}
        castShadow
      >
        <boxGeometry args={[0.08, 0.42, 0.08]} />
      </mesh>)}
    </group>)}
  </>;
}

/** 分區 A：山腳雪夜巴士站與荻町城跡展望台（木棧雪階、平台與俯瞰山谷）。 */
export default function BusObservatoryZone({
  onSelectBus,
  onSelectBinoculars,
}: {
  onSelectBus?: () => void;
  /** 點望遠鏡本體或走近感應圈都能切進賞景模式。 */
  onSelectBinoculars?: () => void;
}) {
  // 階梯一律用世界座標擺位：正面朝向巴士總站，玩家從巴士站往前走就看得到。
  const steps = observatoryStairSteps();
  return <ShirakawaZoneShell
    zoneId="bus_observatory"
    onSelectBus={onSelectBus}
    onSelectBinoculars={onSelectBinoculars}
  >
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
      </group>)}
    </group>
    <StairHandrails />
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
