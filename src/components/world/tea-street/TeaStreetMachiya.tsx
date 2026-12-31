'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { MACHIYA_ROW, OPEN_SHOP_Z } from '../../../features/world/engine/teaStreetLayout';
import InstancedBoxes, { type BoxInstance } from './teaStreetInstancing';
import TeaStreetShopFronts from './TeaStreetShopFronts';
import { TEA_STREET_WASHI_SIGN_Z, type TeaStreetShopFront } from '../../../features/world/engine/teaStreetShopFronts';

const ROOF_ANGLE = Math.atan2(MACHIYA_ROW.ridgeHeight - MACHIYA_ROW.roofEaveY, MACHIYA_ROW.ridgeX - 2);

function WashiSign({ z }: { z: number }) {
  return <group position={[MACHIYA_ROW.facadeX, 0, z]}>
    {[1.25, 2.4].map((y) => <mesh key={`bracket-${y}`} position={[-0.1, y, 0]}>
      <boxGeometry args={[0.22, 0.05, 0.05]} />
      <meshStandardMaterial color="#2b2118" roughness={0.9} />
    </mesh>)}
    <mesh position={[-0.12, 1.82, 0]}>
      <boxGeometry args={[0.2, 1.14, 0.46]} />
      <meshStandardMaterial color="#3a2a1d" roughness={0.9} />
    </mesh>
    <mesh position={[-0.12, 1.82, 0]}>
      <boxGeometry args={[0.16, 1.02, 0.36]} />
      <meshStandardMaterial color="#f4dfae" emissive="#ffc46b" emissiveIntensity={1.15} roughness={0.82} />
    </mesh>
    {[1.22, 2.42].map((y) => <mesh key={`cap-${y}`} position={[-0.12, y, 0]}>
      <boxGeometry args={[0.24, 0.06, 0.5]} />
      <meshStandardMaterial color="#241a13" roughness={0.92} />
    </mesh>)}
  </group>;
}

/** 右側連續町家排屋：石基座＋千本格子、二樓大玻璃窗與黑瓦屋頂，一樓屋簷掛四塊木造匾額。 */
export default function TeaStreetMachiya({ english, onEnterShop }: {
  english: boolean;
  onEnterShop?: (front: TeaStreetShopFront) => void;
}) {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4b2b27', roughness: 0.86 }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2c2119', roughness: 0.9 }), []);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: '#969081', roughness: 0.96, flatShading: true }), []);
  const tile = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2b3238', roughness: 0.86, flatShading: true }), []);
  const warm = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f7c892', emissive: '#ffb35c', emissiveIntensity: 1.15, roughness: 0.85 }), []);
  const shojiWarm = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffe9c2', emissive: '#ffb45a', emissiveIntensity: 0.55, roughness: 0.9 }), []);
  const shojiDark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a2c22', roughness: 0.9 }), []);

  const units = MACHIYA_ROW.centers;
  const lattice = useMemo(() => {
    const items: BoxInstance[] = [];
    for (const center of units) {
      for (let dz = -2.42; dz <= 2.42; dz += 0.145) {
        const z = center + dz;
        if (OPEN_SHOP_Z.some((shopZ) => Math.abs(z - shopZ) < 1.52)) continue;
        items.push({ position: [2.16, 1.5, z], scale: [0.05, 1.8, 0.035] });
      }
    }
    return items;
  }, [units]);

  const stoneBase = useMemo(() => units.map((z) => ({ position: [2.33, 0.3, z] as [number, number, number], scale: [0.34, 0.6, 4.96] as [number, number, number] })), [units]);
  const rails = useMemo(() => units.flatMap((z) => [0.62, 2.4].map((y) => ({ position: [2.16, y, z] as [number, number, number], scale: [0.07, 0.07, 4.9] as [number, number, number] }))), [units]);
  const posts = useMemo(() => [-30.5, -25.5, -20.5, -15.5, -10.5, -5.5, -0.5, 4.5, 9.5, 14.5, 19.5]
    .map((z) => ({ position: [2.16, 2.25, z] as [number, number, number], scale: [0.13, 4.5, 0.13] as [number, number, number] })), []);
  const windowFrames = useMemo(() => units.map((z) => ({ position: [2.18, 3.7, z] as [number, number, number], scale: [0.08, 1.2, 3.4] as [number, number, number] })), [units]);
  const shojiWarmPanels = useMemo(() => units.filter((_, index) => index % 2 === 0).map((z) => ({ position: [2.12, 3.7, z] as [number, number, number], scale: [0.02, 1.0, 2.95] as [number, number, number] })), [units]);
  const shojiDarkPanels = useMemo(() => units.filter((_, index) => index % 2 === 1).map((z) => ({ position: [2.12, 3.7, z] as [number, number, number], scale: [0.02, 1.0, 2.95] as [number, number, number] })), [units]);
  const mullions = useMemo(() => units.flatMap((z) => [-1.12, 0, 1.12].map((dz) => ({ position: [2.11, 3.7, z + dz] as [number, number, number], scale: [0.06, 1.16, 0.05] as [number, number, number] }))), [units]);
  const eaves = useMemo(() => units.map((z) => ({ position: [2.0, MACHIYA_ROW.smallEaveY, z] as [number, number, number], scale: [0.74, 0.1, 5.0] as [number, number, number] })), [units]);
  const brackets = useMemo(() => units.flatMap((z) => [-2.05, 2.05].map((dz) => ({ position: [2.12, 2.5, z + dz] as [number, number, number], scale: [0.1, 0.24, 0.08] as [number, number, number] }))), [units]);
  const balusters = useMemo(() => {
    const items: BoxInstance[] = [];
    for (let z = -31.4; z <= 17.6; z += 0.5) items.push({ position: [2.06, 3.24, z], scale: [0.05, 0.5, 0.05] });
    return items;
  }, []);
  const roofPanels = useMemo(() => units.flatMap((z) => {
    const scale: [number, number, number] = [4.04, 0.14, 5.0];
    return [
      { position: [3.6, 5.775, z] as [number, number, number], scale, rotation: [0, 0, ROOF_ANGLE] as [number, number, number] },
      { position: [6.8, 5.775, z] as [number, number, number], scale, rotation: [0, 0, -ROOF_ANGLE] as [number, number, number] },
    ];
  }), [units]);
  const shopGlow = useMemo(() => OPEN_SHOP_Z.map((z) => ({ position: [2.19, 1.5, z] as [number, number, number], scale: [0.03, 1.8, 3.0] as [number, number, number] })), []);
  const shopSills = useMemo(() => OPEN_SHOP_Z.map((z) => ({ position: [2.04, 0.86, z] as [number, number, number], scale: [0.32, 0.08, 3.2] as [number, number, number] })), []);
  const openLattice = useMemo(() => {
    const items: BoxInstance[] = [];
    for (const z of OPEN_SHOP_Z) {
      for (let dz = -1.45; dz <= 1.45; dz += 0.32) items.push({ position: [2.17, 1.5, z + dz], scale: [0.045, 1.8, 0.04] });
      for (const y of [0.72, 1.5, 2.3]) items.push({ position: [2.17, y, z], scale: [0.04, 0.05, 3.0] });
    }
    return items;
  }, []);

  return <group>
    <mesh position={[5.2, 2.25, -7]} castShadow receiveShadow>
      <boxGeometry args={[6, 4.5, 50]} />
      <meshStandardMaterial color="#5b4034" roughness={0.92} />
    </mesh>
    <InstancedBoxes items={stoneBase} material={stone} />
    <InstancedBoxes items={lattice} material={wood} />
    <InstancedBoxes items={rails} material={trim} />
    <InstancedBoxes items={posts} material={trim} />
    <InstancedBoxes items={windowFrames} material={trim} />
    <InstancedBoxes items={shojiWarmPanels} material={shojiWarm} castShadow={false} />
    <InstancedBoxes items={shojiDarkPanels} material={shojiDark} castShadow={false} />
    <InstancedBoxes items={mullions} material={trim} />
    <InstancedBoxes items={eaves} material={tile} />
    <InstancedBoxes items={brackets} material={trim} />
    <InstancedBoxes items={balusters} material={trim} />
    <InstancedBoxes items={roofPanels} material={tile} />
    <InstancedBoxes items={shopGlow} material={warm} castShadow={false} />
    <InstancedBoxes items={shopSills} material={trim} />
    <InstancedBoxes items={openLattice} material={wood} />
    {/* 二樓欄杆：三道水平扶手沿整排町家拉齊。 */}
    {[3.02, 3.24, 3.46].map((y) => <mesh key={`rail-${y}`} position={[2.06, y, -7]}>
      <boxGeometry args={[0.07, 0.06, 49.9]} />
      <meshStandardMaterial color="#2c2119" roughness={0.9} />
    </mesh>)}
    {/* 黑瓦屋脊與屋簷收邊，線條全程水平。 */}
    <mesh position={[MACHIYA_ROW.ridgeX, 7.06, -7]}>
      <boxGeometry args={[0.3, 0.18, 50]} />
      <meshStandardMaterial color="#191d21" roughness={0.9} />
    </mesh>
    <mesh position={[1.98, 4.5, -7]}>
      <boxGeometry args={[0.1, 0.2, 50]} />
      <meshStandardMaterial color="#1c2024" roughness={0.9} />
    </mesh>
    {[2.8, 3.6, 4.4, 5.2, 6.2, 7.0, 7.8].map((x) => {
      const roofY = x <= MACHIYA_ROW.ridgeX
        ? MACHIYA_ROW.roofEaveY + ((x - 2) / (MACHIYA_ROW.ridgeX - 2)) * (MACHIYA_ROW.ridgeHeight - MACHIYA_ROW.roofEaveY)
        : MACHIYA_ROW.ridgeHeight - ((x - MACHIYA_ROW.ridgeX) / (MACHIYA_ROW.backX - MACHIYA_ROW.ridgeX)) * (MACHIYA_ROW.ridgeHeight - MACHIYA_ROW.roofEaveY);
      return <mesh key={`tile-line-${x}`} position={[x, roofY + 0.09, -7]}>
        <boxGeometry args={[0.045, 0.04, 50]} />
        <meshStandardMaterial color="#3a434b" roughness={0.88} />
      </mesh>;
    })}
    {/* 直式和紙燈箱招牌：以兩根橫向支架貼齊立面，不懸空、不斜插。 */}
    {TEA_STREET_WASHI_SIGN_Z.map((z) => <WashiSign key={`washi-sign-${z}`} z={z} />)}
    {/* 四間店面的木造橫式匾額、暖簾與拉門熱區。 */}
    <TeaStreetShopFronts english={english} onEnterShop={onEnterShop} />
  </group>;
}
