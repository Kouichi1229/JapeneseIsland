import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  attachAllModuleStates,
  persistSplitModuleStates,
  splitAllModuleStates,
  type SaveCodeStorages,
} from "@/features/progress/persistence/saveCodeBundle";
import {
  createDefaultProgress,
  decodeSaveCode,
  encodeSaveCode,
  normalizeProgress,
} from "@/features/progress/persistence/progressMigration";
import { PROGRESS_STORAGE_KEY } from "@/features/progress/constants";
import { writeStoredProgress } from "@/features/progress/persistence/progressStorage";
import {
  createDefaultSave,
  progressMigration,
} from "@/utils/vocabRpg/progressMigration";
import {
  readVocabRpgSave,
  writeVocabRpgSave,
} from "@/utils/vocabRpg/storage";
import { VOCAB_RPG_STORAGE_KEY } from "@/utils/vocabRpg/constants";
import {
  createDefaultCultureProgress,
  loadCultureProgress,
  saveCultureProgress,
} from "@/features/culture/persistence/cultureStorage";
import { CULTURE_STORAGE_KEY } from "@/features/culture/constants";
import { migrateCultureProgress } from "@/features/culture/persistence/cultureMigration";
import {
  LOVE_PROFILE_STORAGE_KEY,
  createLovePlayerProfile,
  readLovePlayerProfile,
  writeLovePlayerProfile,
} from "@/features/love/persistence/loveProfileStorage";
import {
  LOVE_CG_STORAGE_KEY,
  readLoveCgSaveState,
  unlockLoveCg,
} from "@/features/love/persistence/loveCgStorage";
import type { UserProgress } from "@/types";

/** 同時滿足所有領域 storage 介面（含 ProgressStorageLike 的列舉需求）。 */
class MemoryStorage {
  private readonly map = new Map<string, string>();

  get length(): number {
    return this.map.size;
  }

  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  snapshot(): Record<string, string> {
    return Object.fromEntries(this.map);
  }
}

function stores(storage: MemoryStorage): SaveCodeStorages {
  return {
    okinawa: storage,
    love: storage,
    loveProfile: storage,
    loveCgs: storage,
    culture: storage,
    vocabRpg: storage,
  };
}

const RPG_SAVE = progressMigration({
  unlockedChapters: ["ch1", "ch2"],
  clearedStages: { "ch1-stage-1": 3, "ch1-stage-2": 2 },
  ownedWeapons: ["wooden_ema", "gold_fan"],
  ownedTalismans: ["maneki_bell"],
  equippedWeapon: "gold_fan",
  equippedTalisman: "maneki_bell",
  consumables: { matcha_daifuku: 2 },
  chapterWrongWordIds: { ch1: ["n5-001", "n5-002"] },
});

const CULTURE_SAVE = migrateCultureProgress({
  schemaVersion: 1,
  exploredPrefectureIds: ["tokyo", "kyoto"],
  visitedShrineIds: ["fushimi-inari"],
  completedShrineEggIds: ["fushimi-omokaru"],
  collectedGoshuin: [
    {
      shrineId: "fushimi-inari",
      collectedAtISO: "2026-01-01T00:00:00.000Z",
      eraLabel: "令和8年",
      designVersion: 1,
    },
  ],
  completedCraftIds: ["matcha"],
  unlockedRewardIds: ["scroll-of-matcha"],
  geographyQuizBestStreak: 5,
  silhouetteQuizBestStreak: 3,
  geographyMasterGoshuinUnlocked: true,
}).progress;

const PLAYER_PROFILE = createLovePlayerProfile("コウイチ", "くん");

describe("JLI1- 存檔碼：舊版缺少新模組欄位", () => {
  it("匯入後保有本機既有的 RPG 裝備、文化進度與主人翁名片", () => {
    const local = new MemoryStorage();
    writeVocabRpgSave(RPG_SAVE, local);
    saveCultureProgress(local, CULTURE_SAVE);
    writeLovePlayerProfile(PLAYER_PROFILE, local);
    unlockLoveCg("haru_heart2", local, null);

    // 舊版存檔碼：只有 jli-progress 核心欄位，沒有 vocabRpg／culture／loveProfile。
    const legacyCode = encodeSaveCode(createDefaultProgress());
    const states = splitAllModuleStates(decodeSaveCode(legacyCode));

    assert.equal(states.vocabRpg, null);
    assert.equal(states.culture, null);
    assert.equal(states.loveProfilePresent, false);
    assert.equal(states.loveProfile, null);
    assert.equal(states.loveCgsPresent, false);
    assert.equal(states.loveCgs, null);

    persistSplitModuleStates(states, stores(local));

    assert.deepEqual(readVocabRpgSave(local), RPG_SAVE);
    assert.deepEqual(loadCultureProgress(local).progress, CULTURE_SAVE);
    assert.deepEqual(readLovePlayerProfile(local), PLAYER_PROFILE);
    // 舊碼缺少 loveCgs 欄位時，本機已解鎖的 CG 不會被清掉。
    assert.deepEqual(readLoveCgSaveState(local, null).unlockedCgIds, ["haru_heart2"]);
  });

  it("核心進度仍可正常還原，且不帶任何模組欄位", () => {
    const progress: UserProgress = {
      ...createDefaultProgress(),
      coins: 88,
      completedQuizIds: ["adj-1"],
    };
    const states = splitAllModuleStates(decodeSaveCode(encodeSaveCode(progress)));

    for (const key of ["vocabRpg", "culture", "loveProfile", "loveCgs", "okinawa", "love"]) {
      assert.equal(key in states.rest, false, `rest 不應含 ${key}`);
    }
    assert.equal(normalizeProgress(states.rest as Partial<UserProgress>).coins, 88);
  });
});

describe("JLI1- 存檔碼：新版完整往返", () => {
  it("RPG 裝備、道具、星數、錯題、文化進度與名片 100% 還原", () => {
    const source = new MemoryStorage();
    writeVocabRpgSave(RPG_SAVE, source);
    saveCultureProgress(source, CULTURE_SAVE);
    writeLovePlayerProfile(PLAYER_PROFILE, source);

    const progress: UserProgress = { ...createDefaultProgress(), coins: 321 };
    const attached = attachAllModuleStates(progress, stores(source));
    const code = encodeSaveCode(attached);
    assert.ok(code.startsWith("JLI1-"));

    const states = splitAllModuleStates(decodeSaveCode(code));
    assert.deepEqual(states.vocabRpg, RPG_SAVE);
    assert.deepEqual(states.culture, CULTURE_SAVE);
    assert.equal(states.loveProfilePresent, true);
    assert.deepEqual(states.loveProfile, PLAYER_PROFILE);

    const target = new MemoryStorage();
    persistSplitModuleStates(states, stores(target));

    assert.deepEqual(readVocabRpgSave(target), RPG_SAVE);
    assert.deepEqual(loadCultureProgress(target).progress, CULTURE_SAVE);
    assert.deepEqual(readLovePlayerProfile(target), PLAYER_PROFILE);
    assert.equal(normalizeProgress(states.rest as Partial<UserProgress>).coins, 321);
  });

  it("匯出時各模組狀態寫在獨立 key，不改動 jli-progress 結構", () => {
    const storage = new MemoryStorage();
    writeVocabRpgSave(RPG_SAVE, storage);
    saveCultureProgress(storage, CULTURE_SAVE);

    const progress: UserProgress = { ...createDefaultProgress(), coins: 12 };
    const attached = attachAllModuleStates(progress, stores(storage));

    assert.equal(attached.coins, progress.coins);
    assert.deepEqual(attached.completedQuizIds, progress.completedQuizIds);
    assert.equal(attached.updatedAt, progress.updatedAt);
    for (const key of ["vocabRpg", "culture", "loveProfile", "loveCgs", "okinawa", "love"]) {
      assert.equal(key in progress, false, `jli-progress 不應含 ${key}`);
    }

    // 只把核心進度寫回 jli-progress，包裝層欄位不得外洩。
    writeStoredProgress(progress, storage);
    const raw = JSON.parse(storage.getItem(PROGRESS_STORAGE_KEY) ?? "{}") as Record<string, unknown>;
    for (const key of ["vocabRpg", "culture", "loveProfile", "loveCgs", "okinawa", "love"]) {
      assert.equal(key in raw, false, `jli-progress 寫入後不應含 ${key}`);
    }
    assert.equal(raw.coins, 12);
  });
});

describe("JLI1- 存檔碼：心動相簿 CG 解鎖紀錄", () => {
  it("新版存檔碼完整往返，且不寫進 jli-progress", () => {
    const source = new MemoryStorage();
    unlockLoveCg("haru_heart2", source, null);
    unlockLoveCg("shion_heart2", source, null);

    const progress: UserProgress = { ...createDefaultProgress(), coins: 45 };
    const attached = attachAllModuleStates(progress, stores(source));
    const code = encodeSaveCode(attached);
    assert.ok(code.startsWith("JLI1-"));

    const states = splitAllModuleStates(decodeSaveCode(code));
    assert.equal(states.loveCgsPresent, true);
    assert.deepEqual(states.loveCgs, { version: 1, unlockedCgIds: ["haru_heart2", "shion_heart2"] });
    assert.equal("loveCgs" in states.rest, false);
    assert.equal(normalizeProgress(states.rest as Partial<UserProgress>).coins, 45);

    const target = new MemoryStorage();
    persistSplitModuleStates(states, stores(target));
    assert.deepEqual(readLoveCgSaveState(target, null).unlockedCgIds, ["haru_heart2", "shion_heart2"]);
    assert.equal(LOVE_CG_STORAGE_KEY, "jli_love_unlocked_cgs_v1");
  });

  it("壞掉的 loveCgs 欄位回到空相簿，不影響其他模組", () => {
    const states = splitAllModuleStates({ coins: 7, loveCgs: "not-an-object" });
    assert.equal(states.loveCgsPresent, true);
    assert.deepEqual(states.loveCgs, { version: 1, unlockedCgIds: [] });

    const storage = new MemoryStorage();
    assert.doesNotThrow(() => persistSplitModuleStates(states, stores(storage)));
    assert.deepEqual(readLoveCgSaveState(storage, null).unlockedCgIds, []);
  });
});

describe("JLI1- 存檔碼：壞資料經 migration 回到安全值", () => {
  it("格式異常的選填欄位不崩潰，並回退各領域預設值", () => {
    const parsed = {
      coins: 10,
      vocabRpg: "not-an-object",
      culture: { schemaVersion: 999, exploredPrefectureIds: ["nope"] },
      loveProfile: { name: 123, suffix: "不存在的後綴" },
    };

    const states = splitAllModuleStates(parsed);
    assert.deepEqual(states.vocabRpg, createDefaultSave());
    assert.deepEqual(states.culture, createDefaultCultureProgress());
    assert.equal(states.loveProfilePresent, true);
    assert.equal(states.loveProfile, null);

    const storage = new MemoryStorage();
    assert.doesNotThrow(() => persistSplitModuleStates(states, stores(storage)));
    assert.deepEqual(readVocabRpgSave(storage), createDefaultSave());
    assert.deepEqual(loadCultureProgress(storage).progress, createDefaultCultureProgress());
    assert.equal(readLovePlayerProfile(storage), null);
  });

  it("部分損壞的 RPG／文化欄位只丟棄壞項目，保留合法資料", () => {
    const states = splitAllModuleStates({
      vocabRpg: {
        clearedStages: { "ch1-stage-1": 99 },
        ownedWeapons: ["wooden_ema", "legendary_sword"],
        consumables: { matcha_daifuku: 1, unknown_item: 9 },
        chapterWrongWordIds: { ch1: ["n5-001", 42] },
      },
      culture: {
        schemaVersion: 1,
        exploredPrefectureIds: ["tokyo", "not-a-prefecture"],
        completedCraftIds: ["matcha", "unknown-craft"],
      },
    });

    assert.ok(states.vocabRpg);
    assert.deepEqual(states.vocabRpg?.ownedWeapons, ["wooden_ema"]);
    assert.deepEqual(states.vocabRpg?.clearedStages, { "ch1-stage-1": 3 });
    assert.deepEqual(states.vocabRpg?.consumables, { matcha_daifuku: 1 });
    assert.deepEqual(states.vocabRpg?.chapterWrongWordIds, { ch1: ["n5-001"] });

    assert.ok(states.culture);
    assert.deepEqual(states.culture?.exploredPrefectureIds, ["tokyo"]);
    assert.deepEqual(states.culture?.completedCraftIds, ["matcha"]);
  });

  it("非物件來源不會拋出例外", () => {
    for (const bad of [null, undefined, 42, "oops", []]) {
      assert.doesNotThrow(() => splitAllModuleStates(bad));
      const states = splitAllModuleStates(bad);
      assert.equal(states.vocabRpg, null);
      assert.equal(states.culture, null);
      assert.equal(states.loveProfilePresent, false);
    }
  });
});

describe("各獨立 key 未被更名或混用", () => {
  it("使用既有的 LocalStorage Key", () => {
    assert.equal(VOCAB_RPG_STORAGE_KEY, "jli_vocab_rpg_v1");
    assert.equal(CULTURE_STORAGE_KEY, "jli-culture-progress");
    assert.equal(LOVE_PROFILE_STORAGE_KEY, "love_island_player_profile");
  });
});
