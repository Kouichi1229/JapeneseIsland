'use client';

import * as THREE from 'three';
import { markSharedMaterials } from '../../../utils/threeResources';

function standard(color: string, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.92, ...extra });
}

/** 白川鄉雪夜共用材質：模組層級單例，四張分區地圖共用同一批 GPU 資源。 */
export const SHIRAKAWA_MATS = {
  nightSky: standard('#0D1B2A', { roughness: 1 }),
  snow: standard('#F2F6FA', { roughness: 0.96 }),
  snowShade: standard('#C5D5E6', { roughness: 1 }),
  snowLight: standard('#ffffff', { roughness: 0.9 }),
  wood: standard('#6b4a2f', { roughness: 0.9 }),
  woodDark: standard('#3f2b1c', { roughness: 0.92 }),
  woodLight: standard('#9a7048', { roughness: 0.88 }),
  thatch: standard('#5a4630', { roughness: 1 }),
  thatchLight: standard('#77603f', { roughness: 1 }),
  plaster: standard('#e6ddc8', { roughness: 0.95 }),
  paper: standard('#f6efdd', { roughness: 0.85, emissive: '#ffd9a0', emissiveIntensity: 0.25 }),
  windowGlow: standard('#FFB84D', { emissive: '#FFB84D', emissiveIntensity: 1.15, roughness: 0.4 }),
  lampGlow: standard('#ffe0a3', { emissive: '#FFB84D', emissiveIntensity: 1.4, roughness: 0.35 }),
  ember: standard('#ff7a33', { emissive: '#ff5a1f', emissiveIntensity: 1.3, roughness: 0.6 }),
  ash: standard('#5a5550', { roughness: 1 }),
  stone: standard('#b9c2cc', { roughness: 0.98 }),
  stoneDark: standard('#8b97a3', { roughness: 0.98 }),
  metal: standard('#5b6670', { metalness: 0.4, roughness: 0.5 }),
  steel: standard('#8d99a5', { metalness: 0.5, roughness: 0.4 }),
  busBody: standard('#f4f1e6', { roughness: 0.7 }),
  busStripe: standard('#2f6f4f', { roughness: 0.6 }),
  busWindow: standard('#12283a', { emissive: '#3a6a8a', emissiveIntensity: 0.35, roughness: 0.2 }),
  wheel: standard('#20262c', { roughness: 0.85 }),
  cedar: standard('#2f4a37', { roughness: 0.95, flatShading: true }),
  cedarDark: standard('#22382a', { roughness: 0.95, flatShading: true }),
  cedarSnow: standard('#e8f1f8', { roughness: 1, flatShading: true }),
  trunk: standard('#4a3424', { roughness: 1 }),
  river: standard('#122a3d', { roughness: 0.18, metalness: 0.35, emissive: '#0d1c2b', emissiveIntensity: 0.4 }),
  riverShine: standard('#FFB84D', { emissive: '#FFB84D', emissiveIntensity: 0.6, transparent: true, opacity: 0.55 }),
  tatami: standard('#b7b56a', { roughness: 0.98 }),
  tatamiTrim: standard('#4a4326', { roughness: 0.95 }),
  plasterWall: standard('#d9cbb2', { roughness: 0.98 }),
  beam: standard('#4a3322', { roughness: 0.95 }),
  rope: standard('#c8b58a', { roughness: 1 }),
  plaque: standard('#d8c39a', { roughness: 0.9 }),
  red: standard('#b6402c', { roughness: 0.7 }),
} as const;

markSharedMaterials(Object.values(SHIRAKAWA_MATS));
