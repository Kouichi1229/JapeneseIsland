import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PREFECTURE_BY_ID } from "@/data/culture/prefectures";
import {
  GEOGRAPHY_CHOICE_MAX_COINS,
  GEOGRAPHY_CHOICE_POOL,
  GEOGRAPHY_QUIZ_POOL,
  calculateGeographyQuizCoinReward,
  generateGeographyChoiceRound,
  generateGeographyQuizRound,
  getGeographyQuizPool,
  type GeographyQuizCategory,
} from "@/data/culture/geographyQuizGenerator";

describe("地理島動態題庫（規格 §14.3）", () => {
  it("四大題型合計至少 150 題變化", () => {
    assert.ok(GEOGRAPHY_QUIZ_POOL.length >= 150, `題庫僅 ${GEOGRAPHY_QUIZ_POOL.length} 題`);
    const categories = new Set(GEOGRAPHY_QUIZ_POOL.map((question) => question.category));
    assert.deepEqual([...categories].sort(), ["direction", "food", "location", "spot"]);
  });

  it("每題都有合法答案、日文焦點與文化回饋", () => {
    for (const question of GEOGRAPHY_QUIZ_POOL) {
      assert.ok(PREFECTURE_BY_ID[question.answer], `${question.id} 答案不存在`);
      assert.ok(question.focusJa.trim(), `${question.id} focusJa`);
      assert.ok(question.promptZh.trim(), `${question.id} promptZh`);
      assert.ok(question.explanationZh.trim(), `${question.id} explanationZh`);
      assert.ok(question.cultureNoteZh.trim(), `${question.id} cultureNoteZh`);
      assert.ok(question.categoryLabel.startsWith("🗺️") || question.categoryLabel.startsWith("🍜")
        || question.categoryLabel.startsWith("⛩️") || question.categoryLabel.startsWith("🧭"));
    }
  });

  it("位置題顯示縣名漢字＋平假名讀音", () => {
    const shiga = GEOGRAPHY_QUIZ_POOL.find((question) => question.id === "location:shiga");
    assert.ok(shiga);
    assert.equal(shiga.focusJa, "滋賀県");
    assert.equal(shiga.focusReading, "しがけん");
  });

  it("方位題結合地方、縣廳與鄰縣線索", () => {
    const miyagi = GEOGRAPHY_QUIZ_POOL.find((question) => question.id === "direction:miyagi");
    assert.ok(miyagi);
    assert.equal(miyagi.focusJa, "仙台市");
    assert.match(miyagi.promptZh, /東北地方/);
    assert.match(miyagi.promptZh, /仙台市/);
    assert.match(miyagi.promptZh, /相鄰的縣市是/);
    const hokkaido = GEOGRAPHY_QUIZ_POOL.find((question) => question.id === "direction:hokkaido");
    assert.equal(hokkaido, undefined, "無陸地鄰縣的北海道不應產生方位題");
  });

  it("單一題型局數固定，且同一 seed 結果可重現", () => {
    const first = generateGeographyQuizRound({ category: "spot", length: 20, seed: "seed-a" });
    const second = generateGeographyQuizRound({ category: "spot", length: 20, seed: "seed-a" });
    assert.equal(first.length, 20);
    assert.deepEqual(first.map((question) => question.id), second.map((question) => question.id));
    assert.ok(first.every((question) => question.category === "spot"));
    assert.equal(new Set(first.map((question) => question.id)).size, 20);
  });

  it("全部混合局會涵蓋多種題型", () => {
    const round = generateGeographyQuizRound({ category: "all", length: 20, seed: "mixed" });
    assert.equal(round.length, 20);
    const categories = new Set(round.map((question) => question.category));
    assert.ok(categories.size >= 3, `混合局只有 ${[...categories].join(",")}`);
  });

  it("每個題型選項都能產生 10 題", () => {
    const categories: GeographyQuizCategory[] = ["all", "location", "food", "spot", "direction"];
    for (const category of categories) {
      assert.ok(getGeographyQuizPool(category).length >= 10, `${category} 題庫不足`);
      assert.equal(generateGeographyQuizRound({ category, length: 10, seed: `seed-${category}` }).length, 10);
    }
  });
});

describe("旅遊願望與方位問答四選一題庫", () => {
  it("動態題庫至少 150 題，且固定混入既有旅遊願望題", () => {
    assert.ok(GEOGRAPHY_CHOICE_POOL.length >= 150, `四選一題庫僅 ${GEOGRAPHY_CHOICE_POOL.length} 題`);
    const wishCount = GEOGRAPHY_CHOICE_POOL.filter((question) => question.categoryLabel === "🧳 旅遊願望").length;
    assert.ok(wishCount >= 10, `旅遊願望題僅 ${wishCount} 題`);
  });

  it("每題四個不重複選項、答案在選項內且皆為合法縣市", () => {
    for (const question of GEOGRAPHY_CHOICE_POOL) {
      assert.equal(question.choices.length, 4, `${question.id} 選項數`);
      assert.equal(new Set(question.choices).size, 4, `${question.id} 選項重複`);
      assert.ok(question.choices.includes(question.answer), `${question.id} 答案不在選項內`);
      for (const id of question.choices) {
        assert.ok(PREFECTURE_BY_ID[id], `${question.id} 選項 ${id} 不存在`);
      }
      assert.ok(question.promptJa.trim(), `${question.id} promptJa`);
      assert.ok(question.promptZh.trim(), `${question.id} promptZh`);
      assert.ok(question.explanationZh.trim(), `${question.id} explanationZh`);
      assert.ok(question.cultureNoteZh.trim(), `${question.id} cultureNoteZh`);
    }
  });

  it("每局固定 10 題、題目不重複，且至少混入 2 題旅遊願望", () => {
    const round = generateGeographyChoiceRound({ seed: "choice-round" });
    assert.equal(round.length, 10);
    assert.equal(new Set(round.map((question) => question.id)).size, 10);
    const wishCount = round.filter((question) => question.categoryLabel === "🧳 旅遊願望").length;
    assert.ok(wishCount >= 2, `本局旅遊願望題只有 ${wishCount} 題`);
  });

  it("同一 seed 結果可重現，不同 seed 會換題", () => {
    const first = generateGeographyChoiceRound({ seed: "same-seed" });
    const second = generateGeographyChoiceRound({ seed: "same-seed" });
    const other = generateGeographyChoiceRound({ seed: "other-seed" });
    assert.deepEqual(first.map((question) => question.id), second.map((question) => question.id));
    assert.notDeepEqual(first.map((question) => question.id), other.map((question) => question.id));
  });

  it("金幣結算：答對 5 金幣、連勝 5 題 +10、全對 +15，單局上限 75", () => {
    assert.deepEqual(calculateGeographyQuizCoinReward(0, 0), {
      baseCoins: 0,
      streakBonus: 0,
      perfectBonus: 0,
      total: 0,
    });
    assert.deepEqual(calculateGeographyQuizCoinReward(5, 5), {
      baseCoins: 25,
      streakBonus: 10,
      perfectBonus: 0,
      total: 35,
    });
    const perfect = calculateGeographyQuizCoinReward(10, 10);
    assert.equal(perfect.baseCoins, 50);
    assert.equal(perfect.streakBonus, 10);
    assert.equal(perfect.perfectBonus, 15);
    assert.equal(perfect.total, GEOGRAPHY_CHOICE_MAX_COINS);
  });
});
