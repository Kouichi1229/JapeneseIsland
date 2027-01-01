/**
 * 共用資源登記表（跨場景模組層級材質／幾何／貼圖）。
 *
 * three.js 的 WebGLRenderer 每次首次繪製某個資源，就會在資源上掛一個 `dispose` 監聽器
 * 來釋放自己的 GPU 端資料。模組層級的共用資源刻意不釋放，監聽器因此永遠留著，
 * 閉包抓著舊 renderer 的 WebGL context／program／uniform，切島幾次就洩漏幾顆 context。
 *
 * 這裡集中登記這些共用資源，Canvas 卸載（renderer 已 teardown）後呼叫
 * `disposeSharedResources()` 對每個資源 dispatch 一次 `dispose`：所有舊 renderer 的監聽器
 * 會自行解除並釋放 GPU 端資料。資源物件本身仍留在模組快取，下次繪製時 three 會自動重新
 * 上傳，外觀不變（代價是重新編譯 shader，可能有短暫卡頓）。
 *
 * 本檔為純 TS：不引入 three／react，只依賴結構型別，方便單元測試直接餵入假資源。
 */

export type SharedDisposableResource = {
  dispose: () => void;
  userData?: Record<string, unknown>;
};

export const SHARED_RESOURCE_FLAG = 'jliSharedResource';

const registry = new Set<SharedDisposableResource>();

function markShared(resource: SharedDisposableResource) {
  if (!resource.userData) return;
  resource.userData[SHARED_RESOURCE_FLAG] = true;
}

/** 登記共用資源（材質、幾何、貼圖皆可）。重複登記不會產生額外條目。 */
export function registerSharedResources(resources: Iterable<SharedDisposableResource>) {
  for (const resource of resources) {
    if (!resource || typeof resource.dispose !== 'function') continue;
    markShared(resource);
    registry.add(resource);
  }
}

/** 檢查某資源是否為登記在案的共用資源（場景卸載時必須跳過）。 */
export function isRegisteredSharedResource(resource: SharedDisposableResource | null | undefined): boolean {
  return Boolean(resource && registry.has(resource));
}

export function sharedResourceCount(): number {
  return registry.size;
}

/**
 * 解除所有舊 renderer 綁在共用資源上的 `dispose` 監聽器。
 * 回傳實際 dispatch 的資源數，方便測試與除錯；資源本身仍可繼續被繪製。
 */
export function disposeSharedResources(): number {
  let released = 0;
  for (const resource of registry) {
    try {
      resource.dispose();
      released += 1;
    } catch {
      // 已刪除或沒有 GPU 端資料的資源（例如純資料物件）不該中斷整批釋放。
    }
  }
  return released;
}

/** 測試專用：清空登記表，避免跨測試案例互相汙染。 */
export function resetSharedResourceRegistry() {
  registry.clear();
}
