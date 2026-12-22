import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import {
  OKINAWA_HAND_PROP_IDS,
  OKINAWA_LEVELS,
  OKINAWA_SOUVENIRS,
  OKINAWA_SVG_IDS,
  findOkinawaLevel,
  isOkinawaHandPropId,
  okinawaDistractorExamples,
} from "@/data/okinawa";
import { attachOkinawaState, splitOkinawaState } from "@/features/okinawa/adapters/saveCodeAdapter";
import { scoreFollowAlong, followAlongPercent } from "@/features/okinawa/engine/followAlong";
import {
  createDefaultOkinawaState,
  normalizeOkinawaState,
  readOkinawaState,
  writeOkinawaState,
  type OkinawaStorageLike,
} from "@/features/okinawa/persistence/okinawaStorage";
import { applyHandPropEquip, applyLevelClear } from "@/features/okinawa/progress";
import { OKINAWA_ADMIN_CODE, OKINAWA_LEVEL_COIN_REWARD, OKINAWA_STORAGE_KEY } from "@/features/okinawa/constants";
import { getGrammarById } from "@/data/grammarRegistry";
import {
  createDefaultProgress,
  decodeSaveCode,
  encodeSaveCode,
  normalizeProgress,
} from "@/features/progress/persistence/progressMigration";
import type { UserProgress } from "@/types";

function createMemoryStorage(): OkinawaStorageLike & { dump: () => Map<string, string> } {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, value); },
    removeItem: (key) => { map.delete(key); },
    dump: () => map,
  };
}

describe("沖繩旅行島資料", () => {
  it("八關與八樣紀念品，ID 不重複且每關都有對應獎勵", () => {
    assert.equal(OKINAWA_LEVELS.length, 8);
    assert.equal(OKINAWA_SOUVENIRS.length, 8);
    assert.equal(new Set(OKINAWA_LEVELS.map((level) => level.id)).size, 8);
    assert.equal(new Set(OKINAWA_SOUVENIRS.map((souvenir) => souvenir.id)).size, 8);
    for (const level of OKINAWA_LEVELS) {
      const souvenir = OKINAWA_SOUVENIRS.find((item) => item.id === level.souvenirId);
      assert.ok(souvenir, `${level.id} 缺少紀念品`);
      assert.equal(souvenir?.levelId, level.id);
    }
  });

  it("獎勵為 4 樣 3D 手持物＋4 樣 SVG", () => {
    assert.equal(OKINAWA_SOUVENIRS.filter((souvenir) => souvenir.kind === "3d").length, 4);
    assert.equal(OKINAWA_SOUVENIRS.filter((souvenir) => souvenir.kind === "svg").length, 4);
    assert.deepEqual([...OKINAWA_HAND_PROP_IDS].sort(), ["blue_seal_icecream", "sanshin", "shisa_figurine", "yui_rail"]);
    assert.deepEqual([...OKINAWA_SVG_IDS].sort(), ["bingata_bookmark", "customs_stamp", "okinawa_postcard", "star_sand_bottle"]);
    for (const id of OKINAWA_HAND_PROP_IDS) {
      assert.equal(OKINAWA_SOUVENIRS.find((souvenir) => souvenir.id === id)?.kind, "3d");
    }
    assert.equal(isOkinawaHandPropId("sanshin"), true);
    assert.equal(isOkinawaHandPropId("customs_stamp"), false);
  });

  it("八關全部可遊玩，且每關都有文法點與範例音檔", () => {
    assert.deepEqual(
      OKINAWA_LEVELS.filter((level) => level.implemented).map((level) => level.id),
      ["customs", "yui-rail", "minshuku", "restaurant", "shopping", "directions", "sightseeing", "return"],
    );
    assert.equal(OKINAWA_SOUVENIRS.every((souvenir) => souvenir.implemented), true);
    for (const level of OKINAWA_LEVELS) {
      assert.ok(level.grammarId, `${level.id} 缺少文法點`);
      assert.ok(level.audioSrc.endsWith(".wav"), `${level.id} 缺少音檔`);
      assert.equal(existsSync(`public${level.audioSrc}`), true, `${level.id} 音檔不存在`);
    }
    assert.equal((findOkinawaLevel("customs")?.example.kana.length ?? 0) > 0, true);
  });

  it("第 4～8 關對應 PRD 獎勵", () => {
    assert.equal(findOkinawaLevel("restaurant")?.souvenirId, "blue_seal_icecream");
    assert.equal(findOkinawaLevel("shopping")?.souvenirId, "bingata_bookmark");
    assert.equal(findOkinawaLevel("directions")?.souvenirId, "shisa_figurine");
    assert.equal(findOkinawaLevel("sightseeing")?.souvenirId, "star_sand_bottle");
    assert.equal(findOkinawaLevel("return")?.souvenirId, "okinawa_postcard");
  });

  it("八個文法點都已註冊到文法圖鑑", () => {
    for (const level of OKINAWA_LEVELS) {
      assert.equal(getGrammarById(level.grammarId)?.islandId, "okinawa-island");
    }
    assert.equal(OKINAWA_LEVEL_COIN_REWARD, 15);
  });

  it("站長檢查碼常數存在，且預設不開放島嶼", () => {
    assert.ok(OKINAWA_ADMIN_CODE.trim().length > 0);
    assert.equal(createDefaultOkinawaState().adminUnlocked, false);
  });

  it("備援聽力題取其他關卡的範例句", () => {
    const distractors = okinawaDistractorExamples("customs");
    assert.equal(distractors.length, 2);
    assert.ok(distractors.every((example) => example.jp !== findOkinawaLevel("customs")?.example.jp));
  });
});

describe("沖繩存檔正規化", () => {
  it("預設值不含任何解鎖與裝備", () => {
    assert.deepEqual(createDefaultOkinawaState(), {
      version: 1,
      adminUnlocked: false,
      completedLevelIds: [],
      unlockedSouvenirIds: [],
      equippedHandProp: "",
    });
  });

  it("丟棄未知 ID、去重、通關補回紀念品", () => {
    const normalized = normalizeOkinawaState({
      version: 99,
      adminUnlocked: "yes",
      completedLevelIds: ["customs", "customs", "unknown"],
      unlockedSouvenirIds: ["unknown", "sanshin"],
      equippedHandProp: "sanshin",
    });
    assert.equal(normalized.version, 1);
    assert.equal(normalized.adminUnlocked, false);
    assert.deepEqual(normalized.completedLevelIds, ["customs"]);
    assert.deepEqual([...normalized.unlockedSouvenirIds].sort(), ["customs_stamp", "sanshin"]);
    assert.equal(normalized.equippedHandProp, "sanshin");
  });

  it("未解鎖的手持物不會被裝備", () => {
    const normalized = normalizeOkinawaState({ unlockedSouvenirIds: [], equippedHandProp: "sanshin" });
    assert.equal(normalized.equippedHandProp, "");
  });

  it("壞資料與寫入失敗都回退安全值", () => {
    const storage = createMemoryStorage();
    storage.setItem(OKINAWA_STORAGE_KEY, "{not json");
    assert.deepEqual(readOkinawaState(storage), createDefaultOkinawaState());
    const broken: OkinawaStorageLike = {
      getItem: () => null,
      setItem: () => { throw new Error("quota"); },
      removeItem: () => {},
    };
    assert.equal(writeOkinawaState(createDefaultOkinawaState(), broken), false);
  });

  it("寫入後可讀回，且只使用獨立 key", () => {
    const storage = createMemoryStorage();
    const state = { ...createDefaultOkinawaState(), completedLevelIds: ["customs" as const], unlockedSouvenirIds: ["customs_stamp" as const] };
    assert.equal(writeOkinawaState(state, storage), true);
    assert.deepEqual([...storage.dump().keys()], [OKINAWA_STORAGE_KEY]);
    assert.deepEqual(readOkinawaState(storage).completedLevelIds, ["customs"]);
  });
});

describe("沖繩關卡狀態轉換", () => {
  it("第一次通關解鎖獎勵，重複通關不再回傳", () => {
    const first = applyLevelClear(createDefaultOkinawaState(), "customs");
    assert.equal(first.newlyUnlocked, "customs_stamp");
    assert.deepEqual(first.state.completedLevelIds, ["customs"]);
    const again = applyLevelClear(first.state, "customs");
    assert.equal(again.newlyUnlocked, null);
    assert.deepEqual(again.state.completedLevelIds, ["customs"]);
  });

  it("只有已解鎖的手持物能裝備，也能卸下", () => {
    const base = normalizeOkinawaState({ unlockedSouvenirIds: ["sanshin"] });
    assert.equal(applyHandPropEquip(base, "sanshin").equippedHandProp, "sanshin");
    assert.equal(applyHandPropEquip(base, "yui_rail").equippedHandProp, "");
    assert.equal(applyHandPropEquip({ ...base, equippedHandProp: "sanshin" }, "").equippedHandProp, "");
  });
});

describe("JLI1- 存檔碼", () => {
  it("匯出時附上沖繩狀態，匯入時拆回獨立欄位，jli-progress 結構不變", () => {
    const progress = createDefaultProgress();
    const attached = attachOkinawaState(progress);
    assert.deepEqual(attached.okinawa, createDefaultOkinawaState());
    assert.deepEqual(attached.completedGrammarIds, progress.completedGrammarIds);

    const decoded = decodeSaveCode(encodeSaveCode(attached));
    const { rest, okinawa } = splitOkinawaState(decoded);
    assert.deepEqual(okinawa, createDefaultOkinawaState());
    assert.equal("okinawa" in rest, false);
    assert.equal(rest.coins, 0);
    assert.deepEqual(normalizeProgress(rest as Partial<UserProgress>).completedGrammarIds, []);
  });

  it("解鎖與裝備狀態會跟著存檔碼往返", () => {
    const progress = createDefaultProgress();
    const okinawa = {
      ...createDefaultOkinawaState(),
      adminUnlocked: true,
      completedLevelIds: ["customs" as const, "yui-rail" as const],
      unlockedSouvenirIds: ["customs_stamp" as const, "yui_rail" as const],
      equippedHandProp: "yui_rail" as const,
    };
    const attached = { ...progress, okinawa };
    const decoded = decodeSaveCode(encodeSaveCode(attached));
    const { rest, okinawa: restored } = splitOkinawaState(decoded);
    assert.deepEqual(rest, progress);
    assert.deepEqual(restored, okinawa);
  });

  it("沒有 okinawa 欄位的舊存檔碼照常匯入", () => {
    const code = encodeSaveCode(createDefaultProgress());
    const { rest, okinawa } = splitOkinawaState(decodeSaveCode(code));
    assert.equal(okinawa, null);
    assert.equal(rest.coins, 0);
  });
});

describe("跟讀評分沿用卡拉 OK 模式 A", () => {
  const customs = findOkinawaLevel("customs");

  it("完全正確的假名可通過", () => {
    assert.ok(customs);
    const result = scoreFollowAlong("かんこうできました", customs.example);
    assert.equal(result.passed, true);
    assert.ok(result.score >= 0.99);
  });

  it("語音辨識回傳漢字也能透過 furigana 轉讀音通過", () => {
    assert.ok(customs);
    const result = scoreFollowAlong("観光できました", customs.example);
    assert.equal(result.passed, true);
  });

  it("不同句子與空白輸入不通過", () => {
    assert.ok(customs);
    assert.equal(scoreFollowAlong("よやくをおねがいします", customs.example).passed, false);
    assert.equal(scoreFollowAlong("", customs.example).passed, false);
  });

  it("分數顯示為 0～100 整數", () => {
    assert.equal(followAlongPercent(0.654), 65);
    assert.equal(followAlongPercent(1.4), 100);
    assert.equal(followAlongPercent(-1), 0);
  });
});
