'use client';

/**
 * 玩家 Q 版主角：雪地上走路彈跳、面向移動方向，腳底帶一片接觸陰影。
 *
 * 走動姿勢沿用全站共用的 `CharacterModel`（`stateRef.moving` 驅動擺手與抬腿），
 * 這一層只負責把 `actor` 的位置、朝向與彈跳寫進 group。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../../types';
import { SHIRAKAWA_PLAYER } from '../../../data/shirakawa/player';
import CharacterModel from '../../world/CharacterModel';

export default function ShirakawaPlayer({
  actor,
  moving,
  direction,
  appearance,
}: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const target = root.current;
    if (!target) return;
    state.current.moving = moving.current;
    target.position.set(actor.current.x, actor.current.y, actor.current.z);
    target.position.y += moving.current ? Math.abs(Math.sin(t * 10.5)) * 0.045 : 0;
    // 停下時保留最後的面向，只做很慢的收斂，不會突然轉回 +z。
    target.rotation.y = moving.current
      ? direction.current
      : THREE.MathUtils.damp(target.rotation.y, direction.current, 4, delta);
  });

  return <group ref={root}>
    {/* 腳底接觸陰影：貼在雪面，角色不會看起來浮空 */}
    <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[SHIRAKAWA_PLAYER.shadowRadius, 22]} />
      <meshBasicMaterial color="#1B2430" transparent opacity={0.28} depthWrite={false} toneMapped={false} />
    </mesh>
    <CharacterModel appearance={appearance} stateRef={state} showPet={false} />
  </group>;
}
