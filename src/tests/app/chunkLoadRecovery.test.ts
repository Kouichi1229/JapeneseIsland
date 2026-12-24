import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  CHUNK_RELOAD_COOLDOWN_MS,
  CHUNK_RELOAD_STORAGE_KEY,
  clearAutoReloadFlag,
  isChunkLoadError,
  shouldAutoReload,
  type ChunkReloadStorage,
} from '@/utils/chunkLoadRecovery';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

function memoryStorage(): ChunkReloadStorage & { value: string | null } {
  return {
    value: null,
    getItem(key: string) {
      return key === CHUNK_RELOAD_STORAGE_KEY ? this.value : null;
    },
    setItem(key: string, value: string) {
      if (key === CHUNK_RELOAD_STORAGE_KEY) this.value = value;
    },
    removeItem(key: string) {
      if (key === CHUNK_RELOAD_STORAGE_KEY) this.value = null;
    },
  };
}

describe('ChunkLoadError 自動重整保護', () => {
  it('辨識 webpack／Vite／瀏覽器原生的 chunk 載入失敗', () => {
    assert.equal(isChunkLoadError(new Error('Loading chunk 1234 failed.')), true);
    const webpack = new Error('Loading chunk vendors failed.');
    webpack.name = 'ChunkLoadError';
    assert.equal(isChunkLoadError(webpack), true);
    assert.equal(isChunkLoadError(new Error('Failed to fetch dynamically imported module: /_next/x.js')), true);
    assert.equal(isChunkLoadError(new TypeError('Importing a module script failed.')), true);
    assert.equal(isChunkLoadError(new Error('Loading CSS chunk 9 failed.')), true);
  });

  it('不相關的錯誤不會觸發重整', () => {
    assert.equal(isChunkLoadError(new Error('Cannot read properties of undefined')), false);
    assert.equal(isChunkLoadError(undefined), false);
    assert.equal(isChunkLoadError('boom'), false);
  });

  it('冷卻窗內只自動重整一次，避免無限重整迴圈', () => {
    const storage = memoryStorage();
    assert.equal(shouldAutoReload(storage, 1_000), true);
    assert.equal(shouldAutoReload(storage, 1_000 + CHUNK_RELOAD_COOLDOWN_MS - 1), false);
    assert.equal(shouldAutoReload(storage, 1_000 + CHUNK_RELOAD_COOLDOWN_MS + 1), true);
    clearAutoReloadFlag(storage);
    assert.equal(storage.value, null);
  });

  it('sessionStorage 被封鎖時仍允許重整一次', () => {
    const broken: ChunkReloadStorage = {
      getItem() { throw new Error('blocked'); },
      setItem() { throw new Error('blocked'); },
      removeItem() { throw new Error('blocked'); },
    };
    assert.equal(shouldAutoReload(broken, 5_000), true);
    assert.doesNotThrow(() => clearAutoReloadFlag(broken));
  });
});

describe('全局守衛元件接線', () => {
  const guard = read('src/components/layout/ChunkLoadReloadGuard.tsx');
  const layout = read('src/app/layout.tsx');

  it('同時監聽 error 與 unhandledrejection，並呼叫 window.location.reload()', () => {
    assert.match(guard, /window\.addEventListener\('error', onError\)/);
    assert.match(guard, /window\.addEventListener\('unhandledrejection', onRejection\)/);
    assert.match(guard, /window\.location\.reload\(\)/);
    assert.match(guard, /shouldAutoReload\(window\.sessionStorage\)/);
  });

  it('頁面穩定後清除旗標，RootLayout 有掛載守衛', () => {
    assert.match(guard, /clearAutoReloadFlag\(window\.sessionStorage\)/);
    assert.match(layout, /import ChunkLoadReloadGuard/);
    assert.match(layout, /<ChunkLoadReloadGuard \/>/);
  });
});
