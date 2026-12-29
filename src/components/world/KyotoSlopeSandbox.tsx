'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance, Island, IslandSpot } from '../../types';
import CharacterModel from './CharacterModel';
import NpcSpeechBubble from './NpcSpeechBubble';
import TreasureField, { type TreasureBurstMark } from './TreasureField';
import { buildDailyTreasureSpots, type DailyTreasureSpot } from '../../utils/dailyTreasure';
import KyotoNinenzakaScene from './KyotoNinenzaka';
import { SkyDome, type WorldTheme } from './WorldScene';
import {
  ISLAND_SURFACE_Y,
  KYOTO_STREET_HALF_WIDTH,
  KYOTO_TOP_PLATEAU_Y,
  KYOTO_WALK_MAX_Z,
  KYOTO_WALK_MIN_Z,
  getKyotoSlopeHeight,
  resolveIslandPosition,
} from './islandLayout';
import { playPortalWarp, playUiClick } from '../../utils/soundEffects';
import { useI18n } from '../../i18n';
import { canvasDpr, canvasGl, canvasShadowMapSize } from '../../utils/canvasQuality';
import { SceneResourceCleanup, guardWebGLContext } from '../../utils/threeResources';
import { usePageHidden } from '../../hooks/usePageVisibility';
import OrientationHint from '../ui/OrientationHint';
import VirtualJoystick, { type JoystickVector } from '../ui/VirtualJoystick';
import MobileActionButton from '../ui/MobileActionButton';
import { GameIcon } from '../ui/GameIcons';
import SceneLoadingOverlay from './SceneLoadingOverlay';
import { WORLD_FLOAT_LABEL_CLASS } from "./WorldFloatLabel";

/** 玩家出生的坡道下方入口廣場（沙盒座標＝島嶼本地座標）。 */
const SPAWN: [number, number] = [0, 3.6];
/** 階梯最下方的「返回京都島」傳送陣位置。 */
const RETURN_PORTAL: [number, number] = [0, 9];
/** 街道兩側町家之外的可行走邊界，避免走出石板路掉進背景。 */
const WALK_LIMIT_X = KYOTO_STREET_HALF_WIDTH + 1.5;
const RETURN_TRIGGER_RADIUS = 0.9;
/** 點擊自動尋路的最大 z：避免自動走進返回傳送陣而誤觸離開沙盒。 */
const WALK_TARGET_MAX_Z = 7.6;

type KyotoNpcSpec = {
  id: string;
  x: number;
  z: number;
  rotation: number;
  look: CharacterAppearance;
  lines: string[];
  linesEn: string[];
};

const KYOTO_NPCS: KyotoNpcSpec[] = [
  {
    id: 'kyoto-miko',
    x: -1.75,
    z: -1.6,
    rotation: 0.5,
    look: {
      headwear: 'none',
      hairStyle: 'bob',
      hairColor: 'charcoal',
      skinTone: 'porcelain',
      eyeStyle: 2,
      eyebrowStyle: 2,
      mouthStyle: 1,
      eyeColor: 'deep-brown',
      outfit: 'miko',
      shirtColor: '#f6f0e4',
      pet: 'none',
    },
    lines: [
      'ようこそ二年坂へ。石段は滑りやすいので気をつけてくださいね。',
      '三年坂を上りきると、八坂の塔がきれいに見えますよ。',
      'この坂は江戸時代から同じ場所にあるんです。',
    ],
    linesEn: [
      'Welcome to Ninenzaka. The stone steps can be slippery, so please watch your footing.',
      'Once you climb to the top of Sannenzaka, you get a lovely view of the Yasaka Pagoda.',
      'This slope has stood in the same place since the Edo period.',
    ],
  },
  {
    id: 'kyoto-merchant',
    x: 2.2,
    z: 2.2,
    rotation: -2.4,
    look: {
      headwear: 'headband',
      hairStyle: 'short',
      hairColor: 'chestnut',
      skinTone: 'warm',
      eyeStyle: 1,
      eyebrowStyle: 3,
      mouthStyle: 2,
      eyeColor: 'deep-brown',
      outfit: 'indigo-haori',
      shirtColor: '#3f5f8a',
      pet: 'none',
    },
    lines: [
      '焼きたての抹茶団子はいかがですか？',
      '町家の格子は京都の職人さんが一本ずつ組んでいるんですよ。',
      '夕方になると提灯に灯が入って、とてもきれいですよ。',
    ],
    linesEn: [
      'Would you like some freshly grilled matcha dango?',
      'The lattice fronts of these townhouses are assembled one bar at a time by Kyoto artisans.',
      'At dusk the lanterns light up, and it looks beautiful.',
    ],
  },
];

function pickKyotoLine(npc: KyotoNpcSpec): { line: string; lineEn: string } {
  const index = Math.floor(Math.random() * npc.lines.length);
  return { line: npc.lines[index], lineEn: npc.linesEn[index] ?? '' };
}

/** 遠景的京都街區：町家剪影、五重塔與東山稜線，全部低面數且不參與碰撞。 */
function KyotoStreetBackdrop({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  const town = useMemo(() => Array.from({ length: 16 }, (_, index) => {
    const side = index % 2 === 0 ? -1 : 1;
    const row = Math.floor(index / 2);
    return {
      x: side * (7.6 + (row % 4) * 4.1),
      z: -12.5 - Math.floor(row / 2) * 4.6,
      width: 3.1 + (index % 3) * 0.6,
      height: 2.3 + (index % 4) * 0.5,
      rotation: -side * 0.16,
    };
  }), []);
  const hills = useMemo(() => [
    { x: -46, z: -78, radius: 34, height: 22, color: night ? '#1f2b3f' : '#8aa08c' },
    { x: 6, z: -92, radius: 42, height: 27, color: night ? '#1a2537' : '#7c937f' },
    { x: 52, z: -72, radius: 30, height: 19, color: night ? '#22304a' : '#93a897' },
  ], [night]);
  const wall = night ? '#3a3346' : '#e6dbc5';
  const roof = night ? '#232733' : '#3c454f';
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, ISLAND_SURFACE_Y - 0.06, 0]} receiveShadow>
      <planeGeometry args={[280, 280]} />
      <meshStandardMaterial color={night ? '#2b2a3a' : '#c9b696'} roughness={1} />
    </mesh>
    {hills.map((hill, index) => <mesh key={`hill-${index}`} position={[hill.x, hill.height / 2 - 1, hill.z]}>
      <coneGeometry args={[hill.radius, hill.height, 7]} />
      <meshStandardMaterial color={hill.color} roughness={1} flatShading />
    </mesh>)}
    {town.map((house, index) => <group key={`town-${index}`} position={[house.x, ISLAND_SURFACE_Y, house.z]} rotation={[0, house.rotation, 0]}>
      <mesh position={[0, house.height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[house.width, house.height, 3]} />
        <meshStandardMaterial color={wall} roughness={0.94} flatShading />
      </mesh>
      <mesh position={[0, house.height + 0.18, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[house.width * 0.78, 0.62, 4]} />
        <meshStandardMaterial color={roof} roughness={0.9} flatShading />
      </mesh>
      {[-1, 1].map((side) => <mesh key={`window-${side}`} position={[side * house.width * 0.26, house.height * 0.52, 1.52]}>
        <boxGeometry args={[house.width * 0.2, house.height * 0.32, 0.02]} />
        <meshStandardMaterial color={night ? '#ffe4b0' : '#4c4438'} emissive={night ? '#ffb552' : '#000000'} emissiveIntensity={night ? 1.4 : 0} />
      </mesh>)}
    </group>)}
    {/* 東山上的五重塔剪影 */}
    <group position={[0, ISLAND_SURFACE_Y, -34]}>
      {[0, 1, 2, 3, 4].map((tier) => <group key={`pagoda-${tier}`} position={[0, tier * 2.1, 0]}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[3.4 - tier * 0.42, 1.5, 3.4 - tier * 0.42]} />
          <meshStandardMaterial color={night ? '#3b3346' : '#8a5c44'} roughness={0.92} flatShading />
        </mesh>
        <mesh position={[0, 2.0, 0]}>
          <cylinderGeometry args={[2.5 - tier * 0.28, 1.8 - tier * 0.2, 0.3, 4]} />
          <meshStandardMaterial color={night ? '#242732' : '#3d434c'} roughness={0.9} flatShading />
        </mesh>
      </group>)}
      <mesh position={[0, 11.4, 0]}><coneGeometry args={[0.24, 1.8, 5]} /><meshStandardMaterial color={night ? '#4a4256' : '#6b5a45'} /></mesh>
    </group>
    {/* 坡道入口：石階前的石板前庭、石牆與入口鳥居，讓街道自然銜接背景地面 */}
    <mesh position={[0, ISLAND_SURFACE_Y - 0.16, 11.4]} receiveShadow>
      <boxGeometry args={[26, 0.44, 4.4]} />
      <meshStandardMaterial color={night ? '#4a4250' : '#b8a88f'} roughness={0.98} flatShading />
    </mesh>
    {[-8.6, 8.6].map((x) => <group key={`entrance-lantern-${x}`} position={[x, ISLAND_SURFACE_Y, 12.2]}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.16, 0.22, 1, 6]} /><meshStandardMaterial color="#8d8779" roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 1.14, 0]}><boxGeometry args={[0.44, 0.34, 0.44]} /><meshStandardMaterial color="#ffe0a8" emissive="#ffab3d" emissiveIntensity={night ? 1.8 : 0.5} /></mesh>
      <mesh position={[0, 1.38, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.4, 0.24, 4]} /><meshStandardMaterial color="#6f6a5e" roughness={0.96} flatShading /></mesh>
    </group>)}
    {/* 街道上方的暖黃提灯繩 */}
    {[5.2, 0.4, -4.6].map((z) => {
      const y = getKyotoSlopeHeight(0, z) + 3.5;
      return <group key={`lantern-line-${z}`} position={[0, y, z]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 6.8, 4]} /><meshStandardMaterial color="#4a3a2a" /></mesh>
        {[-2.4, -0.8, 0.8, 2.4].map((x) => <group key={`lantern-${x}`} position={[x, -0.22, 0]}>
          <mesh><sphereGeometry args={[0.14, 8, 6]} /><meshStandardMaterial color="#ffe0a8" emissive="#ffb14a" emissiveIntensity={night ? 1.8 : 0.55} /></mesh>
          <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.015, 0.015, 0.12, 4]} /><meshStandardMaterial color="#4a3a2a" /></mesh>
        </group>)}
      </group>;
    })}
  </group>;
}

/** 山頂平台延伸區的紅傘茶屋：坡道盡頭的溫暖京都背景。 */
function KyotoTeahouse({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  const y = KYOTO_TOP_PLATEAU_Y;
  return <group position={[0, 0, 0]}>
    <mesh position={[0, (y + ISLAND_SURFACE_Y) / 2, -12.2]} receiveShadow castShadow>
      <boxGeometry args={[15, y - ISLAND_SURFACE_Y, 5.6]} />
      <meshStandardMaterial color={night ? '#4b4358' : '#c4b298'} roughness={0.98} flatShading />
    </mesh>
    <group position={[0, y, -12.6]}>
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow><boxGeometry args={[4.4, 2.3, 2.8]} /><meshStandardMaterial color={night ? '#5a4a44' : '#efe4cf'} roughness={0.94} flatShading /></mesh>
      <mesh position={[0, 2.42, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[3.5, 1.1, 4]} /><meshStandardMaterial color="#3b444d" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 1.35, 1.42]}><boxGeometry args={[2.2, 1.5, 0.04]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#3d3a33'} emissive={night ? '#ffb552' : '#000000'} emissiveIntensity={night ? 1.3 : 0} /></mesh>
      <mesh position={[0, 1.95, 1.46]}><boxGeometry args={[2.4, 0.42, 0.03]} /><meshStandardMaterial color="#9c4a3d" roughness={0.92} /></mesh>
      {[-2.6, 2.6].map((x) => <mesh key={`teahouse-lantern-${x}`} position={[x, 1.5, 1.1]}>
        <sphereGeometry args={[0.17, 8, 6]} />
        <meshStandardMaterial color="#ffe0a8" emissive="#ffab3d" emissiveIntensity={night ? 1.9 : 0.7} />
      </mesh>)}
    </group>
    {/* 紅傘茶席 */}
    {[-2.9, 2.9].map((x) => <group key={`wagasa-${x}`} position={[x, y, -10.2]}>
      <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.035, 0.045, 2.1, 5]} /><meshStandardMaterial color="#6a472f" roughness={0.9} /></mesh>
      <mesh position={[0, 2.16, 0]} castShadow><coneGeometry args={[1.15, 0.42, 12]} /><meshStandardMaterial color="#c4453c" roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 2.38, 0]}><coneGeometry args={[0.14, 0.16, 6]} /><meshStandardMaterial color="#8f2f2a" /></mesh>
      <mesh position={[0, 0.34, 0.55]}><boxGeometry args={[1.15, 0.12, 0.72]} /><meshStandardMaterial color="#7d5a3c" roughness={0.92} /></mesh>
      <mesh position={[0, 0.5, 0.55]}><boxGeometry args={[0.28, 0.1, 0.28]} /><meshStandardMaterial color="#e7dbc4" roughness={0.9} /></mesh>
    </group>)}
  </group>;
}

/** 坡道間飄落的櫻花花瓣。 */
function KyotoPetals({ count = 16 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    for (let i = 0; i < count; i++) {
      const t = (clock.elapsedTime * 0.06 + i * 0.137) % 1;
      dummy.position.set(Math.sin(t * 6 + i) * 5.2, 6.4 - t * 5.6, 8 - t * 17);
      dummy.rotation.set(t * 6 + i, t * 4, t * 5);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
    <icosahedronGeometry args={[0.055, 0]} />
    <meshStandardMaterial color="#f7bccd" flatShading />
  </instancedMesh>;
}

function ReturnPortal({ onBack, showLabel }: { onBack: () => void; showLabel: boolean }) {
  const ring = useRef<THREE.Group>(null);
  const y = getKyotoSlopeHeight(RETURN_PORTAL[0], RETURN_PORTAL[1]);
  useFrame(({ clock }, delta) => {
    if (!ring.current) return;
    ring.current.rotation.y += delta * 0.7;
    ring.current.position.y = 1.05 + Math.sin(clock.elapsedTime * 1.5) * 0.06;
  });
  return <group position={[RETURN_PORTAL[0], y, RETURN_PORTAL[1]]}
    onClick={(event) => { event.stopPropagation(); playPortalWarp(); onBack(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.7, 0.94, 34]} />
      <meshBasicMaterial color="#a8ecff" transparent opacity={0.62} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.7, 30]} />
      <meshBasicMaterial color="#66d8f2" transparent opacity={0.2} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={ring} position={[0, 1.05, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.82, 0.05, 6, 38]} /><meshStandardMaterial color="#d8f8ff" emissive="#3fd0ef" emissiveIntensity={2.1} toneMapped={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.58, 0.028, 5, 30]} /><meshStandardMaterial color="#f2feff" emissive="#7fe6ff" emissiveIntensity={1.6} toneMapped={false} /></mesh>
    </group>
    <mesh position={[0, 1.05, 0]}>
      <sphereGeometry args={[0.4, 12, 10]} />
      <meshBasicMaterial color="#7fe6ff" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
    {showLabel && <Html position={[0, 1.62, 0]} center distanceFactor={20} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
      <span className={`portal-label inline-flex items-center gap-1 ${WORLD_FLOAT_LABEL_CLASS}`}><GameIcon name="torii" size={13} />返回京都島</span>
    </Html>}
  </group>;
}

function KyotoNpc({ npc, line, lineEn, onSpeak }: { npc: KyotoNpcSpec; line: string | null; lineEn: string; onSpeak: () => void }) {
  const state = useRef({ moving: false });
  const baseY = getKyotoSlopeHeight(npc.x, npc.z);
  return <group position={[npc.x, baseY, npc.z]} rotation={[0, npc.rotation, 0]}
    onClick={(event) => { event.stopPropagation(); onSpeak(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <CharacterModel appearance={npc.look} stateRef={state} wave={Boolean(line)} showPet={false} scale={0.95} />
    {line && <NpcSpeechBubble position={[0.2, 2.15, 0]} distanceFactor={13}>
      <span lang="ja">{line}</span>
      {lineEn && <small className="npc-line-en">{lineEn}</small>}
    </NpcSpeechBubble>}
  </group>;
}

type KyotoSlopeSceneProps = {
  island: Island;
  theme: WorldTheme;
  appearance: CharacterAppearance;
  visitedSpotIds: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  onNotice: (message: string) => void;
  modalOpen: boolean;
  mobile: boolean;
  onBack: () => void;
  virtualDirection?: string | null;
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  onContextActionChange?: (label: string | null) => void;
  treasureDate?: string;
  collectedTreasureIds?: string[];
  onCollectTreasure?: (spot: DailyTreasureSpot) => void;
  english?: boolean;
};

function KyotoSlopeScene({ island, theme, appearance, visitedSpotIds, onVisitSpot, onNpcMessage, onNotice, modalOpen, mobile, onBack, virtualDirection = null, virtualMoveRef, actionSignal = 0, onContextActionChange, treasureDate = '', collectedTreasureIds = [], onCollectTreasure, english = false }: KyotoSlopeSceneProps) {
  const spawn = useMemo(() => new THREE.Vector3(SPAWN[0], getKyotoSlopeHeight(SPAWN[0], SPAWN[1]), SPAWN[1]), []);
  const actor = useRef(spawn.clone());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const controls = useRef<Controls>(null);
  const followTarget = useRef(new THREE.Vector3(spawn.x, spawn.y + 1.05, spawn.z));
  const spotStatus = useRef<Record<string, boolean>>({});
  const npcStatus = useRef<string | null>(null);
  const portalArmed = useRef(false);
  const returning = useRef(false);
  const rippleKey = useRef(0);
  const { camera, size } = useThree();
  const portrait = size.height > size.width;
  const [ripple, setRipple] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [npcConversation, setNpcConversation] = useState<{ npcId: string; line: string; lineEn: string } | null>(null);
  const [nearPortal, setNearPortal] = useState(false);
  const nearPortalRef = useRef(false);
  const [treasureBursts, setTreasureBursts] = useState<TreasureBurstMark[]>([]);
  const treasureBurstKey = useRef(0);

  const treasureSpots = useMemo<DailyTreasureSpot[]>(() => {
    if (!treasureDate || !onCollectTreasure) return [];
    const candidates: { x: number; z: number }[] = [];
    for (let z = -8.4; z <= 7.2; z += 1.6) {
      for (const x of [-1.8, -0.9, 0, 0.9, 1.8]) {
        if (Math.hypot(x - SPAWN[0], z - SPAWN[1]) < 2.2) continue;
        if (Math.hypot(x - RETURN_PORTAL[0], z - RETURN_PORTAL[1]) < 2.4) continue;
        candidates.push({ x, z });
      }
    }
    const blocked = (x: number, z: number) => {
      const resolved = resolveIslandPosition(island, x, z, { walkMode: true });
      return Math.hypot(resolved.x - x, resolved.z - z) > 0.05;
    };
    return buildDailyTreasureSpots({
      islandId: island.id,
      date: treasureDate,
      candidates,
      blocked,
      minGap: 2.2,
    });
  }, [island, onCollectTreasure, treasureDate]);

  const visibleTreasureSpots = useMemo(
    () => treasureSpots.filter((spot) => !collectedTreasureIds.includes(spot.id)),
    [collectedTreasureIds, treasureSpots],
  );

  const treasureGroundHeight = useCallback((x: number, z: number) => getKyotoSlopeHeight(x, z), []);

  const collectTreasure = useCallback((spot: DailyTreasureSpot) => {
    setTreasureBursts((current) => [
      ...current.slice(-2),
      { key: ++treasureBurstKey.current, position: [spot.x, treasureGroundHeight(spot.x, spot.z) + 0.9, spot.z] },
    ]);
    onCollectTreasure?.(spot);
  }, [onCollectTreasure, treasureGroundHeight]);

  const walkTo = useCallback((worldX: number, worldZ: number) => {
    const resolved = resolveIslandPosition(island, worldX, worldZ, { walkMode: true });
    const x = THREE.MathUtils.clamp(resolved.x, -WALK_LIMIT_X, WALK_LIMIT_X);
    const z = THREE.MathUtils.clamp(resolved.z, KYOTO_WALK_MIN_Z, WALK_TARGET_MAX_Z);
    const y = getKyotoSlopeHeight(x, z);
    walkTarget.current = new THREE.Vector3(x, y, z);
    setRipple({ key: ++rippleKey.current, position: [x, y + 0.02, z] });
  }, [island]);

  const walkToSpot = useCallback((spot: IslandSpot) => {
    walkTo(spot.offset[0], spot.offset[1]);
  }, [walkTo]);

  const handledAction = useRef(0);
  const contextLabel = useRef<string | null>(null);
  const reportContextLabel = useCallback((label: string | null) => {
    if (contextLabel.current === label) return;
    contextLabel.current = label;
    onContextActionChange?.(label);
  }, [onContextActionChange]);
  useEffect(() => () => { onContextActionChange?.(null); }, [onContextActionChange]);

  const findContextTarget = useCallback(() => {
    type ContextTarget = { distance: number; label: string; run: () => void };
    const candidates: ContextTarget[] = [];

    for (const npc of KYOTO_NPCS) {
      const distance = Math.hypot(actor.current.x - npc.x, actor.current.z - npc.z);
      if (distance < 2.6) candidates.push({
        distance,
        label: '和店家聊聊',
        run: () => {
          const spoken = pickKyotoLine(npc);
          setNpcConversation({ npcId: npc.id, ...spoken });
          onNpcMessage(spoken.line);
          onNotice(spoken.line);
          playUiClick();
        },
      });
    }
    for (const spot of visibleTreasureSpots) {
      const distance = Math.hypot(actor.current.x - spot.x, actor.current.z - spot.z);
      if (distance >= 1.8) continue;
      candidates.push({ distance, label: '撿取寶物', run: () => collectTreasure(spot) });
    }
    for (const spot of island.spots) {
      const distance = Math.hypot(actor.current.x - spot.offset[0], actor.current.z - spot.offset[1]);
      if (distance >= 3.4) continue;
      candidates.push({
        distance,
        label: distance < 2.7 ? `${spot.name} 打卡` : `前往 ${spot.name}`,
        run: () => {
          if (distance < 2.7) onVisitSpot(spot);
          else walkToSpot(spot);
        },
      });
    }
    const portalDistance = Math.hypot(actor.current.x - RETURN_PORTAL[0], actor.current.z - RETURN_PORTAL[1]);
    if (portalDistance < 2.8) candidates.push({
      distance: portalDistance,
      label: '返回京都島',
      run: () => { playPortalWarp(); onBack(); },
    });

    candidates.sort((a, b) => a.distance - b.distance);
    return candidates[0] ?? null;
  }, [collectTreasure, island.spots, onBack, onNpcMessage, onNotice, onVisitSpot, visibleTreasureSpots, walkToSpot]);

  useEffect(() => {
    if (!actionSignal || actionSignal === handledAction.current) return;
    handledAction.current = actionSignal;
    findContextTarget()?.run();
  }, [actionSignal, findContextTarget]);

  useEffect(() => {
    // 手機直向把鏡頭拉遠，讓二年坂老街與角色一起完整入鏡。
    const height = mobile && portrait ? 6.6 : 4.6;
    const distance = mobile && portrait ? 13.8 : 9.6;
    camera.position.set(spawn.x, spawn.y + height, spawn.z + distance);
    camera.lookAt(followTarget.current);
    if (controls.current) {
      controls.current.target.copy(followTarget.current);
      controls.current.update();
    }
  }, [camera, mobile, portrait, spawn]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { onBack(); return; }
      if (modalOpen) return;
      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'INPUT' || targetElement?.tagName === 'TEXTAREA') return;
      const key = movementKeys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? movementKeys[key] : key;
      if (normalized) keys.current.delete(normalized);
    };
    const onBlur = () => keys.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [modalOpen, onBack]);

  useFrame(({ camera: frameCamera }, delta) => {
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    // 類比搖桿已提供 360° 推力時，不再疊加八方向字串，避免方向被扭曲或推力被正規化。
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
    const input = new THREE.Vector2(keyX + (virtualMove?.x ?? 0), keyY + (virtualMove?.y ?? 0));
    let moveX = 0;
    let moveZ = 0;
    let running = false;
    if (input.lengthSq() && !modalOpen) {
      const analogThrust = analogActive ? Math.min(1, Math.hypot(virtualMove!.x, virtualMove!.y)) : 1;
      input.normalize();
      walkTarget.current = null;
      if (analogActive) {
        const forward = new THREE.Vector3();
        frameCamera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-5) forward.set(0, 0, -1);
        forward.normalize();
        moveX = (forward.x * -input.y + -forward.z * input.x) * analogThrust;
        moveZ = (forward.z * -input.y + forward.x * input.x) * analogThrust;
        const magnitude = Math.hypot(moveX, moveZ);
        if (magnitude > 1) {
          moveX /= magnitude;
          moveZ /= magnitude;
        }
      } else {
        moveX = input.x;
        moveZ = input.y;
      }
    } else if (walkTarget.current && !modalOpen) {
      const dx = walkTarget.current.x - actor.current.x;
      const dz = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.16) {
        moveX = dx / distance;
        moveZ = dz / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 6 : 4.6;
      const stepX = moveX * speed * delta;
      const stepZ = moveZ * speed * delta;
      const resolved = resolveIslandPosition(island, actor.current.x + stepX, actor.current.z + stepZ, {
        walkMode: true,
        move: { x: stepX, z: stepZ },
      });
      const x = THREE.MathUtils.clamp(resolved.x, -WALK_LIMIT_X, WALK_LIMIT_X);
      const z = THREE.MathUtils.clamp(resolved.z, KYOTO_WALK_MIN_Z, KYOTO_WALK_MAX_Z);
      actor.current.set(x, getKyotoSlopeHeight(x, z), z);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    for (const spot of island.spots) {
      const nearSpot = Math.hypot(actor.current.x - spot.offset[0], actor.current.z - spot.offset[1]) < 2.7;
      if (nearSpot && !spotStatus.current[spot.id]) onVisitSpot(spot);
      spotStatus.current[spot.id] = nearSpot;
    }

    let currentNpc: string | null = null;
    for (const npc of KYOTO_NPCS) {
      if (Math.hypot(actor.current.x - npc.x, actor.current.z - npc.z) < 2.2) { currentNpc = npc.id; break; }
    }
    if (currentNpc !== npcStatus.current) {
      npcStatus.current = currentNpc;
      const npc = KYOTO_NPCS.find((entry) => entry.id === currentNpc);
      if (npc) {
        const spoken = pickKyotoLine(npc);
        setNpcConversation({ npcId: npc.id, ...spoken });
        onNpcMessage(spoken.line);
        onNotice(spoken.line);
      } else {
        setNpcConversation(null);
        onNotice('');
      }
    }

    const portalDistance = Math.hypot(actor.current.x - RETURN_PORTAL[0], actor.current.z - RETURN_PORTAL[1]);
    const portalInRange = portalDistance < 2.6;
    if (portalInRange !== nearPortalRef.current) {
      nearPortalRef.current = portalInRange;
      setNearPortal(portalInRange);
    }
    if (!portalArmed.current) {
      if (portalDistance > 1.8) portalArmed.current = true;
    } else if (portalDistance < RETURN_TRIGGER_RADIUS && !modalOpen && !returning.current) {
      returning.current = true;
      playPortalWarp();
      onBack();
    }

    reportContextLabel(modalOpen ? null : findContextTarget()?.label ?? null);

    const current = controls.current;
    if (!current) return;
    const desired = new THREE.Vector3(actor.current.x, actor.current.y + 1.05, actor.current.z);
    const smoothing = 1 - Math.exp(-delta * 6.5);
    const next = followTarget.current.clone().lerp(desired, smoothing);
    const shift = next.clone().sub(followTarget.current);
    frameCamera.position.add(shift);
    current.target.add(shift);
    followTarget.current.copy(next);
    current.update();
  });

  const night = theme === 'night';

  return <>
    <SceneResourceCleanup />
    <fog attach="fog" args={[night ? '#141a2c' : '#f4e0c4', 36, 165]} />
    <SkyDome theme={theme} />
    <hemisphereLight args={[night ? '#8da4e0' : '#ffe7c8', night ? '#2d365c' : '#b8a383', 1.75]} />
    <ambientLight intensity={night ? 0.28 : 0.72} />
    <directionalLight castShadow position={[-12, 24, 14]} intensity={night ? 0.8 : 2.3} color={night ? '#cfe0ff' : '#ffe1b8'} shadow-mapSize-width={canvasShadowMapSize(mobile)} shadow-mapSize-height={canvasShadowMapSize(mobile)} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} />
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.12}
      enablePan={false}
      minDistance={4.2}
      maxDistance={26}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI * 0.45}
    />
    <KyotoStreetBackdrop theme={theme} />
    <KyotoTeahouse theme={theme} />
    <KyotoNinenzakaScene
      island={island}
      theme={theme}
      visitedSpotIds={visitedSpotIds}
      onWalkToSpot={mobile ? () => undefined : walkToSpot}
      onWalkTo={mobile ? () => undefined : walkTo}
      mobile={mobile}
    />
    <ReturnPortal onBack={onBack} showLabel={nearPortal} />
    {KYOTO_NPCS.map((npc) => <KyotoNpc
      key={npc.id}
      npc={npc}
      line={npcConversation?.npcId === npc.id ? npcConversation.line : null}
      lineEn={english && npcConversation?.npcId === npc.id ? npcConversation.lineEn : ''}
      onSpeak={() => {
        const spoken = pickKyotoLine(npc);
        setNpcConversation({ npcId: npc.id, ...spoken });
        onNpcMessage(spoken.line);
        onNotice(spoken.line);
        playUiClick();
      }}
    />)}
    <KyotoPetals />
    <TreasureField
      spots={visibleTreasureSpots}
      actor={actor}
      groundHeight={treasureGroundHeight}
      onCollect={collectTreasure}
      bursts={treasureBursts}
    />
    <AdventurerLike actor={actor} moving={moving} direction={direction} appearance={appearance} />
    {ripple && <ClickRipple key={ripple.key} position={ripple.position} />}
  </>;
}

/** 玩家角色：直接複用共用的 CharacterModel，造型狀態由 page 的進度傳入。 */
function AdventurerLike({ actor, moving, direction, appearance }: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    if (!root.current) return;
    const t = clock.elapsedTime;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.y += moving.current ? Math.abs(Math.sin(t * 11)) * 0.04 : 0;
    root.current.rotation.y = moving.current ? direction.current : Math.sin(t * 0.35) * 0.12;
  });
  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} />
  </group>;
}

function ClickRipple({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const progress = Math.min(1, (clock.elapsedTime - started.current) / 0.8);
    group.current.visible = progress < 1;
    group.current.scale.setScalar(0.45 + progress * 2.1);
    group.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.7 * (1 - progress);
    });
  });
  return <group ref={group} position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.32, 0.44, 28]} /><meshBasicMaterial color="#8ceaff" transparent opacity={0.7} depthWrite={false} toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.13, 0.19, 20]} /><meshBasicMaterial color="#fff3b0" transparent opacity={0.7} depthWrite={false} toneMapped={false} /></mesh>
  </group>;
}

export default function KyotoSlopeSandbox({
  island,
  theme,
  appearance,
  visitedSpotIds,
  onVisitSpot,
  onNpcMessage,
  modalOpen,
  mobile = false,
  onBack,
  treasureDate = '',
  collectedTreasureIds = [],
  onCollectTreasure,
}: {
  island: Island;
  theme: WorldTheme;
  appearance: CharacterAppearance;
  visitedSpotIds: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  modalOpen: boolean;
  mobile?: boolean;
  onBack: () => void;
  treasureDate?: string;
  collectedTreasureIds?: string[];
  onCollectTreasure?: (spot: DailyTreasureSpot) => void;
}) {
  const { locale } = useI18n();
  const en = locale === 'en';
  const [notice, setNotice] = useState('');
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const [actionSignal, setActionSignal] = useState(0);
  const [contextLabel, setContextLabel] = useState<string | null>(null);
  const pageHidden = usePageHidden();
  const visitedCount = island.spots.filter((spot) => visitedSpotIds.includes(spot.id)).length;

  return <section className={`walk-shell kyoto-slope-shell theme-${theme}`} aria-label={en ? 'Kyoto Ninenzaka and Sannenzaka old street scene' : '京都 二年坂・三年坂 老街場景'}>
    <Canvas shadows="percentage" frameloop={modalOpen || pageHidden ? 'never' : 'always'} dpr={canvasDpr(mobile)} gl={canvasGl(mobile)} onCreated={guardWebGLContext} camera={{ position: [0, 11, 16], fov: 46 }}>
      <KyotoSlopeScene
        island={island}
        theme={theme}
        appearance={appearance}
        visitedSpotIds={visitedSpotIds}
        onVisitSpot={onVisitSpot}
        onNpcMessage={onNpcMessage}
        onNotice={setNotice}
        modalOpen={modalOpen}
        mobile={mobile}
        onBack={onBack}
        virtualMoveRef={virtualMoveRef}
        actionSignal={actionSignal}
        onContextActionChange={setContextLabel}
        treasureDate={treasureDate}
        collectedTreasureIds={collectedTreasureIds}
        onCollectTreasure={onCollectTreasure}
        english={en}
      />
    </Canvas>
    <SceneLoadingOverlay label={en ? "Loading Kyoto’s old stone streets…" : "京都石板老街載入中…"} hint={en ? "Laying the Ninenzaka steps and townhouse eaves" : "正在鋪設二年坂石階與町家木簷"} />
    <div className="walk-hud">
      <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="torii" size={13} /> {en ? 'KYOTO · HIGASHIYAMA — NINENZAKA / SANNENZAKA' : '京都・東山 二年坂／三年坂'}</p>
      <h2>{en ? 'Ninenzaka & Sannenzaka Old Streets' : `${island.prefecture}｜二年坂・三年坂老街`}</h2>
      <p className="walk-progress"><GameIcon name="pin" size={13} /> {en ? 'Spots visited' : '景點打卡'} <b>{visitedCount}</b> / {island.spots.length}</p>
      <div className="walk-progress-bar"><i style={{ width: `${Math.round((visitedCount / island.spots.length) * 100)}%` }} /></div>
      <div className="walk-spot-chips">{island.spots.map((spot) => <span key={spot.id} className={`walk-spot-chip ${visitedSpotIds.includes(spot.id) ? 'done' : ''}`}>{visitedSpotIds.includes(spot.id) ? <GameIcon name="check" size={13} /> : <GameIcon name="pin" size={13} />} {spot.name}</span>)}</div>
      <div className="walk-hud-actions">
        <button type="button" className="walk-back-button" onClick={() => { playPortalWarp(); onBack(); }}><GameIcon name="map" size={13} /> {en ? 'Back to Kyoto Island' : '返回京都島'}</button>
      </div>
      {notice && <p className="walk-npc-tip"><GameIcon name="face" size={13} /> {notice}</p>}
    </div>
    <p className="walk-hint"><GameIcon name="list" size={12} /> {en ? 'WASD / arrow keys to move · click the stone path or a spot ring to walk there · drag to adjust the camera · Esc to return to Kyoto Island' : 'WASD／方向鍵移動 · 點擊石板路或景點光圈自動走過去 · 拖曳滑鼠微調鏡頭 · Esc 返回京都島'}</p>
    {mobile && !modalOpen && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={en ? 'Ninenzaka / Sannenzaka joystick: drag to move' : '二年坂・三年坂虛擬搖桿：拖曳移動角色'}
    />}
    {mobile && !modalOpen && <MobileActionButton
      label={contextLabel}
      onClick={() => setActionSignal((value) => value + 1)}
    />}
    {!modalOpen && <OrientationHint className="orientation-hint-walk" />}
  </section>;
}
