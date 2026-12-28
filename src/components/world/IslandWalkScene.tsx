'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { OrbitControls } from '@react-three/drei';
import { GameIcon } from '../ui/GameIcons';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance, Island, IslandSpot } from '../../types';
import type { EmaWish, OmikujiTie } from '../../features/culture/types';
import { createRandomAppearance } from '../../data/cosmetics';
import { canvasShadowMapSize } from '../../utils/canvasQuality';
import { shopByIslandId } from '../../data/islandShops';
import CharacterModel from './CharacterModel';
import ClampedHtml from './ClampedHtml';
import EasterEggCast, { easterEggSlotsForIsland } from './EasterEggNpc';
import NpcSpeechBubble from './NpcSpeechBubble';
import TreasureField, { type TreasureBurstMark } from './TreasureField';
import { buildDailyTreasureSpots, type DailyTreasureSpot } from '../../utils/dailyTreasure';
import ShrineWalkFacilities from './ShrineWalkFacilities';
import KawagoeShrineFacilities from './KawagoeShrineFacilities';
import { Adventurer, Birds, Clouds, IslandView, NPC_LINES, Ocean, SkyDome, TourBalloons, WORLD_SHARED_MATERIALS, type WorldTheme } from './WorldScene';
import { getNpcLines } from './scenes/WorldActors';
import { useI18n } from '../../i18n';
import { NIGHT_FOG } from './nightLighting';
import { SceneResourceCleanup } from '../../utils/threeResources';
import { applyKnowledgeCameraOcclusion, createKnowledgeCameraState } from './scenes/knowledgeCamera';
import {
  BEPPU_KINRIN_LAKE,
  BEPPU_POOL,
  FUKUI_TOJINBO_POSITION,
  GEOGRAPHY_HOLOGRAM_FLOAT_HEIGHT,
  ISLAND_SURFACE_Y,
  KANA_TOURIST_ROUTE,
  KNOWLEDGE_SHELF_SPOTS,
  KYOTO_SLOPE_PORTAL_OFFSET,
  ODAIBA_BAY,
  ODAIBA_BRIDGE,
  islandGroundHeight,
  islandNpcPosition,
  islandShopPosition,
  islandSpawnPoint,
  resolveIslandPosition,
  resolveIslandSpots,
} from './islandLayout';
import { WORLD_FLOAT_LABEL_CLASS } from './WorldFloatLabel';

/** 單島觀光箱庭：地形放大倍率 */
const SCALE = 1.5;
/** 草地表面高度（島嶼本地座標 0.55）換算到觀光場景的世界座標 */
const GROUND_Y = 0.56 * SCALE;

const THEME_COLORS: Record<WorldTheme, { sky: string; ground: string; ambient: number; directional: number; fog: string }> = {
  day: { sky: '#e5faff', ground: '#a4b990', ambient: 0.65, directional: 2.5, fog: '#d8eef5' },
  sunset: { sky: '#ffe0b4', ground: '#a37972', ambient: 0.5, directional: 1.4, fog: '#ed9a9d' },
  night: { sky: '#8da4e0', ground: '#2d365c', ambient: 0.25, directional: 0.8, fog: NIGHT_FOG },
};

/** 職人島入口的質樸石造鳥居材質（模組層級共用，避免每次 render 重建）。 */
const STONE_TORII_MATERIALS = {
  base: new THREE.MeshStandardMaterial({ color: '#8f8c82', roughness: 0.98, flatShading: true }),
  pillar: new THREE.MeshStandardMaterial({ color: '#a5a196', roughness: 0.98, flatShading: true }),
  kasagi: new THREE.MeshStandardMaterial({ color: '#918d83', roughness: 0.98, flatShading: true }),
  nuki: new THREE.MeshStandardMaterial({ color: '#b0aca1', roughness: 0.98, flatShading: true }),
  plaque: new THREE.MeshStandardMaterial({ color: '#77746c', roughness: 0.98, flatShading: true }),
};

/**
 * 蒸氣、浪花等場景特效的共用材質與低多邊形幾何體：
 * 模組層級只建立一次，所有島嶼共用，避免每次登島重複建立材質造成手機端卡頓。
 */
const WALK_FX_MATERIALS = {
  steam: [0, 1, 2, 3, 4, 5].map((index) => new THREE.MeshStandardMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: Math.max(0.04, 0.2 - index * 0.022),
    roughness: 1,
    depthWrite: false,
  })),
  spray: [0, 1, 2, 3, 4].map((index) => new THREE.MeshStandardMaterial({
    color: "#e8f7fb",
    transparent: true,
    opacity: Math.max(0.04, 0.18 - index * 0.025),
    roughness: 1,
    depthWrite: false,
  })),
  breeze: [0, 1, 2, 3].map((index) => new THREE.MeshStandardMaterial({
    color: "#f0fbff",
    transparent: true,
    opacity: Math.max(0.04, 0.14 - index * 0.02),
    roughness: 1,
    depthWrite: false,
  })),
} as const;

/** 觀光場景沿用主世界與鳥居的共用材質，卸載時不釋放以免下次進島重編譯 shader。 */
const WALK_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  ...WORLD_SHARED_MATERIALS,
  ...Object.values(STONE_TORII_MATERIALS),
  ...WALK_FX_MATERIALS.steam,
  ...WALK_FX_MATERIALS.spray,
  ...WALK_FX_MATERIALS.breeze,
]);

/** 首幀完成後才通知外層關閉 Loading 遮罩，避免「遮罩消失但島嶼還沒生成」。 */
function SceneReadySignal({ onReady }: { onReady?: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const frames = useRef(0);
  const sent = useRef(false);
  useFrame(() => {
    if (sent.current) return;
    frames.current += 1;
    if (frames.current < 2) return;
    sent.current = true;
    try {
      // 先編譯著色器再放行，手機端才不會在遮罩淡出後才卡第一幀。
      gl.compile(scene, camera);
    } catch {
      // 少數瀏覽器不支援 compile，直接略過即可。
    }
    window.requestAnimationFrame(() => onReady?.());
  });
  return null;
}

function ClickRipple({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const progress = Math.min(1, (clock.elapsedTime - started.current) / 0.8);
    group.current.visible = progress < 1;
    group.current.scale.setScalar(0.45 + progress * 2.3);
    group.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.75 * (1 - progress);
    });
  });
  return <group ref={group} position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.34, 0.46, 30]} /><meshBasicMaterial color="#8ceaff" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.14, 0.2, 22]} /><meshBasicMaterial color="#fff3b0" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>
  </group>;
}

/** 登島漫遊限定的白煙雲團：別府海地獄與金鱗湖的蒸氣在角色身邊層層升起。 */
function OnsenSteamDrift({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.position.y = position[1] + (clock.elapsedTime % 4) * 0.22;
    group.current.rotation.y = clock.elapsedTime * 0.18;
  });
  return <group ref={group} position={position} scale={scale}>
    {[0, 1, 2, 3, 4, 5].map((index) => <mesh
      key={index}
      position={[Math.cos(index * 1.7) * (0.24 + index * 0.04), index * 0.15, Math.sin(index * 1.7) * (0.24 + index * 0.04)]}
      scale={0.3 + index * 0.07}
      material={WALK_FX_MATERIALS.steam[index]}
    >
      <icosahedronGeometry args={[0.45, 1]} />
    </mesh>)}
  </group>;
}

/** 東尋坊海岸的白色浪花水霧，沿海崖岩柱緩緩飄散。 */
function TojinboSeaSpray({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.position.x = position[0] + Math.sin(clock.elapsedTime * 0.8) * 0.25;
    group.current.position.y = position[1] + Math.sin(clock.elapsedTime * 1.2) * 0.08;
  });
  return <group ref={group} position={position}>
    {[0, 1, 2, 3, 4].map((index) => <mesh
      key={index}
      position={[index * 0.22, index * 0.08, Math.sin(index) * 0.2]}
      scale={0.2 + index * 0.04}
      material={WALK_FX_MATERIALS.spray[index]}
    >
      <icosahedronGeometry args={[0.4, 1]} />
    </mesh>)}
  </group>;
}

/** 御台場海濱公園的東京灣浪花水霧：貼著沙灘邊緣緩緩推移。 */
function OdaibaBayBreeze({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.position.z = position[2] + Math.sin(clock.elapsedTime * 0.55) * 0.35;
    group.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.9) * 0.05;
  });
  return <group ref={group} position={position}>
    {[0, 1, 2, 3].map((index) => <mesh
      key={index}
      position={[Math.cos(index * 1.9) * 0.5, index * 0.05, Math.sin(index * 1.9) * 0.5]}
      scale={0.16 + index * 0.03}
      material={WALK_FX_MATERIALS.breeze[index]}
    >
      <icosahedronGeometry args={[0.42, 1]} />
    </mesh>)}
  </group>;
}

/** 覆蓋全島的透明點擊層：草地、石板路、建築旁的空地都能點擊自動走過去 */
function GroundClickCatcher({ radius, onClick }: { radius: number; onClick: (x: number, z: number) => void }) {
  return <mesh
    position={[0, GROUND_Y + 0.015, 0]}
    rotation={[-Math.PI / 2, 0, 0]}
    onClick={(event) => { event.stopPropagation(); onClick(event.point.x, event.point.z); }}
    onPointerOver={() => { document.body.style.cursor = 'crosshair'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <circleGeometry args={[radius * SCALE * 1.02, 40]} />
    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
  </mesh>;
}

function EntrancePlaza({ z, theme, showTorii = true, stoneTorii = false, stoneRing = false }: { z: number; theme: WorldTheme; showTorii?: boolean; stoneTorii?: boolean; stoneRing?: boolean }) {
  const tagZ = stoneRing ? 2.52 : 3.1;
  return <group position={[0, GROUND_Y + 0.01, z]}>
    {stoneRing
      ? <>
        {/* 福井島：只留一圈淺色石板外框，中央保留黃褐色地面，避免大面積灰白水泥感 */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <circleGeometry args={[2.42, 40]} />
          <meshStandardMaterial color={theme === 'night' ? '#8a8570' : '#d3c19b'} transparent opacity={theme === 'night' ? 0.14 : 0.2} depthWrite={false} roughness={1} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
          <ringGeometry args={[2.42, 2.68, 48]} />
          <meshStandardMaterial color={theme === 'night' ? '#7f8574' : '#c9b78e'} roughness={0.98} flatShading />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
          <ringGeometry args={[2.2, 2.26, 48]} />
          <meshStandardMaterial color={theme === 'night' ? '#8f9585' : '#ddceac'} roughness={0.96} />
        </mesh>
      </>
      : <>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
          <circleGeometry args={[3.3, 30]} />
          <meshStandardMaterial color={theme === 'night' ? '#9aa6b8' : '#dcd5c6'} roughness={0.96} flatShading />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <ringGeometry args={[3.12, 3.32, 34]} />
          <meshStandardMaterial color={theme === 'night' ? '#7c8798' : '#b9ae9b'} roughness={0.9} />
        </mesh>
      </>}
    {showTorii && (stoneTorii
      ? <group position={[0, 0, -3.05]}>
        {[-0.95, 0.95].map((x) => <group key={`stone-post-${x}`} position={[x, 0, 0]}>
          <mesh position={[0, 0.09, 0]} material={STONE_TORII_MATERIALS.base}>
            <boxGeometry args={[0.38, 0.18, 0.38]} />
          </mesh>
          <mesh position={[0, 0.98, 0]} castShadow material={STONE_TORII_MATERIALS.pillar}>
            <cylinderGeometry args={[0.13, 0.17, 1.82, 6]} />
          </mesh>
        </group>)}
        <mesh position={[0, 1.94, 0]} castShadow material={STONE_TORII_MATERIALS.kasagi}>
          <boxGeometry args={[2.7, 0.22, 0.4]} />
        </mesh>
        <mesh position={[0, 1.71, 0]} material={STONE_TORII_MATERIALS.nuki}>
          <boxGeometry args={[2.06, 0.13, 0.28]} />
        </mesh>
        <mesh position={[0, 2.03, 0]} material={STONE_TORII_MATERIALS.plaque}>
          <boxGeometry args={[0.44, 0.3, 0.14]} />
        </mesh>
      </group>
      : <group position={[0, 0, -3.05]}>
        {[-0.95, 0.95].map((x) => <mesh key={x} position={[x, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 1.9, 6]} />
          <meshStandardMaterial color="#c2452f" roughness={0.85} flatShading />
        </mesh>)}
        <mesh position={[0, 1.92, 0]} castShadow><boxGeometry args={[2.55, 0.2, 0.34]} /><meshStandardMaterial color="#8c3327" roughness={0.85} flatShading /></mesh>
        <mesh position={[0, 1.68, 0]}><boxGeometry args={[1.95, 0.12, 0.26]} /><meshStandardMaterial color="#e26d51" roughness={0.85} flatShading /></mesh>
      </group>)}
    <ClampedHtml position={[0, 0.14, tagZ]} distanceFactor={26} maxScale={1} zIndexRange={[9, 0]}>
      <span className={`walk-plaza-tag ${WORLD_FLOAT_LABEL_CLASS}`}><GameIcon name="torii" size={12} /> 入口廣場</span>
    </ClampedHtml>
  </group>;
}

/** 觀光 NPC 的隨機日文觀光招呼語 */
export const TOURIST_LINES = [
  'こんにちは！いい天気ですね！',
  'ここの名物、もう買いましたか？',
  '富士山がすごく綺麗！',
  '写真、撮ってもいいですか？',
  'この島、歩くだけでも楽しいね！',
  'おすすめの甘味はありますか？',
];

/** 3～5 位隨機組合膚色、五官、髮型與服裝的 Q 版觀光客。 */
function TouristNpc({ island, index, player, look }: { island: Island; index: number; player: React.MutableRefObject<THREE.Vector3>; look: CharacterAppearance }) {
  const root = useRef<THREE.Group>(null);
  const camera = useRef<THREE.Mesh>(null);
  const model = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  const [bubble, setBubble] = useState<string | null>(null);
  const [waving, setWaving] = useState(false);
  const greeting = useRef(false);

  const route = useMemo(() => {
    const radius = island.radius ?? 3.5;
    const groundAt = (x: number, z: number) => islandGroundHeight(island, x / SCALE, z / SCALE) * SCALE;
    if (island.id === 'kana-island') {
      // 京都島：觀光客沿三大景點的石板步道走一圈，並實際穿過千本鳥居隧道。
      return KANA_TOURIST_ROUTE.map(([localX, localZ]) => {
        const x = localX * SCALE;
        const z = localZ * SCALE;
        return new THREE.Vector3(x, groundAt(x, z), z);
      });
    }
    if (island.id === 'keigo-island') {
      // 金澤島：觀光客沿中央十字步道繞行鼓門、兼六園、東茶屋街與 21 世紀美術館，
      // 路線貼著池畔與町家門前走，不穿越水池、玻璃環與建築牆面。
      const loop: [number, number][] = [
        [0, 6.0], [0, 2.6], [-2.4, 2.1], [-2.95, 2.35], [-3.2, 1.4], [-1.8, 0.2],
        [-0.3, -0.9], [0.6, 0.4], [2.6, 1.6], [3.6, 2.4], [4.9, 2.5], [2.4, 1.4], [0, 2.2],
      ];
      return loop.map(([localX, localZ]) => {
        const x = localX * SCALE;
        const z = localZ * SCALE;
        return new THREE.Vector3(x, groundAt(x, z), z);
      });
    }
    const stops = resolveIslandSpots(island).map((spot) => {
      const x = spot.offset[0] * 0.74 * SCALE;
      const z = spot.offset[1] * 0.74 * SCALE;
      return new THREE.Vector3(x, groundAt(x, z), z);
    });
    // 福井島的博物館退到正後方，觀光客在東尋坊與永平寺之間改走博物館前庭，不穿越玻璃長廊的門柱。
    if (island.id === 'reason-island') {
      const forecourtZ = 3.2 * SCALE;
      stops.splice(2, 0, new THREE.Vector3(0, groundAt(0, forecourtZ), forecourtZ));
    }
    const outerX = 0;
    const outerZ = radius * 0.55 * SCALE;
    const sideX = -radius * 0.45 * SCALE;
    const sideZ = -radius * 0.2 * SCALE;
    stops.push(new THREE.Vector3(outerX, groundAt(outerX, outerZ), outerZ));
    stops.push(new THREE.Vector3(sideX, groundAt(sideX, sideZ), sideZ));
    return stops;
  }, [island]);

  const position = useRef(route[index % route.length].clone());
  const waypoint = useRef((index + 1) % route.length);
  const pause = useRef(index * 0.6);
  const yaw = useRef(index * 1.7);

  useLayoutEffect(() => {
    model.current?.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) child.castShadow = false;
    });
  });

  useFrame((_, delta) => {
    const npc = root.current;
    if (!npc) return;
    const target = route[waypoint.current];
    const dx = target.x - position.current.x;
    const dz = target.z - position.current.z;
    const distance = Math.hypot(dx, dz);
    const playerDistance = Math.hypot(player.current.x - position.current.x, player.current.z - position.current.z);
    const near = playerDistance < 2.5;

    if (near !== greeting.current) {
      greeting.current = near;
      setWaving(near);
      setBubble(near ? TOURIST_LINES[(index + Math.floor(Math.random() * TOURIST_LINES.length)) % TOURIST_LINES.length] : null);
    }

    if (near) {
      // 玩家靠近：停下腳步、轉身面向玩家揮手打招呼
      state.current.moving = false;
      yaw.current = THREE.MathUtils.damp(yaw.current, Math.atan2(player.current.x - position.current.x, player.current.z - position.current.z), 7, delta);
    } else if (pause.current > 0) {
      // 停在景點前拍照
      pause.current -= delta;
      state.current.moving = false;
    } else if (distance > 0.24) {
      const speed = 1.1;
      position.current.x += (dx / distance) * speed * delta;
      position.current.z += (dz / distance) * speed * delta;
      yaw.current = THREE.MathUtils.damp(yaw.current, Math.atan2(dx, dz), 5, delta);
      state.current.moving = true;
    } else {
      pause.current = 2.2 + (index % 3) * 0.8;
      waypoint.current = (waypoint.current + 1) % route.length;
      state.current.moving = false;
    }

    position.current.y = islandGroundHeight(island, position.current.x / SCALE, position.current.z / SCALE) * SCALE;
    npc.position.copy(position.current);
    npc.rotation.y = yaw.current;
    if (camera.current) camera.current.visible = pause.current > 0;
  });

  return <group ref={root}>
    <group ref={model} scale={0.82}>
      <CharacterModel appearance={look} stateRef={state} wave={waving} showPet={false} />
    </group>
    <mesh ref={camera} position={[0, 0.86, 0.3]} visible={false}>
      <boxGeometry args={[0.16, 0.11, 0.08]} /><meshStandardMaterial color="#2f3439" roughness={0.5} />
    </mesh>
    {bubble && <NpcSpeechBubble tone="tourist" distanceFactor={12}>{bubble}</NpcSpeechBubble>}
  </group>;
}

function TouristNpcs({ island, player, mobile = false }: { island: Island; player: React.MutableRefObject<THREE.Vector3>; mobile?: boolean }) {
  const count = mobile ? 3 : 4;
  const looks = useMemo(
    () => Array.from({ length: count }, () => createRandomAppearance()),
    [count, island.id],
  );
  return <>{looks.map((look, index) => <TouristNpc key={`tourist-${index}`} island={island} index={index} player={player} look={look} />)}</>;
}

export default function IslandWalkScene({
  island,
  theme,
  appearance,
  completion = 0,
  visitedSpotIds,
  onVisitSpot,
  onOpenShop,
  onNpcMessage,
  modalOpen,
  mobile = false,
  virtualDirection = null,
  virtualMoveRef,
  actionSignal = 0,
  onContextActionChange,
  onBack,
  emaWishes = [],
  omikujiTies = [],
  onOpenEmaRack,
  onOpenEmaWish,
  onOpenOmikuji,
  onOpenOmamori,
  onOpenKnowledgeShop,
  onEnterKyotoSlope,
  treasureDate = '',
  collectedTreasureIds = [],
  onCollectTreasure,
  onSceneReady,
}: {
  island: Island;
  theme: WorldTheme;
  appearance: CharacterAppearance;
  completion?: number;
  visitedSpotIds: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onOpenShop: (islandId: string) => void;
  onNpcMessage: (message: string) => void;
  modalOpen: boolean;
  mobile?: boolean;
  virtualDirection?: string | null;
  /** 手機虛擬搖桿的類比推力（x／y 皆為 -1～1，y 向下為正）；以 ref 傳入避免每幀 re-render。 */
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  /** 回報目前最近可互動目標的按鈕文字；null 代表附近沒有目標。 */
  onContextActionChange?: (label: string | null) => void;
  onBack: () => void;
  emaWishes?: EmaWish[];
  omikujiTies?: OmikujiTie[];
  onOpenEmaRack?: () => void;
  onOpenEmaWish?: (wishId: string) => void;
  onOpenOmikuji?: () => void;
  onOpenOmamori?: () => void;
  /** 知識之島：靠近或點擊樓門／主殿時開啟分潤書櫃。 */
  onOpenKnowledgeShop?: () => void;
  /** 在京都島內走進「二年坂・三年坂」傳送光圈時，切換到獨立沙盒場景 */
  onEnterKyotoSlope?: () => void;
  treasureDate?: string;
  collectedTreasureIds?: string[];
  onCollectTreasure?: (spot: DailyTreasureSpot) => void;
  /** 3D 地形、地標與角色完成首幀渲染後通知外層關閉 Loading 遮罩。 */
  onSceneReady?: () => void;
}) {
  const radius = island.radius ?? 3.5;
  const spawn = useMemo(() => {
    const [x, z] = islandSpawnPoint(radius);
    return new THREE.Vector3(x * SCALE, islandGroundHeight(island, x, z) * SCALE, z * SCALE);
  }, [island, radius]);

  const isHologramIsland = island.landmarkType === 'japan-map';
  const hologramFocus = useMemo(
    () => new THREE.Vector3(0, (ISLAND_SURFACE_Y + GEOGRAPHY_HOLOGRAM_FLOAT_HEIGHT) * SCALE, 0),
    [],
  );
  const initialFocus = useMemo(
    () => isHologramIsland ? hologramFocus : new THREE.Vector3(spawn.x, spawn.y + 1.05, spawn.z),
    [hologramFocus, isHologramIsland, spawn],
  );
  const { camera, size } = useThree();
  // 手機直向時把鏡頭拉遠、抬高，讓整座島與角色都完整入鏡。
  const portrait = size.height > size.width;
  const cameraHeight = isHologramIsland ? 8.8 : mobile && portrait ? 8.6 : 6.9;
  const cameraDistance = isHologramIsland ? 14.5 : mobile && portrait ? 16.2 : 11.8;

  const { t, locale } = useI18n();
  const actor = useRef(spawn.clone());
  const handledActionSignal = useRef(0);
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  /** 彩虹大橋只有中央引道可上橋：點擊橋面時先走到引道口，再走上橋。 */
  const walkVia = useRef<THREE.Vector3 | null>(null);
  const spotStatus = useRef<Record<string, boolean>>({});
  const shopStatus = useRef(false);
  const guideStatus = useRef(false);
  const knowledgeShelfStatus = useRef<boolean | null>(null);
  const knowledgeCamera = useRef(createKnowledgeCameraState());
  const kyotoPortalStatus = useRef(false);
  const isKyotoPortalIsland = island.id === 'kana-island';
  const isKnowledgeIsland = island.landmarkType === 'knowledge-island';
  const controls = useRef<Controls>(null);

  const followTarget = useRef(initialFocus.clone());
  const rippleKey = useRef(0);

  const [ripple, setRipple] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [npcConversation, setNpcConversation] = useState<{ islandId: string; line: string } | null>(null);
  const [treasureBursts, setTreasureBursts] = useState<TreasureBurstMark[]>([]);
  const treasureBurstKey = useRef(0);
  const shop = shopByIslandId[island.id];
  // 京都島的打卡點改用三大景點分區的實際座標，與碰撞箱、步道共用同一份資料。
  const spots = useMemo(() => resolveIslandSpots(island), [island]);
  const eggSlots = useMemo(() => easterEggSlotsForIsland(island, SCALE), [island]);

  const treasureSpots = useMemo<DailyTreasureSpot[]>(() => {
    if (!treasureDate || !onCollectTreasure) return [];
    const [spawnX, spawnZ] = islandSpawnPoint(radius);
    const candidates: { x: number; z: number }[] = [];
    for (let ring = 1; ring <= 4; ring += 1) {
      const ringRadius = radius * (0.3 + ring * 0.14);
      for (let index = 0; index < 18; index += 1) {
        const angle = (index / 18) * Math.PI * 2 + ring * 0.37;
        candidates.push({ x: Math.cos(angle) * ringRadius * SCALE, z: Math.sin(angle) * ringRadius * SCALE });
      }
    }
    const blocked = (x: number, z: number) => {
      const resolved = resolveIslandPosition(island, x / SCALE, z / SCALE, { includeSpots: true });
      if (Math.hypot(resolved.x - x / SCALE, resolved.z - z / SCALE) > 0.05) return true;
      return Math.hypot(x - spawnX * SCALE, z - spawnZ * SCALE) < radius * SCALE * 0.32;
    };
    return buildDailyTreasureSpots({
      islandId: island.id,
      date: treasureDate,
      candidates,
      blocked,
      minGap: 2.6 * SCALE,
    });
  }, [island, onCollectTreasure, radius, treasureDate]);

  const visibleTreasureSpots = useMemo(
    () => treasureSpots.filter((spot) => !collectedTreasureIds.includes(spot.id)),
    [collectedTreasureIds, treasureSpots],
  );

  const treasureGroundHeight = useCallback(
    (x: number, z: number) => islandGroundHeight(island, x / SCALE, z / SCALE) * SCALE,
    [island],
  );

  const collectTreasure = useCallback((spot: DailyTreasureSpot) => {
    setTreasureBursts((current) => [
      ...current.slice(-2),
      { key: ++treasureBurstKey.current, position: [spot.x, treasureGroundHeight(spot.x, spot.z) + 0.9, spot.z] },
    ]);
    onCollectTreasure?.(spot);
  }, [onCollectTreasure, treasureGroundHeight]);

  const walkTo = useCallback((worldX: number, worldZ: number) => {
    const resolved = resolveIslandPosition(island, worldX / SCALE, worldZ / SCALE, { includeSpots: true });
    const y = islandGroundHeight(island, resolved.x, resolved.z) * SCALE;
    const target = new THREE.Vector3(resolved.x * SCALE, y, resolved.z * SCALE);
    const actorLocal = { x: actor.current.x / SCALE, z: actor.current.z / SCALE };
    const onBridge = (point: { x: number; z: number }) =>
      Math.abs(point.z - ODAIBA_BRIDGE.z) <= ODAIBA_BRIDGE.halfWidth && point.x > ODAIBA_BRIDGE.rampEndX;
    if (island.id === 'conjecture-island' && onBridge(resolved) && !onBridge(actorLocal)) {
      const approachX = ODAIBA_BRIDGE.rampStartX - 0.8;
      walkVia.current = target;
      walkTarget.current = new THREE.Vector3(approachX * SCALE, islandGroundHeight(island, approachX, ODAIBA_BRIDGE.z) * SCALE, ODAIBA_BRIDGE.z * SCALE);
    } else {
      walkVia.current = null;
      walkTarget.current = target;
    }
    setRipple({ key: ++rippleKey.current, position: [resolved.x * SCALE, y + 0.02, resolved.z * SCALE] });
  }, [island]);

  const walkToSpot = useCallback((spot: IslandSpot) => {
    walkTo(spot.offset[0] * SCALE, spot.offset[1] * SCALE);
  }, [walkTo]);

  /**
   * 依角色目前位置找出最近的可互動目標（傳送門、名產店、NPC、打卡光圈），
   * 同一個結果同時驅動右下角情境按鈕文字與按下後的動作。
   */
  const findContextTarget = useCallback(() => {
    type ContextTarget = { distance: number; label: string; run: () => void };
    const candidates: ContextTarget[] = [];
    const localX = actor.current.x / SCALE;
    const localZ = actor.current.z / SCALE;

    if (isKyotoPortalIsland && onEnterKyotoSlope) {
      const distance = Math.hypot(localX - KYOTO_SLOPE_PORTAL_OFFSET[0], localZ - KYOTO_SLOPE_PORTAL_OFFSET[1]);
      if (distance < 2.6) candidates.push({ distance, label: '進入二年坂', run: onEnterKyotoSlope });
    }
    if (shop) {
      const [shopX, shopZ] = islandShopPosition(radius, island);
      const distance = Math.hypot(localX - shopX, localZ - shopZ);
      if (distance < 2.4) candidates.push({ distance, label: '逛特產店', run: () => onOpenShop(island.id) });
    }
    if (isKnowledgeIsland && onOpenKnowledgeShop) {
      for (const [shelfX, shelfZ] of KNOWLEDGE_SHELF_SPOTS) {
        const distance = Math.hypot(localX - shelfX, localZ - shelfZ);
        if (distance < 3.2) candidates.push({ distance, label: '打開知識書櫃', run: onOpenKnowledgeShop });
      }
    }
    const npcLines = getNpcLines(island.id, locale);
    if (npcLines?.length) {
      const [guideX, guideZ] = islandNpcPosition(radius, island);
      const distance = Math.hypot(localX - guideX, localZ - guideZ);
      if (distance < 2.6) candidates.push({
        distance,
        label: '和導遊聊聊',
        run: () => {
          const line = npcLines[Math.floor(Math.random() * npcLines.length)];
          setNpcConversation({ islandId: island.id, line });
          onNpcMessage(line);
        },
      });
    }
    for (const spot of visibleTreasureSpots) {
      const distance = Math.hypot(localX - spot.x / SCALE, localZ - spot.z / SCALE);
      if (distance >= 1.5) continue;
      candidates.push({ distance, label: '撿取寶物', run: () => collectTreasure(spot) });
    }
    for (const spot of spots) {
      const distance = Math.hypot(localX - spot.offset[0], localZ - spot.offset[1]);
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
    candidates.sort((a, b) => a.distance - b.distance);
    return candidates[0] ?? null;
  }, [collectTreasure, isKyotoPortalIsland, isKnowledgeIsland, island, onEnterKyotoSlope, onNpcMessage, onOpenKnowledgeShop, onOpenShop, onVisitSpot, radius, shop, spots, visibleTreasureSpots, walkToSpot]);

  const contextLabel = useRef<string | null>(null);
  const reportContextLabel = useCallback((label: string | null) => {
    if (contextLabel.current === label) return;
    contextLabel.current = label;
    onContextActionChange?.(label);
  }, [onContextActionChange]);

  useEffect(() => () => { onContextActionChange?.(null); }, [onContextActionChange]);

  useEffect(() => {
    if (!actionSignal || actionSignal === handledActionSignal.current) return;
    handledActionSignal.current = actionSignal;
    const target = findContextTarget();
    if (!target) {
      onNpcMessage('這一帶沒有可互動的目標，再走一段路看看吧！');
      return;
    }
    target.run();
  }, [actionSignal, findContextTarget, onNpcMessage]);

  // 進場時把鏡頭放到角色身後斜上方
  useEffect(() => {
    camera.position.set(spawn.x, spawn.y + cameraHeight, spawn.z + cameraDistance);
    camera.lookAt(initialFocus);
    followTarget.current.copy(initialFocus);
    if (controls.current) {
      controls.current.target.copy(followTarget.current);
      controls.current.update();
    }
  }, [camera, spawn, cameraHeight, cameraDistance, initialFocus]);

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
        // 搖桿方向以鏡頭為基準：左手推往畫面上方就是往鏡頭前方走，右手轉鏡頭後仍直覺。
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
      } else if (walkVia.current) {
        walkTarget.current = walkVia.current;
        walkVia.current = null;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 6.2 : 4.8;
      const resolved = resolveIslandPosition(
        island,
        (actor.current.x + moveX * speed * delta) / SCALE,
        (actor.current.z + moveZ * speed * delta) / SCALE,
        { includeSpots: true, move: { x: moveX * speed * delta / SCALE, z: moveZ * speed * delta / SCALE } },
      );
      actor.current.set(resolved.x * SCALE, islandGroundHeight(island, resolved.x, resolved.z) * SCALE, resolved.z * SCALE);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    const localX = actor.current.x / SCALE;
    const localZ = actor.current.z / SCALE;

    for (const spot of spots) {
      const nearSpot = Math.hypot(localX - spot.offset[0], localZ - spot.offset[1]) < 2.7;
      if (nearSpot && !spotStatus.current[spot.id]) onVisitSpot(spot);
      spotStatus.current[spot.id] = nearSpot;
    }

    if (isKyotoPortalIsland && onEnterKyotoSlope) {
      const nearPortal = Math.hypot(localX - KYOTO_SLOPE_PORTAL_OFFSET[0], localZ - KYOTO_SLOPE_PORTAL_OFFSET[1]) < 0.95;
      if (nearPortal && !kyotoPortalStatus.current && !modalOpen) onEnterKyotoSlope();
      kyotoPortalStatus.current = nearPortal;
    }

    if (shop) {
      const [shopX, shopZ] = islandShopPosition(radius, island);
      const nearShop = Math.hypot(localX - shopX, localZ - shopZ) < 1.35;
      // 手機改由右下角情境大按鈕開店，走近不自動彈窗，避免遮住畫面。
      if (!mobile && nearShop && !shopStatus.current && !modalOpen) onOpenShop(island.id);
      shopStatus.current = nearShop;
    } else shopStatus.current = false;

    if (isKnowledgeIsland && onOpenKnowledgeShop) {
      // 走近樓門或主殿時自動開啟書櫃；手機改用右下角「打開知識書櫃」按鈕。
      const nearShelf = KNOWLEDGE_SHELF_SPOTS.some(([shelfX, shelfZ]) => Math.hypot(localX - shelfX, localZ - shelfZ) < 1.8);
      // 首次評估（登島落點就站在樓門前）只記錄狀態，避免一進島就彈窗。
      if (!mobile && nearShelf && knowledgeShelfStatus.current === false && !modalOpen) onOpenKnowledgeShop();
      knowledgeShelfStatus.current = nearShelf;
    } else knowledgeShelfStatus.current = false;

    const npcLines = getNpcLines(island.id, locale);
    const [guideX, guideZ] = islandNpcPosition(radius, island);
    const nearGuide = !!npcLines && Math.hypot(localX - guideX, localZ - guideZ) < 1.9;
    if (nearGuide !== guideStatus.current) {
      guideStatus.current = nearGuide;
      if (nearGuide && npcLines) {
        const line = npcLines[Math.floor(Math.random() * npcLines.length)];
        setNpcConversation({ islandId: island.id, line });
        onNpcMessage(line);
      } else {
        setNpcConversation(null);
        onNpcMessage('');
      }
    }

    const contextTarget = findContextTarget();
    reportContextLabel(modalOpen ? null : contextTarget?.label ?? null);

    const current = controls.current;
    if (!current) return;
    const desired = isHologramIsland ? hologramFocus : new THREE.Vector3(actor.current.x, actor.current.y + 1.05, actor.current.z);
    const smoothing = 1 - Math.exp(-delta * 6.5);
    const next = followTarget.current.clone().lerp(desired, smoothing);
    const shift = next.clone().sub(followTarget.current);
    frameCamera.position.add(shift);
    current.target.add(shift);
    followTarget.current.copy(next);
    current.update();
    // 知識之島：樓門與主殿量體會擋住第三人稱視線，鏡頭沿視線拉近到建築前。
    if (isKnowledgeIsland) applyKnowledgeCameraOcclusion(frameCamera, current.target, knowledgeCamera.current, delta, SCALE);
  });

  const colors = THEME_COLORS[theme];

  return <>
    <SceneReadySignal onReady={onSceneReady} />
    <SceneResourceCleanup keepMaterials={WALK_SHARED_MATERIALS} />
    <fog attach="fog" args={[colors.fog, 42, 190]} />
    <SkyDome theme={theme} />
    <hemisphereLight args={[colors.sky, colors.ground, 1.75]} />
    <ambientLight intensity={colors.ambient} />
    {/* 全場景唯一的投影光源：太陽／月亮 */}
    <directionalLight castShadow position={[-12, 24, 12]} intensity={colors.directional} color={theme === 'night' ? '#cfe0ff' : theme === 'sunset' ? '#ffc08b' : '#fff4dc'} shadow-mapSize-width={canvasShadowMapSize(mobile)} shadow-mapSize-height={canvasShadowMapSize(mobile)} shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-26} />
    <Ocean theme={theme} mobile={mobile} y={-13} />
    <Clouds theme={theme} />
    <TourBalloons theme={theme} mobile={mobile} height={13.5} spread={0.38} scale={0.95} />
    <Birds />
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.12}
      enablePan={false}
      minDistance={isKnowledgeIsland ? 2.0 : 4.2}
      maxDistance={30}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI * 0.45}
    />
    <group scale={SCALE}>
      {(
        <IslandView
          item={island}
          theme={theme}
          completion={completion}
          onTravel={() => undefined}
          visitedSpotIds={visitedSpotIds}
          onVisitSpot={mobile ? () => undefined : walkToSpot}
          npcConversation={npcConversation}
          onNpcSpeak={(id) => {
            const lines = getNpcLines(id, locale);
            if (!lines.length) return;
            const line = lines[Math.floor(Math.random() * lines.length)];
            setNpcConversation({ islandId: id, line });
            onNpcMessage(line);
          }}
          onPetInteract={() => onNpcMessage(['わん！一緒に島を散歩しよう！', 'ぴょん！景色がきれいだね。', 'くんくん…いい匂いがするよ！'][Math.floor(Math.random() * 3)])}
          modalOpen={modalOpen}
          shop={shop}
          onOpenShop={onOpenShop}
          mobile={mobile}
          positionOverride={[0, 0, 0]}
          float={false}
          showLabel={false}
          onGroundClick={mobile ? undefined : walkTo}
          nightGlow
          walkMode
          onEnterKyotoSlope={onEnterKyotoSlope}
          onOpenKnowledgeShop={onOpenKnowledgeShop}
        />
      )}
      {island.id === 'voice-island' && <>
        {/* 海地獄：泉池中央與兩側持續升起濃密白煙 */}
        <OnsenSteamDrift position={[BEPPU_POOL.x, 1.05, BEPPU_POOL.z]} scale={1.75} />
        <OnsenSteamDrift position={[BEPPU_POOL.x + 0.95, 0.92, BEPPU_POOL.z + 0.55]} scale={1.3} />
        <OnsenSteamDrift position={[BEPPU_POOL.x - 0.85, 1.0, BEPPU_POOL.z - 0.45]} scale={1.4} />
        {/* 金鱗湖：貼著湖面的晨霧與淡淡水氣 */}
        <OnsenSteamDrift position={[BEPPU_KINRIN_LAKE.x, 0.82, BEPPU_KINRIN_LAKE.z]} scale={1.15} />
        <OnsenSteamDrift position={[BEPPU_KINRIN_LAKE.x + 1.25, 0.74, BEPPU_KINRIN_LAKE.z - 0.75]} scale={0.95} />
      </>}
      {island.id === 'reason-island' && <TojinboSeaSpray position={[FUKUI_TOJINBO_POSITION[0], 0.9, FUKUI_TOJINBO_POSITION[1]]} />}
      {island.id === 'conjecture-island' && <OdaibaBayBreeze position={[ODAIBA_BAY.x + 0.4, 0.78, ODAIBA_BAY.z + 2.1]} />}
    </group>
    {island.landmarkType === 'shrine-goshuin' && onOpenEmaRack && onOpenOmikuji && onOpenOmamori && (
      <ShrineWalkFacilities
        scale={SCALE}
        actor={actor}
        emaWishes={emaWishes}
        omikujiTies={omikujiTies}
        modalOpen={modalOpen}
        onOpenEmaRack={onOpenEmaRack}
        onOpenEmaWish={onOpenEmaWish ?? (() => undefined)}
        onOpenOmikuji={onOpenOmikuji}
        onOpenOmamori={onOpenOmamori}
      />
    )}
    {island.landmarkType === 'kawagoe-clock' && <KawagoeShrineFacilities scale={SCALE} />}
    <TouristNpcs island={island} player={actor} mobile={mobile} />
    <EasterEggCast
      islandId={island.id}
      slots={eggSlots}
      player={actor}
      groundY={GROUND_Y}
      groundHeight={undefined}
      onNpcMessage={onNpcMessage}
      distanceFactor={12}
    />
    <TreasureField
      spots={visibleTreasureSpots}
      actor={actor}
      groundHeight={treasureGroundHeight}
      onCollect={collectTreasure}
      bursts={treasureBursts}
    />
    {/* 手機觸控模式不掛載地面點擊層：右手滑動轉鏡頭時不會誤觸尋路。 */}
    {!mobile && <GroundClickCatcher radius={radius} onClick={walkTo} />}
    {/* 富士山島的兩座大鳥居分別位於淺間大社參道與富士山登山口，入口廣場不再重複立小鳥居。 */}
    <EntrancePlaza z={spawn.z} theme={theme} showTorii={Boolean(island.hasShrine) && !['shrine-goshuin', 'arashiyama-bridge', 'fuji-shrine'].includes(island.landmarkType)} stoneTorii={island.landmarkType === 'craft-workshops'} stoneRing={island.id === 'reason-island'} />
    <Adventurer actor={actor} moving={moving} direction={direction} appearance={appearance} />
    {ripple && <ClickRipple key={ripple.key} position={ripple.position} />}
  </>;
}
