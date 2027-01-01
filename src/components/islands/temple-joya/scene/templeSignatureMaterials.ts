"use client";

import * as THREE from "three";
import { TEMPLE_HYDRANGEA_COLORS } from "@/data/culture/templeSignature";
import { markSharedMaterials } from "@/utils/threeResources";

function flat(color: string, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true, ...extra });
}

/**
 * 四大古剎專屬地標的共用材質（模組層級單例）。
 *
 * 與 `templeMaterials` 一樣標記為共用材質，場景卸載時不會被釋放。
 */
export const TEMPLE_SIGNATURE_MATERIALS = {
  bronze: flat("#6f7a63", 0.52, { metalness: 0.45 }),
  bronzeDark: flat("#55604c", 0.6, { metalness: 0.35 }),
  bronzeBase: flat("#4a5347", 0.7, { metalness: 0.25 }),
  stone: flat("#9aa0a4", 0.95),
  stoneDark: flat("#7d8388", 1),
  water: new THREE.MeshStandardMaterial({ color: "#7fb6cf", roughness: 0.22, metalness: 0.12 }),
  leaf: flat("#5c8a52", 0.92),
  wood: flat("#8a6a44", 0.88),
  woodDark: flat("#5f462c", 0.9),
  halo: new THREE.MeshStandardMaterial({
    color: "#e8c56a", roughness: 0.4, metalness: 0.55, emissive: "#8a5a12", emissiveIntensity: 0.28,
  }),
  blooms: TEMPLE_HYDRANGEA_COLORS.map((color) => flat(color, 0.82)),
} as const;

markSharedMaterials(
  Object.values(TEMPLE_SIGNATURE_MATERIALS).flatMap((entry) => (
    Array.isArray(entry) ? [...entry] : [entry]
  )),
);
