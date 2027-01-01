"use client";

/**
 * 寺廟僧侶 NPC：復用玩家同款動森 Q 版三頭身骨架（`ChibiNpcBody`）與 `ChibiHead`。
 *
 * 頭頸紅線：頭部群組直接掛在身體群組內、原點落在頸部樞紐，
 * 合掌行禮時只旋轉身體與頸部樞紐，頭的 `position` 永遠不動，
 * 因此頭與頸絕不會分離。造型為灰色僧衣＋光頭（頭殼膚色當髮色）＋斗笠。
 */
import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { TEMPLE_MONK } from "@/data/culture/templeIsland";
import ChibiNpcBody from "@/components/world/character/ChibiNpcBody";
import ChibiNpcHead from "@/components/world/character/ChibiNpcHead";

/** 斗笠：掛在頭殼座標內，跟著頭一起轉。 */
function KasaHat() {
  const kasa = TEMPLE_MONK.kasa;
  return <group position={[0, kasa.y, 0]}>
    <mesh>
      <coneGeometry args={[kasa.radius, kasa.height, 14, 1, true]} />
      <meshStandardMaterial color={kasa.color} roughness={0.95} flatShading side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, -kasa.height / 2 + 0.02, 0]}>
      <cylinderGeometry args={[kasa.radius * 0.99, kasa.radius * 0.99, 0.03, 14]} />
      <meshStandardMaterial color={kasa.band} roughness={0.9} flatShading />
    </mesh>
  </group>;
}

export default function TempleMonk({ x, z, facing }: { x: number; z: number; facing: number }) {
  const bodyRef = useRef<THREE.Group | null>(null);
  const headRef = useRef<THREE.Group | null>(null);
  const torsoRef = useRef<THREE.Group | null>(null);

  useFrame(({ clock }) => {
    // 每 6.5 秒一次合掌行禮：前 1.6 秒緩起緩落，其餘時間維持站姿。
    const phase = clock.elapsedTime % TEMPLE_MONK.bowPeriodSeconds;
    const bow = phase < 1.6 ? Math.sin((phase / 1.6) * Math.PI) * 0.14 : 0;
    if (bodyRef.current) bodyRef.current.rotation.x = bow;
    if (headRef.current) headRef.current.rotation.x = bow * 0.5;
    if (torsoRef.current) torsoRef.current.scale.y = 1 + Math.sin(clock.elapsedTime * 1.6) * 0.012;
  });

  return <group position={[x, 0, z]} rotation={[0, facing, 0]} name="temple-monk">
    <group ref={bodyRef} name="temple-monk-body">
      <group ref={torsoRef} name="temple-monk-torso">
        <ChibiNpcBody wardrobe={TEMPLE_MONK.look} />
      </group>
      <ChibiNpcHead
        headRef={headRef}
        hairColor={TEMPLE_MONK.baldColor}
        skin={TEMPLE_MONK.look.skin}
        face={TEMPLE_MONK.face}
        blush={false}
        headwear={<KasaHat />}
      />
    </group>
  </group>;
}
