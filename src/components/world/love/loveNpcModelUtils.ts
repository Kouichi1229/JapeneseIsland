import * as THREE from 'three';
import { isSharedMaterial } from '../../../utils/threeResources';

export function fitGlbToGround(root: THREE.Group) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const scale = size.y > 0.001 ? 1.85 / size.y : 1;
  root.scale.setScalar(scale);
  root.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(root);
  const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
  root.position.set(-scaledCenter.x, -scaledBox.min.y - 0.015, -scaledCenter.z);
}

export function optimizeNpcMaterials(
  root: THREE.Object3D,
  night: boolean,
  npcId: string,
  { castShadow = true }: { castShadow?: boolean } = {},
) {
  const boostWarm = npcId !== 'shion';
  const emissiveTint = boostWarm ? '#fff0e6' : '#fff4f7';
  const texIntensity = boostWarm ? (night ? 0.36 : 0.38) : (night ? 0.24 : 0.28);
  const flatIntensity = boostWarm ? (night ? 0.22 : 0.24) : (night ? 0.14 : 0.16);
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      const textured = material instanceof THREE.MeshStandardMaterial
        || material instanceof THREE.MeshPhongMaterial;
      if (!textured) continue;
      if (material instanceof THREE.MeshStandardMaterial) {
        material.roughness = THREE.MathUtils.clamp(material.roughness * 0.76, 0.42, 0.76);
        material.metalness = Math.min(material.metalness ?? 0, 0.08);
      } else {
        material.shininess = Math.min(material.shininess ?? 0, 10);
        material.specular.set('#141414');
      }
      if (material.map) {
        material.emissiveMap = material.map;
        material.emissive = new THREE.Color(emissiveTint);
        material.emissiveIntensity = texIntensity;
      } else if (!material.emissiveMap && material.color.getHex() > 0x050505) {
        material.emissive = material.color.clone().lerp(new THREE.Color(emissiveTint), 0.35);
        material.emissiveIntensity = flatIntensity;
      }
      material.needsUpdate = true;
    }
  });
}

/** 只釋放本次載入建立的幾何與材質；模組共用材質（WORLD_SHARED_MATERIALS）一律跳過。 */
export function disposeObject(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((entry) => materials.add(entry));
    else if (material) materials.add(material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => {
    if (isSharedMaterial(material)) return;
    for (const value of Object.values(material as unknown as Record<string, unknown>)) {
      if (value instanceof THREE.Texture) value.dispose();
    }
    material.dispose();
  });
}
