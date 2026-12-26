'use client';

/**
 * 沖繩五大觀光沙盒島的海岸線與石板主幹道。
 *
 * 海水、沙圈與木樁麻繩護欄都以 `features/okinawa/engine/okinawaCoast` 的半徑組裝，
 * 沙灘與瀨長島露台正前方會自動留出缺口；石板主幹道沿 `okinawaRoute` 的五區動線鋪設。
 */
import { sampleOkinawaRoute } from '../../../data/okinawaRoute';
import {
  OKINAWA_COAST_RAIL_RADIUS,
  coastRailArcs,
  coastRailGapAt,
} from '../../../features/okinawa/engine/okinawaCoast';
import { OKINAWA_VISUAL_RADIUS, OKINAWA_WATER_Y } from '../../../features/okinawa/engine/okinawaWorldLayout';
import { OKINAWA_MATS as M } from './zones/okinawaPalette';

const PATH_SAMPLES = sampleOkinawaRoute(0.62);
const COAST_RADIUS = OKINAWA_COAST_RAIL_RADIUS;
const COAST_POSTS = 96;
const ROAD_HALF_WIDTH = 1.3;
/** 露台與沙灘入口都會在護欄上留缺口，麻繩因此分成數段鋪設。 */
const RAIL_ARCS = coastRailArcs();

/** 蜿蜒海岸觀光步道：淺灘海水、沙色海岸圈、木樁繩欄與石板主幹道。 */
export function CoastalWalkway() {
  return <group>
    <mesh position={[0, OKINAWA_WATER_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.seaDeep} receiveShadow>
      <ringGeometry args={[OKINAWA_VISUAL_RADIUS - 0.6, 120, 64]} />
    </mesh>
    <mesh position={[0, OKINAWA_WATER_Y + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.sea}>
      <ringGeometry args={[OKINAWA_VISUAL_RADIUS - 1.4, OKINAWA_VISUAL_RADIUS + 14, 64]} />
    </mesh>
    <mesh position={[0, -0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.sand} receiveShadow>
      <ringGeometry args={[COAST_RADIUS - 1.6, OKINAWA_VISUAL_RADIUS, 64]} />
    </mesh>

    {/* 海堤護欄：沿擴充後的海岸線圍一圈，實際可走邊界仍是 OKINAWA_SANDBOX_RADIUS */}
    {RAIL_ARCS.map((arc) => <mesh
      key={`coast-rope-${arc.from.toFixed(3)}`}
      position={[0, 0.34, 0]}
      rotation={[Math.PI / 2, 0, arc.from]}
      material={M.wood}
    >
      <torusGeometry
        args={[COAST_RADIUS, 0.04, 6, Math.max(10, Math.round((arc.to - arc.from) * 34)), arc.to - arc.from]}
      />
    </mesh>)}
    {Array.from({ length: COAST_POSTS }, (_, index) => (index / COAST_POSTS) * Math.PI * 2)
      .filter((angle) => !coastRailGapAt(angle))
      .map((angle) => <group key={`coast-post-${angle.toFixed(3)}`} position={[Math.cos(angle) * COAST_RADIUS, 0, Math.sin(angle) * COAST_RADIUS]}>
        <mesh position={[0, 0.32, 0]} material={M.wood} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 0.64, 6]} />
        </mesh>
        <mesh position={[0, 0.66, 0]} material={M.white}>
          <sphereGeometry args={[0.06, 8, 6]} />
        </mesh>
      </group>)}

    {/* 石板主幹道：串起那霸空港、國際通、首里古街、瀨長島與星砂海灘 */}
    {PATH_SAMPLES.map((point, index) => <mesh
      key={`road-${index}`}
      position={[point.x, 0.012, point.z]}
      rotation={[0, point.angle, 0]}
      material={index % 2 ? M.stoneLight : M.stone}
      receiveShadow
    >
      <boxGeometry args={[ROAD_HALF_WIDTH * 2, 0.05, 0.72]} />
    </mesh>)}
    {PATH_SAMPLES.filter((_, index) => index % 14 === 6).map((point, index) => <mesh
      key={`road-edge-${index}`}
      position={[point.x, 0.02, point.z]}
      rotation={[0, point.angle, 0]}
      material={M.stoneDark}
    >
      <boxGeometry args={[ROAD_HALF_WIDTH * 2 + 0.3, 0.03, 0.1]} />
    </mesh>)}
  </group>;
}
