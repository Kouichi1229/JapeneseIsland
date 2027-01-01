"use client";

import * as THREE from "three";
import { TEMPLE_PALETTE as P } from "@/data/culture/templeIsland";
import { markSharedMaterials } from "@/utils/threeResources";

function flat(color: string, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true, ...extra });
}

/**
 * 古寺區共用材質（模組層級單例）。
 *
 * 全部標記為共用材質，參道場景卸載時不會被 `SceneResourceCleanup` 釋放，
 * 下次進入神社不必重新上傳；3D 元件一律讀這裡，不得各自 new 材質。
 */
export const TEMPLE_MATERIALS = {
  stonePath: flat(P.stonePath, 0.95),
  stonePathAlt: flat(P.stonePathAlt, 0.95),
  gravel: flat(P.gravel, 1),
  deck: flat(P.islandDeck, 1),
  rim: flat(P.islandRim, 1),
  cliff: flat(P.islandCliff, 1),
  bridgeDeck: flat(P.bridgeDeck, 0.95),
  vermilion: flat(P.vermilion, 0.72),
  vermilionDark: flat(P.vermilionDark, 0.8),
  tile: flat(P.tileRoof, 0.95),
  tileRidge: flat(P.tileRoofRidge, 0.95),
  bronzeBase: flat(P.bronzeBase, 0.6, { metalness: 0.35 }),
  bronze: flat(P.bronze, 0.55, { metalness: 0.4 }),
  bronzeShine: flat(P.bronzeShine, 0.42, { metalness: 0.5 }),
  darkWood: flat(P.darkWood, 0.9),
  beam: flat(P.roofBeam, 0.9),
  wood: flat(P.wood, 0.9),
  lightWood: flat(P.lightWood, 0.88),
  plaster: flat(P.plaster, 0.95),
  ink: flat(P.lanternInk, 0.9),
  hemp: flat(P.hemp, 1),
  banner: flat(P.bannerRed, 0.85),
  gold: flat(P.bannerGold, 0.35, { metalness: 0.5 }),
  moss: flat(P.moss, 1),
  sea: new THREE.MeshStandardMaterial({ color: P.sea, roughness: 0.3, metalness: 0.15 }),
  smoke: new THREE.MeshStandardMaterial({
    color: P.smoke, transparent: true, opacity: 0.32, depthWrite: false, roughness: 1,
  }),
  lanternPaper: new THREE.MeshStandardMaterial({
    color: P.lanternPaper, emissive: P.lanternGlow, emissiveIntensity: 0.55, roughness: 0.78,
  }),
  lanternGlow: new THREE.MeshBasicMaterial({ color: P.lanternGlow, transparent: true, opacity: 0.28, depthWrite: false }),
} as const;

markSharedMaterials(Object.values(TEMPLE_MATERIALS));

/** 古寺區植被材質（與神社參道共用同一組色票快取）。 */
export const TEMPLE_VEGETATION_PALETTE = {
  ground: P.moss,
  path: P.stonePath,
  edge: P.gravel,
  treeDeep: P.treeDeep,
  treeMid: P.treeMid,
  treeLight: P.treeLight,
} as const;
