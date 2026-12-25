/**
 * 全站單例 Draco 解碼器。
 *
 * 每位戀愛島 NPC 各自 `new DRACOLoader()` 時，`setDecoderPath` 與解碼 Worker
 * 都會重新初始化一次；手機端同時三位 NPC 就等於多養一份 WASM 解碼器。
 * 這裡改成引用計數的共用實例：`acquireDracoLoader()` 取得同一個實例，
 * `releaseDracoLoader()` 歸還；最後一位使用者離開才 dispose，
 * 因此卸載單一 NPC 不會誤殺其他角色仍在用的解碼 Worker。
 */
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export const DRACO_DECODER_PATH = '/draco/';

export type DracoLoaderStats = {
  /** 目前仍持有實例的使用者數量。 */
  users: number;
  /** 這個頁面生命週期內實際建立過的實例數量（正常情況永遠是 1）。 */
  created: number;
  /** 是否還有可用的共用實例。 */
  active: boolean;
};

let loader: DRACOLoader | null = null;
let users = 0;
let created = 0;

/** 取得共用解碼器；每次呼叫都必須配對一次 `releaseDracoLoader()`。 */
export function acquireDracoLoader(): DRACOLoader {
  if (!loader) {
    const instance = new DRACOLoader();
    instance.setDecoderPath(DRACO_DECODER_PATH);
    loader = instance;
    created += 1;
  }
  users += 1;
  return loader;
}

/** 歸還共用解碼器；最後一位使用者離開時才真正釋放 Worker。 */
export function releaseDracoLoader(): void {
  if (users === 0) return;
  users -= 1;
  if (users > 0) return;
  const instance = loader;
  loader = null;
  instance?.dispose();
}

export function getDracoLoaderStats(): DracoLoaderStats {
  return { users, created, active: loader !== null };
}

/** 測試專用：清空殘留狀態，讓每個案例都從「尚未建立」開始。 */
export function resetDracoLoaderForTests(): void {
  const instance = loader;
  loader = null;
  users = 0;
  created = 0;
  instance?.dispose();
}
