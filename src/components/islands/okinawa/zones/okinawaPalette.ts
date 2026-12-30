'use client';

import * as THREE from 'three';
import { markSharedMaterials } from '../../../../utils/threeResources';

/** 五大觀光區共用材質：低面數幾何＋模組層級單例，手機端不重複上傳 GPU 資源。 */
function standard(color: string, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
}

export const OKINAWA_MATS = {
  grass: standard('#a9c47f', { roughness: 1 }),
  grassLight: standard('#bcd58e', { roughness: 1 }),
  sand: standard('#f4e8c1', { roughness: 1 }),
  sandLight: standard('#fdfaf1', { roughness: 0.95 }),
  sea: standard('#8ed8ea', { transparent: true, opacity: 0.86, roughness: 0.28, metalness: 0.05 }),
  seaDeep: standard('#5fb6d4', { roughness: 0.35 }),
  sky: standard('#c7ecf6', { roughness: 1 }),
  foam: standard('#ffffff', { transparent: true, opacity: 0.72, depthWrite: false }),
  stone: standard('#c9c2b4', { roughness: 0.98 }),
  stoneDark: standard('#a79d8d', { roughness: 0.98 }),
  stoneLight: standard('#e6ddc8', { roughness: 0.98 }),
  limestone: standard('#d6cbb4', { roughness: 1, flatShading: true }),
  plaster: standard('#f7f1e3', { roughness: 0.9 }),
  white: standard('#fbfdff', { roughness: 0.7 }),
  wood: standard('#8a6240', { roughness: 0.92 }),
  woodDark: standard('#5a3a24', { roughness: 0.92 }),
  woodLight: standard('#c9a06a', { roughness: 0.9 }),
  roof: standard('#a83a2a', { roughness: 0.8 }),
  roofDark: standard('#8c2f22', { roughness: 0.8 }),
  red: standard('#d93829', { roughness: 0.55 }),
  glass: standard('#bfe6ff', { emissive: '#7cc6fe', emissiveIntensity: 0.25, roughness: 0.2 }),
  railGlass: standard('#dff3fb', { transparent: true, opacity: 0.26, roughness: 0.12, metalness: 0.08, depthWrite: false }),
  metal: standard('#6e737b', { metalness: 0.35, roughness: 0.5 }),
  dark: standard('#263238', { roughness: 0.25 }),
  leaf: standard('#4f8a44', { roughness: 0.9, flatShading: true }),
  leafLight: standard('#65a052', { roughness: 0.9, flatShading: true }),
  clothRed: standard('#d9532f', { roughness: 0.9 }),
  clothBlue: standard('#2b5b84', { roughness: 0.9 }),
  clothYellow: standard('#f0c75e', { roughness: 0.9 }),
  coral: standard('#d9cbb2', { roughness: 0.98 }),
  coralDark: standard('#bfae92', { roughness: 0.95 }),
  glow: standard('#ffd27a', { emissive: '#ffb44d', emissiveIntensity: 0.85, roughness: 0.4 }),
  asphalt: standard('#4a4b50', { roughness: 0.98 }),
  asphaltLight: standard('#5b5c62', { roughness: 0.98 }),
  roadLine: standard('#f0c75e', { roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1 }),
  crosswalk: standard('#f5f3ea', { roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 }),
  railBeam: standard('#E5E2DC', { roughness: 0.72 }),
  railAccent: standard('#C93B2B', { roughness: 0.6 }),
  railTrack: standard('#3A3D40', { metalness: 0.3, roughness: 0.42 }),
  beniimo: standard('#8e3f7a', { roughness: 0.85 }),
  gold: standard('#d8b24a', { metalness: 0.35, roughness: 0.4 }),
  aegean: standard('#1f6fb2', { roughness: 0.6 }),
  aegeanDeep: standard('#155a93', { roughness: 0.6 }),
  skyBlue: standard('#5bb4de', { roughness: 0.75 }),
  vermilion: standard('#c8321f', { roughness: 0.6 }),
  castleWall: standard('#cfc4a8', { roughness: 1, flatShading: true }),
  tatami: standard('#b7b56a', { roughness: 0.98 }),
  tatamiTrim: standard('#5f5a2e', { roughness: 0.95 }),
  shojiPaper: standard('#f4efe1', { roughness: 0.85, emissive: '#fff7df', emissiveIntensity: 0.08 }),
} as const;

markSharedMaterials(Object.values(OKINAWA_MATS));
