'use client';

import { type ReactNode, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { islands } from '../../../data/islands';
import { shopByIslandId, type IslandShop } from '../../../data/islandShops';
import type { IslandSpot } from '../../../types';
import { playPortalWarp } from '../../../utils/soundEffects';
import { GeographyHologramLandmark, ShrineLandmark } from '../CultureLandmarks';
import { CraftWorkshopLandmark } from '../craftWorkshopModels';
import {
  ISLAND_SURFACE_Y,
  KYOTO_SLOPE_PORTAL_OFFSET,
  ODAIBA_BOARDWALK,
  ODAIBA_LIBERTY,
} from '../islandLayout';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../nightLighting';
import { ShirakawaVillage } from '../ShirakawaVillage';
import { GameIcon } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';
import { SPOT_LANDMARK_CLASS, WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';
import { BeppuJigokuLandmark } from './landmarks/beppu';
import { FukuiDinosaurLandmark } from './landmarks/fukui';
import { FujiTvTower, OdaibaRainbowBridge, OdaibaSeasidePark, OdaibaLibertyStatue } from './landmarks/odaiba';
import { DomeLightBeams, HigashiChayaStreet, Kanazawa21CMuseum, KanazawaSnowPaths, KanazawaTsuzumiGate, KenrokuenGarden } from './landmarks/kanazawa';
import { KanaIslandScenery } from './landmarks/kyoto';
import KnowledgeIslandLandmark from './landmarks/knowledgeIsland';
import LoveIslandWorldLandmark from './landmarks/loveIsland';
import VocabAdventureIslandLandmark from './landmarks/vocabAdventureIsland';
import { OkinawaStreetLandmark } from '../../islands/okinawa/okinawaModels';
import { ShizuokaFujiLandmark } from './landmarks/fuji';
import { GlowOrb, Lantern, Roof, Steam, Torii, Tree } from './worldDecor';
import { WORLD_PORTAL_POSITION, type WorldTheme } from './worldConfig';

/** 以島嶼主題小模型取代原本京都景點街區的打卡點。 */
export function ThemedSpotMarker({ spot, visited, onVisit, groundY, children }: { spot: IslandSpot; visited: boolean; onVisit: () => void; groundY: number; children?: ReactNode }) {
  const marker = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (marker.current) marker.current.position.y = 2.9 + Math.sin(clock.elapsedTime * 1.9 + spot.offset[0]) * 0.08;
  });
  return <group position={[spot.offset[0], groundY, spot.offset[1]]} onClick={(event) => { event.stopPropagation(); onVisit(); }}>
    {children}
    <group ref={marker} position={[0, 2.9, 0]}>
      <mesh><sphereGeometry args={[0.12, 12, 10]} /><meshBasicMaterial color={visited ? '#facc15' : '#38bdf8'} toneMapped={false} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}><torusGeometry args={[0.19, 0.025, 5, 16]} /><meshBasicMaterial color={visited ? '#fde68a' : '#bae6fd'} transparent opacity={0.9} toneMapped={false} /></mesh>
      <Html position={[0, 0.38, 0]} center distanceFactor={17} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
        <span className={`${SPOT_LANDMARK_CLASS} ${visited ? 'visited' : ''}`} title={spot.name}>
          <GameIcon name="camera" size={12} />
          {visited ? <GameIcon name="check" size={11} /> : null}
          <span className="spot-name-text">{spot.name}</span>
        </span>
      </Html>
    </group>
  </group>;
}

export function Landmark({ item, theme, walkMode = false, modalOpen = false, onOpenKnowledgeShop, hovered = false }: { item: (typeof islands)[number]; theme: WorldTheme; walkMode?: boolean; modalOpen?: boolean; onOpenKnowledgeShop?: () => void; hovered?: boolean }) {
  const radius = item.radius ?? 3.5;
  const night = theme === 'night';
  const windowEmissive = night ? NIGHT_AMBER : '#000000';
  const windowIntensity = night ? NIGHT_AMBER_INTENSITY : 0;
  const vermilion = '#b83f32';
  switch (item.landmarkType) {
    case 'fuji-shrine': return <ShizuokaFujiLandmark night={night} />;
    case 'fushimi-torii': return <KanaIslandScenery night={night} />;
    case 'itsukushima': return <group>
      <mesh position={[0, 0.7, -0.4]}><cylinderGeometry args={[2.4, 2.4, 0.12, 24]} /><meshStandardMaterial color="#77c9c5" transparent opacity={0.68} roughness={0.22} metalness={0.12} /></mesh>
      <Torii position={[0, 0.58, -0.4]} scale={1.68} />
      <group position={[2.45, 0.58, -1]}><mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.35, 0.55, 1.8, 8]} /><meshStandardMaterial color="#eee7d6" roughness={0.88} /></mesh>{[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.42 + i * 0.48, 0]}><torusGeometry args={[0.4 - i * 0.035, 0.12, 5, 10]} /><meshStandardMaterial color={i % 2 ? '#f5f0e7' : vermilion} /></mesh>)}<mesh position={[0, 1.9, 0]}><coneGeometry args={[0.39, 0.28, 6]} /><meshStandardMaterial color={vermilion} /></mesh></group>
      {[0.9, 1.35].map((r) => <mesh key={r} position={[0, 0.79, -0.4]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.025, 4, 30]} /><meshStandardMaterial color="#d8ffff" transparent opacity={0.7} /></mesh>)}
      <mesh position={[2.45, 1.32, -0.68]}><boxGeometry args={[0.22, 0.28, 0.22]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#e8dcc4'} emissive={windowEmissive} emissiveIntensity={windowIntensity} flatShading /></mesh>
    </group>;
    case 'himeji-castle': return <group>
      {[0, 1, 2].map((i) => <group key={i} position={[0, 0.58 + i * 0.72, 0]}><mesh position={[0, 0.36, 0]} castShadow><boxGeometry args={[2.45 - i * 0.55, 0.72, 2.1 - i * 0.5]} /><meshStandardMaterial color={i === 0 ? '#eee9dc' : '#fffaf0'} roughness={0.83} flatShading /></mesh><Roof position={[0, 0.91, 0]} width={1.62 - i * 0.32} /><mesh position={[0, 1.16, 0]}><coneGeometry args={[0.1, 0.28, 5]} /><meshStandardMaterial color="#d1a84e" metalness={0.32} roughness={0.5} /></mesh></group>)}
      {[0, 1, 2].flatMap((tier) => [-1, 1].map((side) => <mesh key={`castle-win-${tier}-${side}`} position={[side * (0.52 - tier * 0.1), 0.94 + tier * 0.72, 1.06 - tier * 0.25]}><boxGeometry args={[0.26, 0.3, 0.03]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#3d4652'} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh>))}
      {[-1, 1].map((side) => <mesh key={side} position={[side * 1.5, 0.82, 0.25]}><boxGeometry args={[0.58, 0.68, 0.72]} /><meshStandardMaterial color="#f7f2e8" roughness={0.9} /></mesh>)}
    </group>;
    case 'furano-flower': return <group>
      {['#9b72b0', '#f3c74f', '#d95b5e', '#88b8d3', '#f3dfaa'].map((color, row) => <group key={color} position={[-1.8 + row * 0.83, 0.63, 0]}><mesh scale={[0.22, 0.07, 2.55]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={color} roughness={1} flatShading /></mesh>{Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 0.14, -1.05 + i * 0.3]}><dodecahedronGeometry args={[0.13, 0]} /><meshStandardMaterial color={color} flatShading /></mesh>)}</group>)}
      <group position={[1.3, 0.58, -1.45]}><mesh position={[0, 0.46, 0]}><boxGeometry args={[1.35, 0.92, 1.1]} /><meshStandardMaterial color="#d9a77b" roughness={0.94} /></mesh><mesh position={[0, 0.5, 0.57]}><boxGeometry args={[0.34, 0.3, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#5b4a3a'} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh><Roof position={[0, 1.12, 0]} width={1.08} color="#674b4b" /></group>
      <Windmill />
    </group>;
    case 'kinkakuji': return <FukuiDinosaurLandmark night={night} />;
    case 'nara-pagoda': return <group>
      {[0, 1, 2, 3, 4].map((i) => <group key={i} position={[0, 0.62 + i * 0.61, 0]}><mesh position={[0, 0.27, 0]}><boxGeometry args={[0.55 - i * 0.055, 0.56, 0.55 - i * 0.055]} /><meshStandardMaterial color="#8c493b" roughness={0.9} flatShading /></mesh><mesh position={[0, 0.56, 0]}><cylinderGeometry args={[1.18 - i * 0.17, 0.84 - i * 0.13, 0.13, 4]} /><meshStandardMaterial color="#3d3433" roughness={0.82} flatShading /></mesh></group>)}
      {[0, 1, 2, 3, 4].map((tier) => <mesh key={`pagoda-win-${tier}`} position={[0, 0.9 + tier * 0.61, (0.55 - tier * 0.055) / 2 + 0.02]}><boxGeometry args={[0.22, 0.26, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#4a2f26'} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh>)}
      {[-1, 1].map((side, i) => <Tree key={side} position={[side * 2.15, 0.58, i ? 1.3 : -1.1]} scale={1.12} maple />)}
      {[-1, 1].map((side) => <Tree key={`maple-${side}`} position={[side * 2.15, 0.58, side * 1.15]} scale={0.95} maple />)}
    </group>;
    case 'kawagoe-clock': return <group>
      <mesh position={[0, 1.15, 0]}><boxGeometry args={[1.3, 2.15, 1.1]} /><meshStandardMaterial color="#443632" roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 2.37, 0]}><coneGeometry args={[1.12, 0.62, 4]} /><meshStandardMaterial color="#34343a" roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 2.95, 0]}><coneGeometry args={[0.12, 0.65, 5]} /><meshStandardMaterial color="#51443b" /></mesh>
      <mesh position={[0, 1.25, 0.57]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.1, 16]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#bc9b5f'} metalness={0.5} roughness={0.48} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh>
      {[-1, 1].map((side) => <group key={side} position={[side * 1.3, 0.58, -0.8]}><mesh position={[0, 0.45, 0]}><boxGeometry args={[1.25, 0.9, 1]} /><meshStandardMaterial color="#403837" roughness={1} /></mesh><mesh position={[0, 0.46, 0.51]}><boxGeometry args={[0.72, 0.34, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#2f2828'} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh><Roof position={[0, 1.05, 0]} width={0.95} color="#242d35" /></group>)}
    </group>;
    case 'shirakawa-house': return <ShirakawaVillage night={night} snowy={item.season === 'winter'} />;
    case 'fuji-tv': return <group>
      {/* 正後方：富士電視台鋼骨與銀色球體展望室 */}
      <FujiTvTower night={night} windowEmissive={windowEmissive} windowIntensity={windowIntensity} />
      {/* 左半區：御台場海濱公園木棧道、東京灣沙灘與海水 */}
      <OdaibaSeasidePark night={night} />
      <OdaibaLibertyStatue position={[ODAIBA_LIBERTY.x, ODAIBA_BOARDWALK.y, ODAIBA_LIBERTY.z]} rotation={ODAIBA_LIBERTY.rotation} />
      {/* 右半區：跨海彩虹大橋（橋面可直接走上展望端） */}
      <OdaibaRainbowBridge night={night} />
    </group>;
    case 'snow-corridor': return <group>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 1.75, 1.55, 0]} rotation={[0, 0, side * -0.035]}><boxGeometry args={[1.05, 2.25, 4.3]} /><meshStandardMaterial color="#f2f5f4" roughness={0.98} flatShading /></mesh>)}
      <mesh position={[0, 0.62, 0]}><boxGeometry args={[1.9, 0.12, 4.1]} /><meshStandardMaterial color="#87939b" roughness={0.92} /></mesh>
      <mesh position={[0, 1.05, -2]}><boxGeometry args={[0.15, 1.4, 0.15]} /><meshStandardMaterial color="#555c61" /></mesh>
      <mesh position={[0, 1.84, -2]}><boxGeometry args={[0.85, 0.15, 0.15]} /><meshStandardMaterial color="#555c61" /></mesh>
      {/* 立山黑部沒有神社，入口不再擺放紅色鳥居 */}
      {item.hasShrine && <Torii position={[0, 0.62, 2.3]} scale={0.58} />}
    </group>;
    case 'arashiyama-bridge': return <BeppuJigokuLandmark night={night} />;
    case 'hakone-onsen': return <group>
      <mesh position={[0, 0.72, 0]} scale={[1.45, 0.19, 1.08]}><dodecahedronGeometry args={[1.25, 1]} /><meshStandardMaterial color="#73b8bd" roughness={0.28} metalness={0.12} /></mesh>
      {Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI * 2 / 9; return <mesh key={i} position={[Math.cos(a) * 1.72, 0.69, Math.sin(a) * 1.25]}><dodecahedronGeometry args={[0.35 + (i % 2) * 0.08, 0]} /><meshStandardMaterial color="#817d72" roughness={0.98} flatShading /></mesh>; })}
      <Steam position={[-0.35, 1.35, 0]} /><Steam position={[0.46, 1.42, 0.1]} />
      <group position={[1.85, 0.58, -1.35]} scale={0.66}>
        <mesh position={[0, 0.38, 0]}><boxGeometry args={[1.15, 0.76, 0.9]} /><meshStandardMaterial color="#8a6246" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.86, 0]}><boxGeometry args={[1.4, 0.12, 1.08]} /><meshStandardMaterial color="#3f4a4c" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.44, 0.47]}><boxGeometry args={[0.3, 0.5, 0.03]} /><meshStandardMaterial color="#3f6fa8" roughness={0.9} /></mesh>
        {[-0.42, 0.42].map((x) => <mesh key={`onsen-win-${x}`} position={[x, 0.52, 0.47]}><boxGeometry args={[0.16, 0.3, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#f6efe0'} emissive={night ? NIGHT_AMBER : '#ffcf7a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.4} /></mesh>)}
      </group>
      <Lantern position={[-2.1, 0.58, -1.2]} night={theme === 'night'} />
    </group>;
    case 'kenrokuen': return <group>
      {/* 入口正前方：金澤車站鼓門（つづみもん） */}
      <KanazawaTsuzumiGate night={night} />
      {/* 左前方：兼六園的霞ヶ池、内橋亭、徽軫燈籠與唐崎松雪吊 */}
      <KenrokuenGarden night={night} />
      {/* 右後方：東茶屋街的雙層木格柵町家、垂枝櫻與紅白燈籠 */}
      <HigashiChayaStreet night={night} />
      {/* 左後方：21 世紀美術館與彩色玻璃環 */}
      <Kanazawa21CMuseum night={night} />
      {/* 串連四大景區的雪白石板步道 */}
      <KanazawaSnowPaths />
    </group>;
    case 'energy-dome': return <group>
      {/* 高空能量防護罩巨蛋：半透明玻璃穹頂＋淡紫粉金霓虹經緯線 */}
      <mesh position={[0, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.88, 0.11, 6, 64]} />
        <meshStandardMaterial color="#ff9ad8" emissive="#ff3fa8" emissiveIntensity={2.1} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.82, 0.045, 5, 56]} />
        <meshStandardMaterial color="#c9b6ff" emissive="#7f6bff" emissiveIntensity={1.7} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.64, 0]}>
        <sphereGeometry args={[radius * 0.82, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#e9d4ff"
          transparent
          opacity={0.17}
          roughness={0.08}
          metalness={0.24}
          side={THREE.DoubleSide}
          emissive="#8f5cff"
          emissiveIntensity={0.3}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.64, 0]}>
        <sphereGeometry args={[radius * 0.825, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#e6b8ff" wireframe transparent opacity={0.24} toneMapped={false} depthWrite={false} />
      </mesh>
      {[0.28, 0.5, 0.7].map((ratio, index) => <mesh key={`dome-ring-${ratio}`} position={[0, 0.64 + radius * 0.82 * ratio, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.82 * Math.sqrt(1 - ratio * ratio), 0.035, 5, 48]} />
        <meshBasicMaterial color={['#ff9ad8', '#b9a5ff', '#ffd8a6'][index]} transparent opacity={0.6} toneMapped={false} />
      </mesh>)}
      {/* 防護罩內隱約可見的主舞台與巨型金色麥克風 */}
      <mesh position={[0, 0.78, -radius * 0.12]} castShadow>
        <boxGeometry args={[radius * 0.52, 0.36, radius * 0.28]} />
        <meshStandardMaterial color="#2c1c4c" roughness={0.6} metalness={0.35} />
      </mesh>
      <group position={[0, 0.9, -radius * 0.12]}>
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.14, 0.2, 2.1, 10]} />
          <meshStandardMaterial color="#f6d06a" metalness={0.9} roughness={0.2} emissive="#a97a17" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 2.4, 0]}>
          <sphereGeometry args={[0.44, 16, 12]} />
          <meshStandardMaterial color="#ffe08a" metalness={0.95} roughness={0.15} emissive="#c8952a" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 2.4, 0]}>
          <sphereGeometry args={[0.48, 12, 8]} />
          <meshBasicMaterial color="#ffe9b0" wireframe transparent opacity={0.5} toneMapped={false} />
        </mesh>
      </group>
      <DomeLightBeams radius={radius} />
      <GlowOrb position={[0, radius * 0.5, 0]} color="#ff9ad8" size={0.5} />
    </group>;
    case 'japan-map': return <GeographyHologramLandmark walkMode={walkMode} />;
    case 'shrine-goshuin': return <ShrineLandmark walkMode={walkMode} night={night} />;
    case 'craft-workshops':
      // 石基壇與石階高度由 islandLayout.getCraftsTerrainHeight 決定，地標不再額外縮放，
      // 讓角色走上去的 Y 座標與實際幾何完全一致。
      return <CraftWorkshopLandmark night={night} />;
    case 'knowledge-island':
      return <KnowledgeIslandLandmark night={night} walkMode={walkMode} modalOpen={modalOpen} onOpenShop={onOpenKnowledgeShop} />;
    case 'okinawa-street':
      return <OkinawaStreetLandmark />;
    case 'love-island':
      return <LoveIslandWorldLandmark hovered={hovered} />;
    case 'vocab-rpg':
      return <VocabAdventureIslandLandmark hovered={hovered} />;
    case 'canal': return <group scale={Math.max(1, radius / 6)}>
      {/* 四季彩運河島：狹長藍色水道、和風小木橋與四季樹影 */}
      <mesh position={[0, 0.63, 0]}><boxGeometry args={[1.7, 0.08, 8.6]} /><meshStandardMaterial color="#5fb7cd" roughness={0.2} metalness={0.35} /></mesh>
      {[-3.5, -1.3, 1.1, 3.4].map((z) => <group key={`canal-bridge-${z}`} position={[0, 0.68, z]}>
        <mesh><boxGeometry args={[3.1, 0.1, 0.4]} /><meshStandardMaterial color="#a9734b" roughness={0.9} flatShading /></mesh>
        {[-1.45, 1.45].map((x) => <mesh key={x} position={[x, 0.18, 0]}><boxGeometry args={[0.06, 0.36, 0.06]} /><meshStandardMaterial color="#8c3c32" /></mesh>)}
      </group>)}
      {[-1, 1].map((side) => <group key={`canal-bank-${side}`}>
        {[-3.6, -1.8, 0.2, 2.0, 3.7].map((z, index) => <group key={z} position={[side * 2.05, 0.62, z]}>
          <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.07, 0.1, 0.9, 5]} /><meshStandardMaterial color="#7a5540" /></mesh>
          <mesh position={[0, 1.05, 0]}><icosahedronGeometry args={[0.52, 0]} /><meshStandardMaterial color={index % 2 ? '#f0a8bd' : side > 0 ? '#e8c23c' : '#c64c32'} flatShading /></mesh>
        </group>)}
      </group>)}
      {[-3.6, 3.7].map((z) => <mesh key={`canal-lantern-${z}`} position={[0, 0.9, z]}>
        <sphereGeometry args={[0.14, 8, 6]} />
        <meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={1.2} />
      </mesh>)}
    </group>;
    default: return null;
  }
}

export function KyotoSlopePortal({ modalOpen, onEnter }: { modalOpen: boolean; onEnter: () => void }) {
  const halo = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (!halo.current) return;
    halo.current.rotation.y += delta * 0.6;
    halo.current.position.y = 1.15 + Math.sin(clock.elapsedTime * 1.6) * 0.06;
  });
  return <group position={[KYOTO_SLOPE_PORTAL_OFFSET[0], 0.58, KYOTO_SLOPE_PORTAL_OFFSET[1]]}
    onClick={(event) => { event.stopPropagation(); playPortalWarp(); onEnter(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.72, 0.95, 36]} />
      <meshBasicMaterial color="#ffd9a0" transparent opacity={0.62} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.72, 32]} />
      <meshBasicMaterial color="#ffb35c" transparent opacity={0.22} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={halo} position={[0, 1.15, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.86, 0.055, 6, 40]} /><meshStandardMaterial color="#ffe6b0" emissive="#ffab3d" emissiveIntensity={2.2} toneMapped={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.62, 0.03, 5, 32]} /><meshStandardMaterial color="#fff6d8" emissive="#ffd27a" emissiveIntensity={1.6} toneMapped={false} /></mesh>
    </group>
    <GlowOrb position={[0, 1.15, 0]} color="#ffc46b" size={0.46} />
    <Html position={[0, 2.45, 0]} center distanceFactor={17} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button type="button" className={`portal-label portal-trigger ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(event) => { event.stopPropagation(); playPortalWarp(); onEnter(); }}><GameIcon name="torii" size={14} /> 進入二年坂・三年坂老街</button>
    </Html>
  </group>;
}

export function TransferGate({ modalOpen, onOpenPortal }: { modalOpen: boolean; onOpenPortal: () => void }) {
  const ring = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (ring.current) ring.current.rotation.y += delta * 0.35; });
  return <group position={[-40, 0.7, 11]} onClick={(e) => { e.stopPropagation(); playPortalWarp(); onOpenPortal(); }}>
    <mesh position={[0, -0.44, 0]}><boxGeometry args={[3.8, 0.45, 2.4]} /><meshStandardMaterial color="#80573c" flatShading /></mesh>
    {[-1.5, 1.5].map((x) => <mesh key={x} position={[x, 0.45, -0.6]}><cylinderGeometry args={[0.12, 0.15, 1.8, 5]} /><meshStandardMaterial color="#9a6448" flatShading /></mesh>)}
    <group ref={ring} position={[0, 2.15, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.85, 0.1, 6, 32]} /><meshStandardMaterial color="#66e3ef" emissive="#24cde4" emissiveIntensity={1.6} /></mesh><mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.3, 0.04, 5, 28]} /><meshStandardMaterial color="#9ceeff" emissive="#43d5ff" emissiveIntensity={2} /></mesh></group>
    <GlowOrb position={[0, 1.8, 0]} color="#56d8f2" size={0.62} />
    <Html position={[0, 4.5, 0]} center distanceFactor={22} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button type="button" className={`portal-label portal-trigger ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(e) => { e.stopPropagation(); playPortalWarp(); onOpenPortal(); }}><GameIcon name="bolt" size={14} /> 港口 · 群島傳送陣</button>
    </Html>
  </group>;
}

export function Windmill() {
  const rotor = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (rotor.current) rotor.current.rotation.z += delta * 0.65; });
  return <group position={[-0.5, 0.5, -0.45]}>
    <mesh position={[0, 0.42, 0]}><coneGeometry args={[0.2, 0.85, 5]} /><meshStandardMaterial color="#eee4d0" /></mesh>
    <group ref={rotor} position={[0, 0.85, 0]}>{[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) =>
      <mesh key={angle} position={[Math.cos(angle) * 0.32, Math.sin(angle) * 0.32, 0]} rotation={[0, 0, angle]}>
        <boxGeometry args={[0.56, 0.09, 0.06]} /><meshStandardMaterial color="#fff3dd" />
      </mesh>)}</group>
  </group>;
}

export function Lighthouse({ theme }: { theme: WorldTheme }) {
  const spin = useRef<THREE.Group>(null);
  const night = theme === 'night';
  useFrame((_, delta) => { if (spin.current) spin.current.rotation.y += delta * 0.6; });
  return <group position={[0.5, 0.5, 0]}>
    <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.13, 0.2, 0.68, 6]} /><meshStandardMaterial color="#f3ead8" emissive={night ? '#ffb847' : '#000'} emissiveIntensity={night ? 1.4 : 0} /></mesh>
    <mesh position={[0, 0.72, 0]}><coneGeometry args={[0.2, 0.18, 6]} /><meshStandardMaterial color="#d46d55" /></mesh>
    {night && <GlowOrb position={[0, 0.7, 0]} color="#ffd46b" size={0.26} />}
    <group ref={spin} position={[0, 0.63, 0]}>
      <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.82, 0, 0]}>
        <coneGeometry args={[0.45, 1.7, 7, 1, true]} />
        <meshBasicMaterial color="#ffe28a" transparent opacity={night ? 0.32 : 0.06} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  </group>;
}

export function SouvenirShopBooth({ shop, position, theme, modalOpen, onOpen, tapEnabled = true }: { shop: IslandShop; position: [number, number]; theme: WorldTheme; modalOpen: boolean; onOpen: () => void; tapEnabled?: boolean }) {
  const { t } = useI18n();
  const sign = useRef<THREE.Group>(null);
  const night = theme === 'night';
  useFrame(({ clock }) => { if (sign.current) sign.current.position.y = 1.66 + Math.sin(clock.elapsedTime * 1.8) * 0.045; });
  const [bx, bz] = position;
  const shrine = shop.boothStyle === 'shrine';
  const snow = shop.boothStyle === 'snow';
  return <group
    position={[bx, 0.58, bz]}
    onClick={tapEnabled ? (event) => { event.stopPropagation(); onOpen(); } : undefined}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <mesh position={[0, 0.05, 0]} castShadow receiveShadow><boxGeometry args={[1, 0.1, 0.86]} /><meshStandardMaterial color={snow ? '#e6eef3' : '#a98a63'} flatShading roughness={0.95} /></mesh>
    <mesh position={[0, 0.5, -0.34]} castShadow><boxGeometry args={[0.95, 0.9, 0.1]} /><meshStandardMaterial color={snow ? '#f2f7fa' : shrine ? '#f4ead9' : '#d8c19b'} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * 0.44, 0.5, 0.24]} castShadow>
      <cylinderGeometry args={[0.045, 0.05, 0.95, 5]} />
      <meshStandardMaterial color={shrine ? '#b8433a' : snow ? '#7c8a92' : '#8a6440'} flatShading />
    </mesh>)}
    <mesh position={[0, 0.34, 0.22]} castShadow><boxGeometry args={[0.95, 0.16, 0.3]} /><meshStandardMaterial color={shrine ? '#9c4a3d' : snow ? '#b9a888' : '#a87a4c'} flatShading /></mesh>
    {[-0.28, 0, 0.28].map((x, index) => <mesh key={`goods-${index}`} position={[x, 0.46, 0.22]}>
      <boxGeometry args={[0.16, 0.1, 0.14]} />
      <meshStandardMaterial color={['#e8c26a', '#d96f5f', '#7fa9c9'][index]} roughness={0.8} flatShading />
    </mesh>)}
    {shrine && <mesh position={[0, 0.84, 0.33]}><boxGeometry args={[0.9, 0.2, 0.02]} /><meshStandardMaterial color="#2f4a6b" roughness={0.9} /></mesh>}
    {snow && <mesh position={[0, 0.84, 0.33]}><boxGeometry args={[0.9, 0.18, 0.02]} /><meshStandardMaterial color="#7a4a3f" roughness={0.92} /></mesh>}
    <mesh position={[0, 1.08, 0]} castShadow><boxGeometry args={[1.12, 0.1, 0.98]} /><meshStandardMaterial color={snow ? '#f7fbfe' : shrine ? '#38424f' : '#5b4a3a'} flatShading /></mesh>
    <mesh position={[0, 1.18, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.78, 0.32, 4]} /><meshStandardMaterial color={snow ? '#ffffff' : shrine ? '#2b3440' : '#4a3c2f'} flatShading /></mesh>
    {snow && <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.3, 0.36, 0.06, 8]} /><meshStandardMaterial color="#ffffff" roughness={0.98} /></mesh>}
    <mesh position={[0.5, 0.78, 0.3]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#ffe0a0'} emissive={night ? NIGHT_AMBER : '#ffbe55'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.5} /></mesh>
    <mesh position={[0, 0.52, 0.06]}><boxGeometry args={[0.72, 0.4, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#efe2c6'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} /></mesh>
    <group ref={sign} position={[0, 1.66, 0]}>
      <Html center distanceFactor={11} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
        <button type="button" className={`shop-booth-sign ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(event) => { event.stopPropagation(); onOpen(); }}>
          <GameIcon name="shop" size={14} /> {t('特產店')}<small>{t(shop.shopName)}</small>
        </button>
      </Html>
    </group>
  </group>;
}
