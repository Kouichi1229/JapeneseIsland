import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  SHARED_RESOURCE_FLAG,
  disposeSharedResources,
  isRegisteredSharedResource,
  registerSharedResources,
  resetSharedResourceRegistry,
  sharedResourceCount,
} from '@/utils/sharedResourceRegistry';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

type Shared = { dispose: () => void; userData?: Record<string, unknown> };

let pending: Array<{ resource: Shared; onDispose: () => void; isAlive: () => boolean }> = [];

/**
 * 模擬 WebGLRenderer 對共用資源做的事：繪製時在資源上掛一個 `dispose` 監聽器，
 * 資源被 dispose 時監聽器自行解除。回傳每輪結束後仍在線上的監聽器數量。
 */
function simulateRendererPass(resources: readonly Shared[]) {
  for (const resource of resources) {
    const target = resource as unknown as {
      addEventListener(type: 'dispose', listener: () => void): void;
      removeEventListener(type: 'dispose', listener: () => void): void;
    };
    let alive = true;
    const onDispose = () => {
      target.removeEventListener('dispose', onDispose);
      alive = false;
    };
    target.addEventListener('dispose', onDispose);
    pending.push({ resource, onDispose, isAlive: () => alive });
  }
}

function liveListenerCount(resource: Shared) {
  return pending.filter((entry) => entry.resource === resource && entry.isAlive()).length;
}

function makeSharedResources() {
  const material = new THREE.MeshStandardMaterial();
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const texture = new THREE.Texture();
  return [material, geometry, texture] as unknown as Shared[];
}

describe('共用資源登記表', () => {
  it('登記後才被視為共用資源，並帶上共用標記', () => {
    resetSharedResourceRegistry();
    const [material, geometry, texture] = makeSharedResources();
    assert.equal(isRegisteredSharedResource(material), false);
    registerSharedResources([material, geometry, texture]);
    assert.equal(sharedResourceCount(), 3);
    assert.equal(isRegisteredSharedResource(material), true);
    assert.equal(isRegisteredSharedResource(texture), true);
    assert.equal(material.userData?.[SHARED_RESOURCE_FLAG], true);
    assert.equal((geometry as unknown as Shared).userData?.[SHARED_RESOURCE_FLAG], true);
    resetSharedResourceRegistry();
    assert.equal(sharedResourceCount(), 0);
  });

  it('disposeSharedResources 解除所有舊 renderer 監聽器（切島 10 次也不會疊加）', () => {
    resetSharedResourceRegistry();
    pending = [];
    const resources = makeSharedResources();
    registerSharedResources(resources);

    for (let pass = 1; pass <= 10; pass += 1) {
      // 掛載：新的 renderer 因為繪製共用資源，各掛上一個 dispose 監聽器。
      simulateRendererPass(resources);
      for (const resource of resources) {
        assert.equal(liveListenerCount(resource), 1, `第 ${pass} 輪掛載後應只有一個監聽器`);
      }
      // 卸載：IslandCanvas／SceneResourceCleanup 收掉 renderer 後統一釋放共用資源。
      assert.equal(disposeSharedResources(), resources.length);
      for (const resource of resources) {
        assert.equal(liveListenerCount(resource), 0, `第 ${pass} 輪卸載後不得殘留舊 renderer 監聽器`);
      }
      pending = [];
    }
  });

  it('沒有呼叫 disposeSharedResources 時監聽器會隨切換次數累積（洩漏成因）', () => {
    resetSharedResourceRegistry();
    pending = [];
    const [material] = makeSharedResources();
    for (let pass = 1; pass <= 5; pass += 1) simulateRendererPass([material]);
    assert.equal(liveListenerCount(material), 5);
    pending = [];
  });

  it('資源被釋放後仍留在登記表，下一次切換照樣解除新的監聽器', () => {
    resetSharedResourceRegistry();
    pending = [];
    const [material] = makeSharedResources();
    registerSharedResources([material]);
    simulateRendererPass([material]);
    disposeSharedResources();
    simulateRendererPass([material]);
    assert.equal(liveListenerCount(material), 1);
    disposeSharedResources();
    assert.equal(liveListenerCount(material), 0);
    pending = [];
  });
});

describe('Canvas 卸載掛勾', () => {
  it('IslandCanvas 與 SceneResourceCleanup 都會在 renderer 收攤後釋放共用資源', () => {
    const canvas = read('src/components/world/shared/IslandCanvas.tsx');
    assert.match(canvas, /import \{ disposeSharedResources \} from '\.\.\/\.\.\/\.\.\/utils\/sharedResourceRegistry';/);
    assert.match(canvas, /useEffect\(\(\) => \(\) => \{ disposeSharedResources\(\); \}, \[\]\);/);
    const resources = read('src/utils/threeResources.tsx');
    assert.match(resources, /disposeSharedResources\(\)/);
    // 共用材質標記一律走登記表，才能被 Canvas 卸載流程一起釋放。
    assert.match(resources, /export function markSharedMaterials\(materials: Iterable<THREE\.Material>\) \{\s*registerSharedResources\(materials\);/);
    assert.match(resources, /disposeSceneResources\(scene, \{ keepMaterials, keepGeometries \}\);\s*[\s\S]*?disposeSharedResources\(\);/);
  });

  it('場景卸載時跳過登記在案的共用幾何與共用貼圖', () => {
    const resources = read('src/utils/threeResources.tsx');
    assert.match(resources, /!isRegisteredSharedResource\(geometry\)\) geometry\.dispose\(\)/);
    assert.match(resources, /value instanceof THREE\.Texture && !isRegisteredSharedResource\(value\)/);
  });
});
