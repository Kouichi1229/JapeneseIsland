'use client';

/**
 * Reina Live「打 Call 應援」時玩家右手握著的日系演唱會螢光棒。
 *
 * 銀白握柄＋紫羅蘭霓虹燈管（emissive 0xc084fc）＋頂端小星星，
 * 另有六顆上升消散的紫色星光愛心碎片。`handRef` 由 ChibiBody 每幀寫入
 * 右手掌心座標，因此螢光棒精準跟著高舉的手臂揮舞。
 * 幾何與材質只在 useMemo 建立一次，卸載時由 disposeKeepsakeObject 逐一釋放。
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { disposeKeepsakeObject, keepsakeMaterial } from './keepsakeMaterials';

/** 螢光棒霓虹紫：紫羅蘭星光，與舞台燈光同色系。 */
export const LOVE_PENLIGHT_GLOW = '#c084fc';
/** 揮舞節奏（Hz）：約每 0.31 秒來回一次，接近副歌拍點。 */
export const LOVE_PENLIGHT_SWING_HZ = 3.2;
/**
 * 右臂高舉到頭側的目標角度（rad，約舉高 46°）。
 * Q 版大頭半徑約 0.34，舉得再高上臂就會切進臉頰，
 * 因此以「手臂在頭部輪廓外側、螢光棒頂端高過頭頂」為準。
 */
export const PENLIGHT_ARM_RAISE = -0.8;
/** 隨拍左右揮舞的額外擺幅（rad）。 */
export const PENLIGHT_ARM_SWING = 0.12;

const SPARK_COUNT = 6;
const TIP_Y = 0.45;

type PenlightBuild = { root: THREE.Group; sparks: THREE.Mesh[] };

function buildPenlight(): PenlightBuild {
  const root = new THREE.Group();
  const gripMat = keepsakeMaterial('#f7f9fc', { roughness: 0.3, metalness: 0.55 });
  const ringMat = keepsakeMaterial('#b98cff', { roughness: 0.22, metalness: 0.5, emissive: LOVE_PENLIGHT_GLOW, emissiveIntensity: 0.9 });
  const tubeMat = keepsakeMaterial(LOVE_PENLIGHT_GLOW, {
    roughness: 0.14,
    metalness: 0.1,
    emissive: LOVE_PENLIGHT_GLOW,
    emissiveIntensity: 2.4,
  });
  const coreMat = keepsakeMaterial('#ffffff', { roughness: 0.1, emissive: '#f3e8ff', emissiveIntensity: 2.8 });
  const starMat = keepsakeMaterial('#f8f0ff', { roughness: 0.12, metalness: 0.3, emissive: LOVE_PENLIGHT_GLOW, emissiveIntensity: 2.2 });

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.024, 0.13, 10), gripMat);
  grip.position.y = 0.065;
  root.add(grip);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0055, 5, 14), ringMat);
  ring.position.y = 0.132;
  ring.rotation.x = Math.PI * 0.5;
  root.add(ring);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 12), tubeMat);
  tube.position.y = 0.29;
  root.add(tube);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 8), coreMat);
  core.position.y = 0.29;
  root.add(core);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), starMat);
  star.position.y = TIP_Y;
  star.rotation.z = Math.PI * 0.25;
  root.add(star);

  const sparks: THREE.Mesh[] = [];
  for (let index = 0; index < SPARK_COUNT; index += 1) {
    const sparkMat = keepsakeMaterial(LOVE_PENLIGHT_GLOW, {
      roughness: 0.2,
      emissive: '#e9d5ff',
      emissiveIntensity: 1.8,
      transparent: true,
      opacity: 0.9,
    });
    const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), sparkMat);
    spark.position.y = TIP_Y;
    root.add(spark);
    sparks.push(spark);
  }

  return { root, sparks };
}

type PenlightAttachmentProps = {
  /** ChibiBody 右手掌心座標（角色本地座標系）。 */
  handRef: React.MutableRefObject<THREE.Vector3 | null>;
  /** 應援中：手臂高舉揮舞時顯示螢光棒，結束後自動隱藏。 */
  active: boolean;
};

export default function PenlightAttachment({ handRef, active }: PenlightAttachmentProps) {
  const group = useRef<THREE.Group>(null);
  const built = useMemo(buildPenlight, []);

  useEffect(() => () => disposeKeepsakeObject(built.root), [built]);

  useFrame(({ clock }) => {
    const node = group.current;
    if (!node) return;
    const hand = handRef.current;
    // 尚未量到掌心座標時不顯示，避免螢光棒第一幀閃現在腳邊。
    node.visible = active && Boolean(hand);
    if (!active || !hand) return;
    node.position.set(hand.x, hand.y + 0.01, hand.z + 0.06);
    const time = clock.elapsedTime;
    // 左右揮舞打 Call：手臂本身也跟拍擺動（見 CharacterModel 的 penlightCheer）。
    node.rotation.z = Math.sin(time * LOVE_PENLIGHT_SWING_HZ * Math.PI * 2) * 0.42;
    node.rotation.x = -0.16 + Math.sin(time * 3.1) * 0.06;
    built.sparks.forEach((spark, index) => {
      const cycle = (time * 0.62 + index / SPARK_COUNT) % 1;
      spark.position.set(
        Math.sin(index * 2.1 + time * 3.2) * 0.07,
        TIP_Y + 0.04 + cycle * 0.3,
        Math.cos(index * 1.7 + time * 2.4) * 0.05,
      );
      spark.scale.setScalar(0.5 + cycle * 0.6);
      (spark.material as THREE.MeshStandardMaterial).opacity = (1 - cycle) * 0.85;
      spark.rotation.z = time * 3.4 + index;
    });
  });

  return <group ref={group}>
    <primitive object={built.root} />
  </group>;
}
