'use client';

import {
  SENAGA_FACADE_BANDS,
  SENAGA_FACADE_LAMPS,
  SENAGA_FACADE_WINDOWS,
  SENAGA_TERRACE_GARDENS,
  type SenagaArchWindow,
  type SenagaTerraceGarden,
  type SenagaWallLamp,
} from '../../../../../data/okinawa/senagaFacade';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { PalmTree } from '../../okinawaModels';

/** 愛琴海藍白拱形百葉窗：白色外框＋藍色拱圈＋百葉片，正面朝 local +z。 */
function ArchWindow({ spec }: { spec: SenagaArchWindow }) {
  const halfWidth = spec.width / 2;
  const straight = spec.height - halfWidth;
  const slats = 4;
  return <group position={[spec.x, spec.sillY, spec.z]} rotation={[0, spec.yaw, 0]}>
    <mesh position={[0, spec.height / 2, 0.03]} material={M.white} castShadow>
      <boxGeometry args={[spec.width + 0.2, spec.height + 0.2, 0.06]} />
    </mesh>
    <mesh position={[0, straight / 2, 0.06]} material={M.aegeanDeep}>
      <boxGeometry args={[spec.width, straight, 0.04]} />
    </mesh>
    <mesh position={[0, straight, 0.05]} material={M.aegeanDeep}>
      <circleGeometry args={[halfWidth - 0.02, 16, 0, Math.PI]} />
    </mesh>
    <mesh position={[0, straight, 0.07]} material={M.aegean}>
      <torusGeometry args={[halfWidth, 0.05, 6, 16, Math.PI]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`jamb-${side}`} position={[side * halfWidth, straight / 2, 0.07]} material={M.aegean}>
      <boxGeometry args={[0.05, straight, 0.05]} />
    </mesh>)}
    {Array.from({ length: slats }, (_, index) => (
      <mesh
        key={`slat-${index}`}
        position={[0, 0.14 + (index * (straight - 0.28)) / (slats - 1), 0.09]}
        rotation={[0.55, 0, 0]}
        material={M.white}
      >
        <boxGeometry args={[spec.width - 0.06, 0.035, 0.05]} />
      </mesh>
    ))}
    <mesh position={[0, 0.02, 0.07]} material={M.white} castShadow>
      <boxGeometry args={[spec.width + 0.26, 0.07, 0.13]} />
    </mesh>
  </group>;
}

/** 壁掛暖光壁燈：白色燈座＋愛琴海藍燈罩＋暖光燈泡（只發自發光，不加點光源）。 */
function WallLamp({ spec }: { spec: SenagaWallLamp }) {
  return <group position={[spec.x, spec.y, spec.z]} rotation={[0, spec.yaw, 0]}>
    <mesh position={[0, 0, 0.04]} material={M.white} castShadow>
      <boxGeometry args={[0.06, 0.18, 0.09]} />
    </mesh>
    <mesh position={[0, 0.08, 0.15]} material={M.aegeanDeep} castShadow>
      <cylinderGeometry args={[0.1, 0.07, 0.05, 8]} />
    </mesh>
    <mesh position={[0, 0.02, 0.15]} material={M.glow}>
      <sphereGeometry args={[0.075, 10, 8]} />
    </mesh>
  </group>;
}

/** 牆角花圃：白色花台＋愛琴海藍圈邊＋貼牆棕櫚樹（種在地面，不卡進建築）。 */
function GardenBed({ spec }: { spec: SenagaTerraceGarden }) {
  return <group position={[spec.x, 0, spec.z]}>
    <mesh position={[0, spec.bedHeight / 2, 0]} material={M.white} castShadow receiveShadow>
      <cylinderGeometry args={[spec.radius, spec.radius, spec.bedHeight, 20]} />
    </mesh>
    <mesh position={[0, spec.bedHeight + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.aegean}>
      <torusGeometry args={[spec.radius - 0.02, 0.035, 5, 20]} />
    </mesh>
    <mesh position={[0, spec.bedHeight, 0]} material={M.leaf}>
      <cylinderGeometry args={[spec.radius - 0.12, spec.radius - 0.12, 0.06, 20]} />
    </mesh>
    {[0.6, 2.4, 4.2].map((angle, index) => (
      <mesh
        key={`shrub-${index}`}
        position={[Math.cos(angle) * (spec.radius - 0.32), spec.bedHeight + 0.14, Math.sin(angle) * (spec.radius - 0.32)]}
        material={M.leafLight}
        castShadow
      >
        <dodecahedronGeometry args={[0.17, 0]} />
      </mesh>
    ))}
    <PalmTree position={[0, spec.bedHeight, 0]} scale={spec.palmScale} />
  </group>;
}

/** 白色露台建築群的側牆與背牆立面：拱形百葉窗、腰線裝飾條、壁燈與牆角花圃。 */
export function SenagaFacade() {
  return <group>
    {SENAGA_FACADE_WINDOWS.map((spec) => <ArchWindow key={spec.id} spec={spec} />)}
    {SENAGA_FACADE_BANDS.map((band) => (
      <mesh key={band.id} position={[band.x, band.y, band.z]} rotation={[0, band.yaw, 0]} material={M.aegean}>
        <boxGeometry args={[band.length, 0.09, 0.06]} />
      </mesh>
    ))}
    {SENAGA_FACADE_LAMPS.map((spec) => <WallLamp key={spec.id} spec={spec} />)}
    {SENAGA_TERRACE_GARDENS.map((spec) => <GardenBed key={spec.id} spec={spec} />)}
  </group>;
}
