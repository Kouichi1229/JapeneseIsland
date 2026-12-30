'use client';

import { useEffect, useMemo } from 'react';
import {
  KINJO_STONE_PATH_LANE as LANE,
  KINJO_STONE_PATH_PALETTE as P,
} from '../../../../../../data/okinawa/kinjoStonePath';
import { KINJO_STONE_PATH_ISHIGANTO } from '../../../../../../features/okinawa/engine/kinjoStonePathLane';
import { KINJO_MATS } from './kinjoMaterials';
import { createVerticalTextTexture } from './kinjoTextures';

/** 左側石垣牆角的深灰岩「石敢當」石碑：正面由上而下直排三個字。 */
export function IshigantoStone() {
  const stone = KINJO_STONE_PATH_ISHIGANTO;
  const texture = useMemo(() => createVerticalTextTexture({
    width: 256,
    height: 512,
    background: P.ishiganto,
    color: '#DDD8CB',
    /* 逐字改寫成單一行，讓三個字自上而下垂直排列並置中。 */
    lines: [LANE.ishiganto.text.join('')],
    weathering: 320,
  }), []);
  useEffect(() => () => texture?.dispose(), [texture]);
  const bodyHeight = stone.height - 0.12;
  return <group position={[stone.x, 0, stone.z]} rotation={[0, stone.yaw, 0]}>
    <mesh position={[0, 0.06, 0]} material={KINJO_MATS.limestoneDark} castShadow receiveShadow>
      <boxGeometry args={[stone.width + 0.12, 0.12, stone.depth + 0.1]} />
    </mesh>
    <mesh position={[0, 0.12 + bodyHeight / 2, 0]} material={KINJO_MATS.ishiganto} castShadow receiveShadow>
      <boxGeometry args={[stone.width, bodyHeight, stone.depth]} />
    </mesh>
    <mesh position={[0, 0.12 + bodyHeight / 2, stone.depth / 2 + 0.003]}>
      <planeGeometry args={[stone.width * 0.84, bodyHeight * 0.88]} />
      {texture
        ? <meshStandardMaterial map={texture} roughness={0.96} />
        : <meshStandardMaterial color={P.ishiganto} roughness={0.96} />}
    </mesh>
  </group>;
}
