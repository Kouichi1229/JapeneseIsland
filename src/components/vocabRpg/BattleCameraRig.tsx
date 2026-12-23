'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BATTLE_CAMERA, battleCameraHome, frameBattleCamera } from './art/BattleStage3D';

export interface BattleCameraRigProps {
  attackPulse: number;
  ultimatePulse: number;
}

/**
 * 動態 3D 運鏡：
 * 待機時緩慢呼吸左右搖擺、攻擊時平滑推進追蹤彈道、奧義時拉近特寫並 3D 震動。
 */
export function BattleCameraRig({ attackPulse, ultimatePulse }: BattleCameraRigProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  // 舞台本身是短寬條，因此同時參考視窗長寬比：手機直向時 window 比例 < 1 就拉遠鏡頭。
  const narrowAspect = useMemo(() => {
    const stageAspect = size.width / Math.max(1, size.height);
    const viewportAspect = typeof window === 'undefined'
      ? stageAspect
      : window.innerWidth / Math.max(1, window.innerHeight);
    return Math.min(stageAspect, viewportAspect);
  }, [size.height, size.width]);
  const home = useMemo(() => battleCameraHome(narrowAspect), [narrowAspect]);
  const desired = useRef(new THREE.Vector3());
  const targetLook = useRef(BATTLE_CAMERA.look.clone());
  const currentLook = useRef(BATTLE_CAMERA.look.clone());
  const attackAt = useRef(-10);
  const ultimateAt = useRef(-10);
  const seen = useRef({ attack: attackPulse, ultimate: ultimatePulse });

  useLayoutEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) frameBattleCamera(camera, narrowAspect);
  }, [camera, narrowAspect]);

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    if (attackPulse !== seen.current.attack) {
      seen.current.attack = attackPulse;
      attackAt.current = elapsed;
    }
    if (ultimatePulse !== seen.current.ultimate) {
      seen.current.ultimate = ultimatePulse;
      ultimateAt.current = elapsed;
    }

    desired.current.copy(home);
    targetLook.current.copy(BATTLE_CAMERA.look);

    // 待機呼吸：鏡頭微幅左右搖擺，讓遠山與櫻花樹產生 3D 視差。
    desired.current.x += Math.sin(elapsed * 0.42) * 0.15;
    desired.current.y += Math.sin(elapsed * 0.7) * 0.06;
    targetLook.current.x += Math.sin(elapsed * 0.33) * 0.07;
    targetLook.current.y += Math.cos(elapsed * 0.5) * 0.03;

    const attackProgress = elapsed - attackAt.current;
    if (attackProgress >= 0 && attackProgress < 0.95) {
      const push = Math.sin(Math.min(1, attackProgress / 0.95) * Math.PI);
      desired.current.lerp(BATTLE_CAMERA.attack, push * 0.72);
      targetLook.current.lerp(BATTLE_CAMERA.attackLook, push * 0.8);
    }

    const ultimateProgress = elapsed - ultimateAt.current;
    if (ultimateProgress >= 0 && ultimateProgress < 1.7) {
      const zoom = Math.sin(Math.min(1, ultimateProgress / 1.7) * Math.PI);
      desired.current.lerp(BATTLE_CAMERA.ultimate, zoom);
      targetLook.current.lerp(BATTLE_CAMERA.ultimateLook, zoom);
      const shake = zoom * 0.07;
      desired.current.x += Math.sin(elapsed * 71) * shake;
      desired.current.y += Math.cos(elapsed * 83) * shake;
      targetLook.current.x += Math.sin(elapsed * 57) * shake * 0.6;
    }

    camera.position.lerp(desired.current, 0.09);
    currentLook.current.lerp(targetLook.current, 0.12);
    camera.lookAt(currentLook.current);
  });

  return null;
}

export default BattleCameraRig;
