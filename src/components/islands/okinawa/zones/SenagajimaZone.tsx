'use client';

import { SenagaTerraceLandmark } from '../../../world/scenes/okinawa/landmarks/senagaTerrace';
import { Hibiscus, PalmTree } from '../okinawaModels';
import { SignBoard } from '../okinawaStreetModels';
import { SENAGA_PROPS } from '../../../../data/okinawa/worldProps';
import {
  OKINAWA_TERRACE_ZONE,
  SENAGA_TERRACE,
  SENAGA_TERRACE_PLATFORM_Y,
  SENAGA_TERRACE_STAIRS_DEPTH,
  senagaZoneApproachPoint,
  senagaZonePoint,
} from '../../../../features/okinawa/engine/okinawaWalkSurface';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { Billboard } from './okinawaBillboard';

const PLATFORM_LOCAL_Z = -(SENAGA_TERRACE_STAIRS_DEPTH + SENAGA_TERRACE.platformDepth * 0.3);

/** 海景木長椅：面向外海（露台本地 -z），椅背朝島內。 */
function OceanBench({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.42, 0]} material={M.wood} castShadow receiveShadow>
      <boxGeometry args={[1.15, 0.08, 0.42]} />
    </mesh>
    <mesh position={[0, 0.68, 0.2]} rotation={[-0.18, 0, 0]} material={M.woodLight} castShadow>
      <boxGeometry args={[1.15, 0.34, 0.07]} />
    </mesh>
    {[-0.46, 0.46].map((dx) => <mesh key={`bench-leg-${dx}`} position={[dx, 0.2, 0]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.07, 0.4, 0.36]} />
    </mesh>)}
  </group>;
}

/** 瀨長島・展望海角：純白階梯露台、白色遮陽傘、海景木長椅與海岸沙廣場。 */
export function SenagajimaZone() {
  const props = SENAGA_PROPS;
  const zone = OKINAWA_TERRACE_ZONE;
  const approach = senagaZoneApproachPoint(1.5);
  const plaza = senagaZonePoint(SENAGA_TERRACE.x, SENAGA_TERRACE.z - 0.4);
  const seaEdge = senagaZonePoint(SENAGA_TERRACE.x, SENAGA_TERRACE.z - SENAGA_TERRACE_STAIRS_DEPTH - 1.4);

  return <group>
    {/* 海角沙廣場與白色鋪面：階梯基座往下補平，看起來不會懸空 */}
    <mesh position={[plaza.x, -0.004, plaza.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.sand} receiveShadow>
      <circleGeometry args={[5.4, 40]} />
    </mesh>
    <mesh position={[plaza.x, 0.002, plaza.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.sandLight} receiveShadow>
      <circleGeometry args={[4.2, 36]} />
    </mesh>
    <mesh position={[seaEdge.x, -0.3, seaEdge.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.foam}>
      <ringGeometry args={[1.6, 2.1, 24]} />
    </mesh>

    <group position={[zone.x, 0, zone.z]} rotation={[0, zone.rotation, 0]}>
      <SenagaTerraceLandmark position={[0, 0, 0]} />
      {[-2.0, 0, 2.0].map((dx) => <OceanBench
        key={`senaga-bench-${dx}`}
        position={[dx, SENAGA_TERRACE_PLATFORM_Y, PLATFORM_LOCAL_Z]}
        rotation={Math.PI}
      />)}
    </group>

    <Billboard text="瀬長島 ウミカジテラス" color="#2f9fb5" width={3.6} height={0.56} position={[approach.x, 1.5, approach.z - 0.2]} rotation={Math.PI} />

    {props.palms.map(({ x, z }) => <PalmTree key={`senaga-palm-${x}`} position={[x, 0, z]} scale={1.0} />)}
    {props.hibiscus.map(({ x, z }) => <Hibiscus key={`senaga-hibiscus-${x}`} position={[x, 0, z]} scale={0.95} />)}
    {props.signs.map(({ x, z, text, color }) => <SignBoard key={text} position={[x, 0, z]} text={text} color={color} />)}
  </group>;
}
