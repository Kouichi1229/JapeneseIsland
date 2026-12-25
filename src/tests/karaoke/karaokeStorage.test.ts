import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  KARAOKE_ISLAND_ID,
  KARAOKE_OFFSET_KEY,
  KARAOKE_PITCH_ACCENT_KEY,
  KARAOKE_RECORD_KEY,
} from "@/features/karaoke/constants";
import {
  readKaraokeOffset,
  readKaraokePitchAccent,
  readKaraokeRecords,
  saveKaraokeOffset,
  saveKaraokePitchAccent,
  saveKaraokeRecord,
} from "@/features/karaoke/persistence/karaokeRecordsStorage";
import { karaokeCoins, karaokeTitle } from "@/features/karaoke/engine/karaokeAwards";
import {
  ONBOARDING_STORAGE_KEY,
  SECRET_ISLAND_ID,
  SECRET_ISLAND_STORAGE_KEY,
} from "@/features/canal/constants";
import {
  readOnboardingDone,
  readSecretIslandUnlocked,
  writeOnboardingDone,
  writeSecretIslandUnlocked,
} from "@/features/canal/persistence/canalStorage";
import { canalUnlockStatus } from "@/features/canal/selectors/canalUnlock";
import { createDefaultProgress } from "@/features/progress/persistence/progressMigration";

class MemoryStorage {
  private readonly map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

describe("卡啦 OK 島存檔", () => {
  it("三個既有 key 未被更名", () => {
    assert.equal(KARAOKE_ISLAND_ID, "karaoke-island");
    assert.equal(KARAOKE_RECORD_KEY, "jli-karaoke-records");
    assert.equal(KARAOKE_OFFSET_KEY, "jli-karaoke-offsets");
    assert.equal(KARAOKE_PITCH_ACCENT_KEY, "jli-karaoke-pitch-accent");
  });

  it("單曲紀錄只保留最高準確度", () => {
    const storage = new MemoryStorage();
    const low = { accuracy: 60, title: "練習生", coins: 15, playedAt: "2026-01-01T00:00:00.000Z" };
    const high = { accuracy: 91, title: "歌姬", coins: 23, playedAt: "2026-01-02T00:00:00.000Z" };
    saveKaraokeRecord("song-a", high, storage);
    const map = saveKaraokeRecord("song-a", low, storage);
    assert.equal(map["song-a"]?.accuracy, 91);
    assert.equal(readKaraokeRecords(storage)["song-a"]?.title, "歌姬");
  });

  it("時間軸偏移可寫入與讀回，歸零時移除該曲", () => {
    const storage = new MemoryStorage();
    saveKaraokeOffset("song-a", 1.26, storage);
    assert.equal(readKaraokeOffset("song-a", storage), 1.3);
    assert.equal(readKaraokeOffset("song-b", storage), 0);
    saveKaraokeOffset("song-a", 0, storage);
    assert.equal(readKaraokeOffset("song-a", storage), 0);
  });

  it("高低音標示預設開啟，壞值回退預設", () => {
    const storage = new MemoryStorage();
    assert.equal(readKaraokePitchAccent(storage), true);
    saveKaraokePitchAccent(false, storage);
    assert.equal(readKaraokePitchAccent(storage), false);
  });

  it("稱號與金幣規則維持原值", () => {
    assert.equal(karaokeTitle(95, 2024), "令和 J-POP 歌姬／歌王");
    assert.equal(karaokeTitle(95, 2010), "平成國民金曲歌姬／歌王");
    assert.equal(karaokeTitle(95, 1990), "昭和演歌之星");
    assert.equal(karaokeTitle(80, 2024), "紅白歌合戰新人賞");
    assert.equal(karaokeTitle(0, 2024), "勇敢開唱的音痴勇者");
    assert.equal(karaokeCoins(0), 5);
    assert.equal(karaokeCoins(100), 25);
  });
});

describe("秘境運河長島", () => {
  it("既有 key 未被更名", () => {
    assert.equal(SECRET_ISLAND_ID, "photogenic-canal-island");
    assert.equal(SECRET_ISLAND_STORAGE_KEY, "jli-canal-island-unlocked");
    assert.equal(ONBOARDING_STORAGE_KEY, "jli-onboarding-done");
  });

  it("旗標讀寫沿用 '1' 格式", () => {
    const storage = new MemoryStorage();
    assert.equal(readSecretIslandUnlocked(storage), false);
    writeSecretIslandUnlocked(storage);
    assert.equal(storage.getItem(SECRET_ISLAND_STORAGE_KEY), "1");
    assert.equal(readSecretIslandUnlocked(storage), true);
    assert.equal(readOnboardingDone(storage), false);
    writeOnboardingDone(storage);
    assert.equal(readOnboardingDone(storage), true);
  });

  it("三個條件任一達標即解鎖", () => {
    const empty = canalUnlockStatus(createDefaultProgress());
    assert.equal(empty.unlocked, false);
    assert.deepEqual(empty.conditions.map((condition) => condition.done), [false, false, false]);

    const quizDone = canalUnlockStatus({
      ...createDefaultProgress(),
      completedQuizIds: ["q1", "q2", "q3", "q4", "q5"],
    });
    assert.equal(quizDone.unlocked, true);

    const spotDone = canalUnlockStatus({
      ...createDefaultProgress(),
      visitedSpotIds: ["a", "b", "c"],
    });
    assert.equal(spotDone.unlocked, true);

    const shopDone = canalUnlockStatus({
      ...createDefaultProgress(),
      purchasedSouvenirIds: ["souvenir-a"],
    });
    assert.equal(shopDone.unlocked, true);
  });
});
