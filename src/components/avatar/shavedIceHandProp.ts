/**
 * 手持刨冰／義式冰淇淋的 3D 模型工廠（原生 Three.js）。
 *
 * 比照 `handProps.js` 的模組寫法：只回傳 THREE.Group，不依賴 React。
 * Group 原點 (0,0,0) 就是右手掌心握持點，掛到右手錨點時不需額外偏移。
 * 冰山色澤、淋醬與裝飾依 `data/okinawa/shavedIce.ts` 的六種口味呈現。
 */
import * as THREE from 'three';
import {
  findOkinawaShavedIceFlavor,
  type OkinawaShavedIceFlavorId,
} from '../../data/okinawa/shavedIce';

function material(color: string, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...extra });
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

/** 小紙傘：彩色傘面＋細傘柄，插在冰山上。 */
function addPaperUmbrella(group: THREE.Group, iceColor: string, garnishColor: string) {
  addMesh(group, new THREE.CylinderGeometry(0.006, 0.006, 0.2, 5), '#f4e3c1', [0.05, 0.28, 0.02], [0, 0, -0.35]);
  addMesh(group, new THREE.ConeGeometry(0.075, 0.05, 10), iceColor, [0.09, 0.36, 0.02], [0, 0, -0.35]);
  addMesh(group, new THREE.SphereGeometry(0.012, 8, 6), garnishColor, [0.09, 0.39, 0.02], null, { roughness: 0.9 });
}

/** 刨冰杯：白色紙杯＋冰山＋淋醬＋小湯匙或小紙傘。 */
function buildBowl(group: THREE.Group, flavor: { iceColor: string; syrupColor: string; garnishColor: string }, umbrella: boolean) {
  addMesh(group, new THREE.CylinderGeometry(0.052, 0.04, 0.09, 14), '#fbfdff', [0, 0.02, 0], null, { roughness: 0.8 });
  addMesh(group, new THREE.TorusGeometry(0.052, 0.006, 6, 16), flavor.garnishColor, [0, 0.065, 0], [Math.PI / 2, 0, 0], { roughness: 0.7 });
  addMesh(group, new THREE.ConeGeometry(0.075, 0.12, 16), flavor.iceColor, [0, 0.145, 0], null, { roughness: 0.75, flatShading: true });
  addMesh(group, new THREE.ConeGeometry(0.05, 0.09, 12), flavor.iceColor, [0, 0.195, 0.01], null, { roughness: 0.75 });
  addMesh(group, new THREE.ConeGeometry(0.058, 0.06, 14), flavor.syrupColor, [0, 0.152, 0.005], null, {
    roughness: 0.35,
    transparent: true,
    opacity: 0.9,
  });
  if (umbrella) {
    addPaperUmbrella(group, flavor.iceColor, flavor.garnishColor);
  } else {
    addMesh(group, new THREE.BoxGeometry(0.016, 0.2, 0.008), '#f4e3c1', [-0.02, 0.14, 0.07], [0.2, 0, 0.18], { roughness: 0.8 });
    addMesh(group, new THREE.SphereGeometry(0.018, 8, 6), flavor.garnishColor, [-0.035, 0.25, 0.085], null, { roughness: 0.6 });
  }
}

/** 義式冰淇淋甜筒：餅乾甜筒＋兩球紅芋冰淇淋＋脆片。 */
function buildCone(group: THREE.Group, flavor: { iceColor: string; syrupColor: string; garnishColor: string }) {
  addMesh(group, new THREE.ConeGeometry(0.05, 0.16, 14), '#d2995b', [0, 0.02, 0], [Math.PI, 0, 0], { roughness: 0.95 });
  addMesh(group, new THREE.SphereGeometry(0.058, 16, 12), flavor.iceColor, [0, 0.14, 0], null, { roughness: 0.6 });
  addMesh(group, new THREE.SphereGeometry(0.048, 16, 12), flavor.syrupColor, [0, 0.205, 0.005], null, { roughness: 0.6 });
  addMesh(group, new THREE.BoxGeometry(0.036, 0.06, 0.008), flavor.garnishColor, [0.04, 0.24, 0.02], [0, 0.2, -0.42], { roughness: 0.8 });
}

/**
 * 依口味建立手持刨冰模型；未知口味回傳 null。
 * 呼叫端負責在換口味或卸載時 dispose 幾何與材質。
 */
export function createShavedIceHandProp(flavorId: OkinawaShavedIceFlavorId | null | undefined): THREE.Group | null {
  const flavor = findOkinawaShavedIceFlavor(flavorId);
  if (!flavor) return null;
  const group = new THREE.Group();
  if (flavor.kind === 'cone') buildCone(group, flavor);
  else buildBowl(group, flavor, flavor.unlockAchievement === true);
  return group;
}

/** 釋放手持刨冰的幾何與材質（共用材質不在此列，全部是本檔即時建立）。 */
export function disposeShavedIceHandProp(object: THREE.Object3D | null) {
  if (!object) return;
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((entry) => entry.dispose());
  });
}
