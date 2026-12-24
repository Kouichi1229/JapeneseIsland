import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import {
  LOVE_FBX_CHARACTERS,
  type LoveFbxActionSpec,
  type LoveFbxCharacterSpec,
} from '../../../../data/love/fbxActions';
import type { LoveNpcId } from '../../../../features/love/types';

const MODEL_ROOT = '/models/love/';
const TARGET_HEIGHT = 1.85;
const MIXAMO_UNIT_SCALE = 0.01;
const PREFETCH_GAP_MS = 520;
// Mixamo FBX 常把貼圖記成匯出電腦上的絕對路徑（.../mixamo-mini/...fbm/shaded）。
// 這些檔案不存在，且我們會改用同名 GLB 的貼圖；用 1×1 透明 PNG 攔截可避免 404 與無謂載入。
const MISSING_TEXTURE_DATA_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=';

export type LoveFbxCharacter = {
  root: THREE.Group;
  mixer: THREE.AnimationMixer;
  /** 已載入的動作；key 對應 data/love/fbxActions.ts。 */
  actions: Map<string, THREE.AnimationAction>;
  baseKey: string;
  loadAction: (key: string) => Promise<THREE.AnimationAction | null>;
  /** 分時段預載其餘動作；`shouldContinue` 回傳 false 時暫緩（例如玩家距離過遠）。 */
  prefetch: (shouldContinue?: () => boolean) => void;
  dispose: () => void;
};

function createFbxLoader() {
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => (
    /mixamo-mini|\.fbm(\/|$)/i.test(url) ? MISSING_TEXTURE_DATA_URI : url
  ));
  return new FBXLoader(manager);
}

function createGltfLoader() {
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  loader.setDRACOLoader(draco);
  return { loader, draco };
}

type LoveTexturedMaterial = THREE.MeshStandardMaterial | THREE.MeshPhongMaterial;

function isLoveTexturedMaterial(material: THREE.Material): material is LoveTexturedMaterial {
  return material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhongMaterial;
}

function collectMaterials(root: THREE.Object3D): LoveTexturedMaterial[] {
  const materials = new Set<LoveTexturedMaterial>();
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of list) {
      if (isLoveTexturedMaterial(material)) materials.add(material);
    }
  });
  return [...materials];
}

function needsBorrowedTexture(materials: LoveTexturedMaterial[]): boolean {
  return materials.some((material) => !material.map);
}

async function borrowTextureFromGlb(npcId: LoveNpcId): Promise<THREE.Texture | null> {
  const { loader, draco } = createGltfLoader();
  try {
    const gltf = await loader.loadAsync(`${MODEL_ROOT}${npcId}.glb`);
    const sources: THREE.Texture[] = [];
    gltf.scene.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of list) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        const texture = material.map ?? material.emissiveMap;
        if (texture) sources.push(texture);
      }
    });
    const source = sources[0];
    if (!source) return null;
    // GLB 貼圖為 glTF UV 方向（flipY=false）；Mixamo FBX 的 UV 原點在左下，
    // 套用到 FBX 前必須 clone 一份並翻轉，否則五官與服裝貼圖會上下顛倒。
    const borrowed = source.clone();
    borrowed.flipY = true;
    borrowed.colorSpace = THREE.SRGBColorSpace;
    borrowed.needsUpdate = true;
    // 貼圖已 clone，暫存 GLB 的幾何與貼圖必須立刻釋放，避免整份模型殘留記憶體。
    disposeObject3D(gltf.scene);
    return borrowed;
  } catch {
    return null;
  } finally {
    draco.dispose();
  }
}

function enableVertexColorsIfPresent(root: THREE.Object3D, materials: LoveTexturedMaterial[]) {
  let usesVertexColors = false;
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry?.getAttribute('color')) usesVertexColors = true;
  });
  if (!usesVertexColors) return;
  for (const material of materials) {
    material.vertexColors = true;
    material.needsUpdate = true;
  }
}

function applyBorrowedTexture(
  materials: LoveTexturedMaterial[],
  texture: THREE.Texture | null,
) {
  for (const material of materials) {
    if (texture) {
      material.map = texture;
      material.emissiveMap = texture;
      material.emissive.set('#ffffff');
      material.emissiveIntensity = 0.36;
      material.color.set('#ffffff');
    } else {
      // 沒有可借用貼圖時至少給膚色系底色，避免 Mixamo 預設黑材質變成剪影。
      material.emissiveMap = null;
      material.color.set('#f1ddd2');
      material.emissive.set('#2a1f1a');
      material.emissiveIntensity = 0.12;
    }
    if (material instanceof THREE.MeshStandardMaterial) {
      material.roughness = 0.88;
      material.metalness = 0;
    } else {
      material.shininess = 6;
      material.specular.set('#111111');
    }
    material.needsUpdate = true;
  }
}

function alignToGround(root: THREE.Group) {
  root.scale.multiplyScalar(MIXAMO_UNIT_SCALE);
  root.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  if (size.y > 0.001) root.scale.multiplyScalar(TARGET_HEIGHT / size.y);
  root.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  root.position.set(-center.x, -box.min.y - 0.015, -center.z);
  // Mixamo 模型以 +Z 為正面；場景用 atan2(dx, dz) 讓角色面向玩家，不需額外旋轉。
  root.rotation.set(0, 0, 0);
}

/**
 * FBXLoader 走 FileLoader，若 `THREE.Cache` 被啟用，每個 17–25MB 的動作檔
 * 都會以 ArrayBuffer 形式留在快取；載入完成後立刻移除，避免記憶體無法回收。
 */
function releaseLoaderCache(url: string) {
  THREE.Cache.remove(url);
}

function cloneFirstClip(source: THREE.Group, key: string): THREE.AnimationClip | null {
  const clip = source.animations[0];
  if (!clip) return null;
  const cloned = clip.clone();
  cloned.name = key;
  return cloned;
}

export async function loadLoveFbxCharacter(npcId: LoveNpcId): Promise<LoveFbxCharacter> {
  const spec: LoveFbxCharacterSpec | undefined = LOVE_FBX_CHARACTERS[npcId];
  if (!spec) throw new Error(`No FBX action manifest for ${npcId}`);

  const baseUrl = `${MODEL_ROOT}${spec.baseFile}`;
  const base = await createFbxLoader().loadAsync(baseUrl);
  releaseLoaderCache(baseUrl);
  const materials = collectMaterials(base);
  if (needsBorrowedTexture(materials)) {
    const texture = await borrowTextureFromGlb(npcId);
    applyBorrowedTexture(materials, texture);
  }
  enableVertexColorsIfPresent(base, materials);
  alignToGround(base);

  const mixer = new THREE.AnimationMixer(base);
  const actions = new Map<string, THREE.AnimationAction>();
  const pending = new Map<string, Promise<THREE.AnimationAction | null>>();
  const borrowedTextures = new Set<THREE.Texture>();
  materials.forEach((material) => {
    if (material.map) borrowedTextures.add(material.map);
    if (material.emissiveMap) borrowedTextures.add(material.emissiveMap);
  });

  const baseKey = 'idle';
  const baseClip = cloneFirstClip(base, baseKey);
  if (baseClip) {
    const action = mixer.clipAction(baseClip);
    action.setLoop(THREE.LoopRepeat, Infinity);
    actions.set(baseKey, action);
  }

  const actionSpecByKey = new Map<string, LoveFbxActionSpec>(
    spec.actions.map((action) => [action.key, action]),
  );
  let disposed = false;
  let prefetchTimer: number | null = null;

  const loadAction = async (key: string): Promise<THREE.AnimationAction | null> => {
    const existing = actions.get(key);
    if (existing) return existing;
    const pendingAction = pending.get(key);
    if (pendingAction) return pendingAction;
    const actionSpec = actionSpecByKey.get(key);
    if (!actionSpec || disposed) return null;

    const task = (async () => {
      const actionUrl = `${MODEL_ROOT}${actionSpec.file}`;
      try {
        const source = await createFbxLoader().loadAsync(actionUrl);
        releaseLoaderCache(actionUrl);
        if (disposed) {
          disposeObject3D(source);
          return null;
        }
        const clip = cloneFirstClip(source, key);
        // 只保留動畫軌道，動作檔內重複的高面數 SkinnedMesh 與貼圖立刻銷毀。
        disposeObject3D(source);
        if (!clip) return null;
        const action = mixer.clipAction(clip);
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
        actions.set(key, action);
        return action;
      } catch {
        releaseLoaderCache(actionUrl);
        return null;
      } finally {
        pending.delete(key);
      }
    })();
    pending.set(key, task);
    return task;
  };

  const prefetch = (shouldContinue: () => boolean = () => true) => {
    if (disposed) return;
    const keys = spec.actions.map((action) => action.key);
    let index = 0;
    const runNext = () => {
      if (disposed || index >= keys.length) return;
      // 玩家遠離時暫緩預載，避免在背景一次解析完所有 17–25MB 的動作檔。
      if (!shouldContinue()) {
        prefetchTimer = window.setTimeout(runNext, 3000);
        return;
      }
      const key = keys[index];
      index += 1;
      void loadAction(key).finally(() => {
        if (disposed) return;
        prefetchTimer = window.setTimeout(runNext, PREFETCH_GAP_MS);
      });
    };
    prefetchTimer = window.setTimeout(runNext, 700);
  };

  const dispose = () => {
    disposed = true;
    if (prefetchTimer !== null) window.clearTimeout(prefetchTimer);
    pending.clear();
    actions.forEach((action) => {
      action.stop();
      mixer.uncacheAction(action.getClip());
    });
    actions.clear();
    mixer.stopAllAction();
    mixer.uncacheRoot(base);
    borrowedTextures.forEach((texture) => texture.dispose());
    disposeObject3D(base);
  };

  return { root: base, mixer, actions, baseKey, loadAction, prefetch, dispose };
}

function disposeObject3D(root: THREE.Object3D) {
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
    for (const value of Object.values(material as unknown as Record<string, unknown>)) {
      if (value instanceof THREE.Texture) value.dispose();
    }
    material.dispose();
  });
}
