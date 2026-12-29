'use client';

/**
 * 金城町石畳道的石板步道本體。
 *
 * 從「金城町石畳道」木牌旁的水平前庭往西南的開闊草地鋪 8m，
 * 再從西側端點朝草地內側直角轉彎續鋪 7m，形成 L 型的琉球石灰岩古道；
 * 石板排列、兩側石垣與石燈籠的位置全部來自
 * `features/okinawa/engine/kinjoStonePath`，場景只負責把同一份資料畫出來，
 * 因此步道永遠貼著地面、石垣也永遠不會壓到石板。
 */
import { KINJO_STONE_PATH } from '../../../../../data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_LANTERNS,
  KINJO_STONE_PATH_SLABS,
  KINJO_STONE_PATH_WALLS,
} from '../../../../../features/okinawa/engine/kinjoStonePath';
import { OKINAWA_MATS as M } from '../okinawaPalette';

const TONES = [M.stone, M.stoneLight, M.stoneDark] as const;

/** 和風石燈籠：基座、竿、火袋與四角笠。 */
function StoneLantern({ x, z }: { x: number; z: number }) {
  const { baseWidth, baseHeight, capWidth, height } = KINJO_STONE_PATH.lanterns;
  return <group position={[x, 0, z]}>
    <mesh position={[0, baseHeight / 2, 0]} material={M.stoneDark} castShadow receiveShadow>
      <boxGeometry args={[baseWidth, baseHeight, baseWidth]} />
    </mesh>
    <mesh position={[0, (baseHeight + height) / 2, 0]} material={M.stone} castShadow>
      <boxGeometry args={[capWidth * 0.55, height - baseHeight, capWidth * 0.55]} />
    </mesh>
    <mesh position={[0, height, 0]} material={M.glow}>
      <boxGeometry args={[capWidth * 0.5, 0.14, capWidth * 0.5]} />
    </mesh>
    <mesh position={[0, height + 0.12, 0]} rotation={[0, Math.PI / 4, 0]} material={M.stoneLight} castShadow>
      <coneGeometry args={[capWidth * 0.95, 0.18, 4]} />
    </mesh>
  </group>;
}

export function KinjoStonePath() {
  const thickness = KINJO_STONE_PATH.slabThickness;
  return <group>
    {KINJO_STONE_PATH_SLABS.map((slab, index) => <mesh
      key={`kinjo-slab-${index}`}
      position={[slab.x, slab.topY - thickness / 2, slab.z]}
      rotation={[0, slab.yaw, 0]}
      material={TONES[slab.tone]}
      receiveShadow
    >
      <boxGeometry args={[slab.width, thickness, slab.depth]} />
    </mesh>)}
    {KINJO_STONE_PATH_WALLS.map((wall, index) => <mesh
      key={`kinjo-wall-${index}`}
      position={[wall.x, wall.height / 2, wall.z]}
      rotation={[0, wall.yaw, 0]}
      material={index % 2 ? M.stoneDark : M.stone}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[wall.width, wall.height, wall.length]} />
    </mesh>)}
    {KINJO_STONE_PATH_LANTERNS.map((lantern, index) => <StoneLantern
      key={`kinjo-lantern-${index}`}
      x={lantern.x}
      z={lantern.z}
    />)}
  </group>;
}

export default KinjoStonePath;
