'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import type { ShopInteriorNpcSpec, ShopNpcOutfit } from '../../../../features/world/engine/teaStreetShopInteriors';
import {
  TEA_STREET_SHOP_PREVIEW,
  idleHeadYaw,
  lookAtYaw,
  nodAngle,
  shakeAngle,
} from '../../../../features/world/engine/teaStreetShopAnimations';
import { WORLD_FLOAT_LABEL_CLASS } from '../../WorldFloatLabel';
import type { ShopReactionState } from '../TeaStreetShopActors';

const EYE = '#2a2320';

/** 頭與頭髮：樞紐放在頸關節，點頭與轉頭都繞著脖子轉。 */
function NpcHead({ outfit, bun }: { outfit: ShopNpcOutfit; bun: boolean }) {
  return <group>
    <mesh position={[0, 0.04, 0]}>
      <cylinderGeometry args={[0.055, 0.062, 0.1, 8]} />
      <meshStandardMaterial color={outfit.skin} roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.12, 0]} castShadow>
      <sphereGeometry args={[0.152, 12, 10]} />
      <meshStandardMaterial color={outfit.skin} roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.17, -0.012]} scale={[1.04, 0.86, 1.04]}>
      <sphereGeometry args={[0.156, 12, 10]} />
      <meshStandardMaterial color={outfit.hair} roughness={0.92} flatShading />
    </mesh>
    {bun
      ? <mesh position={[0, 0.26, -0.1]}>
        <sphereGeometry args={[0.082, 9, 8]} />
        <meshStandardMaterial color={outfit.hair} roughness={0.92} flatShading />
      </mesh>
      : <mesh position={[0, 0.14, -0.11]} scale={[1, 0.7, 0.8]}>
        <sphereGeometry args={[0.14, 10, 8]} />
        <meshStandardMaterial color={outfit.hair} roughness={0.92} flatShading />
      </mesh>}
    {[-1, 1].map((side) => <mesh key={`eye-${side}`} position={[side * 0.052, 0.125, 0.138]}>
      <sphereGeometry args={[0.019, 6, 5]} />
      <meshStandardMaterial color={EYE} roughness={0.5} />
    </mesh>)}
    <mesh position={[0, 0.065, 0.146]}>
      <boxGeometry args={[0.045, 0.012, 0.012]} />
      <meshStandardMaterial color="#c4736a" roughness={0.7} />
    </mesh>
  </group>;
}

/** 和服：下擺、腰帶、內領、寬袖，顏色由店面資料指定。 */
function KimonoBody({ outfit }: { outfit: ShopNpcOutfit }) {
  return <group>
    {[-1, 1].map((side) => <mesh key={`geta-${side}`} position={[side * 0.075, 0.03, 0.02]}>
      <boxGeometry args={[0.11, 0.06, 0.2]} />
      <meshStandardMaterial color="#4a3a2c" roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 0.62, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.27, 1.12, 10]} />
      <meshStandardMaterial color={outfit.lower} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 1.2, 0]} castShadow>
      <cylinderGeometry args={[0.19, 0.21, 0.42, 10]} />
      <meshStandardMaterial color={outfit.garment} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.215, 0.215, 0.17, 10]} />
      <meshStandardMaterial color={outfit.obi} roughness={0.88} flatShading />
    </mesh>
    <mesh position={[0, 1.0, -0.2]}>
      <boxGeometry args={[0.24, 0.2, 0.1]} />
      <meshStandardMaterial color={outfit.obi} roughness={0.88} flatShading />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`lapel-${side}`} position={[side * 0.055, 1.28, 0.16]} rotation={[0, 0, side * 0.34]}>
      <boxGeometry args={[0.07, 0.36, 0.03]} />
      <meshStandardMaterial color={outfit.collar} roughness={0.9} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`sleeve-${side}`} position={[side * 0.245, 1.16, 0]} rotation={[0, 0, side * 0.08]} castShadow>
      <boxGeometry args={[0.16, 0.44, 0.3]} />
      <meshStandardMaterial color={outfit.garment} roughness={0.92} flatShading />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`hand-${side}`} position={[side * 0.235, 0.92, 0.03]}>
      <sphereGeometry args={[0.052, 8, 6]} />
      <meshStandardMaterial color={outfit.skin} roughness={0.8} />
    </mesh>)}
  </group>;
}

/** 便服：襯衫、外套、長褲與皮鞋，給公告欄的朋友穿。 */
function CasualBody({ outfit }: { outfit: ShopNpcOutfit }) {
  return <group>
    {[-1, 1].map((side) => <mesh key={`shoe-${side}`} position={[side * 0.085, 0.035, 0.03]}>
      <boxGeometry args={[0.12, 0.07, 0.24]} />
      <meshStandardMaterial color="#23262b" roughness={0.8} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`leg-${side}`} position={[side * 0.085, 0.52, 0]} castShadow>
      <cylinderGeometry args={[0.075, 0.082, 0.9, 8]} />
      <meshStandardMaterial color={outfit.lower} roughness={0.92} flatShading />
    </mesh>)}
    <mesh position={[0, 1.2, 0]} castShadow>
      <cylinderGeometry args={[0.185, 0.2, 0.5, 10]} />
      <meshStandardMaterial color={outfit.garment} roughness={0.9} flatShading />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`jacket-${side}`} position={[side * 0.1, 1.2, 0]} rotation={[0, 0, side * 0.02]} castShadow>
      <boxGeometry args={[0.11, 0.54, 0.3]} />
      <meshStandardMaterial color={outfit.obi} roughness={0.9} flatShading />
    </mesh>)}
    <mesh position={[0, 1.4, 0.13]} rotation={[0.1, 0, 0]}>
      <boxGeometry args={[0.14, 0.1, 0.05]} />
      <meshStandardMaterial color={outfit.collar} roughness={0.88} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`arm-${side}`} position={[side * 0.215, 1.14, 0.01]} rotation={[0, 0, side * 0.1]} castShadow>
      <cylinderGeometry args={[0.055, 0.062, 0.5, 8]} />
      <meshStandardMaterial color={outfit.obi} roughness={0.9} flatShading />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`hand-${side}`} position={[side * 0.23, 0.87, 0.02]}>
      <sphereGeometry args={[0.052, 8, 6]} />
      <meshStandardMaterial color={outfit.skin} roughness={0.8} />
    </mesh>)}
  </group>;
}

/** 店內固定店員：站在櫃檯後方，待機擺頭、玩家靠近會轉頭、答對點頭答錯搖頭。 */
export default function ShopInteriorNpc({ npc, actor, reaction, english, preview = false, onTalk }: {
  npc: ShopInteriorNpcSpec;
  actor: React.MutableRefObject<THREE.Vector3>;
  reaction: ShopReactionState;
  english: boolean;
  preview?: boolean;
  onTalk?: () => void;
}) {
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const state = useRef({ token: -1, start: 0 });
  const offset = useMemo(() => new THREE.Vector2(npc.x, npc.z), [npc.x, npc.z]);

  useFrame(({ clock }) => {
    if (!head.current || !body.current) return;
    const t = clock.elapsedTime;
    let nod = 0;
    let shake = 0;
    if (preview) {
      nod = nodAngle(TEA_STREET_SHOP_PREVIEW.nod);
    } else if (reaction) {
      if (state.current.token !== reaction.token) {
        state.current.token = reaction.token;
        state.current.start = t;
      }
      const since = t - state.current.start;
      if (reaction.kind === 'nod') nod = nodAngle(since);
      else shake = shakeAngle(since);
    }
    const dx = actor.current.x - offset.x;
    const dz = actor.current.z - offset.y;
    const yaw = lookAtYaw(Math.hypot(dx, dz), Math.atan2(dz, -dx));
    head.current.rotation.x = nod;
    head.current.rotation.y = shake + idleHeadYaw(t) + yaw;
    body.current.rotation.x = nod * 0.3;
    body.current.scale.y = 1 + Math.sin(t * 1.7) * 0.012;
  });

  return <group
    position={[npc.x, 0, npc.z]}
    rotation={[0, npc.facing, 0]}
    onClick={onTalk ? (event) => { event.stopPropagation(); onTalk(); } : undefined}
    onPointerOver={onTalk ? () => { document.body.style.cursor = 'pointer'; } : undefined}
    onPointerOut={onTalk ? () => { document.body.style.cursor = 'auto'; } : undefined}
  >
    <group ref={body}>
      {npc.outfit.style === 'kimono'
        ? <KimonoBody outfit={npc.outfit} />
        : <CasualBody outfit={npc.outfit} />}
      <group ref={head} position={[0, 1.46, 0]}>
        <NpcHead outfit={npc.outfit} bun={npc.outfit.style === 'kimono'} />
      </group>
    </group>
    <Html position={[0, 1.86, 0]} center distanceFactor={4.5} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
      <span className={`${WORLD_FLOAT_LABEL_CLASS} tea-interior-npc-name`}>{english ? npc.nameEn : npc.nameZh}</span>
    </Html>
  </group>;
}
