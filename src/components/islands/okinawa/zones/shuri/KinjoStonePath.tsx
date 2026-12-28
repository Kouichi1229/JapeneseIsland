'use client';

/**
 * 金城町石畳道的石板步道本體。
 *
 * 從「金城町石畳道」木牌旁的水平前庭轉上石疊坡道，一路鋪到丘陵平台北緣；
 * 石板排列與板面高度全部來自 `features/okinawa/engine/kinjoStonePath`，
 * 場景只負責把同一份資料畫出來，因此步道永遠貼著坡面。
 */
import { KINJO_STONE_PATH } from '../../../../../data/okinawa/kinjoStonePath';
import { KINJO_STONE_PATH_SLABS } from '../../../../../features/okinawa/engine/kinjoStonePath';
import { OKINAWA_MATS as M } from '../okinawaPalette';

const TONES = [M.stone, M.stoneLight, M.stoneDark] as const;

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
  </group>;
}

export default KinjoStonePath;
