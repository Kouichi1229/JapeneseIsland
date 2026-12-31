'use client';

/**
 * 金澤茶屋街・四間店面室內店員：玩家同款的動森 Q 版三頭身骨架。
 *
 * 身體走 `ChibiNpcBody`（和服／腰帶／圍裙／羽織），頭部走 `ChibiNpcHead`
 * （頸部樞紐＋`ChibiHead`），因此點頭、鞠躬、歪頭與低頭看腳時，
 * 頭永遠鎖在衣領上。各店只換配色、頭巾與胸前道具，動作節奏共用
 * `features/world/engine/teaStreetShopAnimations.ts` 的純曲線。
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import type { ShopInteriorNpcSpec, ShopNpcOutfit, ShopNpcProp } from '../../../../features/world/engine/teaStreetShopInteriors';
import {
  TEA_STREET_SHOP_PREVIEW,
  bowAngle,
  idleHeadYaw,
  lookAtYaw,
  lookDownAngle,
  nodAngle,
  shakeAngle,
} from '../../../../features/world/engine/teaStreetShopAnimations';
import { CHIBI_NPC_RIG, type ChibiNpcWardrobe } from '../../../../data/character/chibiNpcRig';
import ChibiNpcBody from '../../character/ChibiNpcBody';
import ChibiNpcHead from '../../character/ChibiNpcHead';
import { NpcHeadscarf } from '../../character/ChibiNpcHeadwear';
import { WORLD_FLOAT_LABEL_CLASS } from '../../WorldFloatLabel';
import type { ShopReactionState } from '../shopReaction';

/** 店員和服：直接攤平成共用衣著骨架。 */
function shopWardrobe(outfit: ShopNpcOutfit): ChibiNpcWardrobe {
  return {
    style: 'kimono',
    skin: outfit.skin,
    coat: outfit.garment,
    trim: outfit.collar,
    trousers: outfit.lower,
    boots: outfit.boots ?? '#4A3A2C',
    skirt: outfit.lower,
    obi: outfit.obi,
    collar: outfit.collar,
    apron: outfit.apron,
    haori: outfit.haori,
    arms: 'hold',
  };
}

function Steam({ position }: { position: [number, number, number] }) {
  return <mesh position={position}>
    <coneGeometry args={[0.028, 0.1, 6]} />
    <meshBasicMaterial color="#FFFFFF" transparent opacity={0.28} depthWrite={false} />
  </mesh>;
}

/** 胸前捧著的道具：和菓子托盤、抹茶碗、帳簿、禮盒。 */
function ShopNpcHandProp({ prop, accent }: { prop: ShopNpcProp; accent: string }) {
  switch (prop) {
    case 'tray':
      return <group position={[0, 0.59, 0.26]}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.028, 0.24]} />
          <meshStandardMaterial color="#6B4A2F" roughness={0.9} />
        </mesh>
        {[-0.08, 0.06].map((dx) => <mesh key={`wagashi-${dx}`} position={[dx, 0.04, 0]}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshStandardMaterial color={dx < 0 ? '#E7A3B3' : '#A8C28E'} roughness={0.8} />
        </mesh>)}
      </group>;
    case 'matcha-bowl':
      return <group position={[0, 0.6, 0.26]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.075, 0.06, 0.07, 14]} />
          <meshStandardMaterial color={accent} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 0.036, 0]}>
          <cylinderGeometry args={[0.062, 0.062, 0.008, 14]} />
          <meshStandardMaterial color="#7C9A4E" roughness={0.6} />
        </mesh>
        <Steam position={[0, 0.13, 0]} />
      </group>;
    case 'ledger':
      return <group position={[0, 0.6, 0.25]} rotation={[-0.5, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.18, 0.02]} />
          <meshStandardMaterial color="#3B4C63" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[0.19, 0.14, 0.008]} />
          <meshStandardMaterial color="#F4ECD8" roughness={0.95} />
        </mesh>
      </group>;
    case 'gift-box':
      return <group position={[0, 0.6, 0.26]}>
        <mesh castShadow>
          <boxGeometry args={[0.19, 0.14, 0.14]} />
          <meshStandardMaterial color="#F2EAD8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.005, 0.072]}>
          <boxGeometry args={[0.03, 0.15, 0.01]} />
          <meshStandardMaterial color={accent} roughness={0.8} />
        </mesh>
      </group>;
    default:
      return null;
  }
}

/** 店內固定店員：待機擺頭、玩家靠近會轉頭、答對點頭答錯搖頭，玩家搭話先鞠躬。 */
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
  const torso = useRef<THREE.Group>(null);
  const state = useRef({ token: -1, start: 0, bowStart: -1 });
  const clockRef = useRef(0);
  const offset = useMemo(() => new THREE.Vector2(npc.x, npc.z), [npc.x, npc.z]);
  const wardrobe = useMemo(() => shopWardrobe(npc.outfit), [npc.outfit]);
  const face = useMemo(() => ({
    hairStyle: npc.outfit.hairStyle,
    eyeStyle: npc.outfit.eyeStyle,
    mouthStyle: npc.outfit.mouthStyle,
  }), [npc.outfit.hairStyle, npc.outfit.eyeStyle, npc.outfit.mouthStyle]);

  useFrame(({ clock }) => {
    if (!head.current || !body.current) return;
    const t = clock.elapsedTime;
    clockRef.current = t;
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
    const bow = state.current.bowStart >= 0 ? bowAngle(t - state.current.bowStart) : 0;
    const dx = actor.current.x - offset.x;
    const dz = actor.current.z - offset.y;
    const yaw = lookAtYaw(Math.hypot(dx, dz), Math.atan2(dz, -dx));
    // 頭只繞頸部樞紐旋轉：點頭、歪頭、低頭看腳都不搬動 position。
    head.current.rotation.x = nod + lookDownAngle(t);
    head.current.rotation.y = shake + idleHeadYaw(t) + yaw;
    // 身體鞠躬時整顆頭跟著前傾，永遠連著衣領。
    body.current.rotation.x = bow + nod * 0.25;
    if (torso.current) torso.current.scale.y = 1 + Math.sin(t * 1.7) * 0.012;
  });

  const talk = () => {
    state.current.bowStart = clockRef.current;
    onTalk?.();
  };

  return <group
    position={[npc.x, 0, npc.z]}
    rotation={[0, npc.facing, 0]}
    onClick={onTalk ? (event) => { event.stopPropagation(); talk(); } : undefined}
    onPointerOver={onTalk ? () => { document.body.style.cursor = 'pointer'; } : undefined}
    onPointerOut={onTalk ? () => { document.body.style.cursor = 'auto'; } : undefined}
  >
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.32, 24]} />
      <meshBasicMaterial color="#2B2118" transparent opacity={0.22} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={body} name="shop-npc-body">
      <group ref={torso} name="shop-npc-torso">
        <ChibiNpcBody wardrobe={wardrobe} />
      </group>
      <ChibiNpcHead
        headRef={head}
        hairColor={npc.outfit.hair}
        skin={npc.outfit.skin}
        face={face}
        headwear={npc.outfit.headscarf
          ? <NpcHeadscarf cloth={npc.outfit.headscarf} band={npc.outfit.obi} />
          : undefined}
      />
      <ShopNpcHandProp prop={npc.outfit.prop} accent={npc.outfit.obi} />
    </group>
    <Html position={[0, CHIBI_NPC_RIG.height + 0.2, 0]} center distanceFactor={4.5} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
      <span className={`${WORLD_FLOAT_LABEL_CLASS} tea-interior-npc-name`}>{english ? npc.nameEn : npc.nameZh}</span>
    </Html>
  </group>;
}
