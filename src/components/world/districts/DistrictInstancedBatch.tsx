'use client';

import { useCallback, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { registerSharedResources } from '../../../utils/sharedResourceRegistry';
import { poseMatrix, type PartGroup, type PartMaterial } from '../../../features/world/engine/districtParts';

/**
 * 首頁世界群島街區的 InstancedMesh 批次渲染器。
 *
 * 幾何與材質是模組層級共用（同 `WORLD_SHARED_MATERIALS` 慣例）：登記進
 * `sharedResourceRegistry`，mesh 本身 `dispose={null}`，所以切島或單一街區卸載
 * 都不會把其他街區還在用的幾何釋放掉。
 *
 * 只收「同幾何＋同材質」的靜態片段；帶 `onClick` 或逐幀動畫的物件仍由原本的
 * 獨立元件繪製，不會被合併進來。
 */

const geometries = new Map<string, THREE.BufferGeometry>();
const materials = new Map<string, THREE.MeshStandardMaterial>();

function withVertexColor(geometry: THREE.BufferGeometry) {
  if (geometry.getAttribute('color')) return geometry;
  const count = geometry.getAttribute('position').count;
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(1), 3));
  return geometry;
}

function buildGeometry(key: string): THREE.BufferGeometry {
  const [type, ...raw] = key.split('|');
  const args = raw.map(Number);
  switch (type) {
    case 'box':
      return new THREE.BoxGeometry(args[0], args[1], args[2]);
    case 'cylinder':
      return new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]);
    case 'cone':
      return new THREE.ConeGeometry(args[0], args[1], args[2]);
    case 'coneOpen':
      return new THREE.ConeGeometry(args[0], args[1], args[2], 1, true);
    case 'sphere':
      return new THREE.SphereGeometry(args[0], args[1], args[2]);
    case 'dodecahedron':
      return new THREE.DodecahedronGeometry(args[0], args[1]);
    case 'icosahedron':
      return new THREE.IcosahedronGeometry(args[0], args[1]);
    case 'circle':
      return new THREE.CircleGeometry(args[0], args[1]);
    case 'plane':
      return new THREE.PlaneGeometry(args[0], args[1]);
    case 'torus':
      return new THREE.TorusGeometry(args[0], args[1], args[2], args[3]);
    case 'torusArc':
      return new THREE.TorusGeometry(args[0], args[1], args[2], args[3], args[4]);
    default:
      return new THREE.BoxGeometry(1, 1, 1);
  }
}

/** 取得（並快取）共用幾何；`colored` 代表同組需要逐實例顏色。 */
function districtGeometry(key: string, colored: boolean): THREE.BufferGeometry {
  const cacheKey = colored ? `${key}#color` : key;
  const cached = geometries.get(cacheKey);
  if (cached) return cached;
  const geometry = buildGeometry(key);
  if (colored) withVertexColor(geometry);
  geometries.set(cacheKey, geometry);
  registerSharedResources([geometry]);
  return geometry;
}

function districtMaterial(spec: PartMaterial, colored: boolean): THREE.MeshStandardMaterial {
  const cacheKey = `${JSON.stringify(spec)}#${colored ? 'v' : ''}`;
  const cached = materials.get(cacheKey);
  if (cached) return cached;
  const material = new THREE.MeshStandardMaterial({
    color: spec.color,
    roughness: spec.roughness ?? 1,
    metalness: spec.metalness ?? 0,
    flatShading: spec.flatShading ?? false,
    transparent: spec.transparent ?? false,
    opacity: spec.opacity ?? 1,
    depthWrite: spec.depthWrite ?? true,
    toneMapped: spec.toneMapped ?? true,
    side: spec.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    vertexColors: colored,
    emissive: spec.emissive ?? '#000000',
    emissiveIntensity: spec.emissiveIntensity ?? 1,
  });
  materials.set(cacheKey, material);
  registerSharedResources([material]);
  return material;
}

function applyPoses(mesh: THREE.InstancedMesh, group: PartGroup) {
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  group.poses.forEach((pose, index) => {
    mesh.setMatrixAt(index, matrix.fromArray(poseMatrix(pose)));
    if (pose.color) mesh.setColorAt(index, color.set(pose.color));
  });
  mesh.count = group.poses.length;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}

function DistrictBatch({ group }: { group: PartGroup }) {
  const ref = useRef<THREE.InstancedMesh | null>(null);
  const count = group.poses.length;
  const colored = group.poses.some((pose) => Boolean(pose.color));
  const geometry = districtGeometry(group.geometry, colored);
  const material = districtMaterial(group.material, colored);

  // 掛載時（第一次繪製前）就寫入實例矩陣，避免所有石頭先疊在島心閃一幀。
  const attach = useCallback((mesh: THREE.InstancedMesh | null) => {
    ref.current = mesh;
    if (mesh) applyPoses(mesh, group);
  }, [group]);

  useLayoutEffect(() => {
    if (ref.current) applyPoses(ref.current, group);
  }, [group]);

  return <instancedMesh
    ref={attach}
    // args 只帶數量；幾何與材質走 props，晝夜換材質時 R3F 才不會重建 mesh 把實例矩陣歸零。
    args={[undefined, undefined, Math.max(count, 1)]}
    geometry={geometry}
    material={material}
    castShadow={group.castShadow ?? false}
    receiveShadow={group.receiveShadow ?? false}
    dispose={null}
  />;
}

export function DistrictInstancedBatch({ groups }: { groups: readonly PartGroup[] }) {
  return <>{
    groups
      .filter((group) => group.poses.length > 0)
      .map((group, index) => <DistrictBatch key={`${index}:${group.geometry}`} group={group} />)
  }</>;
}

/** 測試與診斷用：目前已快取的共用幾何／材質數量。 */
export function districtBatchCacheSize() {
  return { geometries: geometries.size, materials: materials.size };
}
