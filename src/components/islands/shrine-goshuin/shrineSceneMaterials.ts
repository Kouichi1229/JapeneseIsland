"use client";

import * as THREE from "three";
import type { ShrineGroundThemeId } from "@/features/culture/types";

/**
 * 八社參道共用材質與地面主題。
 *
 * 所有神社共用同一組低面數材質（flatShading），只有地面／植被顏色依 groundTheme 切換，
 * 讓 8 座場景不必各自建立材質，也不會在 render loop 內產生新物件。
 */
export const SHRINE_MATERIALS = {
  ground: new THREE.MeshStandardMaterial({ color: "#cdc4ad", roughness: 1, flatShading: true }),
  path: new THREE.MeshStandardMaterial({ color: "#e7e1d4", roughness: 1 }),
  gravel: new THREE.MeshStandardMaterial({ color: "#c6b89c", roughness: 1, flatShading: true }),
  moss: new THREE.MeshStandardMaterial({ color: "#8fa176", roughness: 1, flatShading: true }),
  vermilion: new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.72, flatShading: true }),
  vermilionDark: new THREE.MeshStandardMaterial({ color: "#8f2a20", roughness: 0.8, flatShading: true }),
  vermilionSoft: new THREE.MeshStandardMaterial({ color: "#d9583f", roughness: 0.75, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: "#8b5e3c", roughness: 0.9, flatShading: true }),
  lightWood: new THREE.MeshStandardMaterial({ color: "#c9a273", roughness: 0.88, flatShading: true }),
  darkWood: new THREE.MeshStandardMaterial({ color: "#5b3f2c", roughness: 0.9, flatShading: true }),
  unpaintedWood: new THREE.MeshStandardMaterial({ color: "#c2a273", roughness: 0.95, flatShading: true }),
  thatch: new THREE.MeshStandardMaterial({ color: "#8a7350", roughness: 1, flatShading: true }),
  roof: new THREE.MeshStandardMaterial({ color: "#4a5a52", roughness: 0.95, flatShading: true }),
  copperRoof: new THREE.MeshStandardMaterial({ color: "#6f9a86", roughness: 0.78, metalness: 0.15, flatShading: true }),
  greenRoof: new THREE.MeshStandardMaterial({ color: "#3f6b52", roughness: 0.9, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: "#f0e7d6", roughness: 0.95 }),
  trunk: new THREE.MeshStandardMaterial({ color: "#4e3a2b", roughness: 1, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: "#a9a79c", roughness: 1, flatShading: true }),
  whiteStone: new THREE.MeshStandardMaterial({ color: "#e6e2d6", roughness: 1, flatShading: true }),
  water: new THREE.MeshStandardMaterial({ color: "#8ec9d8", roughness: 0.22, metalness: 0.1 }),
  sea: new THREE.MeshStandardMaterial({ color: "#6fa9c4", roughness: 0.28, metalness: 0.18 }),
  seaShine: new THREE.MeshStandardMaterial({
    color: "#bfe6f2", roughness: 0.2, metalness: 0.2, transparent: true, opacity: 0.32, depthWrite: false,
  }),
  gold: new THREE.MeshStandardMaterial({ color: "#d4a94a", roughness: 0.35, metalness: 0.5 }),
  bronze: new THREE.MeshStandardMaterial({ color: "#6c7b5a", roughness: 0.6, metalness: 0.35, flatShading: true }),
  glow: new THREE.MeshStandardMaterial({ color: "#ffcf8a", emissive: "#ff9a3c", emissiveIntensity: 1.6, roughness: 0.55 }),
  rope: new THREE.MeshStandardMaterial({ color: "#d8c08a", roughness: 1, flatShading: true }),
  shide: new THREE.MeshStandardMaterial({ color: "#fbfaf3", roughness: 0.9, flatShading: true }),
  sakura: new THREE.MeshStandardMaterial({ color: "#f2a6bd", roughness: 0.95, flatShading: true }),
  sakuraDeep: new THREE.MeshStandardMaterial({ color: "#dd7d9c", roughness: 0.95, flatShading: true }),
  petal: new THREE.MeshStandardMaterial({ color: "#ffc4d6", roughness: 0.9, flatShading: true, side: THREE.DoubleSide }),
  white: new THREE.MeshStandardMaterial({ color: "#fbf9f2", roughness: 0.92, flatShading: true }),
  purple: new THREE.MeshStandardMaterial({ color: "#5a3f63", roughness: 0.9, flatShading: true }),
  ink: new THREE.MeshStandardMaterial({ color: "#3b332c", roughness: 0.9 }),
  smoke: new THREE.MeshStandardMaterial({ color: "#f4f1ea", transparent: true, opacity: 0.42, depthWrite: false }),
  reflection: new THREE.MeshStandardMaterial({
    color: "#b83a2e", transparent: true, opacity: 0.26, depthWrite: false, roughness: 0.6,
  }),
  foxStone: new THREE.MeshStandardMaterial({ color: "#b9b6ab", roughness: 1, flatShading: true }),
  bib: new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.85, flatShading: true }),
} as const;

export interface ShrineGroundPalette {
  ground: string;
  path: string;
  edge: string;
  treeDeep: string;
  treeMid: string;
  treeLight: string;
  /** 地面是否為水面（嚴島神社）。 */
  water?: boolean;
}

/** 八種地面主題的配色。 */
export const SHRINE_GROUND_PALETTES: Record<ShrineGroundThemeId, ShrineGroundPalette> = {
  "vermilion-gravel": {
    ground: "#8fa176", path: "#efe8da", edge: "#c6b89c",
    treeDeep: "#2f5a3d", treeMid: "#3f7349", treeLight: "#5c9160",
  },
  "moss-stone": {
    ground: "#7c9a6e", path: "#b9c0ad", edge: "#93a488",
    treeDeep: "#2b5539", treeMid: "#3d7048", treeLight: "#5d8f5f",
  },
  "edo-paving": {
    ground: "#b9ac97", path: "#dcd0bb", edge: "#a99883",
    treeDeep: "#3a5a3f", treeMid: "#4c734c", treeLight: "#6b9060",
  },
  "sakura-petal": {
    ground: "#cfd8b6", path: "#f2dfe5", edge: "#e2c3cd",
    treeDeep: "#3f6a45", treeMid: "#54804f", treeLight: "#76a05f",
  },
  "white-gravel": {
    ground: "#cfc6b3", path: "#f6f3ea", edge: "#ded7c7",
    treeDeep: "#35583d", treeMid: "#47704a", treeLight: "#678f5d",
  },
  "pine-sand": {
    ground: "#b6a98f", path: "#ded2b6", edge: "#c9b898",
    treeDeep: "#33543c", treeMid: "#456b48", treeLight: "#648b5c",
  },
  "tamagaki-white": {
    ground: "#c9c6b4", path: "#f7f5ee", edge: "#e3e0d3",
    treeDeep: "#25452f", treeMid: "#35603f", treeLight: "#4d7c51",
  },
  "sea-boardwalk": {
    ground: "#6fa9c4", path: "#c9a273", edge: "#a9835a",
    treeDeep: "#2f5a4a", treeMid: "#3f7358", treeLight: "#5d936a",
    water: true,
  },
};

/** 依主題建立（並快取）植被材質，避免每個 frame 產生新材質。 */
const vegetationCache = new Map<string, THREE.MeshStandardMaterial>();

function vegetationMaterial(color: string) {
  const cached = vegetationCache.get(color);
  if (cached) return cached;
  const material = new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true });
  vegetationCache.set(color, material);
  return material;
}

export function getVegetationMaterials(palette: ShrineGroundPalette) {
  return {
    deep: vegetationMaterial(palette.treeDeep),
    mid: vegetationMaterial(palette.treeMid),
    light: vegetationMaterial(palette.treeLight),
  };
}
