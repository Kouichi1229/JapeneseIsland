import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  VISITED_ISLANDS_STORAGE_KEY,
  markIslandVisited,
  normalizeVisitedIslandIds,
  readVisitedIslandIds,
  type VisitedIslandsStorageLike,
} from "@/features/progress/persistence/visitedIslandsStorage";

class MemoryStorage implements VisitedIslandsStorageLike {
  private readonly map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  raw(key: string): string | null {
    return this.map.get(key) ?? null;
  }
}

describe("造訪紀錄 jli-visited-islands", () => {
  it("沿用既有 key，且沒有任何紀錄時回傳空清單", () => {
    assert.equal(VISITED_ISLANDS_STORAGE_KEY, "jli-visited-islands");
    assert.deepEqual(readVisitedIslandIds(new MemoryStorage()), []);
  });

  it("首次造訪會寫入，重複造訪不重寫也不重複", () => {
    const storage = new MemoryStorage();
    assert.deepEqual(markIslandVisited("kana-island", storage), ["kana-island"]);
    assert.deepEqual(markIslandVisited("verb-island", storage), ["kana-island", "verb-island"]);
    const before = storage.raw(VISITED_ISLANDS_STORAGE_KEY);
    assert.deepEqual(markIslandVisited("kana-island", storage), ["kana-island", "verb-island"]);
    assert.equal(storage.raw(VISITED_ISLANDS_STORAGE_KEY), before);
    assert.deepEqual(readVisitedIslandIds(storage), ["kana-island", "verb-island"]);
  });

  it("壞資料與非字串項目一律忽略，不會拋出例外", () => {
    const storage = new MemoryStorage();
    storage.setItem(VISITED_ISLANDS_STORAGE_KEY, "{not-json");
    assert.deepEqual(readVisitedIslandIds(storage), []);

    storage.setItem(VISITED_ISLANDS_STORAGE_KEY, JSON.stringify(["a", 42, null, "a", "b"]));
    assert.deepEqual(readVisitedIslandIds(storage), ["a", "b"]);
    assert.deepEqual(normalizeVisitedIslandIds({ not: "array" }), []);
  });

  it("沒有可用儲存體時仍回傳最新清單（私密瀏覽模式）", () => {
    assert.deepEqual(markIslandVisited("kana-island", null), ["kana-island"]);
  });
});
