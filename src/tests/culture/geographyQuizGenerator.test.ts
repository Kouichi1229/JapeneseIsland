import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PREFECTURE_BY_ID } from "@/data/culture/prefectures";
import {
  GEOGRAPHY_QUIZ_POOL,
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
