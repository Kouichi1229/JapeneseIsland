'use client';

/**
 * 白川鄉 7 位冬夜 NPC 的動森 Q 版身體與頭部（純幾何，不動 `public/`）。
 *
 * 身體走共用的 `ChibiNpcBody`、頭部走共用的 `ChibiNpcHead`（頸部樞紐＋`ChibiHead`），
 * 與玩家主角、金澤店員完全同一套三頭身比例。
 *
 * 頭頸紅線：頭部群組直接掛在 `bodyGroup` 內、原點落在頸部樞紐 `neckAnchor`；
 * 身體前傾鞠躬（`bow`）或後退（`stepBack`）時頭部永遠跟著身體連動，
 * 點頭（`nod`）與歪頭（`tiltHead`）只旋轉這個樞紐，絕不搬動頭部 `position`。
 */
import type { MutableRefObject, ReactNode } from 'react';
import * as THREE from 'three';
import type { ShirakawaNpc } from '../../../../data/shirakawa/npcs';
import ChibiNpcBody from '../../../world/character/ChibiNpcBody';
import ChibiNpcHead from '../../../world/character/ChibiNpcHead';
import {
  NpcBeanie,
  NpcLowPonytail,
  PeakedCap,
  NpcSnowBrows,
} from '../../../world/character/ChibiNpcHeadwear';

/** 帽飾與髮型配件：全部掛在 `ChibiHead` 的頭殼座標內，跟著頭一起轉。 */
function NpcHeadwear({ npc }: { npc: ShirakawaNpc }) {
  const L = npc.look;
  return <>
    {L.hat === 'cap' && <PeakedCap cap={L.hatColor} band={L.hatBrim ?? L.hatColor} badge={L.trim} />}
    {L.hat === 'beanie' && <NpcBeanie color={L.hatColor} brim={L.hatBrim ?? L.hatColor} />}
    {L.lowPonytail && <NpcLowPonytail color={L.hair} tie={L.lowPonytail.tie} />}
    {L.brows && <NpcSnowBrows color={L.brows} />}
  </>;
}

export default function ShirakawaNpcBody({
  npc,
  children,
  bodyRef,
  torsoRef,
  headRef,
}: {
  npc: ShirakawaNpc;
  children?: ReactNode;
  bodyRef: MutableRefObject<THREE.Group | null>;
  /** 胸腔呼吸縮放只套在軀幹，不會把頭一起壓扁。 */
  torsoRef: MutableRefObject<THREE.Group | null>;
  headRef: MutableRefObject<THREE.Group | null>;
}) {
  return <group ref={bodyRef} name="shirakawa-npc-body">
    <group ref={torsoRef} name="shirakawa-npc-torso">
      <ChibiNpcBody wardrobe={npc.look} />
    </group>
    <ChibiNpcHead
      headRef={headRef}
      hairColor={npc.look.hair}
      skin={npc.look.skin}
      face={npc.look.face}
      blush={npc.look.blush !== false}
      headwear={<NpcHeadwear npc={npc} />}
    />
    {children}
  </group>;
}
