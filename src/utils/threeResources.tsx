'use client';

import { useEffect } from 'react';
import { useThree, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import {
  SHARED_RESOURCE_FLAG,
  disposeSharedResources,
  isRegisteredSharedResource,
  registerSharedResources,
} from './sharedResourceRegistry';

type SceneCleanupOptions = {
  /** 模組層級共用材質（跨場景重複使用）不釋放，避免下次掛載時重新上傳。 */
  keepMaterials?: ReadonlySet<THREE.Material>;
  /** 模組層級共用幾何體同樣保留。 */
  keepGeometries?: ReadonlySet<THREE.BufferGeometry>;
};

/** 標記並登記模組層級共用材質：場景卸載時不 dispose，改由 Canvas 卸載時統一解除 renderer 綁定。 */
export function markSharedMaterials(materials: Iterable<THREE.Material>) {
  registerSharedResources(materials);
}

export function markSharedGeometries(geometries: Iterable<THREE.BufferGeometry>) {
  registerSharedResources(geometries);
}

export function isSharedMaterial(material: THREE.Material): boolean {
  return material.userData[SHARED_RESOURCE_FLAG] === true || isRegisteredSharedResource(material);
}

/**
 * 遞迴釋放整棵場景的 GPU 資源。R3F 只會處理自己建立的物件，
 * 透過 useMemo 產生並以 props 傳入的 geometry／material／texture 必須手動釋放。
 */
export function disposeSceneResources(
  scene: THREE.Object3D,
  { keepMaterials, keepGeometries }: SceneCleanupOptions = {},
) {
  const textures = new Set<THREE.Texture>();
  scene.traverse((object) => {
    const renderable = object as THREE.Mesh;
    const geometry = renderable.geometry;
    if (geometry && !keepGeometries?.has(geometry) && !isRegisteredSharedResource(geometry)) geometry.dispose();
    const material = renderable.material;
    const list = Array.isArray(material) ? material : material ? [material] : [];
    for (const entry of list) {
      if (keepMaterials?.has(entry) || isSharedMaterial(entry)) continue;
      for (const value of Object.values(entry as unknown as Record<string, unknown>)) {
        if (value instanceof THREE.Texture && !isRegisteredSharedResource(value)) textures.add(value);
      }
      entry.dispose();
    }
  });
  textures.forEach((texture) => texture.dispose());
}

/** 掛在 <Canvas> 內容最外層：卸載時清空 GPU 資源並主動釋放 WebGL context。 */
export function SceneResourceCleanup({ keepMaterials, keepGeometries }: SceneCleanupOptions) {
  const scene = useThree((state) => state.scene);
  const gl = useThree((state) => state.gl);
  useEffect(() => () => {
    disposeSceneResources(scene, { keepMaterials, keepGeometries });
    // 停掉任何自訂動畫迴圈；R3F 卸載時亦會 cancelAnimationFrame 已排程的下一幀。
    gl.setAnimationLoop(null);
    // 這裡是「刻意拆場景」，不是真的資源中斷：先標記起來，
    // guardWebGLContext 才不會把它當成 context lost 而跳出復原提示。
    gl.domElement.dataset.jliTeardown = '1';
    // context 已遺失時再呼叫 dispose／forceContextLoss 會重複觸發 loseContext 錯誤。
    if (gl.getContext()?.isContextLost()) return;
    try {
      gl.dispose();
      gl.forceContextLoss();
    } catch {
      // canvas 已從 DOM 移除時部分瀏覽器會拒絕 context loss，忽略即可。
    }
    // renderer 收攤後才能安全放掉共用資源上殘留的舊 renderer 監聽器。
    disposeSharedResources();
  }, [gl, keepGeometries, keepMaterials, scene]);
  return null;
}

/**
 * <Canvas onCreated> 的 context 遺失防護。iOS 在 GPU 記憶體吃緊時會丟掉 context，
 * preventDefault() 才能讓瀏覽器稍後恢復；恢復後補一次 invalidate 立即重繪。
 */
export function guardWebGLContext({ gl, invalidate }: RootState) {
  const canvas = gl.domElement;
  if (canvas.dataset.jliContextGuard === '1') return;
  canvas.dataset.jliContextGuard = '1';
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    if (!canvas.isConnected) return;
    // 卸載場景時的刻意 context loss 會晚一步派送事件，此時 canvas 可能還在 DOM 上；
    // 標記為 teardown 的一律不當成真的中斷，否則每次返回群島總覽都會跳出復原提示。
    if (canvas.dataset.jliTeardown === '1') return;
    window.dispatchEvent(new Event('jli-webgl-lost'));
  });
  canvas.addEventListener('webglcontextrestored', () => {
    delete canvas.dataset.jliTeardown;
    gl.resetState();
    invalidate();
    window.dispatchEvent(new Event('jli-webgl-restored'));
  });
}
