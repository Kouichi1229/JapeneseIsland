'use client';

import { useMemo } from 'react';
import {
  LOVE_BOUNDS,
  LOVE_BOARDWALK_SURFACE_Y,
  LOVE_HIGHLAND,
  LOVE_SAND_SURFACE_Y,
  LOVE_STAGE,
} from './loveLayout';
import { LOVE_STAIR as STAIR_SPEC, LOVE_TERRAIN_PLANE_Y } from '../../../data/love/island';
import { CircularFlowerBed, FlowerPatch, SakuraTree, ShrubCluster } from './lovePropsCore';

type LoveTerrainProps = { night: boolean };

export default function LoveTerrain({ night }: LoveTerrainProps) {
  const width = LOVE_BOUNDS.maxX - LOVE_BOUNDS.minX;
  const depth = LOVE_BOUNDS.maxZ - LOVE_BOUNDS.minZ;
  const ground = night ? '#2c3048' : '#e7d5b8';
  const path = night ? '#4b4a62' : '#f2e6d2';
  const pathEdge = night ? '#5f5b78' : '#d9c3a0';

  return <group>
    {/* 全島地形基準平面：沙灘、木棧道等加蓋地表都必須高於這個高度才不會被蓋住。 */}
    <mesh position={[0, LOVE_TERRAIN_PLANE_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color={ground} roughness={1} />
    </mesh>

    <mesh position={[0, -0.75, -8]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[260, 220]} />
      <meshStandardMaterial color={night ? '#162844' : '#7ec8de'} roughness={0.22} metalness={0.14} />
    </mesh>

    {/* 中央廣場：暖米石板磚＋同心圓石環＋四座圓形花壇 */}
    <mesh position={[0, 0.012, 35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[22, 44]} />
      <meshStandardMaterial color={night ? '#464462' : '#f4e6cf'} roughness={0.94} />
    </mesh>
    {[22, 16.5, 11, 5.5].map((radius) => <mesh key={radius} position={[0, 0.02, 35]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius - 0.18, radius, 48]} />
      <meshStandardMaterial color={night ? '#6b6486' : '#d8be98'} roughness={0.9} />
    </mesh>)}
    {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((angle, index) => (
      <mesh key={index} position={[0, 0.018, 35]} rotation={[-Math.PI / 2, 0, angle]}>
        <planeGeometry args={[43.4, 0.14]} />
        <meshStandardMaterial color={night ? '#5a5574' : '#e0caa7'} roughness={0.92} />
      </mesh>
    ))}
    {[[-13.5, 25], [13.5, 25], [-13.5, 43], [13.5, 43]].map(([x, z], index) => (
      <CircularFlowerBed key={index} position={[x, 0, z]} radius={2.2} night={night} />
    ))}

    <PathBox x={0} z={0} width={6} depth={26} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={-14} z={22} width={20} depth={5.4} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={-30} z={22} width={14} depth={5.4} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={16} z={20} width={16} depth={5.4} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={42} z={4} width={6} depth={54} y={0.012} color={path} edge={pathEdge} night={night} />
    <PathBox x={26} z={-7} width={34} depth={5.4} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={38} z={-12} width={5.4} depth={10} y={0.01} color={path} edge={pathEdge} night={night} />

    <CoastGround night={night} />
    <Highland night={night} />
    <MarketGround night={night} />
    <StageGround night={night} />
  </group>;
}

function PathBox({ x, z, width, depth, y, color, edge, night }: {
  x: number; z: number; width: number; depth: number; y: number; color: string; edge: string; night: boolean;
}) {
  return <group>
    <mesh position={[x, y, z]} receiveShadow><boxGeometry args={[width, 0.04, depth]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
    <mesh position={[x, y + 0.03, z]}><boxGeometry args={[width - 0.6, 0.015, depth - 0.6]} /><meshStandardMaterial color={night ? '#565472' : '#fff6e8'} roughness={0.9} transparent opacity={0.55} /></mesh>
    <mesh position={[x, y + 0.02, z + depth / 2]}><boxGeometry args={[width, 0.06, 0.14]} /><meshStandardMaterial color={edge} roughness={0.9} /></mesh>
    <mesh position={[x, y + 0.02, z - depth / 2]}><boxGeometry args={[width, 0.06, 0.14]} /><meshStandardMaterial color={edge} roughness={0.9} /></mesh>
  </group>;
}

function CoastGround({ night }: { night: boolean }) {
  return <group>
    {/* 金黃沙灘：頂面與 getLoveGroundHeight 的沙灘高度完全同值，薄板收邊避免邊緣鏤空。 */}
    <mesh position={[-46, LOVE_SAND_SURFACE_Y - 0.04, 15]} receiveShadow>
      <boxGeometry args={[40, 0.08, 46]} />
      <meshStandardMaterial color={night ? '#544b5a' : '#f5dc9c'} roughness={0.98} />
    </mesh>
    {/* 海岸木棧道 */}
    <mesh position={[-37, LOVE_BOARDWALK_SURFACE_Y - 0.06, 15]} receiveShadow>
      <boxGeometry args={[6.2, 0.12, 46]} />
      <meshStandardMaterial color={night ? '#6b5a6a' : '#c99a6a'} roughness={0.92} />
    </mesh>
    {Array.from({ length: 15 }, (_, index) => <mesh key={index} position={[-37, LOVE_BOARDWALK_SURFACE_Y + 0.01, -7 + index * 3.1]}>
      <boxGeometry args={[6.0, 0.02, 0.12]} />
      <meshStandardMaterial color={night ? '#8a7a8a' : '#b98559'} roughness={0.9} />
    </mesh>)}
    {/* 半透明浪花海水與淺灘波紋 */}
    <mesh position={[-63, -0.44, 15]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[16, 52]} />
      <meshStandardMaterial color={night ? '#22456e' : '#6ec4dc'} transparent opacity={0.78} roughness={0.16} metalness={0.2} />
    </mesh>
    {[-55.8, -57.6, -59.8].map((x, index) => (
      <mesh key={x} position={[x, -0.35 + index * 0.01, 15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.45 + index * 0.15, 44 - index * 3]} />
        <meshBasicMaterial color={night ? '#8ab8ea' : '#ffffff'} transparent opacity={0.34 - index * 0.07} depthWrite={false} />
      </mesh>
    ))}
  </group>;
}

function HillMound({ x, y, z, rx, ry, rz, color }: {
  x: number; y: number; z: number; rx: number; ry: number; rz: number; color: string;
}) {
  return <mesh position={[x, y, z]} scale={[rx, ry, rz]} receiveShadow castShadow>
    <sphereGeometry args={[1, 14, 10]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>;
}

function Highland({ night }: { night: boolean }) {
  const width = LOVE_HIGHLAND.maxX - LOVE_HIGHLAND.minX;
  const depth = LOVE_HIGHLAND.maxZ - LOVE_HIGHLAND.minZ;
  const centerZ = (LOVE_HIGHLAND.minZ + LOVE_HIGHLAND.maxZ) / 2;

  const grassTop = night ? '#355248' : '#7bc966';
  const grassMid = night ? '#2c473e' : '#6ab855';
  const grassBright = night ? '#416154' : '#8fd678';
  const stairStoneA = night ? '#6b6486' : '#e3d3b8';
  const stairStoneB = night ? '#5d5878' : '#efe2cb';

  const steps = useMemo(() => Array.from({ length: STAIR_SPEC.steps }, (_, index) => {
    const top = ((index + 1) / STAIR_SPEC.steps) * STAIR_SPEC.height;
    const z = STAIR_SPEC.startZ - ((index + 0.5) / STAIR_SPEC.steps) * (STAIR_SPEC.startZ - STAIR_SPEC.endZ);
    return { top, z };
  }), []);

  // 多層次圓潤草坡山丘群（避開 x ∈ [-3.4, 3.4], z ∈ [-23, -13] 階梯開口）
  const hillMounds = useMemo(() => [
    // 南側山腳左翼（x < -4）與右翼（x > 4）
    { x: -10.5, y: 1.6, z: -14.5, rx: 6.4, ry: 2.6, rz: 4.8, c: grassMid },
    { x: -18.5, y: 1.8, z: -15.5, rx: 6.8, ry: 2.9, rz: 5.2, c: grassTop },
    { x: -7.5, y: 3.6, z: -16.5, rx: 4.6, ry: 2.5, rz: 4.0, c: grassBright },
    { x: -16.0, y: 4.1, z: -17.0, rx: 7.4, ry: 2.2, rz: 4.4, c: grassTop },
    { x: 10.5, y: 1.6, z: -14.5, rx: 6.4, ry: 2.6, rz: 4.8, c: grassMid },
    { x: 18.5, y: 1.8, z: -15.5, rx: 6.8, ry: 2.9, rz: 5.2, c: grassTop },
    { x: 7.5, y: 3.6, z: -16.5, rx: 4.6, ry: 2.5, rz: 4.0, c: grassBright },
    { x: 16.0, y: 4.1, z: -17.0, rx: 7.4, ry: 2.2, rz: 4.4, c: grassTop },
    // 西側草坡
    { x: -23.5, y: 1.8, z: -23.5, rx: 5.2, ry: 2.9, rz: 7.6, c: grassMid },
    { x: -23.5, y: 1.8, z: -34.5, rx: 5.4, ry: 2.9, rz: 8.2, c: grassTop },
    { x: -23.0, y: 1.8, z: -45.0, rx: 5.4, ry: 2.9, rz: 7.2, c: grassMid },
    { x: -21.0, y: 4.2, z: -28.0, rx: 4.8, ry: 2.1, rz: 8.5, c: grassBright },
    { x: -21.0, y: 4.2, z: -41.0, rx: 4.8, ry: 2.1, rz: 8.0, c: grassTop },
    // 東側草坡（x 24.2～27.4 讓出星光舞台側木階梯的走道，避免草丘穿出踏板）
    { x: 22.2, y: 1.8, z: -23.5, rx: 1.9, ry: 2.9, rz: 7.6, c: grassMid },
    { x: 23.5, y: 1.8, z: -34.5, rx: 5.4, ry: 2.9, rz: 8.2, c: grassTop },
    { x: 23.0, y: 1.8, z: -45.0, rx: 5.4, ry: 2.9, rz: 7.2, c: grassMid },
    { x: 21.0, y: 4.2, z: -28.0, rx: 3.1, ry: 2.1, rz: 8.5, c: grassBright },
    { x: 21.0, y: 4.2, z: -41.0, rx: 4.8, ry: 2.1, rz: 8.0, c: grassTop },
    // 北側後山坡
    { x: -13.0, y: 2.0, z: -50.5, rx: 9.5, ry: 3.1, rz: 5.0, c: grassMid },
    { x: 0.0, y: 2.1, z: -51.0, rx: 10.5, ry: 3.2, rz: 5.2, c: grassTop },
    { x: 13.0, y: 2.0, z: -50.5, rx: 9.5, ry: 3.1, rz: 5.0, c: grassMid },
    { x: -8.0, y: 4.4, z: -49.0, rx: 8.5, ry: 2.0, rz: 4.0, c: grassBright },
    { x: 8.0, y: 4.4, z: -49.0, rx: 8.5, ry: 2.0, rz: 4.0, c: grassBright },
  ], [grassBright, grassMid, grassTop]);

  // 山坡兩側密集櫻花樹與灌木遮擋
  const slopeTrees: { pos: [number, number, number]; scale: number }[] = [
    { pos: [-8.5, 2.2, -14.8], scale: 1.05 },
    { pos: [-15.5, 2.0, -14.5], scale: 1.25 },
    { pos: [-22.5, 1.4, -18.5], scale: 1.35 },
    { pos: [-24.0, 1.5, -28.0], scale: 1.45 },
    { pos: [-23.8, 1.5, -39.0], scale: 1.3 },
    { pos: [8.5, 2.2, -14.8], scale: 1.1 },
    { pos: [15.5, 2.0, -14.5], scale: 1.25 },
    { pos: [21.6, 1.4, -18.5], scale: 1.35 },
    { pos: [21.8, 1.5, -32.5], scale: 1.4 },
    { pos: [23.8, 1.5, -39.0], scale: 1.25 },
    { pos: [-14.0, 6.0, -47.5], scale: 1.45 },
    { pos: [14.0, 6.0, -47.5], scale: 1.45 },
    { pos: [0, 6.0, -48.5], scale: 1.55 },
  ];

  const slopeShrubs: { pos: [number, number, number]; scale: number; bloom?: boolean }[] = [
    { pos: [-5.8, 1.4, -14.0], scale: 1.15, bloom: true },
    { pos: [-12.2, 1.8, -14.0], scale: 1.2 },
    { pos: [-20.5, 1.6, -15.5], scale: 1.3, bloom: true },
    { pos: [5.8, 1.4, -14.0], scale: 1.15, bloom: true },
    { pos: [12.2, 1.8, -14.0], scale: 1.2 },
    { pos: [20.5, 1.6, -15.5], scale: 1.3, bloom: true },
    { pos: [-22.5, 3.6, -24.0], scale: 1.25 },
    { pos: [-22.5, 3.6, -34.0], scale: 1.25, bloom: true },
    { pos: [22.5, 3.6, -24.0], scale: 1.25 },
    { pos: [22.5, 3.6, -34.0], scale: 1.25, bloom: true },
  ];

  return <group>
    {/* 內縮翠綠坡芯（避開階梯開口 x ∈ [-3.4, 3.4], z ∈ [-23, -13]） */}
    <mesh position={[0, STAIR_SPEC.height / 2 - 0.1, -36.375]} receiveShadow>
      <boxGeometry args={[width - 5.5, STAIR_SPEC.height - 0.2, 26.75]} />
      <meshStandardMaterial color={grassMid} roughness={0.98} />
    </mesh>
    {[-12.325, 12.325].map((x) => (
      <mesh key={`core-wing-${x}`} position={[x, STAIR_SPEC.height / 2 - 0.1, -20.125]} receiveShadow>
        <boxGeometry args={[17.85, STAIR_SPEC.height - 0.2, 5.75]} />
        <meshStandardMaterial color={grassMid} roughness={0.98} />
      </mesh>
    ))}

    {/* 多層次圓潤綠意山丘 */}
    {hillMounds.map((m, index) => (
      <HillMound key={index} x={m.x} y={m.y} z={m.z} rx={m.rx} ry={m.ry} rz={m.rz} color={m.c} />
    ))}

    {/* 山頂翠綠草皮平台（避開階梯開口 x ∈ [-3.4, 3.4], z ∈ [-23, -13]） */}
    <mesh position={[0, STAIR_SPEC.height - 0.08, -36.7]} receiveShadow>
      <boxGeometry args={[width - 1.2, 0.2, 27.4]} />
      <meshStandardMaterial color={grassTop} roughness={0.96} />
    </mesh>
    {[-13.4, 13.4].map((x) => (
      <mesh key={`top-wing-${x}`} position={[x, STAIR_SPEC.height - 0.08, -18.3]} receiveShadow>
        <boxGeometry args={[20.0, 0.2, 9.4]} />
        <meshStandardMaterial color={grassTop} roughness={0.96} />
      </mesh>
    ))}

    {/* 神社高地石板參道（從階梯頂端 z=-23 通往本殿 z=-40） */}
    <PathBox x={0} z={-31.75} width={5.6} depth={17.5} y={6.01} color={night ? '#4b4a62' : '#f2e6d2'} edge={night ? '#5f5b78' : '#d9c3a0'} night={night} />
    <PathBox x={0} z={-32} width={40} depth={5.0} y={6.008} color={night ? '#4b4a62' : '#f2e6d2'} edge={night ? '#5f5b78' : '#d9c3a0'} night={night} />
    {Array.from({ length: 8 }, (_, index) => (
      <mesh key={index} position={[0, 6.042, -24.2 - index * 2.0]} receiveShadow>
        <boxGeometry args={[4.4, 0.03, 1.35]} />
        <meshStandardMaterial color={index % 2 ? stairStoneA : stairStoneB} roughness={0.92} />
      </mesh>
    ))}

    {/* 山坡兩側櫻花樹、灌木與小花叢 */}
    {slopeTrees.map((tree, index) => (
      <SakuraTree key={`hill-tree-${index}`} position={tree.pos} scale={tree.scale} night={night} />
    ))}
    {slopeShrubs.map((shrub, index) => (
      <ShrubCluster key={`hill-shrub-${index}`} position={shrub.pos} scale={shrub.scale} night={night} bloom={shrub.bloom} />
    ))}
    {[[-7.5, 6.02, -25.5], [7.5, 6.02, -25.5], [-12, 6.02, -37.5], [12, 6.02, -26.5]].map(([x, y, z], index) => (
      <FlowerPatch key={`hill-flower-${index}`} position={[x, y, z]} scale={1.1} night={night} variant="sakura" />
    ))}

    {/* 18 階石階 */}
    {steps.map((step, index) => <mesh key={index} position={[0, step.top / 2, step.z]} receiveShadow castShadow>
      <boxGeometry args={[STAIR_SPEC.halfWidth * 2, step.top, (STAIR_SPEC.startZ - STAIR_SPEC.endZ) / STAIR_SPEC.steps + 0.04]} />
      <meshStandardMaterial color={index % 2 ? stairStoneA : stairStoneB} roughness={0.95} />
    </mesh>)}

    {/* 階梯兩側石質護邊與完全貼合地面的紅色欄杆 */}
    {[-1, 1].map((side) => {
      const railX = side * (STAIR_SPEC.halfWidth + 0.16);
      const slopeAngle = Math.atan2(6, 10);
      return <group key={side}>
        {/* 斜向石質梯邊護牆，確保欄杆柱底完全吃進實體結構 */}
        <mesh position={[railX, 2.95, -18]} rotation={[slopeAngle, 0, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.26, 0.36, 11.9]} />
          <meshStandardMaterial color={night ? '#5a5570' : '#d8c5a8'} roughness={0.95} />
        </mesh>
        {/* 頂部扶手（位於斜坡上方 +0.84m） */}
        <mesh position={[railX, 3.84, -18]} rotation={[slopeAngle, 0, 0]} castShadow>
          <boxGeometry args={[0.13, 0.13, 11.9]} />
          <meshStandardMaterial color="#b8433f" roughness={0.82} />
        </mesh>
        {/* 7 根欄杆立柱：底部貼合梯邊（y-0.12, 不低於 0），頂部精準接上扶手（y+0.86） */}
        {Array.from({ length: 7 }, (_, index) => {
          const z = -13.2 - index * 1.6;
          const slopeY = ((-z - 13) / 10) * 6;
          const bottom = Math.max(0, slopeY - 0.12);
          const top = slopeY + 0.86;
          const height = top - bottom;
          const centerY = (bottom + top) / 2;
          return <group key={index}>
            <mesh position={[railX, centerY, z]} castShadow>
              <cylinderGeometry args={[0.06, 0.072, height, 8]} />
              <meshStandardMaterial color="#a94335" roughness={0.85} />
            </mesh>
            {/* 只在階梯頂端的扶手柱加銅球；階梯口（index 0）的球會從石階牆緣探出變成白色半圓異物。 */}
            {index === 6 && (
              <mesh position={[railX, top + 0.06, z]} castShadow>
                <sphereGeometry args={[0.095, 10, 8]} />
                <meshStandardMaterial color="#e8c46a" metalness={0.45} roughness={0.35} />
              </mesh>
            )}
          </group>;
        })}
      </group>;
    })}
  </group>;
}

function MarketGround({ night }: { night: boolean }) {
  return <group>
    {/* 右翼紅磚市集鋪面 */}
    <mesh position={[42, 0.005, 12]} receiveShadow>
      <boxGeometry args={[42, 0.03, 48]} />
      <meshStandardMaterial color={night ? '#523e4b' : '#db987e'} roughness={0.96} />
    </mesh>
    {Array.from({ length: 12 }, (_, index) => <mesh key={index} position={[24 + index * 3.4, 0.025, 12]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.12, 48]} />
      <meshStandardMaterial color={night ? '#685060' : '#c37a60'} roughness={0.95} />
    </mesh>)}
    {Array.from({ length: 10 }, (_, index) => <mesh key={`h-${index}`} position={[42, 0.024, -9 + index * 4.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[42, 0.1]} />
      <meshStandardMaterial color={night ? '#685060' : '#c37a60'} roughness={0.95} />
    </mesh>)}
  </group>;
}

function StageGround({ night }: { night: boolean }) {
  return <group>
    {/* 頂面必須正好是 LOVE_STAGE.y，否則玩家會陷進海灣鋪面 7cm。 */}
    <mesh position={[38, LOVE_STAGE.y - 0.09, -28]} receiveShadow>
      <boxGeometry args={[30, 0.18, 28]} />
      <meshStandardMaterial color={night ? '#3a3850' : '#e3d3b8'} roughness={0.98} />
    </mesh>
    <mesh position={[38, LOVE_STAGE.y - 0.2, -42]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[30, 4]} />
      <meshStandardMaterial color={night ? '#4b4a62' : '#d9c3a0'} roughness={0.95} />
    </mesh>
  </group>;
}
