'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getLoveGroundHeight, loveCutscenePlacement } from './loveLayout';
import { resolveLoveCameraPose } from '../../../features/love/selectors/loveCameraCollision';
import { loveTheaterCameraLimits, loveTheaterSceneFor } from '../../../features/love/selectors/loveTheaterScene';
import type { LoveNpcId } from '../../../features/love/types';

type LoveCutsceneCameraProps = {
  npcId?: LoveNpcId | null;
  target: { x: number; z: number };
  player: { current: THREE.Vector3 };
  direction: { current: number };
  moving: { current: boolean };
  portrait?: boolean;
};

/** 心動劇場運鏡：斜側方雙人特寫，位置與注視點帶極小幅正弦漂移。 */
export default function LoveCutsceneCamera({ npcId = null, target, player, direction, moving, portrait = false }: LoveCutsceneCameraProps) {
  const desired = useRef(new THREE.Vector3());
  const snapped = useRef(false);
  const placement = npcId ? loveCutscenePlacement(npcId) : null;
  const theaterKind = loveTheaterSceneFor(npcId);
  // 劇場站位的中點＝場景原點；用資料層的玩家站位先算，避免轉場剛開始 player 還留在舊位置。
  const center = placement
    ? { x: (target.x + placement.player.x) / 2, z: (target.z + placement.player.z) / 2 }
    : { x: (target.x + player.current.x) / 2, z: (target.z + player.current.z) / 2 };
  const limits = loveTheaterCameraLimits(theaterKind, center);

  useFrame(({ camera, clock }, delta) => {
    const time = clock.elapsedTime;
    const groundY = getLoveGroundHeight(target.x, target.z);
    // 直式手機水平視野窄，改成更遠的過肩斜側方，才能同時容納兩人。
    const side = portrait ? 2.0 : 3.6;
    const front = portrait ? 6.5 : 3.4;
    const baseX = target.x + side + Math.sin(time * 0.26) * 0.45;
    const baseZ = target.z + front + Math.cos(time * 0.21) * 0.32;
    const baseDistance = Math.hypot(baseX - center.x, baseZ - center.z);
    const pose = resolveLoveCameraPose({
      anchor: center,
      desired: { x: baseX, z: baseZ },
      npc: target,
      minNpcDistance: 2.6,
      // 近身對話時最多再往後退 1.6 倍，確保涼亭／工坊能完整入鏡。
      maxDistance: baseDistance * 1.6,
      ...limits,
    });
    desired.current.set(
      pose.x,
      groundY + 1.9 + Math.sin(time * 0.33) * 0.12,
      pose.z,
    );
    if (!snapped.current) {
      camera.position.copy(desired.current);
      snapped.current = true;
    } else {
      camera.position.lerp(desired.current, 1 - Math.exp(-delta * 4.2));
    }
    camera.lookAt(
      target.x + Math.sin(time * 0.35) * 0.12,
      groundY + 1.15,
      target.z + (portrait ? 1.2 : 0.9),
    );
    direction.current = Math.atan2(target.x - player.current.x, target.z - player.current.z);
    moving.current = false;
  });
  return null;
}
