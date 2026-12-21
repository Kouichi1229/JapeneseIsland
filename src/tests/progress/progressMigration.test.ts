import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_APPEARANCE, STARTER_COSMETIC_IDS } from "@/data/cosmetics";
import {
  createDefaultProgress,
  decodeSaveCode,
  encodeSaveCode,
  normalizeProgress,
  parseDevSnapshot,
} from "@/features/progress/persistence/progressMigration";
import type { CharacterAppearance, UserProgress } from "@/types";

describe("進度預設值（createDefaultProgress）", () => {
  it("建立空進度：金幣 0、收藏為空、外觀為預設值", () => {
    const progress = createDefaultProgress();
    assert.equal(progress.coins, 0);
    assert.deepEqual(progress.completedGrammarIds, []);
    assert.deepEqual(progress.completedQuizIds, []);
    assert.deepEqual(progress.incorrectQuizIds, []);
    assert.deepEqual(progress.earnedBadgeIslandIds, []);
    assert.deepEqual(progress.visitedSpotIds, []);
    assert.deepEqual(progress.purchasedSouvenirIds, []);
    assert.deepEqual(progress.purchasedOmamoriIds, []);
    assert.deepEqual(progress.emaWishes, []);
    assert.deepEqual(progress.omikujiTies, []);
    assert.deepEqual(progress.culturalGoshuin, []);
    assert.equal(progress.omikujiLastFreeDate, "");
    assert.equal(progress.dailyBottleCompletions, 0);
    assert.deepEqual(progress.appearance, DEFAULT_APPEARANCE);
    assert.ok(!Number.isNaN(Date.parse(progress.updatedAt)));
  });

  it("初始外觀涵蓋所有 STARTER_COSMETIC_IDS", () => {
    const progress = createDefaultProgress();
    for (const id of STARTER_COSMETIC_IDS) {
      assert.ok(progress.unlockedCosmetics.includes(id), `缺少初始外觀 ${id}`);
    }
  });

  it("每次呼叫回傳獨立陣列，不共用模組層常數", () => {
    const first = createDefaultProgress();
    const second = createDefaultProgress();
    first.unlockedCosmetics.push("headwear:fox-mask");
    assert.ok(!second.unlockedCosmetics.includes("headwear:fox-mask"));
    assert.notEqual(first.unlockedCosmetics, second.unlockedCosmetics);
    assert.notEqual(first.appearance, second.appearance);
    assert.ok(!STARTER_COSMETIC_IDS.includes("headwear:fox-mask"));
  });
});

describe("舊版存檔正規化（normalizeProgress）", () => {
  it("缺新欄位的舊存檔補上預設值，並保留既有進度", () => {
    const legacy = {
      completedGrammarIds: ["g1"],
      completedQuizIds: ["adj-1"],
      coins: 120,
      // 舊版只保存 shirtColor，沒有 outfit 欄位
      appearance: { shirtColor: "#b9433c" },
    } as unknown as Partial<UserProgress>;

    const progress = normalizeProgress(legacy);

    assert.deepEqual(progress.completedGrammarIds, ["g1"]);
    assert.deepEqual(progress.completedQuizIds, ["adj-1"]);
    assert.equal(progress.coins, 120);
    assert.deepEqual(progress.emaWishes, []);
    assert.deepEqual(progress.omikujiTies, []);
    assert.deepEqual(progress.culturalGoshuin, []);
    assert.deepEqual(progress.purchasedOmamoriIds, []);
    assert.equal(progress.omikujiLastFreeDate, "");
    assert.equal(progress.appearance.outfit, "miko");
    assert.equal(progress.appearance.shirtColor, "#b9433c");
  });

  it("未知外觀值回退預設，舊版星眼（5）退到第 4 款", () => {
    const progress = normalizeProgress({
      appearance: {
        ...DEFAULT_APPEARANCE,
        hairColor: "neon",
        headwear: "crown",
        outfit: "bogus",
        skinTone: "x",
        pet: "dragon",
        eyeStyle: 5,
        eyebrowStyle: 9,
        mouthStyle: 9,
        eyeColor: "purple",
      } as unknown as CharacterAppearance,
    });

    assert.equal(progress.appearance.hairColor, DEFAULT_APPEARANCE.hairColor);
    assert.equal(progress.appearance.headwear, DEFAULT_APPEARANCE.headwear);
    assert.equal(progress.appearance.outfit, DEFAULT_APPEARANCE.outfit);
    assert.equal(progress.appearance.skinTone, DEFAULT_APPEARANCE.skinTone);
    assert.equal(progress.appearance.pet, DEFAULT_APPEARANCE.pet);
    assert.equal(progress.appearance.eyeStyle, 4);
    assert.equal(progress.appearance.eyebrowStyle, DEFAULT_APPEARANCE.eyebrowStyle);
    assert.equal(progress.appearance.mouthStyle, DEFAULT_APPEARANCE.mouthStyle);
    assert.equal(progress.appearance.eyeColor, DEFAULT_APPEARANCE.eyeColor);
  });

  it("即使存檔沒有外觀清單，也會補回初始外觀", () => {
    const progress = normalizeProgress({ unlockedCosmetics: [] });
    for (const id of STARTER_COSMETIC_IDS) {
      assert.ok(progress.unlockedCosmetics.includes(id), `缺少初始外觀 ${id}`);
    }
  });

  it("非法收藏欄位回退空陣列，不拋出例外", () => {
    const progress = normalizeProgress({
      purchasedOmamoriIds: "oops",
      emaWishes: "oops",
      omikujiTies: null,
      culturalGoshuin: null,
      purchasedSouvenirIds: null,
    } as unknown as Partial<UserProgress>);

    assert.deepEqual(progress.purchasedOmamoriIds, []);
    assert.deepEqual(progress.emaWishes, []);
    assert.deepEqual(progress.omikujiTies, []);
    assert.deepEqual(progress.culturalGoshuin, []);
    assert.deepEqual(progress.purchasedSouvenirIds, []);
  });

  it("保留合法繪馬與紙籤，丟棄不合法項目", () => {
    const createdAtISO = "2026-12-21T00:00:00.000Z";
    const progress = normalizeProgress({
      emaWishes: [
        { id: "e1", motif: "torii", text: "合格祈願", createdAtISO },
        { id: "", motif: "torii", text: "無效", createdAtISO },
      ],
      omikujiTies: [
        { id: "t1", fortune: "daikichi", createdAtISO },
        { id: "t2", fortune: "unknown-fortune", createdAtISO },
      ],
    } as unknown as Partial<UserProgress>);

    assert.equal(progress.emaWishes.length, 1);
    assert.equal(progress.emaWishes[0].id, "e1");
    assert.equal(progress.omikujiTies.length, 1);
    assert.equal(progress.omikujiTies[0].id, "t1");
  });

  it("只保留合法的御守 ID", () => {
    const progress = normalizeProgress({
      purchasedOmamoriIds: ["omamori:gakugyo", "omamori:does-not-exist", 42],
    } as unknown as Partial<UserProgress>);

    assert.deepEqual(progress.purchasedOmamoriIds, ["omamori:gakugyo"]);
  });
});

describe("存檔碼匯出與匯入（encodeSaveCode／decodeSaveCode）", () => {
  it("含日文的存檔可完整往返", () => {
    const progress: UserProgress = {
      ...createDefaultProgress(),
      coins: 77,
      emaWishes: [{ id: "e1", motif: "sakura", text: "日本語合格祈願", createdAtISO: "2026-12-21T00:00:00.000Z" }],
    };

    const code = encodeSaveCode(progress);
    assert.ok(code.startsWith("JLI1-"));

    const decoded = decodeSaveCode(code);
    assert.equal(decoded.coins, 77);
    assert.deepEqual(decoded.emaWishes, progress.emaWishes);
  });

  it("也接受純 JSON 字串", () => {
    const decoded = decodeSaveCode(JSON.stringify({ coins: 5 }));
    assert.equal(decoded.coins, 5);
  });

  it("壞資料會拋出，由呼叫端決定提示方式", () => {
    assert.throws(() => decodeSaveCode("not-json"));
  });
});

describe("開發快照解析（parseDevSnapshot）", () => {
  it("沒有進度資料的快照視為無效", () => {
    assert.equal(parseDevSnapshot(null), null);
    assert.equal(parseDevSnapshot(undefined), null);
    assert.equal(parseDevSnapshot("oops"), null);
    assert.equal(parseDevSnapshot({}), null);
  });

  it("有效快照會正規化進度並保留祕境狀態", () => {
    const snapshot = parseDevSnapshot({ progress: { coins: 99999 }, secretUnlocked: "1" });
    assert.ok(snapshot);
    assert.equal(snapshot?.progress.coins, 99999);
    assert.equal(snapshot?.secretUnlocked, "1");
    assert.deepEqual(snapshot?.progress.emaWishes, []);
  });
});
