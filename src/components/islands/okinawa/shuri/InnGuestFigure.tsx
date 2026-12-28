'use client';

/**
 * 住宿第三幕的玩家小人物：拿到書籤時平滑轉身面向鏡頭，
 * 演出結束後右手改提著 3D 三線書籤（比照刨冰手持系統）。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../../../world/CharacterModel';
import type { CharacterAppearance } from '../../../../types';

const PLAYER_POSITION: [number, number, number] = [-1.2, 0, 1.45];
const FACING_INN = 2.0;
const FACING_CAMERA = 0;

export default function InnGuestFigure({
  appearance,
  faceCamera,
  heldBookmark,
}: {
  appearance: CharacterAppearance;
  /** 第三幕贈送書籤時轉身面向鏡頭。 */
  faceCamera: boolean;
  /** 演出結束後右手提著書籤。 */
  heldBookmark: boolean;
}) {
  const outer = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!outer.current) return;
    outer.current.rotation.y = THREE.MathUtils.damp(
      outer.current.rotation.y,
      faceCamera ? FACING_CAMERA : FACING_INN,
      6,
      delta,
    );
  });
  return <group ref={outer} position={PLAYER_POSITION} rotation={[0, FACING_INN, 0]}>
    <CharacterModel appearance={appearance} showPet={false} heldBookmark={heldBookmark} />
  </group>;
}
