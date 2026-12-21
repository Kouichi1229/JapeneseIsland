import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_APPEARANCE, STARTER_COSMETIC_IDS } from "@/data/cosmetics";
import {
  DAILY_TREASURE_STORAGE_PREFIX,
  DEV_SNAPSHOT_STORAGE_KEY,
  LEGACY_CHARACTER_STORAGE_KEY,
  PROGRESS_STORAGE_KEY,
  YATAI_TASTING_STORAGE_KEY,
} from "@/features/progress/constants";
import { createDefaultProgress } from "@/features/progress/persistence/progressMigration";
import {
  clearDevSnapshot,
  hasDevSnapshot,
  readDevSnapshot,
  readStoredProgress,
  readTreasureIds,
  readYataiTastings,
  writeDevSnapshotIfAbsent,
  writeStoredProgress,
  writeTreasureIds,
  writeYataiTastings,
  type ProgressStorageLike,
} from "@/features/progress/persistence/progressStorage";
import type { UserProgress } from "@/types";

/** 測試用 localStorage 替身；可模擬無痕模式（讀取失敗）與 quota 爆掉（寫入失敗）。 */
class MemoryStorage implements ProgressStorageLike {
  private readonly map = new Map<string, string>();
  failReads = false;
  failWrites = false;

  get length(): number {
    return this.map.size;
  }

  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }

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

describe("LocalStorage key 紅線", () => {
  it("既有存檔 key 不得更改", () => {
    assert.equal(PROGRESS_STORAGE_KEY, "jli-progress");
    assert.equal(LEGACY_CHARACTER_STORAGE_KEY, "jli-character");
    assert.equal(DEV_SNAPSHOT_STORAGE_KEY, "jli-dev-previous-progress");
    assert.equal(DAILY_TREASURE_STORAGE_PREFIX, "jli-daily-treasure:");
    assert.equal(YATAI_TASTING_STORAGE_KEY, "jli-canal-yatai-tastings");
  });
});

describe("主進度讀寫（readStoredProgress／writeStoredProgress）", () => {
  it("沒有存檔時回傳 null，讓呼叫端使用記憶體預設值", () => {
    assert.equal(readStoredProgress(new MemoryStorage()), null);
    assert.equal(readStoredProgress(null), null);
  });

  it("讀取缺新欄位的舊版存檔並補齊預設值", () => {
    const storage = new MemoryStorage();
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ coins: 42, completedQuizIds: ["adj-1"], appearance: { shirtColor: "#b9433c" } }),
    );

    const progress = readStoredProgress(storage);

    assert.equal(progress?.coins, 42);
    assert.deepEqual(progress?.completedQuizIds, ["adj-1"]);
    assert.deepEqual(progress?.emaWishes, []);
    assert.deepEqual(progress?.omikujiTies, []);
    assert.deepEqual(progress?.culturalGoshuin, []);
    assert.equal(progress?.appearance.outfit, "miko");
  });

  it("只有舊版 jli-character 時仍能還原外觀", () => {
    const storage = new MemoryStorage();
    storage.setItem(LEGACY_CHARACTER_STORAGE_KEY, JSON.stringify({ shirtColor: "#668b58" }));

    const progress = readStoredProgress(storage);

    assert.equal(progress?.appearance.outfit, "matcha-cape");
    assert.equal(progress?.coins, 0);
    assert.deepEqual(progress?.emaWishes, []);
  });

  it("壞 JSON 回退 null 且不拋出例外", () => {
    const storage = new MemoryStorage();
    storage.setItem(PROGRESS_STORAGE_KEY, "{not-json");
    assert.equal(readStoredProgress(storage), null);
  });

  it("讀取失敗（無痕模式）回退 null 且不拋出例外", () => {
    const storage = new MemoryStorage();
    storage.failReads = true;
    assert.equal(readStoredProgress(storage), null);
  });

  it("寫入同時更新主存檔與舊版外觀 key，並可原樣讀回", () => {
    const storage = new MemoryStorage();
    const progress: UserProgress = {
      ...createDefaultProgress(),
      coins: 314,
      completedGrammarIds: ["g1"],
    };

    assert.equal(writeStoredProgress(progress, storage), true);

    const rawMain = storage.raw(PROGRESS_STORAGE_KEY);
    assert.ok(rawMain);
    assert.equal(JSON.parse(rawMain as string).coins, 314);
    assert.deepEqual(JSON.parse(storage.raw(LEGACY_CHARACTER_STORAGE_KEY) as string), progress.appearance);

    const restored = readStoredProgress(storage);
    assert.equal(restored?.coins, 314);
    assert.deepEqual(restored?.completedGrammarIds, ["g1"]);
  });

  it("寫入失敗（quota）回傳 false 且不拋出例外", () => {
    const storage = new MemoryStorage();
    storage.failWrites = true;
    assert.equal(writeStoredProgress(createDefaultProgress(), storage), false);
  });

  it("御朱印、御守、金幣與換裝在寫入後完整保留", () => {
    const storage = new MemoryStorage();
    const progress: UserProgress = {
      ...createDefaultProgress(),
      coins: 88,
      culturalGoshuin: [
        { shrineId: "fushimi-inari", collectedAtISO: "2026-12-21T00:00:00.000Z", eraLabel: "令和8年", designVersion: 1 },
      ],
      purchasedOmamoriIds: ["omamori:gakugyo"],
      unlockedCosmetics: [...STARTER_COSMETIC_IDS, "outfit:miko"],
      appearance: { ...DEFAULT_APPEARANCE, outfit: "miko", shirtColor: "#b9433c" },
    };

    writeStoredProgress(progress, storage);
    const restored = readStoredProgress(storage);

    assert.deepEqual(restored?.culturalGoshuin, progress.culturalGoshuin);
    assert.deepEqual(restored?.purchasedOmamoriIds, ["omamori:gakugyo"]);
    assert.ok(restored?.unlockedCosmetics.includes("outfit:miko"));
    assert.equal(restored?.appearance.outfit, "miko");
    assert.equal(restored?.coins, 88);
  });
});

describe("開發快照（devAllUnlock 還原點）", () => {
  it("只保留第一次的還原點，並可讀取與清除", () => {
    const storage = new MemoryStorage();
    const first = { progress: { ...createDefaultProgress(), coins: 1 }, secretUnlocked: "1" };
    const second = { progress: { ...createDefaultProgress(), coins: 99999 }, secretUnlocked: null };

    assert.equal(writeDevSnapshotIfAbsent(first, storage), true);
    assert.equal(writeDevSnapshotIfAbsent(second, storage), false);
    assert.equal(hasDevSnapshot(storage), true);

    const snapshot = readDevSnapshot(storage);
    assert.equal(snapshot?.progress.coins, 1);
    assert.equal(snapshot?.secretUnlocked, "1");

    clearDevSnapshot(storage);
    assert.equal(hasDevSnapshot(storage), false);
    assert.equal(readDevSnapshot(storage), null);
  });

  it("壞掉的開發快照回傳 null", () => {
    const storage = new MemoryStorage();
    storage.setItem(DEV_SNAPSHOT_STORAGE_KEY, "{oops");
    assert.equal(readDevSnapshot(storage), null);
  });
});

describe("每日尋寶存檔（獨立 key，不寫入 jli-progress）", () => {
  it("只讀當天資料並清掉更早日期的 key", () => {
    const storage = new MemoryStorage();
    storage.setItem(`${DAILY_TREASURE_STORAGE_PREFIX}2026-12-19`, JSON.stringify(["old"]));
    storage.setItem(`${DAILY_TREASURE_STORAGE_PREFIX}2026-12-21`, JSON.stringify(["a", 1, "b"]));

    assert.deepEqual(readTreasureIds("2026-12-21", storage), ["a", "b"]);
    assert.equal(storage.raw(`${DAILY_TREASURE_STORAGE_PREFIX}2026-12-19`), null);
    assert.ok(storage.raw(`${DAILY_TREASURE_STORAGE_PREFIX}2026-12-21`));
  });

  it("可寫入並讀回", () => {
    const storage = new MemoryStorage();
    writeTreasureIds("2026-12-21", ["a"], storage);
    assert.deepEqual(readTreasureIds("2026-12-21", storage), ["a"]);
  });

  it("沒有日期或壞 JSON 時回傳空陣列", () => {
    const storage = new MemoryStorage();
    assert.deepEqual(readTreasureIds("", storage), []);
    storage.setItem(`${DAILY_TREASURE_STORAGE_PREFIX}2026-12-21`, "{oops");
    assert.deepEqual(readTreasureIds("2026-12-21", storage), []);
  });
});

describe("屋台試吃存檔（獨立 key，不新增 UserProgress 欄位）", () => {
  it("過濾未知食物 ID 並去重", () => {
    const storage = new MemoryStorage();
    storage.setItem(YATAI_TASTING_STORAGE_KEY, JSON.stringify(["dango", "dango", "pizza"]));
    assert.deepEqual(readYataiTastings(storage), ["dango"]);
  });

  it("可寫入並讀回", () => {
    const storage = new MemoryStorage();
    writeYataiTastings(["dango", "apple"], storage);
    assert.deepEqual(readYataiTastings(storage), ["dango", "apple"]);
  });
});
