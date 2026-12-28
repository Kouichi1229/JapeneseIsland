/**
 * 三線書籤的 3D 模型工廠（原生 Three.js）。
 *
 * 比照 `shavedIceHandProp.ts`：只回傳 THREE.Group，原點 (0,0,0) 就是掌心握持點。
 * 住宿第三幕會把同一個模型放大懸在玩家頭頂展示，演出結束後掛到右手當手提物。
 */
import * as THREE from 'three';

function material(color: string, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.12, ...extra });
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

/** 金色書籤本體＋紅色三線琴身、琴頸與三根絃軸。 */
export function createSanshinBookmarkProp(): THREE.Group {
  const group = new THREE.Group();
  // 書籤紙片：長條金箔底板與下端燕尾切口
  addMesh(group, new THREE.BoxGeometry(0.09, 0.2, 0.012), '#f6c844', [0, 0.08, 0], null, { metalness: 0.34 });
  addMesh(group, new THREE.BoxGeometry(0.05, 0.045, 0.014), '#f6c844', [0, -0.045, 0], [0, 0, Math.PI / 4]);
  // 三線琴身：紅色圓盤＋米白琴面
  addMesh(group, new THREE.CylinderGeometry(0.032, 0.032, 0.016, 18), '#e04f33', [0, 0.09, 0.012], [Math.PI / 2, 0, 0]);
  addMesh(group, new THREE.CylinderGeometry(0.023, 0.023, 0.018, 18), '#fff6e2', [0, 0.09, 0.014], [Math.PI / 2, 0, 0]);
  // 琴頸與三根絃軸
  addMesh(group, new THREE.BoxGeometry(0.012, 0.075, 0.014), '#8a3a24', [0, 0.16, 0.014]);
  [-0.012, 0, 0.012].forEach((offset, index) => {
    addMesh(group, new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 8), '#d4af37', [offset, 0.19 + index * 0.005, 0.016], [0, 0, Math.PI / 2]);
  });
  // 頂端穿孔與短掛繩
  addMesh(group, new THREE.TorusGeometry(0.012, 0.003, 6, 12), '#c99427', [0, 0.205, 0], [0, 0, 0], { metalness: 0.5 });
  addMesh(group, new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 6), '#7a3a1e', [0, 0.23, 0]);
  return group;
}

/** 釋放書籤模型的幾何與材質（全部由本檔即時建立）。 */
export function disposeSanshinBookmarkProp(object: THREE.Object3D | null) {
  if (!object) return;
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((entry) => entry.dispose());
  });
}
