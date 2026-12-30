'use client';

import { useEffect, useMemo } from 'react';
import {
  KINJO_STONE_PATH_LANE as LANE,
  KINJO_STONE_PATH_PALETTE as P,
} from '../../../../../../data/okinawa/kinjoStonePath';
import { KINJO_STONE_PATH_ENTRANCE_SIGN } from '../../../../../../features/okinawa/engine/kinjoStonePathLane';
import { KINJO_MATS } from './kinjoMaterials';
import { createVerticalTextTexture } from './kinjoTextures';

const SIGN = LANE.entranceSign;

/**
 * 石疊道入口右側草叢旁的地標牌：風化原木方柱立牌、小斜屋頂，
 * 正面以 CanvasTexture 直排「県指定 名勝 金城町石畳道 入口」。
 */
export function KinjoEntranceSign() {
  const sign = KINJO_STONE_PATH_ENTRANCE_SIGN;
  const texture = useMemo(() => createVerticalTextTexture({
    width: 384,
    height: 832,
    background: P.signWood,
    color: '#221C16',
    lines: sign.lines,
    weathering: 420,
  }), [sign.lines]);
  useEffect(() => () => texture?.dispose(), [texture]);
  const roofAngle = Math.atan2(SIGN.roofRise, SIGN.roofWidth / 2);
  const roofY = SIGN.postHeight + 0.02;

  return <group position={[sign.x, 0, sign.z]} rotation={[0, sign.yaw, 0]}>
    <mesh position={[0, 0.08, 0]} material={KINJO_MATS.limestoneDark} castShadow receiveShadow>
      <boxGeometry args={[SIGN.postWidth + 0.14, 0.16, SIGN.postWidth + 0.14]} />
    </mesh>
    <mesh position={[0, SIGN.postHeight / 2, 0]} material={KINJO_MATS.signWood} castShadow receiveShadow>
      <boxGeometry args={[SIGN.postWidth, SIGN.postHeight, SIGN.postWidth]} />
    </mesh>
    <mesh
      position={[0, SIGN.panelBottom + SIGN.panelHeight / 2, SIGN.postWidth / 2 + 0.03]}
      material={KINJO_MATS.signWood}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[SIGN.panelWidth, SIGN.panelHeight, 0.06]} />
    </mesh>
    <mesh position={[0, SIGN.panelBottom + SIGN.panelHeight / 2, SIGN.postWidth / 2 + 0.062]}>
      <planeGeometry args={[SIGN.panelWidth * 0.92, SIGN.panelHeight * 0.92]} />
      {texture
        ? <meshStandardMaterial map={texture} roughness={0.94} />
        : <meshStandardMaterial color={P.signWood} roughness={0.94} />}
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={`kinjo-sign-roof-${side}`}
      position={[side * SIGN.roofWidth / 4, roofY + SIGN.roofRise / 2, 0]}
      rotation={[0, 0, -side * roofAngle]}
      material={KINJO_MATS.signRoof}
      castShadow
    >
      <boxGeometry args={[SIGN.roofWidth / 2 + 0.05, SIGN.roofThickness, SIGN.roofDepth]} />
    </mesh>)}
    <mesh position={[0, roofY + SIGN.roofRise + 0.02, 0]} material={KINJO_MATS.signRoof} castShadow>
      <boxGeometry args={[0.1, 0.07, SIGN.roofDepth + 0.02]} />
    </mesh>
  </group>;
}
