'use client';

import { useMemo } from 'react';
import { LOVE_GEO, LoveInstanced, type LoveInstance } from '../loveInstancing';
import { SakuraTree } from '../lovePropsGarden';
import type { LoveTheaterBundle } from './loveTheaterAssets';

type Props = { bundle: LoveTheaterBundle; night?: boolean };

/** 花海：五圈洋甘菊與粉白花叢，全部合併成兩次 InstancedMesh 繪製。 */
function FlowerSea({ bundle, night = false }: Props) {
  const blossoms = useMemo((): LoveInstance[] => {
    const rings: Array<[number, number]> = [[4.3, 26], [5.8, 30], [7.4, 34], [9.4, 36], [11.6, 30]];
    const out: LoveInstance[] = [];
    rings.forEach(([radius, count], ringIndex) => {
      for (let index = 0; index < count; index++) {
        const angle = (index / count) * Math.PI * 2 + ringIndex * 0.42;
        const r = radius + Math.sin(index * 1.7 + ringIndex) * 0.32;
        out.push({
          position: [Math.cos(angle) * r, 0.12 + Math.sin(index * 0.9) * 0.03, Math.sin(angle) * r],
          scale: 0.12 + (index % 3) * 0.02,
          color: index % 4 === 0 ? '#ffd9e6' : index % 3 === 0 ? '#fff4e2' : '#ffffff',
        });
      }
    });
    return out;
  }, []);

  const pollen = useMemo((): LoveInstance[] => blossoms
    .filter((_, index) => index % 2 === 0)
    .map((blossom) => ({
      position: [blossom.position[0], blossom.position[1] + 0.06, blossom.position[2]],
      scale: 0.05,
    })), [blossoms]);

  return <group>
    <mesh geometry={bundle.geo.ground} material={bundle.palette.grass} scale={[15, 15, 1]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow dispose={null} />
    <mesh geometry={bundle.geo.ground} material={bundle.palette.soil} scale={[4.2, 4.2, 1]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow dispose={null} />
    <LoveInstanced geometry={LOVE_GEO.blob} material={bundle.palette.blossom} instances={blossoms} />
    <LoveInstanced geometry={LOVE_GEO.sphere} material={bundle.palette.pollen} instances={pollen} />
    {[[-10.5, 0.6], [10.2, -2.4], [-8.4, -8.6], [8.8, 8.4], [0.4, -11.8]].map(([x, z], index) => (
      <SakuraTree key={index} position={[x, 0, z]} scale={1.2 + (index % 2) * 0.25} night={night} />
    ))}
  </group>;
}

/** 日系木造花田涼亭：四根木柱、四方攢尖屋頂與木質台面。 */
function Gazebo({ bundle }: Props) {
  const posts = useMemo((): LoveInstance[] => [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]
    .map(([x, z]) => ({ position: [x, 1.3, z] as [number, number, number], scale: [1, 2.6, 1] })), []);
  return <group position={[0, 0, -0.2]}>
    <mesh geometry={bundle.geo.ground} material={bundle.palette.wood} scale={[3.7, 3.7, 1]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow dispose={null} />
    <LoveInstanced geometry={bundle.geo.post} material={bundle.palette.woodDark} instances={posts} castShadow />
    <mesh geometry={bundle.geo.roof} material={bundle.palette.roof} position={[0, 3.32, 0]} rotation={[0, Math.PI / 4, 0]} scale={[4.5, 1.45, 4.5]} castShadow dispose={null} />
    <mesh geometry={bundle.geo.roofRidge} material={bundle.palette.brass} position={[0, 4.1, 0]} scale={[1, 0.32, 1]} dispose={null} />
    {[-1, 1].map((side) => <mesh key={side} geometry={bundle.geo.beam} material={bundle.palette.wood} position={[0, 2.62, side * 2.6]} scale={[5.4, 0.16, 0.16]} castShadow dispose={null} />)}
  </group>;
}

/** 白色花園長椅。 */
function GardenBench({ bundle, position, rotation = 0 }: Props & { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh geometry={bundle.geo.benchSeat} material={bundle.palette.cream} position={[0, 0.45, 0]} scale={[1.9, 1, 0.52]} castShadow receiveShadow dispose={null} />
    <mesh geometry={bundle.geo.benchSeat} material={bundle.palette.cream} position={[0, 0.78, -0.22]} rotation={[-0.12, 0, 0]} scale={[1.9, 0.42, 0.1]} castShadow dispose={null} />
    {[-0.78, 0.78].map((x) => <mesh key={x} geometry={bundle.geo.benchLeg} material={bundle.palette.cream} position={[x, 0.22, 0]} scale={[0.1, 0.44, 0.46]} castShadow dispose={null} />)}
  </group>;
}

/** 小圓桌與茶具：兩人面對面品茶對話的核心道具。 */
function TeaTable({ bundle }: Props) {
  return <group>
    <mesh geometry={bundle.geo.tableTop} material={bundle.palette.wood} position={[0, 0.72, 0]} scale={[0.82, 1, 0.82]} castShadow receiveShadow dispose={null} />
    <mesh geometry={bundle.geo.tableLeg} material={bundle.palette.woodDark} position={[0, 0.36, 0]} scale={[1, 0.72, 1]} castShadow dispose={null} />
    <mesh geometry={bundle.geo.teapot} material={bundle.palette.porcelain} position={[0, 0.86, 0]} scale={[1.1, 0.9, 1.1]} castShadow dispose={null} />
    <mesh geometry={bundle.geo.cup} material={bundle.palette.porcelain} position={[-0.28, 0.8, 0.16]} dispose={null} />
    <mesh geometry={bundle.geo.cup} material={bundle.palette.porcelain} position={[0.28, 0.8, -0.16]} dispose={null} />
    <mesh geometry={bundle.geo.cup} material={bundle.palette.cream} position={[0.1, 0.77, 0.3]} scale={[1.4, 0.4, 1.4]} dispose={null} />
  </group>;
}

/** 石燈籠：花田涼亭兩側的夜間暖光（emissive，不新增動態光源）。 */
function StoneLantern({ bundle, position }: Props & { position: [number, number, number] }) {
  return <group position={position}>
    <mesh geometry={bundle.geo.stoneLantern} material={bundle.palette.soil} position={[0, 0.36, 0]} dispose={null} castShadow />
    <mesh geometry={bundle.geo.paperLantern} material={bundle.palette.lanternGlow} position={[0, 0.86, 0]} scale={[0.72, 0.6, 0.72]} dispose={null} />
  </group>;
}

/**
 * haru 劇場限定場景「花田涼亭／花海長椅區」。
 *
 * 洋甘菊與粉白花海（InstancedMesh）＋木造涼亭＋白色花園長椅＋茶具小圓桌，
 * 讓 Haru 與玩家在花海涼亭中面對面品茶對話。
 */
export default function LoveFlowerGazebo({ bundle, night = false }: Props) {
  return <group>
    <FlowerSea bundle={bundle} night={night} />
    <Gazebo bundle={bundle} night={night} />
    <TeaTable bundle={bundle} night={night} />
    <GardenBench bundle={bundle} night={night} position={[0, 0, -3.4]} />
    <GardenBench bundle={bundle} night={night} position={[-3.9, 0, 1.4]} rotation={Math.PI * 0.32} />
    <StoneLantern bundle={bundle} night={night} position={[-3.1, 0, 3.4]} />
    <StoneLantern bundle={bundle} night={night} position={[3.1, 0, 3.4]} />
  </group>;
}
