'use client';

import { useMemo } from 'react';
import { LOVE_GEO, LoveInstanced, type LoveInstance } from '../loveInstancing';
import type { LoveTheaterBundle } from './loveTheaterAssets';

type Props = { bundle: LoveTheaterBundle; night?: boolean };

const ROOM_HALF_WIDTH = 6.6;
const ROOM_HALF_DEPTH = 5.6;
const WALL_HEIGHT = 3.6;
const BEAM_Y = 3.15;
const BEAM_Z = [1.4, -1.9] as const;
const CHIME_Z = BEAM_Z[1];
const TANZAKU_Z = BEAM_Z[0];

/** 木造工坊地板：15 條實木地板合併成一次 InstancedMesh。 */
function WorkshopFloor({ bundle }: Props) {
  const planks = useMemo((): LoveInstance[] => Array.from({ length: 16 }, (_, index) => ({
    position: [0, -0.06, -ROOM_HALF_DEPTH + 0.35 + index * 0.7],
    scale: [ROOM_HALF_WIDTH * 2 - 0.2, 0.12, 0.68],
    color: index % 2 ? '#a9744f' : '#b98559',
  })), []);
  return <group>
    <mesh geometry={bundle.geo.floor} material={bundle.palette.woodDark} position={[0, -0.2, 0]} scale={[ROOM_HALF_WIDTH * 2 + 0.4, 0.3, ROOM_HALF_DEPTH * 2 + 0.4]} receiveShadow dispose={null} />
    <LoveInstanced geometry={LOVE_GEO.box} material={bundle.palette.floorPlank} instances={planks} receiveShadow />
  </group>;
}

/** 木造牆面與屋樑：把工坊圍成室內空間，避免鏡頭穿幫看到戀愛島。 */
function WorkshopShell({ bundle }: Props) {
  const walls: Array<{ position: [number, number, number]; rotation?: number }> = [
    { position: [0, WALL_HEIGHT / 2, -ROOM_HALF_DEPTH] },
    { position: [0, WALL_HEIGHT / 2, ROOM_HALF_DEPTH] },
    { position: [-ROOM_HALF_WIDTH, WALL_HEIGHT / 2, 0], rotation: Math.PI / 2 },
    { position: [ROOM_HALF_WIDTH, WALL_HEIGHT / 2, 0], rotation: Math.PI / 2 },
  ];
  return <group>
    {walls.map((wall, index) => <mesh
      key={index}
      geometry={bundle.geo.wall}
      material={bundle.palette.wallWood}
      position={wall.position}
      rotation={[0, wall.rotation ?? 0, 0]}
      scale={[ROOM_HALF_WIDTH * 2 + 0.4, WALL_HEIGHT, 0.24]}
      receiveShadow
      dispose={null}
    />)}
    <mesh geometry={bundle.geo.beam} material={bundle.palette.woodDark} position={[0, WALL_HEIGHT + 0.1, 0]} scale={[ROOM_HALF_WIDTH * 2 + 0.4, 0.22, ROOM_HALF_DEPTH * 2 + 0.4]} dispose={null} />
    {BEAM_Z.map((z) => <mesh key={z} geometry={bundle.geo.beam} material={bundle.palette.woodDark} position={[0, BEAM_Y, z]} scale={[ROOM_HALF_WIDTH * 2 - 0.2, 0.22, 0.22]} castShadow dispose={null} />)}
    {[-4.4, 0, 4.4].map((x) => <mesh key={`joist-${x}`} geometry={bundle.geo.beam} material={bundle.palette.wood} position={[x, WALL_HEIGHT - 0.05, 0]} scale={[0.16, 0.16, ROOM_HALF_DEPTH * 2]} dispose={null} />)}
    {/* 後牆窗景：暖光玻璃，暗示午後天光而不新增動態光源。 */}
    <mesh geometry={bundle.geo.beam} material={bundle.palette.paper} position={[2.9, 2.05, -ROOM_HALF_DEPTH + 0.14]} scale={[3.2, 1.5, 0.06]} dispose={null} />
    {[-1.6, 0, 1.6].map((offset) => <mesh key={`mullion-${offset}`} geometry={bundle.geo.beam} material={bundle.palette.woodDark} position={[2.9 + offset, 2.05, -ROOM_HALF_DEPTH + 0.2]} scale={[0.08, 1.6, 0.08]} dispose={null} />)}
  </group>;
}

/** 工藝工作台、工具架與掛勾工具。 */
function Workbench({ bundle }: Props) {
  return <group position={[0, 0, -4.1]}>
    <mesh geometry={bundle.geo.benchTop} material={bundle.palette.wood} position={[0, 0.92, 0]} scale={[4.2, 0.16, 1.5]} castShadow receiveShadow dispose={null} />
    {[[-1.9, -0.6], [1.9, -0.6], [-1.9, 0.6], [1.9, 0.6]].map(([x, z]) => <mesh key={`${x}-${z}`} geometry={bundle.geo.benchTop} material={bundle.palette.woodDark} position={[x, 0.44, z]} scale={[0.14, 0.88, 0.14]} castShadow dispose={null} />)}
    <mesh geometry={bundle.geo.benchTop} material={bundle.palette.woodDark} position={[0, 0.32, 0]} scale={[4.0, 0.08, 1.3]} dispose={null} />
    {/* 檯面上的玻璃風鈴零件與工具 */}
    {[[-1.2, 0.06, 0.1], [-0.75, 0.1, -0.2], [0.9, 0.08, 0.15]].map(([x, y, z], index) => <mesh
      key={index}
      geometry={bundle.geo.chime}
      material={bundle.palette.glass}
      position={[x, 1.0 + y, z]}
      scale={[0.7, 0.7, 0.7]}
      dispose={null}
    />)}
    {[[0.2, 0.02, 0.34], [0.55, 0.02, 0.3]].map(([x, y, z], index) => <mesh key={`tool-${index}`} geometry={bundle.geo.beam} material={bundle.palette.brass} position={[x, 1.02 + y, z]} scale={[0.5, 0.05, 0.05]} rotation={[0, 0.4 * index, 0]} dispose={null} />)}
  </group>;
}

function ToolRack({ bundle }: Props) {
  return <group position={[-3.9, 0, -ROOM_HALF_DEPTH + 0.28]}>
    <mesh geometry={bundle.geo.rack} material={bundle.palette.wood} position={[0, 1.95, 0]} scale={[2.7, 1.25, 0.1]} castShadow dispose={null} />
    {[-1.0, -0.35, 0.35, 1.0].map((x, index) => <group key={x}>
      <mesh geometry={bundle.geo.cord} material={bundle.palette.brass} position={[x, 1.95, 0.1]} scale={[1, 0.06, 1]} dispose={null} />
      <mesh geometry={bundle.geo.beam} material={index % 2 ? bundle.palette.brass : bundle.palette.woodDark} position={[x, 1.62, 0.1]} scale={[0.08, 0.6, 0.08]} dispose={null} />
    </group>)}
  </group>;
}

/** 屋樑上懸掛的一排透藍玻璃風鈴與和風短冊。 */
function ChimeRow({ bundle }: Props) {
  const chimes = useMemo(() => Array.from({ length: 7 }, (_, index) => ({ x: -3 + index })), []);
  return <group>
    {chimes.map((chime, index) => <group key={chime.x} position={[chime.x, 0, CHIME_Z]}>
      <mesh geometry={bundle.geo.cord} material={bundle.palette.woodDark} position={[0, 2.9, 0]} scale={[1, 0.3, 1]} dispose={null} />
      <mesh geometry={bundle.geo.chime} material={bundle.palette.glass} position={[0, 2.54, 0]} dispose={null} />
      <mesh geometry={bundle.geo.tanzaku} material={bundle.palette.paper} position={[0, 2.12, 0]} rotation={[0, index * 0.16, 0.08 * (index % 2 ? 1 : -1)]} dispose={null} />
    </group>)}
  </group>;
}

/** 前排屋樑的和風短冊與紙燈籠。 */
function TanzakuRow({ bundle }: Props) {
  const strips = useMemo(() => Array.from({ length: 7 }, (_, index) => -3 + index), []);
  return <group>
    {strips.map((x, index) => <group key={x} position={[x, 0, TANZAKU_Z]}>
      <mesh geometry={bundle.geo.cord} material={bundle.palette.woodDark} position={[0, 2.92, 0]} scale={[1, 0.36, 1]} dispose={null} />
      <mesh geometry={bundle.geo.tanzaku} material={bundle.palette.paper} position={[0, 2.55, 0]} rotation={[0, index * 0.22, 0]} dispose={null} />
    </group>)}
    {[-2.4, 2.4].map((x) => <group key={`lantern-${x}`} position={[x, 0, TANZAKU_Z]}>
      <mesh geometry={bundle.geo.cord} material={bundle.palette.woodDark} position={[0, 3.02, 0]} scale={[1, 0.22, 1]} dispose={null} />
      <mesh geometry={bundle.geo.paperLantern} material={bundle.palette.lanternGlow} position={[0, 2.78, 0]} scale={[1, 1.15, 1]} dispose={null} />
    </group>)}
  </group>;
}

/**
 * ren 劇場限定場景「風鈴工坊室內場景」。
 *
 * 木質地板與牆面、工藝工作台、工具架，以及屋樑上懸掛的一排透藍玻璃風鈴與和風短冊，
 * 讓 Ren 與玩家在工坊內進行專屬對話演出。
 */
export default function LoveWindChimeWorkshop({ bundle, night = false }: Props) {
  return <group>
    <WorkshopFloor bundle={bundle} night={night} />
    <WorkshopShell bundle={bundle} night={night} />
    <Workbench bundle={bundle} night={night} />
    <ToolRack bundle={bundle} night={night} />
    <ChimeRow bundle={bundle} night={night} />
    <TanzakuRow bundle={bundle} night={night} />
  </group>;
}
