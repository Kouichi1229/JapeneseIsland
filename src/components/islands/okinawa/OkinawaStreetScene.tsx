'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../../world/CharacterModel';
import NpcSpeechBubble from '../../world/NpcSpeechBubble';
import { createRandomAppearance } from '../../../data/cosmetics';
import { OKINAWA_LEVELS, type OkinawaHandPropId, type OkinawaLevel } from '../../../data/okinawa';
import type { CharacterAppearance } from '../../../types';
import type { ActiveLocale } from '../../../i18n/types';
import { playVillagerBlip } from '../../../utils/soundEffects';
import { getOkinawaCopy } from './okinawaCopy';
import {
  CoralWall,
  Hibiscus,
  OkinawaAwning,
  OkinawaHouse,
  PalmTree,
  Shisa,
  ShisaWorkbench,
  SobaStand,
  SouvenirStall,
  StarSandSpot,
  VendingMachine,
} from './okinawaModels';

const PLAYER_START: [number, number] = [0, 4.4];
const ISLAND_RADIUS = 8.6;
const NEAR_DISTANCE = 2.2;
const MOVE_SPEED = 2.5;

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NPC_OVERRIDES: Record<string, Partial<CharacterAppearance>> = {
  customs: { outfit: 'indigo-haori', headwear: 'headband', hairStyle: 'parted', hairColor: 'charcoal', mouthStyle: 4 },
  'yui-rail': { outfit: 'matcha-cape', headwear: 'straw-hat', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 1 },
  minshuku: { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'buns', hairColor: 'chestnut', mouthStyle: 1 },
  restaurant: { outfit: 'indigo-haori', headwear: 'headband', hairStyle: 'short', hairColor: 'charcoal', mouthStyle: 1 },
  shopping: { outfit: 'matcha-cape', headwear: 'none', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 4 },
  directions: { outfit: 'hakone-yukata', headwear: 'headband', hairStyle: 'parted', hairColor: 'chestnut', mouthStyle: 1 },
  sightseeing: { outfit: 'matcha-cape', headwear: 'straw-hat', hairStyle: 'buns', hairColor: 'charcoal', mouthStyle: 4 },
  return: { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'buns', hairColor: 'chestnut', mouthStyle: 1 },
};

function npcAppearance(levelId: string, seed: number): CharacterAppearance {
  return {
    ...createRandomAppearance(seededRandom(seed)),
    pet: 'none',
    ...NPC_OVERRIDES[levelId],
  };
}

function YuiRailStation({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    {[-2.4, 0, 2.4].map((z) => <group key={`rail-column-${z}`} position={[0, 0, z]}>
      <mesh position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 3, 6]} /><meshStandardMaterial color="#b9b1a3" roughness={0.95} /></mesh>
      <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.42, 0.24, 0.42]} /><meshStandardMaterial color="#a79d8d" roughness={0.95} /></mesh>
    </group>)}
    <mesh position={[0, 3.02, 0]} castShadow><boxGeometry args={[0.62, 0.2, 5.9]} /><meshStandardMaterial color="#9b9385" roughness={0.9} /></mesh>
    <mesh position={[0, 3.2, 0]}><boxGeometry args={[0.18, 0.08, 5.7]} /><meshStandardMaterial color="#6e737b" metalness={0.35} roughness={0.5} /></mesh>
    <group position={[0, 3.56, -0.4]}>
      <mesh castShadow><boxGeometry args={[0.74, 0.52, 2.5]} /><meshStandardMaterial color="#f8f9fa" roughness={0.45} /></mesh>
      <mesh position={[0, -0.08, 0]}><boxGeometry args={[0.76, 0.13, 2.52]} /><meshStandardMaterial color="#d93829" roughness={0.5} /></mesh>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.76, 0.16, 2.3]} /><meshStandardMaterial color="#263238" roughness={0.18} metalness={0.2} /></mesh>
      <mesh position={[0, 0.1, 1.26]}><boxGeometry args={[0.5, 0.16, 0.02]} /><meshStandardMaterial color="#263238" roughness={0.18} /></mesh>
    </group>
    <mesh position={[0, 1.4, 2.1]} castShadow><boxGeometry args={[1.5, 0.12, 1.2]} /><meshStandardMaterial color="#c9c2b4" roughness={0.9} /></mesh>
    <mesh position={[0, 1.9, 2.1]}><boxGeometry args={[0.08, 0.9, 0.08]} /><meshStandardMaterial color="#6e737b" metalness={0.3} /></mesh>
    <mesh position={[0.35, 2.34, 2.1]}><boxGeometry args={[0.75, 0.42, 0.05]} /><meshStandardMaterial color="#f4ead8" roughness={0.8} /></mesh>
    <mesh position={[0.35, 2.34, 2.08]}><boxGeometry args={[0.68, 0.3, 0.03]} /><meshStandardMaterial color="#d93829" roughness={0.7} /></mesh>
  </group>;
}

function CustomsBooth({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[1.5, 1.1, 0.6]} /><meshStandardMaterial color="#e8dcc4" roughness={0.9} /></mesh>
    <mesh position={[0, 1.12, 0]} castShadow><boxGeometry args={[1.66, 0.1, 0.74]} /><meshStandardMaterial color="#b83f32" roughness={0.75} /></mesh>
    <mesh position={[0, 0.62, 0.31]}><boxGeometry args={[1.2, 0.36, 0.03]} /><meshStandardMaterial color="#7fb7c9" roughness={0.4} /></mesh>
    <mesh position={[0, 1.36, -0.1]}><boxGeometry args={[1.4, 0.08, 0.08]} /><meshStandardMaterial color="#6b4a35" /></mesh>
    <mesh position={[-0.42, 1.24, -0.1]}><boxGeometry args={[0.42, 0.24, 0.03]} /><meshStandardMaterial color="#f4ead8" /></mesh>
    <mesh position={[0.42, 1.24, -0.1]}><boxGeometry args={[0.42, 0.24, 0.03]} /><meshStandardMaterial color="#f4ead8" /></mesh>
  </group>;
}

function Noren({ position, color }: { position: [number, number, number]; color: string }) {
  return <group position={position}>
    <mesh position={[0, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 1.1, 5]} /><meshStandardMaterial color="#6b4a35" /></mesh>
    {[-0.34, 0, 0.34].map((x) => <mesh key={`noren-${x}`} position={[x, -0.3, 0]}>
      <planeGeometry args={[0.3, 0.62]} />
      <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

function LaundryLine({ position }: { position: [number, number, number] }) {
  const colors = ['#e05a6d', '#f4ead8', '#6ba3c9', '#f0c75e'];
  return <group position={position}>
    <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 2.4, 4]} /><meshStandardMaterial color="#7a5a3a" /></mesh>
    {colors.map((color, index) => <mesh key={`laundry-${index}`} position={[-0.9 + index * 0.6, -0.28, 0]}>
      <planeGeometry args={[0.34, 0.44]} />
      <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

const CLOUD_PUFFS: [number, number, number, number][] = [
  [-7.2, -2.4, 3.4, 1.1], [-5.9, -2.8, 4.1, 0.8], [-8.1, -3.1, 2.5, 0.7],
  [7.0, -2.9, -2.2, 1.2], [6.0, -3.3, -1.2, 0.8], [7.8, -3.5, -3.0, 0.7],
  [-3.4, -4.8, -6.6, 1.0], [-2.2, -5.1, -7.2, 0.8],
  [4.6, -5.4, 5.4, 1.1], [5.6, -5.8, 6.1, 0.8],
  [0.4, -6.4, -2.6, 1.4], [-0.8, -6.9, -1.8, 1.0],
  [-9.4, -0.9, 2.2, 0.8], [9.5, -1.0, -0.5, 0.9], [-2.0, -1.1, -9.6, 1.0], [5.5, -0.8, 8.4, 0.85],
];

function FloatingBase() {
  return <group>
    {/* 倒圓錐岩盤：島嶼浮在雲海之上，而不是貼著海面。 */}
    <mesh position={[0, -2.59, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
      <coneGeometry args={[8.55, 4.5, 40, 1, true]} />
      <meshStandardMaterial color="#a9825c" roughness={1} flatShading side={THREE.DoubleSide} />
    </mesh>
    {[-1.3, -2.2, -3.1, -3.9].map((y, index) => <mesh key={`strata-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[8.2 - index * 0.9, 0.07, 6, 40]} />
      <meshStandardMaterial color={index % 2 ? '#8c6848' : '#b99772'} roughness={1} />
    </mesh>)}
    {[-4.2, -1.8, 1.6, 4.0].map((x, index) => <mesh key={`root-${x}`} position={[x, -1.2 - index * 0.25, 3.2 - index * 0.4]} rotation={[0, 0, 0.18 - index * 0.12]}>
      <cylinderGeometry args={[0.03, 0.05, 1.1 + index * 0.25, 5]} />
      <meshStandardMaterial color="#5f7a3e" roughness={1} />
    </mesh>)}
    <mesh position={[0, -7.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[70, 40]} />
      <meshStandardMaterial color="#f7fbff" roughness={1} transparent opacity={0.92} />
    </mesh>
    {CLOUD_PUFFS.map(([x, y, z, scale], index) => <group key={`cloud-${index}`} position={[x, y, z]} scale={scale}>
      <mesh><sphereGeometry args={[0.9, 10, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.9} /></mesh>
      <mesh position={[0.75, -0.1, 0.1]}><sphereGeometry args={[0.62, 10, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.85} /></mesh>
      <mesh position={[-0.7, -0.08, -0.05]}><sphereGeometry args={[0.55, 10, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.85} /></mesh>
    </group>)}
  </group>;
}

function UtilityPole({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 2.2, 0]} castShadow><cylinderGeometry args={[0.07, 0.09, 4.4, 8]} /><meshStandardMaterial color="#9b9385" roughness={1} /></mesh>
    <mesh position={[0, 3.8, 0]}><boxGeometry args={[0.9, 0.07, 0.07]} /><meshStandardMaterial color="#6e737b" roughness={0.8} /></mesh>
    <mesh position={[0, 3.55, 0]}><boxGeometry args={[0.7, 0.05, 0.05]} /><meshStandardMaterial color="#6e737b" roughness={0.8} /></mesh>
    <mesh position={[0, 4.2, 0]}><cylinderGeometry args={[0.02, 0.02, 0.5, 4]} /><meshStandardMaterial color="#6e737b" /></mesh>
  </group>;
}

function Wire({ from, to, sag = 0.35 }: { from: [number, number, number]; to: [number, number, number]; sag?: number }) {
  const curve = useMemo(() => {
    const mid = new THREE.Vector3((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - sag, (from[2] + to[2]) / 2);
    return new THREE.QuadraticBezierCurve3(new THREE.Vector3(...from), mid, new THREE.Vector3(...to));
  }, [from, to, sag]);
  return <mesh><tubeGeometry args={[curve, 24, 0.012, 4, false]} /><meshStandardMaterial color="#3a3a3a" roughness={0.8} /></mesh>;
}

function Postbox({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.34, 0.9, 0.3]} /><meshStandardMaterial color="#c0392b" roughness={0.8} /></mesh>
    <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.18, 0.18, 0.06, 12]} /><meshStandardMaterial color="#a93226" roughness={0.8} /></mesh>
    <mesh position={[0, 0.68, 0.16]}><boxGeometry args={[0.22, 0.03, 0.02]} /><meshStandardMaterial color="#3a1f1a" /></mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.04, 0.04, 0.1, 6]} /><meshStandardMaterial color="#555555" /></mesh>
  </group>;
}

function SignBoard({ position, text, color = '#2b5b84' }: { position: [number, number, number]; text: string; color?: string }) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = color;
      context.fillRect(0, 0, 256, 96);
      context.strokeStyle = '#f7f1e3';
      context.lineWidth = 5;
      context.strokeRect(7, 7, 242, 82);
      context.fillStyle = '#f7f1e3';
      context.font = 'bold 42px "Noto Sans JP", sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, 128, 50);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [text, color]);
  return <group position={position}>
    <mesh position={[0, 1.25, 0]} castShadow><cylinderGeometry args={[0.035, 0.045, 2.5, 6]} /><meshStandardMaterial color="#6e737b" roughness={0.8} /></mesh>
    <mesh position={[0, 2.05, 0]} castShadow><boxGeometry args={[1.0, 0.38, 0.05]} /><meshStandardMaterial map={texture ?? undefined} color={texture ? '#ffffff' : color} roughness={0.7} /></mesh>
  </group>;
}

function NpcFigure({ level, near, locale }: { level: OkinawaLevel; near: boolean; locale: ActiveLocale }) {
  const appearance = useMemo(() => npcAppearance(level.id, level.order * 97 + 13), [level.id, level.order]);
  const copy = getOkinawaCopy(locale);
  useEffect(() => {
    if (near) playVillagerBlip();
  }, [near]);

  return <group position={[level.npcPosition[0], 0, level.npcPosition[1]]}>
    <Suspense fallback={null}>
      <CharacterModel appearance={appearance} wave={near} showPet={false} />
    </Suspense>
    {near && <NpcSpeechBubble tone="tourist" position={[0.1, 2.0, 0.3]} distanceFactor={9}>
      <p className="font-jp text-[13px] font-bold leading-snug" lang="ja">{level.npcNameJa}</p>
      <p className="font-jp mt-0.5 text-[13px] leading-snug" lang="ja">{level.greetingJa}</p>
      <p className="mt-1 text-[11px] leading-snug opacity-80">{locale === 'en' ? level.greetingEn : level.greetingZh}</p>
      <p className="font-jp mt-1 rounded-md bg-[#fff3d6] px-2 py-1 text-[12px] font-bold" lang="ja">{level.example.jp}</p>
      <p className="mt-1 text-[10px] font-bold text-[#b06a1f]">{copy.hud.pressTalk}</p>
    </NpcSpeechBubble>}
  </group>;
}

function PlayerRig({
  appearance,
  handProp,
  virtualMoveRef,
  onNearChange,
  focusRequest,
}: {
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  virtualMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  onNearChange: (levelId: string | null) => void;
  focusRequest: { id: string; nonce: number } | null;
}) {
  const group = useRef<THREE.Group>(null);
  const stateRef = useRef({ moving: false });
  const position = useRef(new THREE.Vector3(PLAYER_START[0], 0, PLAYER_START[1]));
  const yaw = useRef(0);
  const keys = useRef<Record<string, boolean>>({});
  const nearestRef = useRef<string | null>(null);
  const { camera } = useThree();

  // 點關卡「前往」時把角色移到村民前方，讓對話泡泡與跟讀面板都能立刻使用。
  useEffect(() => {
    if (!focusRequest) return;
    const level = OKINAWA_LEVELS.find((item) => item.id === focusRequest.id);
    if (!level) return;
    position.current.set(level.npcPosition[0], 0, level.npcPosition[1] + 1.7);
    yaw.current = Math.PI;
  }, [focusRequest?.nonce, focusRequest?.id]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        keys.current[key] = true;
        if (key.startsWith('arrow')) event.preventDefault();
      }
    };
    const up = (event: KeyboardEvent) => { keys.current[event.key.toLowerCase()] = false; };
    const blur = () => { keys.current = {}; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  useFrame((_, delta) => {
    let moveX = 0;
    let moveZ = 0;
    if (keys.current.w || keys.current.arrowup) moveZ -= 1;
    if (keys.current.s || keys.current.arrowdown) moveZ += 1;
    if (keys.current.a || keys.current.arrowleft) moveX -= 1;
    if (keys.current.d || keys.current.arrowright) moveX += 1;
    const analog = virtualMoveRef.current;
    moveX += analog.x;
    moveZ += analog.y;

    const length = Math.hypot(moveX, moveZ);
    const moving = length > 0.06;
    stateRef.current.moving = moving;
    if (moving) {
      const nx = moveX / Math.max(length, 1);
      const nz = moveZ / Math.max(length, 1);
      position.current.x += nx * MOVE_SPEED * delta;
      position.current.z += nz * MOVE_SPEED * delta;
      const radius = Math.hypot(position.current.x, position.current.z);
      if (radius > ISLAND_RADIUS) {
        position.current.x = (position.current.x / radius) * ISLAND_RADIUS;
        position.current.z = (position.current.z / radius) * ISLAND_RADIUS;
      }
      const targetYaw = Math.atan2(nx, nz);
      let diff = targetYaw - yaw.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yaw.current += diff * Math.min(1, delta * 10);
    }

    if (group.current) {
      group.current.position.set(position.current.x, 0, position.current.z);
      group.current.rotation.y = yaw.current;
    }

    const desired = new THREE.Vector3(position.current.x + 4.1, 5.9, position.current.z + 7.4);
    const settle = 1 - Math.exp(-delta * 3.4);
    camera.position.lerp(desired, settle);
    camera.lookAt(position.current.x, 0.95, position.current.z);

    let nearest: string | null = null;
    let nearestDistance = NEAR_DISTANCE;
    for (const level of OKINAWA_LEVELS) {
      if (!level.implemented) continue;
      const distance = Math.hypot(position.current.x - level.npcPosition[0], position.current.z - level.npcPosition[1]);
      if (distance < nearestDistance) {
        nearest = level.id;
        nearestDistance = distance;
      }
    }
    if (nearest !== nearestRef.current) {
      nearestRef.current = nearest;
      onNearChange(nearest);
    }
  });

  return <>
    <group ref={group}>
      <Suspense fallback={null}>
        <CharacterModel appearance={appearance} handProp={handProp} stateRef={stateRef} />
      </Suspense>
    </group>
    <mesh position={[0, -0.32, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[ISLAND_RADIUS + 0.4, 48]} />
      <meshStandardMaterial color="#a9c47f" roughness={1} />
    </mesh>
    <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[ISLAND_RADIUS + 0.4, ISLAND_RADIUS + 0.9, 48]} />
      <meshStandardMaterial color="#d9c39a" roughness={1} />
    </mesh>
    {[[-5.0, 3.0, 2.2], [4.6, 4.1, 1.8], [-4.2, -2.0, 1.6], [5.0, -1.0, 2.0], [1.5, 3.2, 1.3], [-1.5, -3.8, 1.5], [3.0, 1.2, 1.1], [-3.6, 5.4, 1.0]].map(([x, z, radius], index) => <mesh key={`grass-${index}`} position={[x, -0.31, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius, 24]} />
      <meshStandardMaterial color={index % 2 ? '#8fb56a' : '#9cc077'} roughness={1} />
    </mesh>)}
    <mesh position={[0, -0.305, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[2.4, 13]} />
      <meshStandardMaterial color="#d5c9b2" roughness={0.98} />
    </mesh>
    {Array.from({ length: 11 }, (_, index) => <mesh key={`path-slab-${index}`} position={[0, -0.3, -6.0 + index * 1.25]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.4, 0.06]} />
      <meshStandardMaterial color="#b8a98d" roughness={1} />
    </mesh>)}
    {[-1.24, 1.24].map((x) => <mesh key={`path-edge-${x}`} position={[x, -0.29, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.08, 13]} />
      <meshStandardMaterial color="#9e917b" roughness={1} />
    </mesh>)}
    {[[-2.4, 5.2], [2.6, 5.0], [-5.2, 0.4], [5.3, 0.6]].map(([x, z], index) => <group key={`stone-lantern-${index}`} position={[x, -0.3, z]}>
      <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.16, 0.2, 0.24, 8]} /><meshStandardMaterial color="#b9b1a3" roughness={1} /></mesh>
      <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[0.28, 0.34, 0.28]} /><meshStandardMaterial color="#c9c2b4" roughness={1} /></mesh>
      <mesh position={[0, 0.64, 0]} castShadow><coneGeometry args={[0.24, 0.16, 4]} /><meshStandardMaterial color="#a79d8d" roughness={1} /></mesh>
    </group>)}
  </>;
}

export default function OkinawaStreetScene({
  appearance,
  handProp,
  virtualMoveRef,
  nearLevelId,
  onNearChange,
  focusRequest,
  locale,
}: {
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  virtualMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  nearLevelId: string | null;
  onNearChange: (levelId: string | null) => void;
  focusRequest: { id: string; nonce: number } | null;
  locale: ActiveLocale;
}) {
  return <Canvas shadows="percentage" dpr={[1, 1.75]} camera={{ position: [4.1, 5.9, 11.8], fov: 46 }} gl={{ antialias: true }}>
    <color attach="background" args={['#bfe3ef']} />
    <fog attach="fog" args={['#cfe9f2', 20, 46]} />
    <ambientLight intensity={0.7} />
    <hemisphereLight args={['#fff4d6', '#8fae7d', 0.9]} />
    <directionalLight castShadow position={[6, 10, 5]} intensity={2.1} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <directionalLight position={[-6, 4, -4]} intensity={0.45} color="#ffd9b0" />

    {/* 三棟紅瓦古民家 */}
    <OkinawaHouse position={[-3.3, 0, -4.7]} rotation={0.22} scale={1.15} />
    <OkinawaHouse position={[3.5, 0, -3.7]} rotation={-0.28} scale={1.05} roofColor="#9c3a2c" />
    <OkinawaHouse position={[0, 0, -6.5]} rotation={0} scale={1.4} roofColor="#a83a2a" />
    <OkinawaAwning position={[-3.1, 0, -3.55]} rotation={0.22} width={2.6} />
    <OkinawaAwning position={[3.4, 0, -2.6]} rotation={-0.28} width={2.2} />
    <Noren position={[0, 1.42, -5.75]} color="#2b5b84" />
    <LaundryLine position={[-3.2, 2.3, -5.5]} />
    <OkinawaHouse position={[-6.0, 0, 1.8]} rotation={0.75} scale={0.85} roofColor="#b4452f" />
    <OkinawaAwning position={[-5.2, 0, 2.5]} rotation={0.75} width={1.7} />
    <UtilityPole position={[-6.4, 0, -1.0]} />
    <UtilityPole position={[6.3, 0, -0.8]} />
    <Wire from={[-6.4, 3.8, -1.0]} to={[6.3, 3.8, -0.8]} sag={0.6} />
    <Wire from={[-6.4, 3.55, -1.0]} to={[6.3, 3.55, -0.8]} sag={0.5} />
    <SignBoard position={[-2.0, 0, 3.4]} text="国際通り" />
    <SignBoard position={[3.0, 0, 3.1]} text="那覇" color="#9c3a2c" />
    <SignBoard position={[-4.0, 0, 2.9]} text="BLUE SEAL" color="#2f6fb0" />
    <SignBoard position={[-3.0, 0, 3.6]} text="また来てね" color="#4895ef" />
    <Postbox position={[0.6, 0, 5.8]} />

    {/* 海關櫃台與ゆいレール高架 */}
    <CustomsBooth position={[-3.1, 0, -1.9]} />
    <YuiRailStation position={[4.5, 0, -4.6]} />

    {/* 第 4～8 關的街角地標 */}
    <SobaStand position={[4.2, 0, 1.0]} rotation={0.05} />
    <SouvenirStall position={[-4.2, 0, 1.0]} rotation={-0.08} />
    <ShisaWorkbench position={[-2.2, 0, 1.8]} rotation={0.15} />
    <StarSandSpot position={[2.7, 0, 5.1]} />

    {/* 珊瑚石牆、石獅子與南國植物 */}
    <CoralWall position={[-5.4, 0, -1.2]} rotation={Math.PI / 2} length={4.2} height={0.8} />
    <CoralWall position={[5.4, 0, -1.2]} rotation={Math.PI / 2} length={4.2} height={0.8} />
    <CoralWall position={[-3.6, 0, 4.2]} rotation={0.12} length={2.2} height={0.6} />
    <CoralWall position={[3.6, 0, 4.2]} rotation={-0.12} length={2.2} height={0.6} />
    <Shisa position={[-2.35, 0, 4.75]} scale={1.15} rotation={0.35} />
    <Shisa position={[4.0, 0, 5.6]} scale={1.15} rotation={-0.35} color="#d8c7ac" />
    <Shisa position={[1.6, 0, -2.6]} scale={0.85} rotation={-0.6} />
    <PalmTree position={[-5.6, 0, 2.8]} scale={1.05} />
    <PalmTree position={[5.7, 0, 1.4]} scale={0.95} />
    <PalmTree position={[-5.0, 0, -6.4]} scale={0.85} />
    <Hibiscus position={[-5.4, 0, 0.6]} scale={1.15} />
    <Hibiscus position={[4.7, 0, 2.9]} scale={1.0} />
    <Hibiscus position={[-1.9, 0, -3.2]} scale={0.9} />
    <Hibiscus position={[2.0, 0, -3.0]} scale={0.85} />
    <VendingMachine position={[5.0, 0, 3.8]} rotation={-0.4} />
    {[[-6.0, 0, -0.2], [6.0, 0, 0.4], [-4.4, 0, -3.4], [4.4, 0, -3.2]].map(([x, y, z], index) => <mesh key={`lantern-${index}`} position={[x, y + 1.1, z]}>
      <sphereGeometry args={[0.14, 10, 8]} />
      <meshStandardMaterial color="#ffe1a8" emissive="#ffb44d" emissiveIntensity={0.7} roughness={0.6} />
    </mesh>)}

    {OKINAWA_LEVELS.filter((level) => level.implemented).map((level) => (
      <NpcFigure key={level.id} level={level} near={nearLevelId === level.id} locale={locale} />
    ))}
    <FloatingBase />
    <PlayerRig appearance={appearance} handProp={handProp} virtualMoveRef={virtualMoveRef} onNearChange={onNearChange} focusRequest={focusRequest} />
  </Canvas>;
}
