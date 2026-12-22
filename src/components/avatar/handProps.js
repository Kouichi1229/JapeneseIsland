/**
 * 沖繩旅行島 3D 手持物工廠（原生 Three.js）。
 *
 * 比照 `hat.js` 的模組寫法：只回傳 THREE.Group，不依賴 React。
 * 回傳 Group 的原點 (0,0,0) 就是右手掌心握持點；掛到 rightHandAnchor
 * 時不需要為個別道具加偏移。
 *
 * @param {'sanshin' | 'blue_seal_icecream' | 'yui_rail' | 'shisa_figurine' | null | undefined} propId
 * @returns {THREE.Group | null}
 */

import * as THREE from 'three';

function createMaterial(color, overrides = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.45,
    metalness: 0.1,
    ...overrides,
  });
}

function createMesh(geometry, material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addMesh(group, geometry, color, position, rotation, overrides) {
  const mesh = createMesh(geometry, createMaterial(color, overrides));
  if (position) mesh.position.set(position[0], position[1], position[2]);
  if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  group.add(mesh);
  return mesh;
}

function createSanshin(group) {
  // 琴身：黑色扁圓柱＋白色琴面
  addMesh(group, new THREE.CylinderGeometry(0.14, 0.14, 0.07, 24), '#1E1E1E', [0, 0.18, 0], [Math.PI / 2, 0, 0]);
  addMesh(group, new THREE.CylinderGeometry(0.115, 0.115, 0.074, 24), '#E8DFC8', [0, 0.18, 0], [Math.PI / 2, 0, 0]);
  // 金邊環
  addMesh(group, new THREE.TorusGeometry(0.135, 0.012, 12, 24), '#D4AF37', [0, 0.18, 0.036], null, { metalness: 0.6 });
  // 琴頸
  addMesh(group, new THREE.BoxGeometry(0.032, 0.48, 0.036), '#4A2E1B', [0, -0.02, 0]);
  // 三根弦軸
  [
    [0.02, -0.18, 0],
    [-0.02, -0.21, 0],
    [0.02, -0.24, 0],
  ].forEach((position) => {
    addMesh(group, new THREE.CylinderGeometry(0.01, 0.01, 0.09, 12), '#D4AF37', position, [0, 0, Math.PI / 2]);
  });
  group.rotation.z = -0.35;
  return group;
}

function createBlueSealIceCream(group) {
  // 甜筒
  addMesh(group, new THREE.ConeGeometry(0.11, 0.28, 20), '#D2995B', [0, -0.02, 0], [Math.PI, 0, 0]);
  // 下球：鹽味蘇打
  addMesh(group, new THREE.SphereGeometry(0.105, 20, 20), '#7CC6FE', [0, 0.14, 0], null, { roughness: 0.6 });
  // 上球：紅芋
  addMesh(group, new THREE.SphereGeometry(0.092, 20, 20), '#8E549E', [0, 0.26, 0], null, { roughness: 0.6 });
  // 餅乾片
  addMesh(group, new THREE.BoxGeometry(0.06, 0.09, 0.012), '#E5B87B', [0.05, 0.33, 0.02], [0, 0, -0.4]);
  return group;
}

function createYuiRail(group) {
  // 軌道底座
  addMesh(group, new THREE.BoxGeometry(0.12, 0.04, 0.42), '#6E737B', [0, 0.02, 0]);
  // 白色車廂
  addMesh(group, new THREE.BoxGeometry(0.16, 0.15, 0.38), '#F8F9FA', [0, 0.115, 0]);
  // 沖繩紅腰線
  addMesh(group, new THREE.BoxGeometry(0.166, 0.032, 0.384), '#D93829', [0, 0.085, 0]);
  // 車窗
  addMesh(group, new THREE.BoxGeometry(0.164, 0.05, 0.32), '#263238', [0, 0.14, 0], null, { roughness: 0.15 });
  // 擋風玻璃
  addMesh(group, new THREE.BoxGeometry(0.12, 0.06, 0.01), '#263238', [0, 0.14, 0.191], null, { roughness: 0.15 });
  return group;
}

function createShisa(group) {
  // 身體與大頭
  addMesh(group, new THREE.CylinderGeometry(0.11, 0.13, 0.14, 16), '#C85A32', [0, 0.07, 0], null, { roughness: 0.7 });
  addMesh(group, new THREE.BoxGeometry(0.22, 0.18, 0.19), '#C85A32', [0, 0.21, 0.01], null, { roughness: 0.7 });
  // 嘴與紅舌
  addMesh(group, new THREE.BoxGeometry(0.16, 0.06, 0.04), '#3E1A11', [0, 0.16, 0.095]);
  addMesh(group, new THREE.BoxGeometry(0.1, 0.025, 0.045), '#E63946', [0, 0.145, 0.1]);
  // 大眼珠與瞳孔
  [-0.055, 0.055].forEach((x) => {
    addMesh(group, new THREE.SphereGeometry(0.032, 12, 12), '#FFFFFF', [x, 0.23, 0.1]);
    addMesh(group, new THREE.SphereGeometry(0.016, 10, 10), '#111111', [x, 0.23, 0.124]);
  });
  // 金色捲毛
  [-0.085, 0.085].forEach((x) => {
    addMesh(group, new THREE.SphereGeometry(0.045, 12, 12), '#E09F3E', [x, 0.3, 0]);
  });
  return group;
}

export function createHandProp(propId) {
  if (!propId) return null;
  const group = new THREE.Group();
  switch (propId) {
    case 'sanshin':
      return createSanshin(group);
    case 'blue_seal_icecream':
      return createBlueSealIceCream(group);
    case 'yui_rail':
      return createYuiRail(group);
    case 'shisa_figurine':
      return createShisa(group);
    default:
      return null;
  }
}
