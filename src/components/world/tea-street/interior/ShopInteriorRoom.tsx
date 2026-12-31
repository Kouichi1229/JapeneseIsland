'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import InstancedBoxes, { type BoxInstance } from '../teaStreetInstancing';
import { SHOP_ROOM, type ShopInteriorSpec } from '../../../../features/world/engine/teaStreetShopInteriors';

/** 榻榻米、木地板與石板的鋪面：三種店面各自一套，尺寸跟著房間框走。 */
function ShopFloor({ spec }: { spec: ShopInteriorSpec }) {
  const { minX, maxX, minZ, maxZ } = spec;
  const width = maxX - minX;
  const depth = maxZ - minZ;
  const centerX = (minX + maxX) / 2;
  const base = useMemo(
    () => new THREE.MeshStandardMaterial({ color: spec.palette.floor, roughness: 0.94 }),
    [spec.palette.floor],
  );
  const alt = useMemo(
    () => new THREE.MeshStandardMaterial({ color: spec.palette.floorAlt, roughness: 0.94 }),
    [spec.palette.floorAlt],
  );
  useEffect(() => () => { base.dispose(); alt.dispose(); }, [base, alt]);

  const { even, odd } = useMemo(() => {
    const evenItems: BoxInstance[] = [];
    const oddItems: BoxInstance[] = [];
    if (spec.floor === 'tatami') {
      const columns = 5;
      const rows = 2;
      const matX = width / columns;
      const matZ = depth / rows;
      for (let column = 0; column < columns; column += 1) {
        for (let row = 0; row < rows; row += 1) {
          const item = {
            position: [minX + matX * (column + 0.5), 0.02, minZ + matZ * (row + 0.5)] as [number, number, number],
            scale: [matX - 0.04, 0.04, matZ - 0.04] as [number, number, number],
          };
          if ((column + row) % 2 === 0) evenItems.push(item); else oddItems.push(item);
        }
      }
      return { even: evenItems, odd: oddItems };
    }
    if (spec.floor === 'wood') {
      const planks = 13;
      const plankZ = depth / planks;
      for (let index = 0; index < planks; index += 1) {
        const item = {
          position: [centerX, 0.03, minZ + plankZ * (index + 0.5)] as [number, number, number],
          scale: [width - 0.02, 0.05, plankZ - 0.02] as [number, number, number],
        };
        (index % 2 === 0 ? evenItems : oddItems).push(item);
      }
      return { even: evenItems, odd: oddItems };
    }
    const columns = Math.max(1, Math.round(width / 0.55));
    const rows = Math.max(1, Math.round(depth / 0.55));
    const tileX = width / columns;
    const tileZ = depth / rows;
    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        const item = {
          position: [minX + tileX * (column + 0.5), 0.025, minZ + tileZ * (row + 0.5)] as [number, number, number],
          scale: [tileX - 0.03, 0.04, tileZ - 0.03] as [number, number, number],
        };
        if ((column + row) % 2 === 0) evenItems.push(item); else oddItems.push(item);
      }
    }
    return { even: evenItems, odd: oddItems };
  }, [centerX, depth, minX, minZ, spec.floor, width]);

  return <group>
    {/* 底板封住鋪面縫隙，石縫不會透出底下的亮光。 */}
    <mesh position={[centerX, -0.06, (minZ + maxZ) / 2]} receiveShadow>
      <boxGeometry args={[width, 0.12, depth]} />
      <meshStandardMaterial color="#3a3128" roughness={0.98} />
    </mesh>
    <InstancedBoxes items={even} material={base} castShadow={false} receiveShadow />
    <InstancedBoxes items={odd} material={alt} castShadow={false} receiveShadow />
  </group>;
}

/** 牆面、天花板與柱樑：三面實牆＋門口側留出開口，室內看不到街景。 */
function ShopWalls({ spec }: { spec: ShopInteriorSpec }) {
  const { minX, maxX, minZ, maxZ, ceilingY, doorZ, doorWidth, doorHeight, palette } = spec;
  const thickness = SHOP_ROOM.wallThickness;
  const width = maxX - minX;
  const depth = maxZ - minZ;
  const centerX = (minX + maxX) / 2;
  const centerZ = (minZ + maxZ) / 2;
  const doorLeft = doorZ - doorWidth / 2;
  const doorRight = doorZ + doorWidth / 2;
  const wainscotY = 0.92;
  return <group>
    {/* 背牆與兩側牆：厚度往外長，內側面剛好貼齊房間框。 */}
    <mesh position={[maxX + thickness / 2, ceilingY / 2, centerZ]} castShadow receiveShadow>
      <boxGeometry args={[thickness, ceilingY, depth + thickness * 2]} />
      <meshStandardMaterial color={palette.wall} roughness={0.95} />
    </mesh>
    <mesh position={[centerX, ceilingY / 2, minZ - thickness / 2]} castShadow receiveShadow>
      <boxGeometry args={[width + thickness * 2, ceilingY, thickness]} />
      <meshStandardMaterial color={palette.wall} roughness={0.95} />
    </mesh>
    <mesh position={[centerX, ceilingY / 2, maxZ + thickness / 2]} castShadow receiveShadow>
      <boxGeometry args={[width + thickness * 2, ceilingY, thickness]} />
      <meshStandardMaterial color={palette.wall} roughness={0.95} />
    </mesh>
    {/* 門口側：門左右兩片牆＋門楣，門洞 1.6m 寬、2.16m 高。 */}
    <mesh position={[minX - thickness / 2, ceilingY / 2, (minZ - thickness + doorLeft) / 2]} castShadow receiveShadow>
      <boxGeometry args={[thickness, ceilingY, doorLeft - (minZ - thickness)]} />
      <meshStandardMaterial color={palette.wall} roughness={0.95} />
    </mesh>
    <mesh position={[minX - thickness / 2, ceilingY / 2, (doorRight + maxZ + thickness) / 2]} castShadow receiveShadow>
      <boxGeometry args={[thickness, ceilingY, maxZ + thickness - doorRight]} />
      <meshStandardMaterial color={palette.wall} roughness={0.95} />
    </mesh>
    <mesh position={[minX - thickness / 2, (doorHeight + ceilingY) / 2, doorZ]} castShadow>
      <boxGeometry args={[thickness, ceilingY - doorHeight, doorWidth]} />
      <meshStandardMaterial color={palette.wall} roughness={0.95} />
    </mesh>
    {/* 天花板與天花樑：樑條沿 X 方向等距排開。 */}
    <mesh position={[centerX, ceilingY + 0.05, centerZ]} receiveShadow>
      <boxGeometry args={[width + thickness * 2, 0.1, depth + thickness * 2]} />
      <meshStandardMaterial color={palette.ceiling} roughness={0.96} />
    </mesh>
    {[-1.4, -0.45, 0.5, 1.45].map((offset) => <mesh key={`ceiling-beam-${offset}`} position={[centerX, ceilingY - 0.09, centerZ + offset]}>
      <boxGeometry args={[width, 0.16, 0.14]} />
      <meshStandardMaterial color={palette.beam} roughness={0.9} />
    </mesh>)}
    {/* 腰牆：下緣木作板一路貼齊三面牆。 */}
    <mesh position={[maxX - 0.02, wainscotY / 2, centerZ]}>
      <boxGeometry args={[0.04, wainscotY, depth]} />
      <meshStandardMaterial color={palette.wainscot} roughness={0.9} />
    </mesh>
    <mesh position={[centerX, wainscotY / 2, minZ + 0.02]}>
      <boxGeometry args={[width, wainscotY, 0.04]} />
      <meshStandardMaterial color={palette.wainscot} roughness={0.9} />
    </mesh>
    <mesh position={[centerX, wainscotY / 2, maxZ - 0.02]}>
      <boxGeometry args={[width, wainscotY, 0.04]} />
      <meshStandardMaterial color={palette.wainscot} roughness={0.9} />
    </mesh>
    {/* 門口框與暖簾：進店動畫結束時暖簾已經落下，玩家看得到店內。 */}
    <mesh position={[minX - 0.03, doorHeight / 2, doorLeft - 0.06]}>
      <boxGeometry args={[0.12, doorHeight, 0.12]} />
      <meshStandardMaterial color={palette.beam} roughness={0.9} />
    </mesh>
    <mesh position={[minX - 0.03, doorHeight / 2, doorRight + 0.06]}>
      <boxGeometry args={[0.12, doorHeight, 0.12]} />
      <meshStandardMaterial color={palette.beam} roughness={0.9} />
    </mesh>
    <mesh position={[minX - 0.03, doorHeight + 0.06, doorZ]}>
      <boxGeometry args={[0.12, 0.12, doorWidth + 0.24]} />
      <meshStandardMaterial color={palette.beam} roughness={0.9} />
    </mesh>
    {[-0.5, 0, 0.5].map((offset) => <mesh key={`noren-${offset}`} position={[minX - 0.05, doorHeight - 0.42, doorZ + offset * doorWidth * 0.62]}>
      <boxGeometry args={[0.02, 0.72, doorWidth / 3.3]} />
      <meshStandardMaterial color={palette.accent} roughness={0.92} />
    </mesh>)}
  </group>;
}

/** 牆面裝飾：背牆木招牌、側牆掛軸與直向壁柱，室內不會只剩一片白牆。 */
function ShopWallDecor({ spec }: { spec: ShopInteriorSpec }) {
  const { maxX, minZ, maxZ, ceilingY, palette } = spec;
  const battens: number[] = [];
  for (let z = minZ + 0.6; z < maxZ - 0.4; z += 1.1) battens.push(z);
  return <group>
    <group position={[maxX - 0.06, 2.42, spec.npc.z - 1.45]}>
      <mesh castShadow>
        <boxGeometry args={[0.08, 0.52, 1.72]} />
        <meshStandardMaterial color={palette.wainscot} roughness={0.9} />
      </mesh>
      <mesh position={[-0.045, 0, 0]}>
        <boxGeometry args={[0.02, 0.4, 1.56]} />
        <meshStandardMaterial color="#241a12" roughness={0.92} />
      </mesh>
      {[-0.12, 0, 0.12].map((offset, index) => <mesh key={`sign-line-${offset}`} position={[-0.055, offset, index === 1 ? 0.12 : -0.3]}>
        <boxGeometry args={[0.01, 0.07, index === 1 ? 0.5 : 0.78]} />
        <meshStandardMaterial color="#f6ecd6" emissive="#ffd79a" emissiveIntensity={0.22} roughness={0.9} />
      </mesh>)}
    </group>
    <group position={[3.95, 1.86, minZ + 0.07]}>
      <mesh>
        <boxGeometry args={[0.62, 1.06, 0.02]} />
        <meshStandardMaterial color="#f4ecd8" roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.72, 0.05, 0.05]} />
        <meshStandardMaterial color="#2a2019" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.34, 0.62, 0.01]} />
        <meshStandardMaterial color={palette.accent} roughness={0.9} />
      </mesh>
    </group>
    {battens.map((z) => <mesh key={`post-${z}`} position={[maxX - 0.05, (0.92 + ceilingY) / 2, z]}>
      <boxGeometry args={[0.06, ceilingY - 0.92, 0.08]} />
      <meshStandardMaterial color={palette.wainscot} roughness={0.9} />
    </mesh>)}
  </group>;
}

/** 吊燈籠：繩子、紙罩與一顆暖色點光源，店內因此不是黑盒子。 */
function ShopLamps({ spec }: { spec: ShopInteriorSpec }) {
  const [first] = spec.lamps;
  return <group>
    {spec.lamps.map((lamp, index) => <group key={`lamp-${index}`} position={[lamp.x, 0, lamp.z]}>
      <mesh position={[0, spec.ceilingY - lamp.drop / 2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, lamp.drop, 5]} />
        <meshStandardMaterial color="#2a2019" roughness={0.9} />
      </mesh>
      <mesh position={[0, spec.ceilingY - lamp.drop - 0.14, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.34, 12]} />
        <meshStandardMaterial color="#fff3d2" emissive={lamp.color} emissiveIntensity={1.35} roughness={0.85} />
      </mesh>
      <mesh position={[0, spec.ceilingY - lamp.drop - 0.33, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 0.06, 10]} />
        <meshStandardMaterial color="#3a2a1d" roughness={0.9} />
      </mesh>
    </group>)}
    {first && <pointLight
      position={[first.x, spec.ceilingY - first.drop - 0.22, first.z]}
      intensity={7}
      distance={7}
      decay={2}
      color={first.color}
    />}
    <ambientLight intensity={0.62} />
  </group>;
}

/** 一間店面的室內殼：鋪面、牆、天花、吊燈與暖簾。 */
export default function ShopInteriorRoom({ spec }: { spec: ShopInteriorSpec }) {
  return <group>
    <ShopFloor spec={spec} />
    <ShopWalls spec={spec} />
    <ShopWallDecor spec={spec} />
    <ShopLamps spec={spec} />
  </group>;
}
