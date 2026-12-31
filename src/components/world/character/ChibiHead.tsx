/**
 * Q 版頭部：頭型、五官貼圖與髮型的組裝與資源釋放。
 */
import { useEffect, useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../../types';
import { chibiMouthStyleFor, eyeIndexForStyle, SKIN_TONE_HEX } from '../../../data/cosmetics';
import {
  createChibiFaceOverlay,
  createChibiHairGroup,
  createChibiHeadMesh,
  getChibiFaceTexture,
} from '../../avatar/ChibiHeadAndHair';

export const HEAD_RADIUS = 0.42;

export function ChibiHead({
  appearance,
  hairColor,
  mouthOverride,
  skinHex,
  blush = true,
}: {
  appearance: CharacterAppearance;
  hairColor: string;
  mouthOverride?: 'smile' | 'cat' | 'open' | 'cool';
  /** 覆寫頭殼膚色（NPC 造型用）；不填就照外觀色票。 */
  skinHex?: string;
  /** 關閉臉頰腮紅（中性少年 NPC）；玩家預設保留。 */
  blush?: boolean;
}) {
  const skin = skinHex ?? SKIN_TONE_HEX[appearance.skinTone] ?? SKIN_TONE_HEX.porcelain;
  const eyeIndex = eyeIndexForStyle(appearance.eyeStyle);
  const mouthStyle = mouthOverride ?? chibiMouthStyleFor(appearance.mouthStyle);

  const head = useMemo(() => createChibiHeadMesh(HEAD_RADIUS, skin), [skin]);
  // 五官層由頭殼的同一份變形推開固定間距，不需再額外拉長 z（拉長會讓側臉穿出頭殼）。
  const face = useMemo(() => createChibiFaceOverlay(HEAD_RADIUS), []);
  const hair = useMemo(
    () => createChibiHairGroup(appearance.hairStyle, hairColor, HEAD_RADIUS),
    [appearance.hairStyle, hairColor],
  );

  // 換眼型／嘴型只替換貼圖，不重建頭型與五官幾何。
  useLayoutEffect(() => {
    const material = face.material as THREE.MeshBasicMaterial;
    material.map = getChibiFaceTexture(eyeIndex, mouthStyle, undefined, blush);
    material.needsUpdate = true;
  }, [eyeIndex, face, mouthStyle, blush]);

  useEffect(() => () => disposeChibiObject(head), [head]);
  useEffect(() => () => disposeChibiObject(face), [face]);
  useEffect(() => () => disposeChibiObject(hair), [hair]);

  // 頭型與五官層必須共用同一個父群組、同一個原點，正臉才會一起朝 +Z。
  return <group name="ChibiHeadAssembly">
    <primitive object={head} />
    <primitive object={face} />
    <primitive object={hair} />
  </group>;
}

export function disposeChibiObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => material.dispose());
  });
}

