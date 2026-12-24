import * as THREE from 'three';

/** 定情信物程序化模型的共用契約：root 掛上場景，update 只改 transform 與 emissive。 */
export type KeepsakeBuild = {
  root: THREE.Group;
  update: (time: number, moving: boolean) => void;
};

type KeepsakeMaterialOptions = {
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
};

/** 每件信物專屬的 MeshStandardMaterial；由 KeepsakeAttachment 卸載時逐一 dispose。 */
export function keepsakeMaterial(color: string, options: KeepsakeMaterialOptions = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.62,
    metalness: options.metalness ?? 0.05,
    emissive: options.emissive ?? '#000000',
    emissiveIntensity: options.emissiveIntensity ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

/** 遞迴釋放動態建立的幾何與材質；模組層級共享材質不會傳進這裡。 */
export function disposeKeepsakeObject(object: THREE.Object3D): void {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => material.dispose());
  });
}
