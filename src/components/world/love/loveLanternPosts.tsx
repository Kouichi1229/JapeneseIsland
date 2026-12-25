'use client';

import { Lantern } from './lovePropsCore';
import { loveStandardMaterial } from './loveInstancing';

/** 木製燈柱頂端高度：燈串兩端一律綁在這裡，不會再憑空漂浮在半空中。 */
export const LOVE_LANTERN_POST_TOP = 3.2;

const POST_WOOD = '#7b4f35';
const POST_WOOD_LIGHT = '#a9744f';

/**
 * 對稱木製燈柱：廣場與運河燈串的實體支撐物。
 * 燈串端點必須等於 `position` 的 (x, z) 與 `LOVE_LANTERN_POST_TOP`（或傳入的 height）。
 */
export function WoodenLanternPost({ position, night = false, height = LOVE_LANTERN_POST_TOP, lantern = true }: {
  position: [number, number, number];
  night?: boolean;
  height?: number;
  lantern?: boolean;
}) {
  const stone = loveStandardMaterial(night ? '#4f4b58' : '#cfc3ae', { roughness: 0.95 });
  const wood = loveStandardMaterial(POST_WOOD, { roughness: 0.92 });
  const arm = loveStandardMaterial(POST_WOOD_LIGHT, { roughness: 0.9 });
  return <group position={position}>
    <mesh position={[0, 0.09, 0]} material={stone} dispose={null} castShadow receiveShadow>
      <cylinderGeometry args={[0.26, 0.32, 0.18, 10]} />
    </mesh>
    <mesh position={[0, height / 2, 0]} material={wood} dispose={null} castShadow>
      <cylinderGeometry args={[0.075, 0.1, height, 8]} />
    </mesh>
    <mesh position={[0, height - 0.14, 0]} material={arm} dispose={null} castShadow>
      <boxGeometry args={[0.66, 0.08, 0.08]} />
    </mesh>
    <mesh position={[0, height + 0.04, 0]} material={arm} dispose={null}>
      <sphereGeometry args={[0.1, 10, 8]} />
    </mesh>
    {lantern && <>
      <mesh position={[0.31, height - 0.24, 0]} material={wood} dispose={null}>
        <cylinderGeometry args={[0.014, 0.014, 0.22, 4]} />
      </mesh>
      <Lantern position={[0.31, height - 0.64, 0]} night={night} color="#e0655c" scale={0.56} />
    </>}
  </group>;
}
