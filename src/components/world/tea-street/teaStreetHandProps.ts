/**
 * 金澤茶街・玩家手持道具的 3D 模型工廠（原生 Three.js）。
 *
 * 比照 `avatar/shavedIceHandProp.ts`：只回傳 THREE.Group，不依賴 React；
 * Group 原點就是雙手捧持點，掛到玩家雙手中央時不需額外偏移。
 * 全部是純幾何組合，不動 `public/` 底下任何既有素材。
 */
import * as THREE from 'three';
import type { TeaStreetHandPropId } from '../../../features/world/engine/teaStreetPlayerGesture';

function material(color: string, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.04, ...extra });
}

function addMesh(
  group: THREE.Group,
  geometry: THREE.BufferGeometry,
  color: string,
  position: [number, number, number],
  rotation: [number, number, number] | null = null,
  extra: THREE.MeshStandardMaterialParameters = {},
) {
  const mesh = new THREE.Mesh(geometry, material(color, extra));
  mesh.position.set(position[0], position[1], position[2]);
  if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

/** 站點 1：淺檜木小托盤＋紅白練切和菓子＋三色糰子串。 */
function buildWagashiTray(group: THREE.Group) {
  addMesh(group, new THREE.BoxGeometry(0.4, 0.02, 0.26), '#dcc099', [0, 0, 0], null, { roughness: 0.85 });
  addMesh(group, new THREE.BoxGeometry(0.42, 0.014, 0.03), '#c9a878', [0, 0.012, 0.13]);
  addMesh(group, new THREE.BoxGeometry(0.42, 0.014, 0.03), '#c9a878', [0, 0.012, -0.13]);
  // 紅白練切：兩顆壓花小餅，白上紅下並排。
  addMesh(group, new THREE.CylinderGeometry(0.048, 0.05, 0.03, 12), '#fbf5ea', [-0.1, 0.026, 0.01]);
  addMesh(group, new THREE.CylinderGeometry(0.048, 0.05, 0.03, 12), '#d9534a', [-0.1, 0.026, -0.07]);
  addMesh(group, new THREE.SphereGeometry(0.012, 8, 6), '#e7a3b3', [-0.1, 0.045, 0.01], null, { roughness: 0.9 });
  // 三色糰子串：竹籤上依序是櫻粉、白、抹茶綠。
  addMesh(group, new THREE.CylinderGeometry(0.005, 0.005, 0.2, 5), '#e8d7b0', [0.09, 0.05, 0], [0, 0, Math.PI / 2.3], { roughness: 0.9 });
  const dango: [number, string][] = [[-0.02, '#f2b4c4'], [0.03, '#fdf8ee'], [0.08, '#a9c68c']];
  for (const [offset, color] of dango) {
    addMesh(group, new THREE.SphereGeometry(0.026, 10, 8), color, [0.09 + offset, 0.075, 0], null, { roughness: 0.75 });
  }
}

/** 站點 2：黑樂燒抹茶碗，碗裡是翠綠抹茶液面。 */
function buildMatchaBowl(group: THREE.Group) {
  addMesh(group, new THREE.CylinderGeometry(0.085, 0.058, 0.075, 16, 1, true), '#241f1d', [0, 0.038, 0], null, {
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  addMesh(group, new THREE.CylinderGeometry(0.058, 0.058, 0.01, 16), '#1b1715', [0, 0.005, 0]);
  addMesh(group, new THREE.CircleGeometry(0.078, 18), '#6f9a4e', [0, 0.062, 0], [-Math.PI / 2, 0, 0], {
    roughness: 0.35,
  });
  addMesh(group, new THREE.TorusGeometry(0.084, 0.006, 6, 20), '#3a3129', [0, 0.075, 0], [Math.PI / 2, 0, 0], {
    roughness: 0.5,
  });
}

/** 站點 4：桐木和菓子禮盒樣品，盒上綁著金銀水引結。 */
function buildGiftBox(group: THREE.Group) {
  addMesh(group, new THREE.BoxGeometry(0.3, 0.13, 0.21), '#d9bb8c', [0, 0.065, 0], null, { roughness: 0.9 });
  addMesh(group, new THREE.BoxGeometry(0.32, 0.022, 0.23), '#c8a675', [0, 0.14, 0], null, { roughness: 0.85 });
  addMesh(group, new THREE.BoxGeometry(0.315, 0.012, 0.05), '#e8d4ae', [0, 0.152, 0], null, { roughness: 0.7 });
  // 金銀水引：兩圈緞帶交叉，結心在盒蓋中央。
  addMesh(group, new THREE.TorusGeometry(0.045, 0.008, 6, 14), '#d9b25f', [0, 0.16, 0], [Math.PI / 2, 0, 0.5], {
    metalness: 0.4,
    roughness: 0.35,
  });
  addMesh(group, new THREE.TorusGeometry(0.045, 0.008, 6, 14), '#cfd3d6', [0, 0.16, 0], [Math.PI / 2, 0, -0.5], {
    metalness: 0.45,
    roughness: 0.3,
  });
  addMesh(group, new THREE.SphereGeometry(0.016, 8, 6), '#e6c987', [0, 0.168, 0], null, { metalness: 0.5, roughness: 0.3 });
}

const BUILDERS: Record<TeaStreetHandPropId, (group: THREE.Group) => void> = {
  'wagashi-tray': buildWagashiTray,
  'matcha-bowl': buildMatchaBowl,
  'gift-box': buildGiftBox,
};

/** 依站點建立手持道具；沒有對應道具（町家旅館）回傳 null。 */
export function createTeaStreetHandProp(id: TeaStreetHandPropId | null | undefined): THREE.Group | null {
  if (!id) return null;
  const builder = BUILDERS[id];
  if (!builder) return null;
  const group = new THREE.Group();
  builder(group);
  return group;
}

/** 釋放手持道具的幾何與材質（全部由本檔即時建立，沒有共用資源）。 */
export function disposeTeaStreetHandProp(object: THREE.Object3D | null) {
  if (!object) return;
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((entry) => entry.dispose());
  });
}
