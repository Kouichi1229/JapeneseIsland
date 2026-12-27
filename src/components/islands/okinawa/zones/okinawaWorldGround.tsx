'use client';

import { CoastalWalkway } from '../okinawaCoastalPath';
import { PalmTree } from '../okinawaModels';
import { OKINAWA_VISUAL_RADIUS } from '../../../../features/okinawa/engine/okinawaWorldLayout';
import { OKINAWA_RIM_PROPS } from '../../../../features/okinawa/engine/okinawaRimScenery';
import { OKINAWA_MATS as M } from './okinawaPalette';

const PLAZAS: [number, number][] = [[0, 18.4], [0, 2.4], [12, -7.6], [-14, 8], [0, -32]];

/** 外圈收邊：灌木叢、珊瑚岩石與椰子樹，讓草地邊緣不再是一片空白綠圓盤。 */
function RimScenery() {
  return <group>
    {OKINAWA_RIM_PROPS.map((prop) => {
      if (prop.kind === 'palm') {
        return <group key={`rim-palm-${prop.x.toFixed(2)}-${prop.z.toFixed(2)}`} position={[prop.x, 0, prop.z]} rotation={[0, prop.rotation, 0]}>
          <PalmTree position={[0, 0, 0]} scale={prop.scale} />
          <mesh position={[0, 0.05, 0]} material={M.stoneDark} receiveShadow><boxGeometry args={[0.9, 0.1, 0.9]} /></mesh>
        </group>;
      }
      if (prop.kind === 'rock') {
        return <group key={`rim-rock-${prop.x.toFixed(2)}-${prop.z.toFixed(2)}`} position={[prop.x, 0, prop.z]} rotation={[0, prop.rotation, 0]} scale={prop.scale}>
          <mesh position={[0, 0.18, 0]} material={M.coral} castShadow receiveShadow><dodecahedronGeometry args={[0.5, 0]} /></mesh>
          <mesh position={[0.4, 0.12, 0.16]} material={M.coralDark} castShadow><dodecahedronGeometry args={[0.28, 0]} /></mesh>
        </group>;
      }
      return <group key={`rim-shrub-${prop.x.toFixed(2)}-${prop.z.toFixed(2)}`} position={[prop.x, 0, prop.z]} rotation={[0, prop.rotation, 0]} scale={prop.scale}>
        {([[0, 0.32, 0, 0.42], [-0.36, 0.24, 0.14, 0.3], [0.32, 0.22, -0.18, 0.28]] as const).map(([x, y, z, r], index) => <mesh
          key={`rim-leaf-${index}`}
          position={[x, y, z]}
          material={index === 0 ? M.leaf : M.leafLight}
          castShadow
        >
          <icosahedronGeometry args={[r, 0]} />
        </mesh>)}
      </group>;
    })}
  </group>;
}

/** 五大觀光沙盒島的地表：草地圓盤、海岸步道、外圈收邊景觀與五區交會的廣場石板。 */
export function OkinawaWorldGround() {
  return <group>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.grass} receiveShadow>
      <circleGeometry args={[OKINAWA_VISUAL_RADIUS, 64]} />
    </mesh>
    <CoastalWalkway />
    <RimScenery />
    {PLAZAS.map(([x, z], index) => <mesh
      key={`plaza-${index}`}
      position={[x, -0.002, z]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={M.sandLight}
      receiveShadow
    >
      <circleGeometry args={[2.6, 28]} />
    </mesh>)}
  </group>;
}
