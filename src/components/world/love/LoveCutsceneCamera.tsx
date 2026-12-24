'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getLoveGroundHeight } from './loveLayout';

type LoveCutsceneCameraProps = {
  target: { x: number; z: number };
  player: { current: THREE.Vector3 };
  direction: { current: number };
  moving: { current: boolean };
  portrait?: boolean;
};

/** 心動劇場運鏡：斜側方雙人特寫，位置與注視點帶極小幅正弦漂移。 */
export default function LoveCutsceneCamera({ target, player, direction, moving, portrait = false }: LoveCutsceneCameraProps) {
  const desired = useRef(new THREE.Vector3());
  useFrame(({ camera, clock }, delta) => {
    const time = clock.elapsedTime;
    const groundY = getLoveGroundHeight(target.x, target.z);
    // 直式手機水平視野窄，改成更遠的過肩斜側方，才能同時容納兩人。
    const side = portrait ? 2.0 : 3.6;
    const front = portrait ? 6.5 : 3.4;
    desired.current.set(
      target.x + side + Math.sin(time * 0.26) * 0.45,
      groundY + 1.9 + Math.sin(time * 0.33) * 0.12,
      target.z + front + Math.cos(time * 0.21) * 0.32,
    );
    camera.position.lerp(desired.current, 1 - Math.exp(-delta * 4.2));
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
