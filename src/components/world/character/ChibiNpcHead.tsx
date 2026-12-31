'use client';

/**
 * NPC 頭部組裝：頸部樞紐 → 頸部連接圓柱 → 縮放後的 `ChibiHead`。
 *
 * 這個群組的原點就是頸部樞紐（`CHIBI_NPC_RIG.neckPivotY`），
 * 只允許被旋轉（點頭／歪頭），`position` 一律由父層身體決定；
 * 因此身體前傾鞠躬或後退時，頭永遠跟著身體連動，不會與衣領分離。
 */
import type { MutableRefObject, ReactNode } from 'react';
import * as THREE from 'three';
import type { ChibiNpcFace } from '../../../data/character/chibiNpcRig';
import {
  CHIBI_NPC_HEAD_OFFSET_Y,
  CHIBI_NPC_RIG,
  chibiNpcAppearance,
  chibiNpcNeckConnector,
} from '../../../data/character/chibiNpcRig';
import { ChibiHead } from './ChibiHead';

export default function ChibiNpcHead({
  headRef,
  hairColor,
  skin,
  face,
  blush = true,
  headwear,
}: {
  headRef: MutableRefObject<THREE.Group | null>;
  hairColor: string;
  /** 頭殼與頸部圓柱的膚色。 */
  skin: string;
  face?: Partial<ChibiNpcFace>;
  /** 關閉腮紅（中性少年）。 */
  blush?: boolean;
  headwear?: ReactNode;
}) {
  const connector = chibiNpcNeckConnector();
  return <group ref={headRef} name="npc-neck-pivot" position={[0, CHIBI_NPC_RIG.neckPivotY, 0]}>
    <mesh name="npc-neck-joint" position={[0, connector.localY, 0]}>
      <cylinderGeometry args={[connector.radius, connector.radius * 1.06, connector.height, 12]} />
      <meshStandardMaterial color={skin} roughness={0.78} />
    </mesh>
    <group name="npc-head-scale" position={[0, CHIBI_NPC_HEAD_OFFSET_Y, 0]} scale={CHIBI_NPC_RIG.headScale}>
      <ChibiHead appearance={chibiNpcAppearance(face)} hairColor={hairColor} skinHex={skin} blush={blush} />
      {headwear}
    </group>
  </group>;
}
