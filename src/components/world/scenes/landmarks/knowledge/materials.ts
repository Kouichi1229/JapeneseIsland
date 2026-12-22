import * as THREE from 'three';

/**
 * 知識之島共用材質：樓門、主殿、太鼓橋與花架只建立一次，
 * 由 WORLD_SHARED_MATERIALS 保留，切換場景時不會被 dispose。
 */
export const KNOWLEDGE_MATERIALS = {
  vermilion: new THREE.MeshStandardMaterial({ color: '#b83f32', roughness: 0.82, flatShading: true }),
  vermilionLight: new THREE.MeshStandardMaterial({ color: '#c9523f', roughness: 0.8, flatShading: true }),
  vermilionDark: new THREE.MeshStandardMaterial({ color: '#8c3327', roughness: 0.84, flatShading: true }),
  gold: new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.4, metalness: 0.45, flatShading: true }),
  goldDark: new THREE.MeshStandardMaterial({ color: '#a8832f', roughness: 0.5, metalness: 0.35, flatShading: true }),
  tile: new THREE.MeshStandardMaterial({ color: '#3f4852', roughness: 0.9, flatShading: true }),
  tileDark: new THREE.MeshStandardMaterial({ color: '#2b323a', roughness: 0.9, flatShading: true }),
  copper: new THREE.MeshStandardMaterial({ color: '#6f9b8a', roughness: 0.72, metalness: 0.18, flatShading: true }),
  copperDark: new THREE.MeshStandardMaterial({ color: '#557a6d', roughness: 0.78, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: '#f0e8d6', roughness: 0.94, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: '#6a472f', roughness: 0.92, flatShading: true }),
  woodDark: new THREE.MeshStandardMaterial({ color: '#3d2a21', roughness: 0.94, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: '#b3ac9b', roughness: 0.98, flatShading: true }),
  stoneLight: new THREE.MeshStandardMaterial({ color: '#cdc6b6', roughness: 0.96, flatShading: true }),
  stoneDark: new THREE.MeshStandardMaterial({ color: '#8a8578', roughness: 0.98, flatShading: true }),
  bronze: new THREE.MeshStandardMaterial({ color: '#7b6a4f', roughness: 0.62, metalness: 0.3, flatShading: true }),
  straw: new THREE.MeshStandardMaterial({ color: '#d8c08a', roughness: 1, flatShading: true }),
  paper: new THREE.MeshStandardMaterial({ color: '#fdfaf2', roughness: 0.9, flatShading: true }),
  water: new THREE.MeshStandardMaterial({ color: '#6fb9cf', roughness: 0.2, metalness: 0.2, transparent: true, opacity: 0.82 }),
  wisteria: new THREE.MeshStandardMaterial({ color: '#9a7bc8', roughness: 0.88, flatShading: true }),
  wisteriaLight: new THREE.MeshStandardMaterial({ color: '#c3aae4', roughness: 0.88, flatShading: true }),
  wisteriaDeep: new THREE.MeshStandardMaterial({ color: '#7d5ba6', roughness: 0.88, flatShading: true }),
  leaf: new THREE.MeshStandardMaterial({ color: '#5f8a4e', roughness: 0.94, flatShading: true }),
  leafLight: new THREE.MeshStandardMaterial({ color: '#7aa65f', roughness: 0.94, flatShading: true }),
  plumRed: new THREE.MeshStandardMaterial({ color: '#d96b7e', roughness: 0.9, flatShading: true }),
  plumWhite: new THREE.MeshStandardMaterial({ color: '#f7f1ea', roughness: 0.9, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: '#5b4033', roughness: 0.96, flatShading: true }),
  ink: new THREE.MeshStandardMaterial({ color: '#4a3a2c', roughness: 0.9 }),
} as const;
