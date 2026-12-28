'use client';

/**
 * 瀨長島開放主島的海岸線。
 *
 * 海水、沙圈與木樁麻繩護欄都以 `features/okinawa/engine/okinawaCoast` 的半徑組裝，
 * 沙灘與瀨長島露台正前方會自動留出缺口。舊版沿 `okinawaRoute` 五區動線鋪的
 * 灰白石板主幹道會斜切過度假區草地、直接鑽進白色露台建築底部，已整條移除：
 * 島上的動線改由中央石板大廣場與海岸木棧道負責。
 */
import {
  OKINAWA_COAST_RAIL_RADIUS,
  coastRailArcs,
  coastRailPostAngles,
} from '../../../features/okinawa/engine/okinawaCoast';
import { OKINAWA_VISUAL_RADIUS, OKINAWA_WATER_Y } from '../../../features/okinawa/engine/okinawaWorldLayout';
import { OKINAWA_MATS as M } from './zones/okinawaPalette';
import { GroundBlendBands } from './zones/okinawaGroundDecor';

const COAST_RADIUS = OKINAWA_COAST_RAIL_RADIUS;
/** 露台、沙灘與木橋入口都會在護欄上留缺口，麻繩因此分成數段鋪設。 */
const RAIL_ARCS = coastRailArcs();
/** 木樁一律立在每段麻繩的兩端與中段，繩尾不會懸空。 */
const RAIL_POST_ANGLES = coastRailPostAngles();

/** 蜿蜒海岸觀光步道：淺灘海水、沙色海岸圈與木樁繩欄。 */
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
    {/* 草地到沙灘的漸層過渡：不再是一圈硬邊草地直接切成沙色。 */}
    <GroundBlendBands radiusX={COAST_RADIUS - 0.9} fromColor="#a9c47f" toColor="#f4e8c1" innerRatio={0.86} steps={5} y={-0.014} />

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
    {RAIL_POST_ANGLES.map((angle) => <group key={`coast-post-${angle.toFixed(3)}`} position={[Math.cos(angle) * COAST_RADIUS, 0, Math.sin(angle) * COAST_RADIUS]}>
        <mesh position={[0, 0.32, 0]} material={M.wood} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 0.64, 6]} />
        </mesh>
        <mesh position={[0, 0.66, 0]} material={M.white}>
          <sphereGeometry args={[0.06, 8, 6]} />
        </mesh>
      </group>)}
  </group>;
}
