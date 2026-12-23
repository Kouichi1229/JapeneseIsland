import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LOVE_ACCESS_CODE,
  LOVE_ISLAND_ID,
  LOVE_UNLOCK_STORAGE_KEY,
  clearLoveIslandUnlocked,
  isLoveAccessCode,
  parseLoveUnlockParam,
  readLoveIslandUnlocked,
  tryUnlockLoveIsland,
  writeLoveIslandUnlocked,
  type LoveStorageLike,
} from "@/features/love/persistence/loveAccess";

class MemoryStorage implements LoveStorageLike {
  private readonly map = new Map<string, string>();
  failReads = false;
  failWrites = false;

  getItem(key: string): string | null {
    if (this.failReads) throw new Error("read blocked");
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.failWrites) throw new Error("quota exceeded");
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  raw(key: string): string | null {
    return this.map.get(key) ?? null;
  }
}

describe("戀愛心動島站長碼", () => {
  it("站長碼固定為 LOVE2026，且儲存 key 不與主存檔衝突", () => {
    assert.equal(LOVE_ACCESS_CODE, "LOVE2026");
    assert.equal(LOVE_UNLOCK_STORAGE_KEY, "jli_dev_love_island");
    assert.equal(LOVE_ISLAND_ID, "love-island");
  });

  it("比對站長碼時忽略空白與大小寫", () => {
    assert.equal(isLoveAccessCode("LOVE2026"), true);
    assert.equal(isLoveAccessCode("  love2026 "), true);
    assert.equal(isLoveAccessCode("LOVE2025"), false);
    assert.equal(isLoveAccessCode(""), false);
  });

  it("支援 ?unlock=LOVE2026 與 #unlock=love2026", () => {
    assert.equal(parseLoveUnlockParam("?unlock=LOVE2026"), true);
    assert.equal(parseLoveUnlockParam("?foo=1&unlock=love2026"), true);
    assert.equal(parseLoveUnlockParam("#unlock=LOVE2026"), true);
    assert.equal(parseLoveUnlockParam("?unlock=NOPE"), false);
    assert.equal(parseLoveUnlockParam(""), false);
  });

  it("未解鎖時讀取為 false，成功輸入後寫入 true", () => {
    const storage = new MemoryStorage();
    assert.equal(readLoveIslandUnlocked(storage), false);
    assert.equal(tryUnlockLoveIsland("LOVE2026", storage), true);
    assert.equal(storage.raw(LOVE_UNLOCK_STORAGE_KEY), "true");
    assert.equal(readLoveIslandUnlocked(storage), true);
  });

  it("錯誤站長碼不會寫入任何旗標", () => {
    const storage = new MemoryStorage();
    assert.equal(tryUnlockLoveIsland("POKA-DEV-ALL", storage), false);
    assert.equal(storage.raw(LOVE_UNLOCK_STORAGE_KEY), null);
  });

  it("無痕模式或 quota 爆掉時安全降級", () => {
    const storage = new MemoryStorage();
    storage.failReads = true;
    assert.equal(readLoveIslandUnlocked(storage), false);
    storage.failReads = false;
    storage.failWrites = true;
    assert.equal(writeLoveIslandUnlocked(storage), false);
    assert.equal(readLoveIslandUnlocked(storage), false);
    assert.doesNotThrow(() => clearLoveIslandUnlocked(storage));
  });

  it("也接受舊版以 1 表示的旗標，清除後回到 false", () => {
    const storage = new MemoryStorage();
    storage.setItem(LOVE_UNLOCK_STORAGE_KEY, "1");
    assert.equal(readLoveIslandUnlocked(storage), true);
    clearLoveIslandUnlocked(storage);
    assert.equal(readLoveIslandUnlocked(storage), false);
  });
});
