'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { SHURI_CASTLE } from '../../../../../data/okinawa/shuriCastle';
import { isInsideShuriCastleHall } from '../../../../../features/okinawa/engine/okinawaShuriCastle';
import { OKINAWA_PLAYER_TRACKER } from '../../okinawaPlayerTracker';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from '../okinawaBillboard';

const { hall, doorMinX, doorMaxX, hallFloorY, throne, pillarXs, pillarZs } = SHURI_CASTLE;
const CENTER_X = (hall.minX + hall.maxX) / 2;
const CENTER_Z = (hall.minZ + hall.maxZ) / 2;
const WIDTH = hall.maxX - hall.minX;
const DEPTH = hall.maxZ - hall.minZ;
const FRONT_Z = hall.maxZ;
const BACK_Z = hall.minZ;
const WALL_HEIGHT = 4.0;

/** 紅瓦屋頂：玩家走進正殿後自動半透明，避免鏡頭被屋頂遮住。 */
function RoofTier({ y, width, depth, thickness }: { y: number; width: number; depth: number; thickness: number }) {
  const material = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (!material.current) return;
    const target = isInsideShuriCastleHall(OKINAWA_PLAYER_TRACKER.x, OKINAWA_PLAYER_TRACKER.z) ? 0.28 : 1;
    material.current.opacity += (target - material.current.opacity) * 0.18;
    material.current.transparent = material.current.opacity < 0.99;
  });
  return <mesh position={[CENTER_X, y, CENTER_Z]} castShadow>
    <boxGeometry args={[width, thickness, depth]} />
    <meshStandardMaterial ref={material} color="#a83a2a" roughness={0.8} transparent />
  </mesh>;
}

/** 朱紅柱上的金龍裝飾：金色環繞柱身，頂端是龍首。 */
function DragonPillar({ x, z }: { x: number; z: number }) {
  return <group position={[x, hallFloorY, z]}>
    <mesh position={[0, 1.8, 0]} material={M.vermilion} castShadow>
      <cylinderGeometry args={[0.19, 0.21, 3.6, 12]} />
    </mesh>
    {[0.9, 1.5, 2.1].map((y) => <mesh key={`dragon-ring-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.gold}>
      <torusGeometry args={[0.23, 0.045, 6, 14]} />
    </mesh>)}
    <mesh position={[0, 2.7, 0.16]} material={M.gold} castShadow>
      <sphereGeometry args={[0.16, 10, 8]} />
    </mesh>
    <mesh position={[0, 3.7, 0]} material={M.gold} castShadow>
      <boxGeometry args={[0.5, 0.14, 0.5]} />
    </mesh>
  </group>;
}

/** 御差床（國王寶座）：朱紅台座、金飾座椅與紅金屏風。 */
function Throne() {
  return <group position={[throne.x, hallFloorY, throne.z]}>
    <mesh position={[0, 0.16, 0]} material={M.woodDark} castShadow receiveShadow>
      <boxGeometry args={[throne.width + 0.5, 0.32, throne.depth + 0.4]} />
    </mesh>
    <mesh position={[0, 0.5, -0.1]} material={M.vermilion} castShadow>
      <boxGeometry args={[1.5, 0.7, 0.85]} />
    </mesh>
    <mesh position={[0, 0.9, -0.1]} material={M.gold} castShadow>
      <boxGeometry args={[1.2, 0.12, 0.7]} />
    </mesh>
    {[-0.85, 0.85].map((x) => <mesh key={`throne-arm-${x}`} position={[x, 0.78, -0.05]} material={M.gold}>
      <boxGeometry args={[0.14, 0.6, 0.6]} />
    </mesh>)}
    <mesh position={[0, 1.7, -0.55]} material={M.vermilion} castShadow>
      <boxGeometry args={[throne.width, 2.3, 0.14]} />
    </mesh>
    <mesh position={[0, 1.7, -0.47]} material={M.gold}>
      <boxGeometry args={[throne.width - 0.4, 2.0, 0.06]} />
    </mesh>
    <mesh position={[0, 1.7, -0.42]} material={M.red}>
      <boxGeometry args={[throne.width - 0.9, 1.6, 0.04]} />
    </mesh>
    {[-1.55, 1.55].map((x) => <group key={`throne-screen-${x}`} position={[x, 1.5, -0.3]} rotation={[0, x > 0 ? -0.5 : 0.5, 0]}>
      <mesh material={M.vermilion}><boxGeometry args={[1.1, 2.1, 0.1]} /></mesh>
      <mesh position={[0, 0, 0.06]} material={M.gold}><boxGeometry args={[0.9, 1.8, 0.04]} /></mesh>
    </group>)}
    <Billboard text="御差床" color="#b3402a" width={1.5} height={0.3} position={[0, 2.95, -0.46]} rotation={0} fontSize={48} />
  </group>;
}

/** 後牆上的紅金掛軸與展示燈。 */
function WallScrolls() {
  return <group>
    {[-1.7, 0, 1.7].map((x) => <group key={`scroll-${x}`} position={[CENTER_X + x, 2.9, BACK_Z + 0.22]}>
      <mesh material={M.vermilion}><planeGeometry args={[0.66, 1.7]} /></mesh>
      <mesh position={[0, 0.1, 0.01]} material={M.gold}><planeGeometry args={[0.34, 0.9]} /></mesh>
    </group>)}
    {[-2.4, 2.4].map((x) => <mesh key={`hall-lamp-${x}`} position={[CENTER_X + x, 3.5, CENTER_Z]} material={M.glow}>
      <sphereGeometry args={[0.16, 10, 8]} />
    </mesh>)}
  </group>;
}

/**
 * 首里城正殿：雙層歇山頂紅瓦、朱紅牆柱、金龍柱與唐破風入口。
 * 南面大門敞開，玩家可以直接走進大廳參觀御差床。
 */
export function ShuriCastleHall() {
  const doorCenterX = (doorMinX + doorMaxX) / 2;
  const frontLeftWidth = doorMinX - hall.minX;
  const frontRightWidth = hall.maxX - doorMaxX;
  return <group>
    {/* 石造基座與木地板 */}
    <mesh position={[CENTER_X, hallFloorY / 2, CENTER_Z]} material={M.stoneDark} castShadow receiveShadow>
      <boxGeometry args={[WIDTH + 0.7, hallFloorY, DEPTH + 0.5]} />
    </mesh>
    <mesh position={[CENTER_X, hallFloorY + 0.008, CENTER_Z]} rotation={[-Math.PI / 2, 0, 0]} material={M.woodLight} receiveShadow>
      <planeGeometry args={[WIDTH - 0.1, DEPTH - 0.1]} />
    </mesh>
    {/* 三面外牆與南面大門兩側牆體 */}
    {[
      { key: 'west', x: hall.minX + 0.16, z: CENTER_Z, w: 0.32, d: DEPTH },
      { key: 'east', x: hall.maxX - 0.16, z: CENTER_Z, w: 0.32, d: DEPTH },
      { key: 'back', x: CENTER_X, z: BACK_Z + 0.16, w: WIDTH, d: 0.32 },
      { key: 'front-left', x: hall.minX + frontLeftWidth / 2, z: FRONT_Z - 0.16, w: frontLeftWidth, d: 0.32 },
      { key: 'front-right', x: doorMaxX + frontRightWidth / 2, z: FRONT_Z - 0.16, w: frontRightWidth, d: 0.32 },
    ].map((wall) => <mesh key={`hall-wall-${wall.key}`} position={[wall.x, hallFloorY + WALL_HEIGHT / 2, wall.z]} material={M.plaster} castShadow receiveShadow>
      <boxGeometry args={[wall.w, WALL_HEIGHT, wall.d]} />
    </mesh>)}
    {/* 朱紅樑柱 */}
    {[hall.minX, hall.maxX].map((x) => <mesh key={`hall-beam-x-${x}`} position={[x, hallFloorY + WALL_HEIGHT, FRONT_Z - 0.3]} material={M.vermilion} castShadow>
      <boxGeometry args={[0.34, 0.3, 0.34]} />
    </mesh>)}
    {[1.2, 2.4].map((y) => <group key={`hall-tie-${y}`}>
      {[
        { key: 'west', x: hall.minX + frontLeftWidth / 2, width: frontLeftWidth },
        { key: 'east', x: doorMaxX + frontRightWidth / 2, width: frontRightWidth },
      ].map((segment) => <mesh key={`hall-tie-${y}-${segment.key}`} position={[segment.x, hallFloorY + y, FRONT_Z - 0.02]} material={M.vermilion}>
        <boxGeometry args={[segment.width, 0.14, 0.12]} />
      </mesh>)}
    </group>)}
    {/* 大門正上方只有一道高於視線的門楣，兩條低橫樑已退出門洞，御庭視野完全敞開。 */}
    <mesh position={[CENTER_X, hallFloorY + 3.6, FRONT_Z - 0.02]} material={M.vermilion}>
      <boxGeometry args={[WIDTH, 0.14, 0.12]} />
    </mesh>
    {/* 唐破風入口：金色弧形屋簷罩住敞開的大門 */}
    <group position={[doorCenterX, hallFloorY + 3.5, FRONT_Z + 0.1]}>
      <mesh rotation={[0, 0, 0]} material={M.roof} castShadow>
        <torusGeometry args={[1.5, 0.16, 8, 20, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={M.gold}>
        <boxGeometry args={[3.1, 0.1, 0.16]} />
      </mesh>
      <Billboard text="首里城 正殿" color="#b3402a" width={2.4} height={0.36} position={[0, 0.42, 0.12]} rotation={0} fontSize={50} />
    </group>
    {/* 大廳內部 */}
    <WallScrolls />
    {pillarXs.flatMap((x) => pillarZs.map((z) => <DragonPillar key={`pillar-${x}-${z}`} x={x} z={z} />))}
    <Throne />
    {/* 室內地板邊緣的金色導覽標線 */}
    <mesh position={[CENTER_X, hallFloorY + 0.014, CENTER_Z]} material={M.gold}>
      <boxGeometry args={[0.06, 0.012, DEPTH - 1.2]} />
    </mesh>
    {/* 兩層紅瓦屋頂 */}
    <RoofTier y={hallFloorY + WALL_HEIGHT + 0.25} width={WIDTH + 2.8} depth={DEPTH + 2.4} thickness={0.24} />
    <RoofTier y={hallFloorY + WALL_HEIGHT + 1.0} width={WIDTH + 1.6} depth={DEPTH + 1.2} thickness={0.26} />
    <mesh position={[CENTER_X, hallFloorY + WALL_HEIGHT + 1.2, CENTER_Z]} material={M.roofDark} castShadow>
      <boxGeometry args={[WIDTH + 1.8, 0.16, 0.36]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`roof-finial-${side}`} position={[CENTER_X + side * (WIDTH / 2 + 0.7), hallFloorY + WALL_HEIGHT + 0.5, CENTER_Z]} material={M.gold} castShadow>
      <sphereGeometry args={[0.14, 8, 6]} />
    </mesh>)}
  </group>;
}
