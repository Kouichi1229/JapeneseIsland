'use client';

/**
 * 戀愛心動島的玩家 3D 小人：跟隨 actor 座標、走路時上下彈跳，
 * 心動劇場期間固定面向演出角色。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../../types';
import CharacterModel from '../CharacterModel';

type LovePlayerActorProps = {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
  cutsceneFacing?: boolean;
  /** Reina Live 打 Call 應援：右手高舉紫光螢光棒隨拍揮舞。 */
  cheering?: boolean;
  /** 坐在長椅上：套用程序化坐姿（大腿前轉 90°、膝蓋彎折 90°、手臂微前傾）。 */
  sitting?: boolean;
  /** 傳送後的固定面向；玩家開始移動時自動解除。 */
  facingOverride?: React.MutableRefObject<number | null>;
};

export default function LovePlayerActor({
  actor, moving, direction, appearance, cutsceneFacing = false, cheering = false, sitting = false,
  facingOverride,
}: LovePlayerActorProps) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    if (!root.current) return;
    const time = clock.elapsedTime;
    state.current.moving = moving.current;
    if (moving.current && facingOverride) facingOverride.current = null;
    root.current.position.copy(actor.current);
    root.current.position.y += moving.current ? Math.abs(Math.sin(time * 11)) * 0.04 : 0;
    const forcedFacing = Boolean(facingOverride && facingOverride.current !== null);
    root.current.rotation.y = moving.current || cutsceneFacing || sitting || forcedFacing
      ? direction.current
      : Math.sin(time * 0.35) * 0.12;
  });
  return <group ref={root}><CharacterModel appearance={appearance} stateRef={state} penlightCheer={cheering} pose={sitting ? 'sit' : 'none'} /></group>;
}
