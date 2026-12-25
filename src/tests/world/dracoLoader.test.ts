import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import {
  DRACO_DECODER_PATH,
  acquireDracoLoader,
  getDracoLoaderStats,
  releaseDracoLoader,
  resetDracoLoaderForTests,
} from '@/utils/dracoLoader';

afterEach(() => resetDracoLoaderForTests());

describe('單例 DRACOLoader', () => {
  it('多次 acquire 拿到同一個實例，且只建立一次解碼器', () => {
    const first = acquireDracoLoader();
    const second = acquireDracoLoader();
    assert.equal(first, second);
    const stats = getDracoLoaderStats();
    assert.equal(stats.created, 1);
    assert.equal(stats.users, 2);
    assert.equal(stats.active, true);
    assert.equal(DRACO_DECODER_PATH, '/draco/');
  });

  it('卸載單一使用者不會釋放仍在共用的解碼器', () => {
    acquireDracoLoader();
    acquireDracoLoader();
    acquireDracoLoader();
    releaseDracoLoader();
    releaseDracoLoader();
    const stats = getDracoLoaderStats();
    assert.equal(stats.users, 1);
    assert.equal(stats.active, true);
  });

  it('最後一位使用者歸還後才釋放；再次 acquire 會重建新實例', () => {
    const first = acquireDracoLoader();
    releaseDracoLoader();
    assert.deepEqual(getDracoLoaderStats(), { users: 0, created: 1, active: false });
    const second = acquireDracoLoader();
    assert.notEqual(second, first);
    assert.deepEqual(getDracoLoaderStats(), { users: 1, created: 2, active: true });
  });

  it('多餘的 release 不會把引用計數壓成負數', () => {
    acquireDracoLoader();
    releaseDracoLoader();
    releaseDracoLoader();
    assert.equal(getDracoLoaderStats().users, 0);
  });
});
