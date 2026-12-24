'use client';

import * as THREE from 'three';
import { markSharedMaterials } from '../../../utils/threeResources';
import { KNOWLEDGE_MATERIALS } from './landmarks/knowledge/materials';

/* ------------------------------------------------------------------ *
 * 京都島（五十音初心島）：東北千本鳥居、西北八坂塔、西南町家老街
 * 所有座標來自 islandLayout 的 KANA_* 常數，與碰撞箱、打卡點共用同一份資料。
 * ------------------------------------------------------------------ */

/** 京都島共用材質：鳥居、町家、五重塔與石燈籠不重複建立 GPU 材質。 */
export const KANA_MATERIALS = {
  vermilion: new THREE.MeshStandardMaterial({ color: '#b83f32', roughness: 0.82, flatShading: true }),
  vermilionDark: new THREE.MeshStandardMaterial({ color: '#8c3327', roughness: 0.84, flatShading: true }),
  path: new THREE.MeshStandardMaterial({ color: '#c3b9a5', roughness: 0.98, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: '#b3ac9b', roughness: 0.98, flatShading: true }),
  stoneDark: new THREE.MeshStandardMaterial({ color: '#8a8578', roughness: 0.98, flatShading: true }),
  stoneLight: new THREE.MeshStandardMaterial({ color: '#cdc6b6', roughness: 0.96, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: '#f0e8d6', roughness: 0.94, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: '#6a472f', roughness: 0.92, flatShading: true }),
  woodDark: new THREE.MeshStandardMaterial({ color: '#3d2a21', roughness: 0.94, flatShading: true }),
  tile: new THREE.MeshStandardMaterial({ color: '#3f4852', roughness: 0.9, flatShading: true }),
  tileDark: new THREE.MeshStandardMaterial({ color: '#2b323a', roughness: 0.9, flatShading: true }),
  gold: new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.45, metalness: 0.4, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: '#5b4033', roughness: 0.96, flatShading: true }),
  blossom: new THREE.MeshStandardMaterial({ color: '#f6b8c8', roughness: 0.9, flatShading: true }),
  blossomLight: new THREE.MeshStandardMaterial({ color: '#ffd6e2', roughness: 0.9, flatShading: true }),
  fox: new THREE.MeshStandardMaterial({ color: '#efe9dd', roughness: 0.94, flatShading: true }),
  foxBib: new THREE.MeshStandardMaterial({ color: '#c8453a', roughness: 0.9, flatShading: true }),
} as const;

export const KANA_NOREN: Record<string, THREE.MeshStandardMaterial> = {
  cream: new THREE.MeshStandardMaterial({ color: '#e7dcc4', roughness: 0.94, flatShading: true }),
  indigo: new THREE.MeshStandardMaterial({ color: '#2e4a6a', roughness: 0.92, flatShading: true }),
  red: new THREE.MeshStandardMaterial({ color: '#b3453a', roughness: 0.92, flatShading: true }),
};

/** 跨場景共用的模組層級材質：切換場景時保留，避免重新編譯 shader 造成頓挫。 */
export const WORLD_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  ...Object.values(KANA_MATERIALS),
  ...Object.values(KANA_NOREN),
  ...Object.values(KNOWLEDGE_MATERIALS),
]);

markSharedMaterials(WORLD_SHARED_MATERIALS);
