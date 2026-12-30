'use client';

import { KOKUSAI_BOLLARDS, KOKUSAI_CROSSWALK_Z, KOKUSAI_SIDEWALK_INNER, KOKUSAI_STREET } from '../../../../../data/okinawa/kokusaiDori';
import {
  OKINAWA_GROUND_BASE_Y,
  OKINAWA_ROAD_MARKING_Y,
  OKINAWA_ROAD_SURFACE_Y,
  OKINAWA_SIDEWALK_TOP_Y,
} from '../../../../../features/okinawa/engine/okinawaGroundLayers';
import { OKINAWA_MATS as M } from '../okinawaPalette';

const LENGTH = KOKUSAI_STREET.nearZ - KOKUSAI_STREET.farZ;
const CENTER_Z = (KOKUSAI_STREET.nearZ + KOKUSAI_STREET.farZ) / 2;
const ROAD_WIDTH = KOKUSAI_STREET.roadHalfWidth * 2;
const SIDEWALK_CENTER = KOKUSAI_SIDEWALK_INNER + KOKUSAI_STREET.sidewalkWidth / 2;
const SIDEWALK_THICKNESS = OKINAWA_SIDEWALK_TOP_Y - OKINAWA_GROUND_BASE_Y;

/** 斑馬線：沿 z 排列的寬白條，玩家可以從兩側人行道平順穿越馬路。 */
function Crosswalk() {
  const stripes = Array.from({ length: 8 }, (_, index) => KOKUSAI_CROSSWALK_Z - 1.4 + index * 0.4);
  return <group>
    {stripes.map((z) => <mesh key={`crosswalk-${z.toFixed(2)}`} position={[0, OKINAWA_ROAD_MARKING_Y, z]} rotation={[-Math.PI / 2, 0, 0]} material={M.crosswalk}>
      <planeGeometry args={[ROAD_WIDTH - 0.3, 0.24]} />
    </mesh>)}
  </group>;
}

/**
 * 国際通り商店街的柏油馬路：中央雙黃線、斑馬線、兩側石板人行道與車阻石柱。
 * 街道全程平地，行人高度維持 y = 0；路面、標線與人行道分層拉開，
 * 不再和分區地表底板共面閃爍。
 */
export function KokusaiRoad() {
  return <group>
    <mesh position={[0, OKINAWA_ROAD_SURFACE_Y, CENTER_Z]} rotation={[-Math.PI / 2, 0, 0]} material={M.asphalt} receiveShadow>
      <planeGeometry args={[ROAD_WIDTH, LENGTH]} />
    </mesh>
    {/* 路面中央的雙黃線 */}
    {[-0.13, 0.13].map((x) => <mesh key={`center-line-${x}`} position={[x, OKINAWA_ROAD_MARKING_Y, CENTER_Z]} rotation={[-Math.PI / 2, 0, 0]} material={M.roadLine}>
      <planeGeometry args={[0.09, LENGTH - 1.2]} />
    </mesh>)}
    {/* 白色車道邊線 */}
    {[-1, 1].map((side) => <mesh key={`edge-line-${side}`} position={[side * (KOKUSAI_STREET.roadHalfWidth - 0.16), OKINAWA_ROAD_MARKING_Y, CENTER_Z]} rotation={[-Math.PI / 2, 0, 0]} material={M.crosswalk}>
      <planeGeometry args={[0.08, LENGTH - 1.2]} />
    </mesh>)}
    <Crosswalk />
    {/* 兩側石板人行道與路緣石 */}
    {[-1, 1].map((side) => <group key={`sidewalk-${side}`}>
      <mesh position={[side * SIDEWALK_CENTER, OKINAWA_GROUND_BASE_Y + SIDEWALK_THICKNESS / 2, CENTER_Z]} material={M.stoneLight} receiveShadow castShadow>
        <boxGeometry args={[KOKUSAI_STREET.sidewalkWidth, SIDEWALK_THICKNESS, LENGTH]} />
      </mesh>
      <mesh position={[side * (KOKUSAI_SIDEWALK_INNER + 0.07), OKINAWA_SIDEWALK_TOP_Y - 0.01, CENTER_Z]} material={M.stoneDark} receiveShadow>
        <boxGeometry args={[0.14, 0.06, LENGTH]} />
      </mesh>
      {/* 石板接縫 */}
      {Array.from({ length: 23 }, (_, index) => KOKUSAI_STREET.farZ + 0.5 + index * 1.0).map((z) => <mesh
        key={`sidewalk-seam-${side}-${z.toFixed(1)}`}
        position={[side * SIDEWALK_CENTER, OKINAWA_SIDEWALK_TOP_Y + 0.001, z]}
        material={M.stoneDark}
      >
        <boxGeometry args={[KOKUSAI_STREET.sidewalkWidth, 0.006, 0.05]} />
      </mesh>)}
    </group>)}
    {/* 車阻石柱：擋住車輛開上人行道 */}
    {KOKUSAI_BOLLARDS.map(({ x, z }) => <group key={`bollard-${x.toFixed(1)}-${z.toFixed(1)}`} position={[x, 0, z]}>
      <mesh position={[0, 0.26, 0]} material={M.stone} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 0.52, 8]} />
      </mesh>
      <mesh position={[0, 0.54, 0]} material={M.stoneLight} castShadow>
        <sphereGeometry args={[0.1, 8, 6]} />
      </mesh>
    </group>)}
  </group>;
}
