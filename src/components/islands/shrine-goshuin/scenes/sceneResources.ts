import * as THREE from "three";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";

export const RING_MATERIALS = {
  idle: new THREE.MeshBasicMaterial({ color: "#ffe2b0", transparent: true, opacity: 0.34, side: THREE.DoubleSide }),
  current: new THREE.MeshBasicMaterial({ color: "#ffcf6a", transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
  done: new THREE.MeshBasicMaterial({ color: "#7ddc9b", transparent: true, opacity: 0.6, side: THREE.DoubleSide }),
  near: new THREE.MeshBasicMaterial({ color: "#fff3c9", transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
  glow: new THREE.MeshBasicMaterial({ color: "#ffcf6a", transparent: true, opacity: 0.16, side: THREE.DoubleSide }),
} as const;

export const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

/** 模組層級共用材質：參道場景卸載時保留，避免下次進入神社重新上傳。 */
export const SHRINE_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  ...Object.values(M),
  ...Object.values(RING_MATERIALS),
  HIT_MATERIAL,
]);
