'use client';

import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * 戀愛島重複裝飾物的 InstancedMesh 共用資源。
 * 幾何與材質是模組層級共用（同 WORLD_SHARED_MATERIALS 慣例），
 * 因此 `dispose={null}`，避免單一裝飾物卸載時釋放其他裝飾仍在用的資源。
 */
/** three.js 的 instanceColor 只有在 USE_COLOR 開啟時才會進到 fragment，因此共用幾何補上白色頂點色。 */
function withVertexColor(geometry: THREE.BufferGeometry) {
  const count = geometry.getAttribute('position').count;
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(1), 3));
  return geometry;
}

export const LOVE_GEO = {
  blob: withVertexColor(new THREE.IcosahedronGeometry(1, 0)),
  leaf: withVertexColor(new THREE.IcosahedronGeometry(1, 1)),
  sphere: withVertexColor(new THREE.SphereGeometry(1, 8, 6)),
  cylinder: withVertexColor(new THREE.CylinderGeometry(1, 1, 1, 8)),
  box: withVertexColor(new THREE.BoxGeometry(1, 1, 1)),
  cone: withVertexColor(new THREE.ConeGeometry(1, 1, 6)),
  ring: withVertexColor(new THREE.RingGeometry(0.5, 0.6, 18)),
} as const;

type StandardOptions = {
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
  flatShading?: boolean;
  toneMapped?: boolean;
  vertexColors?: boolean;
};

const standardCache = new Map<string, THREE.MeshStandardMaterial>();
const glowCache = new Map<string, THREE.MeshBasicMaterial>();

/** 以顏色與參數快取共用材質，避免每個裝飾物各建一份材質。 */
export function loveStandardMaterial(color: string, options: StandardOptions = {}): THREE.MeshStandardMaterial {
  const key = JSON.stringify([color, options]);
  const cached = standardCache.get(key);
  if (cached) return cached;
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.9,
    metalness: options.metalness ?? 0,
    flatShading: options.flatShading ?? false,
    toneMapped: options.toneMapped ?? true,
    vertexColors: options.vertexColors ?? false,
    emissive: new THREE.Color(options.emissive ?? '#000000'),
    emissiveIntensity: options.emissiveIntensity ?? 0,
  });
  standardCache.set(key, material);
  return material;
}

/** 純視覺光暈：不參與光照計算，取代裝飾燈籠的 PointLight／SpotLight。 */
export function loveGlowMaterial(color: string, opacity = 0.32): THREE.MeshBasicMaterial {
  const key = `${color}:${opacity}`;
  const cached = glowCache.get(key);
  if (cached) return cached;
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  glowCache.set(key, material);
  return material;
}

export type LoveInstance = {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  color?: string;
};

/** 把整份實例清單寫進 mesh：位置、旋轉、縮放與逐實例顏色。 */
export function applyLoveInstances(mesh: THREE.InstancedMesh, instances: LoveInstance[]) {
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  instances.forEach((item, index) => {
    dummy.position.set(...item.position);
    dummy.rotation.set(...(item.rotation ?? [0, 0, 0]));
    const scale = item.scale ?? 1;
    if (Array.isArray(scale)) dummy.scale.set(...scale);
    else dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    if (item.color) mesh.setColorAt(index, color.set(item.color));
  });
  mesh.count = instances.length;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}

export function LoveInstanced({
  geometry, material, instances, castShadow = false, receiveShadow = false,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  instances: LoveInstance[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = instances.length;

  useLayoutEffect(() => {
    if (ref.current) applyLoveInstances(ref.current, instances);
  }, [instances, count]);

  return <instancedMesh
    ref={ref}
    // args 只帶數量，幾何與材質走 props 就地更新：若把 material 放進 args，
    // 晝夜換材質時 R3F 會依 args 重建 mesh，把 instanceMatrix 全部歸零，
    // 櫻花冠與花叢就會塌成樹根／花壇原點的一顆白球。
    args={[undefined, undefined, Math.max(count, 1)]}
    geometry={geometry}
    material={material}
    castShadow={castShadow}
    receiveShadow={receiveShadow}
    dispose={null}
  />;
}

/** 低開銷光暈球體：以加色混合模擬燈籠溢光，不需要真實光源。 */
export function GlowOrb({ position, color, size = 0.35, opacity = 0.32 }: {
  position: [number, number, number];
  color: string;
  size?: number;
  opacity?: number;
}) {
  return <mesh position={position} scale={size} material={loveGlowMaterial(color, opacity)} renderOrder={2} dispose={null}>
    <sphereGeometry args={[1, 8, 6]} />
  </mesh>;
}
