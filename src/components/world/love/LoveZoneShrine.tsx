'use client';

import { Html } from '@react-three/drei';
import { useI18n } from '../../../i18n';
import { Bench, FlowerPatch, Lantern, LoveStreetLamps, SakuraTree, ShrubCluster, StoneLantern, ToriiGate, WoodenFence } from './lovePropsCore';
import { GlowOrb } from './loveInstancing';

type ShrineZoneProps = { night: boolean; onDrawOmikuji: () => void };

const SHRINE_LAMPS: Array<{ position: [number, number, number]; scale?: number }> = [
  { position: [-12, 6, -29], scale: 0.92 },
  { position: [12, 6, -29], scale: 0.92 },
];

function ShrineHall({ night }: { night: boolean }) {
  return <group position={[0, 6, -40]}>
    <mesh position={[0, 0.35, 0]} receiveShadow><boxGeometry args={[10, 0.7, 7.2]} /><meshStandardMaterial color={night ? '#5a4f66' : '#d9c3a0'} roughness={0.95} /></mesh>
    <mesh position={[0, 1.7, 0]} castShadow><boxGeometry args={[8.2, 2.2, 5.4]} /><meshStandardMaterial color={night ? '#e2d2c2' : '#f7ead8'} roughness={0.9} /></mesh>
    <mesh position={[0, 3.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><boxGeometry args={[7.6, 0.7, 7.6]} /><meshStandardMaterial color={night ? '#3b3a52' : '#5a5560'} roughness={0.88} /></mesh>
    <mesh position={[0, 3.58, 0]}><boxGeometry args={[8.8, 0.2, 1.0]} /><meshStandardMaterial color={night ? '#4a4458' : '#7b4f35'} roughness={0.9} /></mesh>
    {[-3.2, 0, 3.2].map((x) => <mesh key={x} position={[x, 1.7, 2.72]}><boxGeometry args={[0.28, 2.0, 0.2]} /><meshStandardMaterial color="#c8464f" roughness={0.8} /></mesh>)}
    <mesh position={[0, 1.6, 2.75]}><boxGeometry args={[6.4, 0.12, 0.14]} /><meshStandardMaterial color="#f6ead7" roughness={0.8} /></mesh>
    <mesh position={[0, 2.45, 2.85]}><cylinderGeometry args={[0.06, 0.06, 1.0, 6]} /><meshStandardMaterial color="#6b4a3a" roughness={0.9} /></mesh>
    <mesh position={[0, 2.02, 2.85]}><sphereGeometry args={[0.2, 10, 8]} /><meshStandardMaterial color="#e8c46a" metalness={0.5} roughness={0.35} emissive={night ? '#ffd27a' : '#000000'} emissiveIntensity={night ? 0.5 : 0} /></mesh>
    <mesh position={[0, 1.1, 3.05]} castShadow><boxGeometry args={[2.2, 0.7, 1.0]} /><meshStandardMaterial color={night ? '#6b5a5a' : '#a9744f'} roughness={0.9} /></mesh>
    {[-0.55, 0, 0.55].map((x) => <mesh key={x} position={[x, 1.47, 3.05]}><boxGeometry args={[0.12, 0.06, 0.9]} /><meshStandardMaterial color="#5a3a2a" roughness={0.9} /></mesh>)}
    {[-4.2, 4.2].map((x) => <StoneLantern key={x} position={[x, 0, 3.6]} night={night} scale={0.9} />)}
    {/* 神社屋簷燈籠與注連繩細節 */}
    {[-3.2, -1.6, 1.6, 3.2].map((x) => <group key={`shrine-eave-${x}`}>
      <mesh position={[x, 2.66, 2.95]}><cylinderGeometry args={[0.018, 0.018, 0.32, 4]} /><meshStandardMaterial color="#5a3a2a" roughness={0.9} /></mesh>
      <Lantern position={[x, 2.15, 2.95]} night={night} color={Math.abs(x) > 2 ? '#d9544f' : '#f6ead7'} scale={0.62} />
    </group>)}
    <mesh position={[0, 2.58, 2.86]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.08, 0.08, 5.2, 8]} />
      <meshStandardMaterial color="#dfc89e" roughness={0.95} />
    </mesh>
    {/* 神社境內改用自發光材質與光暈球，全島不再建立裝飾性動態光源。 */}
    {night && <GlowOrb position={[0, 2.4, 3.4]} color="#ffcf8a" size={0.8} opacity={0.28} />}
  </group>;
}

function EmaWall({ night }: { night: boolean }) {
  return <group position={[-13, 6, -31]} rotation={[0, 0.55, 0]}>
    {[-2.2, 2.2].map((x) => <mesh key={x} position={[x, 1.2, 0]} castShadow><cylinderGeometry args={[0.08, 0.1, 2.4, 7]} /><meshStandardMaterial color="#7b4f35" roughness={0.9} /></mesh>)}
    <mesh position={[0, 2.25, 0]} castShadow><boxGeometry args={[4.8, 0.12, 0.16]} /><meshStandardMaterial color="#7b4f35" roughness={0.9} /></mesh>
    <mesh position={[0, 1.55, 0]} castShadow><boxGeometry args={[4.8, 0.1, 0.14]} /><meshStandardMaterial color="#7b4f35" roughness={0.9} /></mesh>
    {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[-1.85 + (index % 4) * 1.2, index < 4 ? 1.95 : 1.24, 0.06]} rotation={[0, 0, (index % 3 - 1) * 0.05]}>
      <planeGeometry args={[0.62, 0.42]} />
      <meshStandardMaterial color={index % 2 ? '#f2d9b8' : '#e8c9a8'} roughness={0.9} />
    </mesh>)}
  </group>;
}

/** 搖鈴繩＋賽錢箱：點擊抽今日的戀愛御神籤。 */
function OmikujiRitual({ night, onDraw }: { night: boolean; onDraw: () => void }) {
  const { t } = useI18n();
  return <group
    position={[0, 6, -35.4]}
    onClick={(event) => { event.stopPropagation(); onDraw(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = ''; }}
  >
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.9, 1.15, 24]} />
      <meshBasicMaterial color={night ? '#ffd79a' : '#ffd6e0'} transparent opacity={0.5} depthWrite={false} toneMapped={false} />
    </mesh>
    {[-0.65, 0.65].map((x) => <mesh key={x} position={[x, 1.5, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.07, 2.4, 7]} />
      <meshStandardMaterial color="#7b4f35" roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 2.7, 0]} castShadow>
      <boxGeometry args={[1.5, 0.12, 0.16]} />
      <meshStandardMaterial color="#7b4f35" roughness={0.9} />
    </mesh>
    <mesh position={[0, 2.74, 0]}>
      <boxGeometry args={[0.5, 0.12, 0.5]} />
      <meshStandardMaterial color="#f6ead7" roughness={0.8} />
    </mesh>
    {[0, 1, 2].map((index) => <mesh key={index} position={[0, 2.5 - index * 0.16, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.22, 6]} />
      <meshStandardMaterial color={index % 2 ? '#c8464f' : '#fff6ea'} roughness={0.85} />
    </mesh>)}
    <mesh position={[0, 2.05, 0]} castShadow>
      <sphereGeometry args={[0.19, 14, 12]} />
      <meshStandardMaterial color="#e8c46a" metalness={0.55} roughness={0.3} emissive={night ? '#ffcf8a' : '#000000'} emissiveIntensity={night ? 0.55 : 0} />
    </mesh>
    <mesh position={[0, 0.42, 0.55]} castShadow>
      <boxGeometry args={[1.5, 0.8, 0.9]} />
      <meshStandardMaterial color={night ? '#6b5a5a' : '#a9744f'} roughness={0.9} />
    </mesh>
    {[-0.4, 0, 0.4].map((x) => <mesh key={x} position={[x, 0.83, 0.55]}>
      <boxGeometry args={[0.16, 0.06, 0.8]} />
      <meshStandardMaterial color="#5a3a2a" roughness={0.9} />
    </mesh>)}
    <Html position={[0, 3.15, 0]} center distanceFactor={11} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`love-npc-badge ${night ? 'is-night' : ''}`}>{t('搖鈴抽戀愛御神籤')}</span>
    </Html>
  </group>;
}

export function LoveShrineZone({ night, onDrawOmikuji }: ShrineZoneProps) {
  return <group>
    <ToriiGate position={[0, 6, -24.5]} night={night} scale={1.0} />
    <ToriiGate position={[0, 6, -29]} night={night} scale={0.95} />
    <ToriiGate position={[0, 6, -33.5]} night={night} scale={0.9} />
    <ShrineHall night={night} />
    <EmaWall night={night} />
    <OmikujiRitual night={night} onDraw={onDrawOmikuji} />
    <SakuraTree position={[16, 6, -39]} scale={1.6} night={night} />
    <Bench position={[13, 6, -34.2]} rotation={-0.9} color="#a94335" />
    <Bench position={[10.4, 6, -36.6]} rotation={-0.3} color="#a94335" />
    <group position={[13, 6.02, -35.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[2.4, 24]} />
      <meshStandardMaterial color={night ? '#5a3448' : '#b8433f'} roughness={0.9} transparent opacity={0.85} />
    </group>
    {[[-8, -26], [8, -26], [-8, -36], [8, -36], [-18, -32], [18, -32]].map(([x, z], index) => <StoneLantern key={index} position={[x, 6, z]} night={night} scale={0.85} />)}
    {/* 高地櫻花樹、灌木、小花叢、路燈與木柵欄 */}
    <SakuraTree position={[-17.5, 6, -40]} scale={1.35} night={night} />
    <SakuraTree position={[-18.5, 6, -24]} scale={1.15} night={night} />
    <SakuraTree position={[18.5, 6, -24]} scale={1.1} night={night} />
    <ShrubCluster position={[-10.5, 6, -24.5]} scale={0.95} night={night} bloom />
    <ShrubCluster position={[10.5, 6, -24.5]} scale={0.95} night={night} bloom />
    <ShrubCluster position={[-6.5, 6, -41.5]} scale={1.1} night={night} />
    <ShrubCluster position={[6.5, 6, -41.5]} scale={1.1} night={night} />
    <FlowerPatch position={[-5.2, 6.02, -26.5]} scale={0.95} night={night} variant="sakura" />
    <FlowerPatch position={[5.2, 6.02, -26.5]} scale={0.95} night={night} variant="sakura" />
    <LoveStreetLamps lamps={SHRINE_LAMPS} night={night} />
    <WoodenFence position={[-13.5, 6, -14.2]} length={16} night={night} />
    <WoodenFence position={[13.5, 6, -14.2]} length={16} night={night} />
    {/* 拜殿後方草坪外圍木柵欄：對應 loveLayout 的斷崖碰撞體，角色不會走出草坪。 */}
    <WoodenFence position={[0, 6.02, -50.55]} length={38} night={night} />
    <WoodenFence position={[-19.15, 6.02, -47.2]} rotation={Math.PI / 2} length={7} night={night} />
    <WoodenFence position={[19.15, 6.02, -47.2]} rotation={Math.PI / 2} length={7} night={night} />
    <ShrubCluster position={[-7.5, 6.02, -48.4]} scale={0.9} night={night} bloom />
    <ShrubCluster position={[7.5, 6.02, -48.4]} scale={0.9} night={night} />
    <FlowerPatch position={[-2.6, 6.04, -47.6]} scale={0.9} night={night} variant="sakura" />
    <FlowerPatch position={[2.6, 6.04, -47.6]} scale={0.9} night={night} variant="sakura" />
    <group position={[0, 6.03, -32]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[3.6, 4.2, 32]} /><meshStandardMaterial color={night ? '#7a5a72' : '#e8d7c0'} roughness={0.9} /></mesh>
    </group>
  </group>;
}
