'use client';

import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../CharacterModel';
import NpcSpeechBubble from '../NpcSpeechBubble';
import { EmojiIcon } from '../../ui/GameIcons';
import { createRandomAppearance } from '../../../data/cosmetics';
import { getCanalTerrainHeight } from '../islandLayout';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';
import type { WorldTheme } from '../WorldScene';
import {
  YATAI_FOOD_INFO,
  YATAI_SHOPKEEPER_APPEARANCE,
  YataiFoodDisplay,
  YataiLantern,
  YataiNoren,
} from '../CanalYataiArt';
import type { YataiStall } from './canalYatai';
import { WALK_Y } from './canalSceneConfig';
import { useI18n } from '../../../i18n';

const YATAI_NAME_EN: Record<string, string> = {
  dango: 'Dango', takoyaki: 'Takoyaki', apple: 'Candy apple', yakisoba: 'Yakisoba',
};

const YATAI_TASTE_EN: Record<string, string> = {
  dango: 'Taste the three-color dango', takoyaki: 'Taste the takoyaki',
  apple: 'Taste the candy apple', yakisoba: 'Taste the teppan yakisoba',
};

export type Roamer = {
  x: number;
  z0: number;
  amp: number;
  speed: number;
  phase: number;
  line: string;
};

export const ROAMERS: Roamer[] = [
  { x: -8.2, z0: 20, amp: 9, speed: 0.1, phase: 0.4, line: 'こんにちは！この運河、どこを撮っても絵になるね！' },
  { x: 14.4, z0: -6, amp: 11, speed: 0.08, phase: 1.7, line: '写真を撮りながら、のんびり歩くのが最高！' },
  { x: -8.4, z0: -30, amp: 7, speed: 0.12, phase: 3.1, line: '冬の雪灯籠、とってもきれいだよ！' },
  { x: 14.4, z0: 36, amp: 6, speed: 0.09, phase: 2.2, line: '屋台の匂いにつられちゃった…何を買おうかな？' },
  { x: -8.2, z0: 2, amp: 12, speed: 0.07, phase: 4.4, line: '桜も紅葉も雪も、同じ川で見られるなんて不思議！' },
];

export function roamerPose(index: number, time: number) {
  const roamer = ROAMERS[index];
  return { x: roamer.x, z: roamer.z0 + Math.sin(time * roamer.speed + roamer.phase) * roamer.amp };
}

export function TouristNpc({ index, near }: { index: number; near: boolean }) {
  const roamer = ROAMERS[index];
  const group = useRef<THREE.Group>(null);
  const look = useMemo(() => createRandomAppearance(), [index]);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    const pose = roamerPose(index, time);
    const groundY = getCanalTerrainHeight(pose.x, pose.z);
    group.current.position.set(pose.x, groundY + Math.abs(Math.sin(time * 6 + index)) * 0.03, pose.z);
    const heading = Math.cos(time * roamer.speed + roamer.phase) >= 0 ? 0 : Math.PI;
    group.current.rotation.y = heading;
  });
  return <group ref={group}>
    <CharacterModel appearance={look} wave={near} showPet={false} />
    {near && <NpcSpeechBubble tone="light" distanceFactor={13}>{roamer.line}</NpcSpeechBubble>}
  </group>;
}

export function Yatai({ stall, theme, active, onBuy, showLabel }: {
  stall: YataiStall;
  theme: WorldTheme;
  active: boolean;
  onBuy: () => void;
  showLabel: boolean;
}) {
  const { locale } = useI18n();
  const night = theme === 'night';
  const { x, z, side, color } = stall;
  const stallName = locale === 'en' ? (YATAI_NAME_EN[stall.id] ?? stall.name) : stall.name;
  const tasteLabel = locale === 'en' ? (YATAI_TASTE_EN[stall.id] ?? YATAI_FOOD_INFO[stall.id].tasteLabel) : YATAI_FOOD_INFO[stall.id].tasteLabel;
  return <group position={[x, WALK_Y, z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    <mesh position={[0, 0.55, 0]} castShadow>
      <boxGeometry args={[2.4, 1.1, 1.0]} />
      <meshStandardMaterial color="#b98b58" roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, 1.16, 0]} castShadow>
      <boxGeometry args={[2.7, 0.12, 1.3]} />
      <meshStandardMaterial color="#8d4a38" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 2.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[1.55, 0.55, 4]} />
      <meshStandardMaterial color={color} roughness={0.85} flatShading />
    </mesh>
    {[-1.15, 1.15].map((px) => <mesh key={px} position={[px, 1.62, 0]}>
      <cylinderGeometry args={[0.06, 0.07, 2.1, 5]} />
      <meshStandardMaterial color="#7c5236" roughness={0.92} />
    </mesh>)}
    {/* 三片式日式暖簾：奶油和紙、紅藍染邊、毛筆字與朱紅落款。 */}
    <group position={[0, 1.55, 1.45]}>
      <YataiNoren id={stall.id} />
    </group>
    <mesh position={[0, 2.17, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.9, 5]} />
      <meshStandardMaterial color="#5c4027" roughness={0.9} />
    </mesh>
    {/* 屋簷兩側暖黃提燈，黑夜模式會亮起暖光。 */}
    {[-1, 1].map((side) => <mesh key={`lamp-rod-${side}`} position={[side * 1.22, 2.1, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, 0.36, 5]} />
      <meshStandardMaterial color="#5c4027" roughness={0.9} />
    </mesh>)}
    <YataiLantern x={-1.38} night={night} />
    <YataiLantern x={1.38} night={night} />
    {/* 攤位檯面的 Low-Poly 實體美食展示盤。 */}
    <YataiFoodDisplay id={stall.id} />
    {/* 站在攤位後方的頭巾屋台老闆。 */}
    <group position={[0, 0, -0.76]} scale={0.92}>
      <CharacterModel appearance={YATAI_SHOPKEEPER_APPEARANCE[stall.id]} showPet={false} />
    </group>
    {showLabel && !active && <Html position={[0, 2.72, 0]} center distanceFactor={16} zIndexRange={[10, 0]} style={{ pointerEvents: 'auto' }}>
      <button type="button" className="canal-yatai-sign" onClick={(event) => { event.stopPropagation(); onBuy(); }}>
        <EmojiIcon emoji={stall.emoji} size={13} /> {stallName}{locale === 'en' ? ' stall' : '屋台'}
      </button>
    </Html>}
    {active && showLabel && <Html position={[0, 2.72, 0]} center distanceFactor={13} zIndexRange={[11, 0]}>
      <button type="button" className={`canal-yatai-prompt ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(event) => { event.stopPropagation(); onBuy(); }}>
        <EmojiIcon emoji={stall.emoji} size={13} /> {tasteLabel}{locale === 'en' ? ' · Free sample' : '（免費試吃）'}
      </button>
    </Html>}
  </group>;
}
