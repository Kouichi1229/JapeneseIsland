'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../../types';
import CharacterModel, { type CheerHandAnchors } from '../CharacterModel';
import { YATAI_FOOD_INFO, type YataiFoodId } from '../CanalYataiArt';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';
import type { CanalPose } from './canalSceneConfig';

/** 手繪 Q 版歡呼線條：從掌心頂端往上呈 \ | / 放射的短直線。 */
const CHEER_TICKS = [
  { angle: -0.62, length: 0.13 },
  { angle: -0.2, length: 0.18 },
  { angle: 0.2, length: 0.18 },
  { angle: 0.62, length: 0.13 },
] as const;

/**
 * 「萬歲」姿勢的漫畫風歡呼線條：貼合實際手部錨點，在雙手掌心正上方各畫
 * 四條短直線，隨節奏輕微伸縮閃爍，不再像兩側放拉炮的長弧線。
 */
function CheerMotionArcs({ handsRef }: { handsRef: React.MutableRefObject<CheerHandAnchors | null> }) {
  const sideRefs = useRef<Array<THREE.Group | null>>([null, null]);
  const materials = useMemo(() => [0, 1].map((index) => new THREE.MeshBasicMaterial({
    color: index === 0 ? '#fffdf2' : '#ffe6a3',
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    toneMapped: false,
  })), []);

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const hands = handsRef.current;
    sideRefs.current.forEach((side, sideIndex) => {
      if (!side) return;
      const anchor = hands ? (sideIndex === 0 ? hands.right : hands.left) : null;
      side.position.set(
        anchor ? anchor.x : (sideIndex === 0 ? -0.52 : 0.52),
        anchor ? anchor.y + 0.03 : 1.16,
        anchor ? anchor.z + 0.03 : 0.2,
      );
      side.children.forEach((child, index) => {
        const wobble = Math.sin(time * 6.2 + index * 1.15 + sideIndex * 1.8);
        const mesh = child as THREE.Mesh;
        mesh.scale.set(1, 0.92 + wobble * 0.12, 1);
        const material = mesh.material as THREE.MeshBasicMaterial;
        material.opacity = 0.58 + Math.abs(wobble) * 0.38;
      });
    });
  });

  return <group>
    {[0, 1].map((sideIndex) => <group key={`cheer-ticks-${sideIndex}`} ref={(node) => { sideRefs.current[sideIndex] = node; }}>
      {CHEER_TICKS.map((tick, index) => <mesh
        key={`cheer-tick-${index}`}
        position={[0, tick.length / 2, 0]}
        rotation={[0, 0, tick.angle]}
        material={materials[index % materials.length]}
      >
        <boxGeometry args={[0.016, tick.length, 0.016]} />
      </mesh>)}
    </group>)}
  </group>;
}

function PicnicMat() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#fffaf2';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(205,60,65,.55)';
    for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 32, 256);
    for (let y = 0; y < 256; y += 64) ctx.fillRect(0, y, 256, 32);
    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 2);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture?.dispose(), [texture]);
  return <mesh rotation={[-Math.PI / 2, 0, 0.08]} position={[0.34, 0.018, 0.22]} receiveShadow>
    <planeGeometry args={[1.75, 1.2]} />
    <meshStandardMaterial map={texture ?? undefined} color={texture ? '#ffffff' : '#f3cfc9'} roughness={0.95} side={THREE.DoubleSide} />
  </mesh>;
}

function PicnicBento() {
  return <group position={[0.62, 0.03, 0.34]} rotation={[0, -0.24, 0]}>
    {/* 雙層漆器便當盒 */}
    <mesh position={[0, 0.055, 0]} castShadow>
      <boxGeometry args={[0.4, 0.11, 0.3]} />
      <meshStandardMaterial color="#8f2f2f" roughness={0.42} />
    </mesh>
    <mesh position={[0, 0.165, 0]} castShadow>
      <boxGeometry args={[0.36, 0.11, 0.27]} />
      <meshStandardMaterial color="#b23a3a" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.225, 0]}>
      <boxGeometry args={[0.37, 0.014, 0.28]} />
      <meshStandardMaterial color="#f4d58a" roughness={0.35} metalness={0.25} />
    </mesh>
    {/* 上層：白飯、鮭魚、玉子燒與綠葉 */}
    <mesh position={[-0.09, 0.245, 0.02]} scale={[1, 0.3, 0.9]}>
      <sphereGeometry args={[0.085, 10, 8]} />
      <meshStandardMaterial color="#fff8ea" roughness={0.85} flatShading />
    </mesh>
    <mesh position={[0.08, 0.25, 0.01]} rotation={[0, 0.3, 0]} scale={[1.25, 0.35, 0.8]}>
      <sphereGeometry args={[0.075, 10, 8]} />
      <meshStandardMaterial color="#ef8a6a" roughness={0.6} flatShading />
    </mesh>
    <mesh position={[-0.09, 0.255, -0.08]}>
      <boxGeometry args={[0.1, 0.035, 0.06]} />
      <meshStandardMaterial color="#f2cf62" roughness={0.6} flatShading />
    </mesh>
    <mesh position={[0.11, 0.255, -0.09]} rotation={[0, 0.4, 0]}>
      <boxGeometry args={[0.06, 0.02, 0.05]} />
      <meshStandardMaterial color="#6aa34f" roughness={0.7} flatShading />
    </mesh>
    {/* 下層露出的和菓子與竹籤 */}
    <mesh position={[0.2, 0.07, 0.08]} scale={[1, 0.5, 1]}>
      <sphereGeometry args={[0.045, 8, 6]} />
      <meshStandardMaterial color="#f4b6c2" roughness={0.6} flatShading />
    </mesh>
  </group>;
}

function PicnicTea() {
  return <group position={[0.26, 0.03, 0.08]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.065, 0.055, 0.09, 12]} />
      <meshStandardMaterial color="#6f9e57" roughness={0.58} flatShading />
    </mesh>
    <mesh position={[0, 0.046, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.052, 0.052, 0.008, 12]} />
      <meshStandardMaterial color="#b6d38f" roughness={0.24} metalness={0.05} />
    </mesh>
    <mesh position={[0.075, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
      <torusGeometry args={[0.032, 0.008, 5, 12]} />
      <meshStandardMaterial color="#5f8f4b" roughness={0.6} />
    </mesh>
  </group>;
}

function TastingHearts({ tasteKey }: { tasteKey: number }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.18);
    shape.bezierCurveTo(0.16, 0.4, 0.46, 0.24, 0.24, 0.02);
    shape.bezierCurveTo(0.14, -0.08, 0, -0.18, 0, -0.28);
    shape.bezierCurveTo(0, -0.18, -0.14, -0.08, -0.24, 0.02);
    shape.bezierCurveTo(-0.46, 0.24, -0.16, 0.4, 0, 0.18);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 1, steps: 1 });
  }, []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#ff7d9c',
    emissive: '#ff4d79',
    emissiveIntensity: 1.8,
    roughness: 0.36,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    toneMapped: false,
  }), []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  const start = useRef(-1);
  const lastKey = useRef(-1);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (tasteKey !== lastKey.current) {
      lastKey.current = tasteKey;
      start.current = time;
    }
    const elapsed = start.current >= 0 ? time - start.current : 99;
    const active = elapsed >= 0 && elapsed < 1.9;
    if (!group.current) return;
    group.current.visible = active;
    if (!active) return;
    group.current.children.forEach((child, index) => {
      const life = Math.min(1, Math.max(0, (elapsed - index * 0.07) / 1.25));
      child.position.set(
        Math.sin(index * 2.3 + elapsed * 3.1) * (0.16 + life * 0.14),
        0.1 + life * 0.8,
        Math.cos(index * 1.7 + elapsed * 2.6) * 0.16,
      );
      child.scale.setScalar(0.02 + Math.sin(life * Math.PI) * 0.15);
      child.rotation.z = Math.sin(elapsed * 2.2 + index) * 0.45;
    });
  });
  return <group ref={group} position={[0, 1.28, 0.1]} visible={false}>
    {[0, 1, 2, 3, 4].map((index) => <mesh key={index} geometry={geometry} material={material} />)}
  </group>;
}

export function CanalAdventurer({ actor, moving, direction, appearance, pose, celebrate, heldFood, tasting, photoMode }: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
  pose: CanalPose;
  celebrate: number;
  heldFood: YataiFoodId | null;
  tasting: { id: YataiFoodId; key: number } | null;
  photoMode: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const cheerHands = useRef<CheerHandAnchors | null>(null);
  const state = useRef({ moving: false });
  const { camera } = useThree();
  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    const time = clock.elapsedTime;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.y += moving.current ? Math.abs(Math.sin(time * 11)) * 0.04 : 0;
    if (pose === 'cheer' && !moving.current) root.current.position.y += Math.abs(Math.sin(time * 4.4)) * 0.1;
    const faceFront = Boolean(tasting) || photoMode || pose !== 'none' || (Boolean(heldFood) && !moving.current);
    if (faceFront) {
      // 試吃與拍照時面向鏡頭，方便拍下正臉與手上的美食。
      const target = Math.atan2(camera.position.x - actor.current.x, camera.position.z - actor.current.z);
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, target, 7, delta);
    } else {
      root.current.rotation.y = moving.current ? direction.current : Math.sin(time * 0.3) * 0.2;
    }
  });
  return <group ref={root}>
    <group rotation={[0, 0, pose === 'peace' ? 0.07 : 0]}>
      <CharacterModel
        appearance={appearance}
        stateRef={state}
        pose={pose}
        celebrate={celebrate}
        heldFood={heldFood}
        tasteKey={tasting?.key ?? 0}
        cheerHandsRef={cheerHands}
      />
    </group>
    {pose === 'cheer' && <CheerMotionArcs handsRef={cheerHands} />}
    {pose === 'sit' && <>
      <PicnicMat />
      <PicnicBento />
      <PicnicTea />
    </>}
    {tasting && <>
      <TastingHearts tasteKey={tasting.key} />
      <Html position={[0, 1.95, 0.28]} center distanceFactor={10} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
        <span className={`${WORLD_FLOAT_LABEL_CLASS} rounded-full border-2 border-white bg-rose-50/95 text-sm font-black text-rose-500 shadow-[0_8px_24px_rgba(255,120,150,.45)]`}>
          {YATAI_FOOD_INFO[tasting.id].onomatopoeia}
        </span>
      </Html>
    </>}
  </group>;
}
