'use client';

/**
 * 首里赤瓦古民家民宿「美ら島の宿」。
 *
 * 四面斜降的寄棟造赤瓦屋頂、白色漆喰脊線、屋脊左右對稱的風獅爺，
 * 以及敞開的深色木緣側與榻榻米室內。建築正面朝向 +z 的庭院，
 * 木匾懸在屋簷下；緣側座位由 `data/okinawa/shuriMinshuku.ts` 註冊為可坐互動點。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PalmTree, Shisa } from '../../okinawaModels';
import ClampedHtml from '../../../../world/ClampedHtml';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from '../okinawaBillboard';
import {
  SHURI_MINSHUKU,
  SHURI_MINSHUKU_FRONT_STOOL,
  SHURI_MINSHUKU_GARDEN,
} from '../../../../../data/okinawa/shuriMinshuku';
import { createHipRoofGeometry, SHURI_ROOF_TILE_LINES } from './shuriHipRoof';
import { isNearOkinawaInnDoor } from '../../../../../features/okinawa/engine/okinawaInnStay';
import { OKINAWA_INN_DOOR_HOTZONE } from '../../../../../data/okinawa/shuriInnStay';
import { OKINAWA_PLAYER_TRACKER } from '../../okinawaPlayerTracker';

const POSTS = [-4.2, -2.1, 2.1, 4.2];

function TatamiFloor({ width, depth }: { width: number; depth: number }) {
  const mats = [-2.55, -0.85, 0.85, 2.55];
  return <group>
    <mesh position={[0, 0.015, -0.4]} material={M.woodDark} receiveShadow>
      <boxGeometry args={[width, 0.03, depth]} />
    </mesh>
    {mats.map((x) => <mesh key={`tatami-${x}`} position={[x, 0.05, -0.4]} material={M.tatami} receiveShadow>
      <boxGeometry args={[1.62, 0.04, depth - 0.3]} />
    </mesh>)}
    {mats.map((x) => <mesh key={`tatami-trim-${x}`} position={[x, 0.075, -0.4]} material={M.tatamiTrim}>
      <boxGeometry args={[1.66, 0.012, depth - 0.26]} />
    </mesh>)}
  </group>;
}

function ShojiBackWall({ width, height }: { width: number; height: number }) {
  const panels = [-2.4, -0.8, 0.8, 2.4];
  return <group>
    <mesh position={[0, height / 2, -3.12]} material={M.plaster}>
      <boxGeometry args={[width, height, 0.08]} />
    </mesh>
    {panels.map((x) => <group key={`shoji-${x}`} position={[x, 1.32, -3.05]}>
      <mesh material={M.shojiPaper}>
        <boxGeometry args={[1.38, 1.72, 0.03]} />
      </mesh>
      {[-0.46, 0, 0.46].map((bar) => <mesh key={`shoji-v-${bar}`} position={[bar, 0, 0.02]} material={M.woodDark}>
        <boxGeometry args={[0.035, 1.72, 0.03]} />
      </mesh>)}
      {[-0.58, -0.2, 0.2, 0.58].map((bar) => <mesh key={`shoji-h-${bar}`} position={[0, bar, 0.02]} material={M.woodDark}>
        <boxGeometry args={[1.38, 0.03, 0.03]} />
      </mesh>)}
    </group>)}
  </group>;
}

function EngawaDeck({ width, depth }: { width: number; depth: number }) {
  return <group>
    <mesh position={[0, SHURI_MINSHUKU.floorY / 2, 3.2 + depth / 2]} material={M.wood} castShadow receiveShadow>
      <boxGeometry args={[width, SHURI_MINSHUKU.floorY, depth]} />
    </mesh>
    {Array.from({ length: 9 }, (_, index) => -width / 2 + 0.28 + index * (width - 0.56) / 8).map((x) => (
      <mesh key={`engawa-plank-${x.toFixed(2)}`} position={[x, SHURI_MINSHUKU.floorY + 0.005, 3.2 + depth / 2]} material={M.woodLight}>
        <boxGeometry args={[0.08, 0.012, depth]} />
      </mesh>
    ))}
    {POSTS.map((x) => <mesh key={`engawa-post-${x}`} position={[x, 1.3, 4.1]} material={M.wood} castShadow>
      <boxGeometry args={[0.16, 2.6, 0.16]} />
    </mesh>)}
    <mesh position={[0, 2.02, 4.1]} material={M.wood} castShadow>
      <boxGeometry args={[width + 0.3, 0.14, 0.16]} />
    </mesh>
    <mesh position={[0, SHURI_MINSHUKU.floorY / 2, SHURI_MINSHUKU_FRONT_STOOL.z - SHURI_MINSHUKU.z]} material={M.stoneLight} castShadow receiveShadow>
      <boxGeometry args={[SHURI_MINSHUKU_FRONT_STOOL.width, SHURI_MINSHUKU.floorY, SHURI_MINSHUKU_FRONT_STOOL.depth]} />
    </mesh>
  </group>;
}

/**
 * 正面明亮和風立面：淺米白漆喰牆搭配暖原木格柵拉門。
 *
 * 中央兩扇拉門敞開，透出溫暖燈光與榻榻米色調；兩側貼上暖白障子紙，
 * 取代原本整排深褐色、像封死鐵皮屋的木板牆。
 */
function FrontFacade({ width, height, frontZ }: { width: number; height: number; frontZ: number }) {
  const bays = [-3.9, -1.3, 1.3, 3.9];
  const posts = [-5.2, -2.6, 0, 2.6, 5.2];
  return <group position={[0, 0, frontZ]}>
    {/* 門楣與腰牆的明亮漆喰橫帶 */}
    <mesh position={[0, height - 0.2, 0]} material={M.plaster} castShadow receiveShadow>
      <boxGeometry args={[width + 0.1, 0.34, 0.12]} />
    </mesh>
    <mesh position={[0, 0.2, 0]} material={M.plaster} castShadow receiveShadow>
      <boxGeometry args={[width + 0.1, 0.4, 0.12]} />
    </mesh>
    {bays.map((centerX, index) => {
      const open = index === 1 || index === 2;
      return <group key={`minshuku-bay-${centerX}`} position={[centerX, 1.25, 0.02]}>
        <mesh material={M.woodLight} castShadow receiveShadow>
          <boxGeometry args={[2.5, 1.7, 0.08]} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[2.26, 1.46, 0.03]} />
          <meshStandardMaterial
            color={open ? '#d9cf8f' : '#f4efe1'}
            emissive={open ? '#ffe0a3' : '#fff7df'}
            emissiveIntensity={open ? 0.55 : 0.26}
            roughness={0.85}
          />
        </mesh>
        {[-0.75, -0.25, 0.25, 0.75].map((x) => <mesh key={`lattice-v-${centerX}-${x}`} position={[x, 0, 0.08]} material={M.wood}>
          <boxGeometry args={[0.05, 1.5, 0.03]} />
        </mesh>)}
        {[-0.5, 0, 0.5].map((y) => <mesh key={`lattice-h-${centerX}-${y}`} position={[0, y, 0.08]} material={M.wood}>
          <boxGeometry args={[2.3, 0.04, 0.03]} />
        </mesh>)}
      </group>;
    })}
    {posts.map((x) => <mesh key={`minshuku-post-${x}`} position={[x, 1.3, 0.06]} material={M.wood} castShadow>
      <boxGeometry args={[0.2, 2.2, 0.16]} />
    </mesh>)}
  </group>;
}

/**
 * 正面的格柵拉門：點擊後兩扇門輕輕滑開，再切換進屋內場景。
 * 門扇滑動由 useFrame 插值，不新增任何材質或貼圖。
 */
function InnEntrance({
  label,
  hint,
  onEnter,
}: {
  label: string;
  hint: string;
  onEnter: () => void;
}) {
  const leftPanel = useRef<THREE.Mesh>(null);
  const rightPanel = useRef<THREE.Mesh>(null);
  const opening = useRef(false);
  const nearRef = useRef(false);
  const [near, setNear] = useState(false);
  const [hinted, setHinted] = useState(false);

  useFrame((_, delta) => {
    // 只有走到門前才亮出「入住」氣泡，遠看不會滿天飛字。
    const isNear = isNearOkinawaInnDoor(OKINAWA_PLAYER_TRACKER.x, OKINAWA_PLAYER_TRACKER.z);
    if (isNear !== nearRef.current) {
      nearRef.current = isNear;
      setNear(isNear);
    }
    if (!opening.current) return;
    const step = Math.min(1, delta * 6);
    if (leftPanel.current) leftPanel.current.position.x = THREE.MathUtils.lerp(leftPanel.current.position.x, -1.62, step);
    if (rightPanel.current) rightPanel.current.position.x = THREE.MathUtils.lerp(rightPanel.current.position.x, 1.62, step);
  });

  const openAndEnter = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    if (opening.current || !nearRef.current) return;
    opening.current = true;
    setHinted(true);
    window.setTimeout(onEnter, 420);
  };

  const doorHalfWidth = (OKINAWA_INN_DOOR_HOTZONE.maxX - OKINAWA_INN_DOOR_HOTZONE.minX) / 2;

  return <group position={[1.3, 0, SHURI_MINSHUKU.bodyDepth / 2 - 0.04]}>
    {/* 整面門牆的透明點擊板：點在門框、門楣或兩片拉門任何一處都能入住。 */}
    <mesh
      position={[0, 1.15, -0.02]}
      onClick={openAndEnter}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      <boxGeometry args={[doorHalfWidth * 2, 2.3, 0.2]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
    <mesh position={[0, 1.22, -0.02]} material={M.woodDark} castShadow>
      <boxGeometry args={[2.46, 1.62, 0.06]} />
    </mesh>
    <mesh position={[0, 1.22, 0.02]}>
      <boxGeometry args={[2.26, 1.46, 0.04]} />
      <meshStandardMaterial color="#ffe6b8" emissive="#ffc46b" emissiveIntensity={hinted ? 0.95 : 0.5} roughness={0.82} />
    </mesh>
    {[
      { ref: leftPanel, x: -0.56 },
      { ref: rightPanel, x: 0.56 },
    ].map(({ ref, x }, index) => <mesh
      key={`inn-door-panel-${index}`}
      ref={ref}
      position={[x, 1.22, 0.09]}
      onClick={openAndEnter}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      castShadow
    >
      <boxGeometry args={[1.12, 1.44, 0.045]} />
      <meshStandardMaterial color="#f7eed4" emissive="#ffe2a6" emissiveIntensity={0.16} roughness={0.86} />
      {[-0.34, 0, 0.34].map((bar) => <mesh key={`door-v-${bar}`} position={[bar, 0, 0.03]} material={M.wood}>
        <boxGeometry args={[0.045, 1.44, 0.02]} />
      </mesh>)}
      {[-0.4, 0, 0.4].map((bar) => <mesh key={`door-h-${bar}`} position={[0, bar, 0.03]} material={M.wood}>
        <boxGeometry args={[1.12, 0.04, 0.02]} />
      </mesh>)}
    </mesh>)}
    {/* 門楣木框與藏青色暖簾 */}
    <mesh position={[0, 2.06, 0.14]} material={M.wood} castShadow>
      <boxGeometry args={[2.66, 0.14, 0.16]} />
    </mesh>
    {[-0.62, 0.62].map((x) => <mesh key={`noren-${x}`} position={[x, 1.78, 0.17]} material={M.clothBlue}>
      <boxGeometry args={[1.12, 0.48, 0.03]} />
    </mesh>)}
    <mesh position={[0, 1.82, 0.17]} material={M.white}>
      <boxGeometry args={[0.16, 0.4, 0.032]} />
    </mesh>
    {/* 門上方常駐的閃爍向下箭頭＋放大「入住古民家」字卡；走近再補一行操作提示。 */}
    <ClampedHtml position={[0, 2.98, 0.36]} distanceFactor={11} minScale={0.6} maxScale={1.05}>
      <div className={`okinawa-inn-door-marker${near ? ' is-near' : ''}`}>
        <span className="okinawa-inn-door-marker-arrow" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M12 3v13M6 11l6 6 6-6" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <strong className="okinawa-inn-door-marker-title">{label}</strong>
        {near && <span className="okinawa-inn-door-marker-hint">{hint}</span>}
      </div>
    </ClampedHtml>
  </group>;
}

export function ShuriMinshukuKominka({
  innEntrance,
}: {
  innEntrance?: { label: string; hint: string; onEnter: () => void };
} = {}) {
  const m = SHURI_MINSHUKU;
  const roof = useMemo(() => createHipRoofGeometry(
    m.bodyWidth + m.roofOverhang * 2,
    m.bodyDepth + m.roofOverhang * 2,
    m.ridgeHalf,
    m.roofEaveY,
    m.roofEaveY + m.roofRise,
  ), [m]);

  useEffect(() => () => roof.dispose(), [roof]);

  const garden = {
    tree: { x: SHURI_MINSHUKU_GARDEN.tree.x - m.x, z: SHURI_MINSHUKU_GARDEN.tree.z - m.z },
    table: { x: SHURI_MINSHUKU_GARDEN.table.x - m.x, z: SHURI_MINSHUKU_GARDEN.table.z - m.z },
  };

  return <group>
    {/* 珊瑚石基壇與白色灰泥外牆 */}
    <mesh position={[0, 0.11, 0]} material={M.stoneLight} castShadow receiveShadow>
      <boxGeometry args={[m.bodyWidth + 0.7, 0.22, m.bodyDepth + 0.7]} />
    </mesh>
    <mesh position={[0, m.bodyHeight / 2 + 0.2, -0.05]} material={M.plaster} castShadow receiveShadow>
      <boxGeometry args={[m.bodyWidth, m.bodyHeight, m.bodyDepth - 0.5]} />
    </mesh>
    {/* 明亮和風正面：淺米白漆喰牆＋暖原木格柵拉門，取代整排深褐色封死木板牆 */}
    <FrontFacade width={m.bodyWidth} height={m.bodyHeight} frontZ={m.bodyDepth / 2 - 0.18} />
    {innEntrance && <InnEntrance label={innEntrance.label} hint={innEntrance.hint} onEnter={innEntrance.onEnter} />}
    <TatamiFloor width={m.bodyWidth - 0.4} depth={m.bodyDepth - 0.9} />
    <ShojiBackWall width={m.bodyWidth - 0.6} height={m.bodyHeight - 0.3} />

    {/* 四面向外斜降的赤瓦屋頂 */}
    <mesh geometry={roof} position={[0, 0.18, 0]} castShadow receiveShadow>
      <meshStandardMaterial color="#a83a2a" roughness={0.74} side={2} />
    </mesh>
    {Array.from({ length: SHURI_ROOF_TILE_LINES }, (_, index) => {
      const t = (index + 1) / (SHURI_ROOF_TILE_LINES + 1);
      const z = (m.bodyDepth / 2 + m.roofOverhang) * (1 - t) + 0.02;
      const y = m.roofEaveY + 0.18 + (m.roofEaveY + m.roofRise - m.roofEaveY) * t;
      const half = (m.bodyWidth / 2 + m.roofOverhang) * (1 - t) + m.ridgeHalf * t;
      return <mesh key={`roof-tile-${index}`} position={[0, y + 0.01, z]} rotation={[0.52, 0, 0]} material={M.roofDark}>
        <boxGeometry args={[half * 2 - 0.1, 0.035, 0.06]} />
      </mesh>;
    })}
    <mesh position={[0, m.roofEaveY + m.roofRise + 0.22, 0]} material={M.white} castShadow>
      <boxGeometry args={[m.ridgeHalf * 2 + 0.5, 0.16, 0.28]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`ridge-end-${side}`} position={[side * (m.ridgeHalf + 0.12), m.roofEaveY + m.roofRise + 0.32, 0]} material={M.white} castShadow>
      <boxGeometry args={[0.22, 0.34, 0.34]} />
    </mesh>)}

    {/* 屋脊左右兩端對稱風獅爺 */}
    <Shisa position={[-(m.ridgeHalf - 0.1), m.roofEaveY + m.roofRise + 0.3, 0]} rotation={-Math.PI / 2} scale={0.52} />
    <Shisa position={[m.ridgeHalf - 0.1, m.roofEaveY + m.roofRise + 0.3, 0]} rotation={Math.PI / 2} scale={0.52} />

    <EngawaDeck width={m.bodyWidth + 0.2} depth={m.engawaDepth} />

    {/* 屋簷下完整懸掛的木質招牌 */}
    <Billboard
      text="美ら島の宿"
      color="#8a4a2a"
      width={1.9}
      height={0.44}
      position={[0, m.signY, m.bodyDepth / 2 + m.signZ]}
      rotation={0}
      fontSize={44}
    />

    {/* 庭院：南國大樹與木桌長椅 */}
    <PalmTree position={[garden.tree.x, 0, garden.tree.z]} scale={SHURI_MINSHUKU_GARDEN.tree.scale} />
    <group position={[garden.table.x, 0, garden.table.z]}>
      <mesh position={[0, 0.42, 0]} material={M.wood} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.1, 0.9]} />
      </mesh>
      {[[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]].map(([x, z], index) => <mesh key={`garden-table-leg-${index}`} position={[x, 0.21, z]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.1, 0.42, 0.1]} />
      </mesh>)}
      {[-1, 1].map((side) => <group key={`garden-bench-${side}`} position={[0, 0, side * SHURI_MINSHUKU_GARDEN.benchOffset]}>
        <mesh position={[0, SHURI_MINSHUKU_GARDEN.benchSeatTop - 0.05, 0]} material={M.woodLight} castShadow receiveShadow>
          <boxGeometry args={[SHURI_MINSHUKU_GARDEN.benchWidth, 0.1, 0.36]} />
        </mesh>
        <mesh position={[0, 0.5, side * 0.14]} rotation={[-side * 0.12, 0, 0]} material={M.wood} castShadow>
          <boxGeometry args={[SHURI_MINSHUKU_GARDEN.benchWidth, 0.34, 0.06]} />
        </mesh>
      </group>)}
    </group>
  </group>;
}

export default ShuriMinshukuKominka;
