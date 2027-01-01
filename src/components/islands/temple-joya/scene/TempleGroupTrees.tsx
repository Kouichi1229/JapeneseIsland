"use client";

/**
 * 三座古剎共用的低面數圓冠林木（京都楓樹林／奈良杉林／鎌倉庭園樹）。
 *
 * 樹幹底部深嵌島面（Y = 0），樹冠三層收分，從任何角度看都是圓潤的樹，
 * 不用錐體堆尖刺。座標一律由呼叫端從 `data/culture/templeGroups` 帶進來。
 * 材質是模組層級的單例並標記為共用材質，場景卸載時不會被釋放。
 */
import * as THREE from "three";
import { markSharedMaterials } from "@/utils/threeResources";
import type { TempleTreeSpot } from "@/data/culture/templeGroups";

export interface TempleFoliagePalette {
  trunk: string;
  crownDeep: string;
  crownMid: string;
  crownLight: string;
}

const MATERIAL_CACHE = new Map<string, THREE.MeshStandardMaterial>();

function flatMaterial(color: string): THREE.MeshStandardMaterial {
  const cached = MATERIAL_CACHE.get(color);
  if (cached) return cached;
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true });
  markSharedMaterials([material]);
  MATERIAL_CACHE.set(color, material);
  return material;
}

/** 三層樹冠：半徑、中心高度與縱向壓縮比例（全部相對樹幹底部）。 */
const CROWNS = [
  { radius: 1.02, y: 1.3, squash: 0.84, tone: "crownDeep" },
  { radius: 0.78, y: 1.92, squash: 0.8, tone: "crownMid" },
  { radius: 0.5, y: 2.42, squash: 0.76, tone: "crownLight" },
] as const;

function TempleTree({ spot, palette }: { spot: TempleTreeSpot; palette: TempleFoliagePalette }) {
  return <group position={[spot.x, 0, spot.z]} scale={[spot.scale, spot.scale, spot.scale]}>
    <mesh position={[0, 0.5, 0]} material={flatMaterial(palette.trunk)} castShadow>
      <cylinderGeometry args={[0.14, 0.2, 1, 6]} />
    </mesh>
    {CROWNS.map((crown) => <mesh
      key={crown.tone}
      position={[0, crown.y, 0]}
      scale={[1, crown.squash, 1]}
      material={flatMaterial(palette[crown.tone])}
      castShadow
    >
      <icosahedronGeometry args={[crown.radius, 1]} />
    </mesh>)}
  </group>;
}

/** 一片樹林：同一組落點配上同一組配色，呼叫端只傳資料。 */
export default function TempleTreeRow({
  trees,
  palette,
}: {
  trees: readonly TempleTreeSpot[];
  palette: TempleFoliagePalette;
}) {
  return <group name="temple-group-trees">
    {trees.map((spot) => <TempleTree key={`${spot.x}-${spot.z}`} spot={spot} palette={palette} />)}
  </group>;
}
