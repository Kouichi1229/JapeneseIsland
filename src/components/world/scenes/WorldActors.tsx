'use client';

import { useMemo, useRef } from 'react';
import type * as React from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../../types';
import CharacterModel from '../CharacterModel';
import { GameIcon } from '../../ui/GameIcons';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';

export function Bunny({ phase, onInteract, tapEnabled = true }: { phase: number; onInteract: () => void; tapEnabled?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.45 + phase;
    ref.current.position.x = -0.15 + Math.sin(t) * 0.48;
    ref.current.position.y = 0.55 + Math.abs(Math.sin(t * 2)) * 0.06;
    ref.current.rotation.y = Math.cos(t) > 0 ? 0 : Math.PI;
  });
  return <group ref={ref} scale={0.38} onClick={tapEnabled ? (event) => { event.stopPropagation(); onInteract(); } : undefined} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.25, 0]}><dodecahedronGeometry args={[0.34, 0]} /><meshStandardMaterial color="#f4eee4" flatShading /></mesh>
    <mesh position={[0.23, 0.51, 0]}><icosahedronGeometry args={[0.22, 0]} /><meshStandardMaterial color="#fff8ee" /></mesh>
    <mesh position={[0.12, 0.8, -0.08]}><capsuleGeometry args={[0.05, 0.32, 3, 4]} /><meshStandardMaterial color="#f5efe4" /></mesh>
    <mesh position={[0.29, 0.78, 0.08]}><capsuleGeometry args={[0.05, 0.28, 3, 4]} /><meshStandardMaterial color="#f5efe4" /></mesh>
  </group>;
}

export const NPC_LINES: Record<string, string[]> = {
  'kana-island': ['こんにちは！五十音は「行」より一音ずつ声に出すと覚えやすいよ。', '「は・へ・を」は助詞のときと読み方が変わるから要注意！'],
  'particle-island': ['いらっしゃい！場所の動作なら「で」、到着点なら「に」が基本だよ。', '助詞は文の主役や視点を決める小さな道しるべです。'],
  'reason-island': ['いらっしゃい！「から」は主觀、「ので」は較委婉的理由表達。', '「ゆえに」は書面語；「ばかりに」常帶有後悔的語氣喔。'],
  'keigo-island': ['ようこそ！對方的動作用尊敬語，自己的動作用謙讓語。', '商務場合先確認動作主體，再選擇敬語形式。'],
  'knowledge-island': ['歡迎來到知識之島，知識就是力量 ／ 知識は力なり！'],
};

export const NPC_LINES_EN: Record<string, string[]> = {
  'kana-island': ['こんにちは！五十音は「行」より一音ずつ声に出すと覚えやすいよ。 (Hello! With kana, saying each sound aloud row by row makes it easier to remember.)', '「は・へ・を」は助詞のときと読み方が変わるから要注意！ (Watch out: は, へ and を change pronunciation when they are particles!)'],
  'particle-island': ['いらっしゃい！場所の動作なら「で」、到着点なら「に」が基本だよ。 (Welcome! For an action at a place use で; for a destination use に.)', '助詞は文の主役や視点を決める小さな道しるべです。 (Particles are small signposts that decide the subject and viewpoint of a sentence.)'],
  'reason-island': ['いらっしゃい！「から」は主観、「ので」はより婉曲な理由表現。 (Welcome! から is subjective; ので states a reason more softly.)', '「ゆえに」は書面語；「ばかりに」は後悔のニュアンスを伴うことが多いよ。 (ゆえに is written style; ばかりに often carries regret.)'],
  'keigo-island': ['ようこそ！相手の動作には尊敬語、自分の動作には謙譲語を使います。 (Welcome! Use sonkeigo for the other person’s actions and kenjōgo for your own.)', '商務場合先確認動作主體，再選擇敬語形式。 (In business, identify who performs the action before choosing the keigo form.)'],
  'knowledge-island': ['知識の島へようこそ。知識は力なり！ (Welcome to Knowledge Island. Knowledge is power!)'],
};

export function getNpcLines(islandId: string, locale: 'zh-TW' | 'en' = 'zh-TW'): string[] {
  return (locale === 'en' ? NPC_LINES_EN : NPC_LINES)[islandId] ?? [];
}

export const TOWN_NPC_LOOKS: Record<'miko' | 'villager', CharacterAppearance> = {
  miko: {
    headwear: 'none',
    hairStyle: 'bob',
    hairColor: 'charcoal',
    skinTone: 'porcelain',
    eyeStyle: 2,
    eyebrowStyle: 2,
    mouthStyle: 1,
    eyeColor: 'deep-brown',
    outfit: 'miko',
    shirtColor: '#b9433c',
    pet: 'none',
  },
  villager: {
    headwear: 'headband',
    hairStyle: 'short',
    hairColor: 'chestnut',
    skinTone: 'warm',
    eyeStyle: 1,
    eyebrowStyle: 3,
    mouthStyle: 2,
    eyeColor: 'deep-brown',
    outfit: 'indigo-haori',
    shirtColor: '#334b78',
    pet: 'none',
  },
};

export function TownNpc({ position, kind, onSpeak, tapEnabled = true }: { position: [number, number, number]; kind: 'miko' | 'villager'; onSpeak: () => void; tapEnabled?: boolean }) {
  return <group position={position} onClick={tapEnabled ? (event) => { event.stopPropagation(); onSpeak(); } : undefined} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <CharacterModel appearance={TOWN_NPC_LOOKS[kind]} scale={0.82} />
  </group>;
}

export function DailyBottle({ position, onOpen, modalOpen, tapEnabled = true }: { position: [number, number, number]; onOpen: () => void; modalOpen: boolean; tapEnabled?: boolean }) {
  const glow = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (glow.current) { glow.current.rotation.y += 0.008; glow.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2) * 0.09; } });
  return <group ref={glow} position={position} onClick={tapEnabled ? (event) => { event.stopPropagation(); onOpen(); } : undefined} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI]}><cylinderGeometry args={[0.16, 0.23, 0.55, 7]} /><meshStandardMaterial color="#4cb6c5" roughness={0.34} metalness={0.16} emissive="#23a9bc" emissiveIntensity={0.55} /></mesh>
    <mesh position={[0, 0.68, 0]}><cylinderGeometry args={[0.09, 0.09, 0.17, 6]} /><meshStandardMaterial color="#c58d49" roughness={0.7} /></mesh>
    <mesh position={[0, 0.03, 0]}><torusGeometry args={[0.45, 0.045, 5, 20]} /><meshStandardMaterial color="#ffe27a" emissive="#ffcf42" emissiveIntensity={1.8} /></mesh>
    <Html position={[0, 1.05, 0]} center distanceFactor={12} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}><span className={`daily-bottle-label ${WORLD_FLOAT_LABEL_CLASS}`}><GameIcon name="bottle" size={12} /> 今日漂流瓶</span></Html>
  </group>;
}

export function MasteryCrown({ y }: { y: number }) {
  return <group position={[0, y, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.95, 0.045, 5, 24]} /><meshStandardMaterial color="#ffd868" emissive="#eab938" emissiveIntensity={1.45} metalness={0.35} roughness={0.34} /></mesh>
    {[-0.45, 0, 0.45].map((x, i) => <mesh key={x} position={[x, 0.22 + (i === 1 ? 0.1 : 0), 0]}><coneGeometry args={[0.17, 0.42, 5]} /><meshStandardMaterial color="#f8ce58" emissive="#d89923" emissiveIntensity={0.65} metalness={0.35} /></mesh>)}
  </group>;
}

/** 海外秘境的雲霧光環 */
export function SecretCloudHalo({ radius, unlocked }: { radius: number; unlocked: boolean }) {
  const ring = useRef<THREE.Group>(null);
  const puffs = useMemo(() => Array.from({ length: 12 }, (_, index) => ({
    angle: (index / 12) * Math.PI * 2,
    distance: radius * (1.02 + (index % 3) * 0.05),
    y: 0.35 + (index % 4) * 0.22,
    size: 0.7 + (index % 3) * 0.18,
  })), [radius]);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    ring.current.rotation.y = clock.elapsedTime * 0.1;
    ring.current.position.y = Math.sin(clock.elapsedTime * 0.5) * 0.12;
  });
  return <group ref={ring}>
    {puffs.map((puff, index) => <mesh key={index} position={[Math.cos(puff.angle) * puff.distance, puff.y, Math.sin(puff.angle) * puff.distance]} scale={puff.size}>
      <dodecahedronGeometry args={[1.05, 0]} />
      <meshStandardMaterial color={unlocked ? '#ffeaf3' : '#e6edf7'} transparent opacity={0.5} roughness={1} depthWrite={false} flatShading />
    </mesh>)}
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.8, 0]}>
      <torusGeometry args={[radius * 1.14, 0.1, 6, 48]} />
      <meshStandardMaterial color={unlocked ? '#ffd6e7' : '#c9d8ea'} emissive={unlocked ? '#ffb3d1' : '#9fb8d4'} emissiveIntensity={0.9} transparent opacity={0.75} />
    </mesh>
  </group>;
}

export function TeleportEffect({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const elapsed = clock.elapsedTime - started.current;
    group.current.visible = elapsed < 0.9;
    const progress = Math.min(1, elapsed / 0.9);
    group.current.scale.setScalar(0.45 + Math.sin(progress * Math.PI) * 1.25);
    group.current.position.y = position[1] + progress * 2.2;
  });
  return <group ref={group} position={position}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.85, 0.075, 6, 24]} /><meshStandardMaterial color="#a5f3ff" emissive="#31c7f3" emissiveIntensity={2.3} /></mesh>
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 5) * 0.85, (i % 3) * 0.12, Math.sin(i * Math.PI / 5) * 0.85]}>
      <icosahedronGeometry args={[0.09, 0]} /><meshStandardMaterial color="#fff1a8" emissive="#f6c85f" emissiveIntensity={1.5} />
    </mesh>)}
  </group>;
}

export function Adventurer({ actor, moving, direction, appearance }: { actor: React.MutableRefObject<THREE.Vector3>; moving: React.MutableRefObject<boolean>; direction: React.MutableRefObject<number>; appearance: CharacterAppearance }) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!root.current) return;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.x += 0.34;
    root.current.position.z += 0.34;
    root.current.position.y += moving.current ? Math.abs(Math.sin(t * 11)) * 0.045 : 0;
    root.current.rotation.y = moving.current ? direction.current : Math.sin(t * 0.35) * 0.14;
  });
  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} />
  </group>;
}
