'use client';

/**
 * 單一冬夜 NPC：接觸陰影、身體微動作、頭頂日文提示氣泡與點擊互動。
 *
 * 站位高度一律查 `shirakawaNpcGroundY`（城跡展望台的老爺爺因此站在平台上），
 * 腳底圓片貼地不懸空；被搭話時播放資料指定的微動作（鞠躬／點頭／歪頭）。
 *
 * 頭頸零分離：`headPivot` 是 `bodyGroup` 的子節點（見 `ShirakawaNpcBody`），
 * 點頭 `headNodX` 與歪頭 `headTiltZ` 只寫旋轉，鞠躬 `leanX`／後退 `stepZ`
 * 由身體群組帶動整顆頭；這裡沒有任何一行會改動頭部的 `position`。
 */
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { ShirakawaNpc, ShirakawaNpcAction } from '../../../../data/shirakawa/npcs';
import {
  shirakawaNpcActionDone,
  shirakawaNpcPose,
} from '../../../../features/shirakawa/engine/shirakawaNpcMotion';
import { SHIRAKAWA_NPC_SHADOW_Y, shirakawaNpcGroundY } from '../../../../features/shirakawa/engine/shirakawaNpcPlacement';
import { CHIBI_NPC_RIG } from '../../../../data/character/chibiNpcRig';
import ShirakawaNpcBody from './ShirakawaNpcBody';
import ShirakawaNpcProps, { NpcTripod } from './ShirakawaNpcProps';

export default function ShirakawaNpcActor({
  npc,
  onTalk,
  highlighted = false,
  reaction,
}: {
  npc: ShirakawaNpc;
  onTalk?: (npc: ShirakawaNpc) => void;
  highlighted?: boolean;
  /** 對話選項按下時由外層丟進來的微動作事件。 */
  reaction?: { action: ShirakawaNpcAction; nonce: number } | null;
}) {
  const root = useRef<THREE.Group>(null);
  const step = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const clockRef = useRef(0);
  const action = useRef<{ name: ShirakawaNpcAction; start: number }>({ name: 'idle', start: 0 });
  const groundY = shirakawaNpcGroundY(npc);
  // 三頭身骨架原始高 1.45m；資料身高只調整整體縮放，比例不變。
  const scale = npc.height / CHIBI_NPC_RIG.height;

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    clockRef.current = elapsed;
    if (action.current.name !== 'idle' && shirakawaNpcActionDone(action.current.name, elapsed - action.current.start)) {
      action.current = { name: 'idle', start: elapsed };
    }
    const pose = shirakawaNpcPose(action.current.name, elapsed - action.current.start);
    if (step.current) step.current.position.z = pose.stepZ * scale;
    if (body.current) {
      body.current.position.y = pose.bodyY * scale;
      body.current.rotation.x = pose.leanX;
    }
    if (torso.current) torso.current.scale.y = pose.bodyScaleY;
    if (head.current) {
      // 只旋轉頸部樞紐：點頭與歪頭都不會讓頭離開衣領。
      head.current.rotation.x = pose.headNodX;
      head.current.rotation.z = pose.headTiltZ;
    }
  });

  // 對話浮層的選項一按下，3D 角色立刻演出對應的點頭／歪頭／後退。
  useEffect(() => {
    if (!reaction) return;
    action.current = { name: reaction.action, start: clockRef.current };
  }, [reaction?.nonce]);

  const talk = () => {
    action.current = { name: npc.motion, start: clockRef.current };
    onTalk?.(npc);
  };
  const hover = () => { document.body.style.cursor = 'pointer'; };
  const leave = () => { document.body.style.cursor = 'auto'; };

  return <group
    ref={root}
    position={[npc.x, groundY, npc.z]}
    rotation={[0, npc.facing, 0]}
    onClick={onTalk ? (event) => { event.stopPropagation(); talk(); } : undefined}
    onPointerOver={onTalk ? hover : undefined}
    onPointerOut={onTalk ? leave : undefined}
  >
    <group ref={step}>
      {/* 腳底接觸陰影：貼地圓片，角色不會看起來浮空 */}
      <mesh position={[0, SHIRAKAWA_NPC_SHADOW_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[npc.shadowRadius, 22]} />
        <meshBasicMaterial color="#1B2430" transparent opacity={0.26} depthWrite={false} toneMapped={false} />
      </mesh>
      <group scale={scale}>
        <ShirakawaNpcBody npc={npc} bodyRef={body} torsoRef={torso} headRef={head}>
          <ShirakawaNpcProps npc={npc} />
        </ShirakawaNpcBody>
      </group>
      {/* 三腳架不吃角色縮放：雲台固定在 1.35m，相機一定在腳架頂端而不是插在雪地裡。 */}
      {npc.prop === 'camera' && <NpcTripod />}
    </group>
    <Html position={[0, npc.height + 0.22, 0]} center distanceFactor={13} zIndexRange={[1, 8]} style={{ pointerEvents: 'none' }}>
      <span className={`shirakawa-npc-bubble${highlighted ? ' is-target' : ''}`} lang="ja">{npc.hintJa}</span>
    </Html>
  </group>;
}
