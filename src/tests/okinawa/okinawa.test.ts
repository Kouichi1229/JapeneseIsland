import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  OKINAWA_HAND_PROP_IDS,
  OKINAWA_LEVELS,
  OKINAWA_PASSPORT_CARDS,
  OKINAWA_PASSPORT_CARD_IDS,
  OKINAWA_SOUVENIRS,
  OKINAWA_SVG_IDS,
  findOkinawaLevel,
  isOkinawaHandPropId,
  isOkinawaSouvenirId,
  okinawaDistractorExamples,
} from "@/data/okinawa";
import { OKINAWA_COASTAL_ROUTE, OKINAWA_NPC_POSITIONS, okinawaEncounterOrder } from "@/data/okinawaRoute";
import { OKINAWA_NPC_OBSTACLES } from "@/data/okinawaSceneLayout";
import { findIslandShop } from "@/data/islandShops";
import { isOutfitValue, outfitForShirtColor, shirtColorForOutfit } from "@/data/cosmetics";
import { attachOkinawaState, splitOkinawaState } from "@/features/okinawa/adapters/saveCodeAdapter";
import { scoreFollowAlong, followAlongPercent, resolveFollowAlongAttempt, scoreListeningFallback } from "@/features/okinawa/engine/followAlong";
import {
  createDefaultOkinawaState,
  normalizeOkinawaState,
  readOkinawaState,
  writeOkinawaState,
  type OkinawaStorageLike,
} from "@/features/okinawa/persistence/okinawaStorage";
import { applyHandPropEquip, applyLevelClear } from "@/features/okinawa/progress";
import { OKINAWA_LEVEL_COIN_REWARD, OKINAWA_STORAGE_KEY } from "@/features/okinawa/constants";
import { getGrammarById } from "@/data/grammarRegistry";
import {
  createDefaultProgress,
  decodeSaveCode,
  encodeSaveCode,
  mergeAppearance,
  normalizeProgress,
} from "@/features/progress/persistence/progressMigration";
import type { UserProgress } from "@/types";

const ROOT = process.cwd();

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

  it("正式開放後頁面不再有站長檢查碼或預覽閘門", () => {
    const page = readFileSync(join(ROOT, "src/components/islands/okinawa/OkinawaIslandPage.tsx"), "utf8");
    assert.equal(/adminUnlocked|OkinawaAdminGate/.test(page), false);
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
      heldShavedIceId: null,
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

describe("麥克風錯誤與跟讀失敗分開處理", () => {
  const customs = findOkinawaLevel("customs");

  it("權限被拒、不支援與辨識錯誤都不評分、不計失敗", () => {
    assert.ok(customs);
    for (const micStatus of ["denied", "unsupported", "error"] as const) {
      const outcome = resolveFollowAlongAttempt({ micStatus, heard: "", example: customs.example, failures: 1 });
      assert.equal(outcome.kind, "mic-blocked");
      if (outcome.kind === "mic-blocked") assert.equal(outcome.status, micStatus);
      assert.equal("result" in outcome, false);
      assert.equal("failures" in outcome, false);
    }
  });

  it("真的沒說對才計一次失敗，第二次失敗才進備援", () => {
    assert.ok(customs);
    const first = resolveFollowAlongAttempt({ micStatus: "listening", heard: "よやくをおねがいします", example: customs.example, failures: 0 });
    assert.equal(first.kind, "scored");
    if (first.kind === "scored") {
      assert.equal(first.result.passed, false);
      assert.equal(first.failures, 1);
      assert.equal(first.enterFallback, false);
    }
    const second = resolveFollowAlongAttempt({ micStatus: "listening", heard: "", example: customs.example, failures: 1 });
    assert.equal(second.kind, "scored");
    if (second.kind === "scored") {
      assert.equal(second.failures, 2);
      assert.equal(second.enterFallback, true);
    }
  });

  it("聽力備援答對只標記通過，不產生跟讀分數", () => {
    assert.ok(customs);
    const correct = scoreListeningFallback(customs.example.jp, customs.example.jp);
    assert.equal(correct.passed, true);
    assert.equal(correct.via, "listening");
    assert.equal("score" in correct, false);
    assert.equal(scoreListeningFallback("よやくをおねがいします", customs.example.jp).passed, false);
  });
});

describe("沖繩學習沙盒動線", () => {
  it("沿蜿蜒海岸步道前進時，依序遇見第 1～8 關村民", () => {
    assert.ok(OKINAWA_COASTAL_ROUTE.length >= 10);
    assert.deepEqual(okinawaEncounterOrder(), OKINAWA_LEVELS.map((level) => level.id));
  });

  it("村民座標與步道轉角資料一致", () => {
    for (const level of OKINAWA_LEVELS) {
      assert.deepEqual(level.npcPosition, OKINAWA_NPC_POSITIONS[level.id]);
    }
  });

  it("相鄰村民間距足夠，靠近時不會同時觸發兩關", () => {
    for (let index = 1; index < OKINAWA_LEVELS.length; index += 1) {
      const previous = OKINAWA_LEVELS[index - 1].npcPosition;
      const current = OKINAWA_LEVELS[index].npcPosition;
      assert.ok(Math.hypot(current[0] - previous[0], current[1] - previous[1]) > 2.6);
    }
  });

  it("所有 NPC 與周邊裝飾物保持 1.0 以上安全距離", () => {
    const npcs = Object.values(OKINAWA_NPC_POSITIONS);
    for (const obstacle of OKINAWA_NPC_OBSTACLES) {
      const nearest = Math.min(...npcs.map(([x, z]) => Math.hypot(obstacle.position[0] - x, obstacle.position[1] - z)));
      assert.ok(nearest >= 1.0, `${obstacle.id} 與最近 NPC 僅相距 ${nearest.toFixed(2)}`);
    }
  });
});

describe("沖繩護照紀念卡", () => {
  it("瀨長島卡是八關通關後收錄的護照紀念卡", () => {
    assert.equal(OKINAWA_PASSPORT_CARDS.length, 1);
    assert.deepEqual(OKINAWA_PASSPORT_CARD_IDS, ["senaga_terrace"]);
    assert.equal(OKINAWA_PASSPORT_CARDS[0].requiredLevelCount, OKINAWA_LEVELS.length);
    assert.equal(isOkinawaSouvenirId("senaga_terrace"), true);
  });

  it("完成最後一關才自動收錄紀念卡", () => {
    let state = createDefaultOkinawaState();
    for (const level of OKINAWA_LEVELS.slice(0, -1)) {
      state = applyLevelClear(state, level.id).state;
    }
    assert.equal(state.unlockedSouvenirIds.includes("senaga_terrace"), false);
    state = applyLevelClear(state, "return").state;
    assert.equal(state.unlockedSouvenirIds.includes("senaga_terrace"), true);
  });

  it("改版前已八關全破的舊存檔會補發紀念卡", () => {
    const normalized = normalizeOkinawaState({ completedLevelIds: OKINAWA_LEVELS.map((level) => level.id) });
    assert.equal(normalized.unlockedSouvenirIds.includes("senaga_terrace"), true);
  });
});

describe("沖繩かりゆし服飾", () => {
  it("伴手禮店可購買，並帶入正確的襯衫底色", () => {
    const shop = findIslandShop("okinawa-island");
    assert.equal(shop?.cosmetic.kind, "outfit");
    assert.equal(shop?.cosmetic.value, "kariyushi");
    assert.equal(isOutfitValue("kariyushi"), true);
    assert.equal(shirtColorForOutfit("kariyushi"), "#5aa6c9");
  });

  it("舊存檔只有襯衫色時，遷移回かりゆし服飾", () => {
    assert.equal(outfitForShirtColor("#5aa6c9"), "kariyushi");
    assert.equal(mergeAppearance({ shirtColor: "#5aa6c9" }).outfit, "kariyushi");
  });
});
