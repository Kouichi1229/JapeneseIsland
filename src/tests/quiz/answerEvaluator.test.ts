import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isOptionCorrect,
  isValidMultipleChoiceQuestion,
  matchesFillAnswer,
  normalizeAnswer,
} from "@/features/quiz/engine/answerEvaluator";
import type { QuizItem } from "@/types";

function quiz(overrides: Partial<QuizItem> = {}): QuizItem {
  return {
    id: "q1",
    islandId: "kana-island",
    grammarId: "g1",
    type: "fill-in",
    jlptLevel: "N5",
    question: "題目",
    correctAnswers: ["たべる"],
    explanation: "說明",
    ...overrides,
  };
}

describe("答題判斷（answerEvaluator）", () => {
  describe("normalizeAnswer", () => {
    it("全形轉半形、去頭尾空白、片假名轉平假名", () => {
      assert.equal(normalizeAnswer("　タベル　"), "たべる");
    });

    it("漢字與平假名保持原樣", () => {
      assert.equal(normalizeAnswer("食べる"), "食べる");
    });
  });

  describe("matchesFillAnswer", () => {
    it("片假名輸入可對上平假名答案", () => {
      assert.equal(matchesFillAnswer(quiz(), "タベル"), true);
    });

    it("前後空白不影響判定", () => {
      assert.equal(matchesFillAnswer(quiz(), "  たべる  "), true);
    });

    it("空白輸入視為未作答", () => {
      assert.equal(matchesFillAnswer(quiz(), ""), false);
      assert.equal(matchesFillAnswer(quiz(), "　 "), false);
    });

    it("多個可接受答案任一命中即算答對", () => {
      const item = quiz({ correctAnswers: ["たべる", "食べる"] });
      assert.equal(matchesFillAnswer(item, "食べる"), true);
      assert.equal(matchesFillAnswer(item, "のむ"), false);
    });

    it("只差一個假名不算答對", () => {
      assert.equal(matchesFillAnswer(quiz(), "たべます"), false);
    });
  });

  describe("isOptionCorrect", () => {
    it("只去頭尾空白，不做假名正規化", () => {
      const item = quiz({ type: "multiple-choice", options: ["です", "ます", "だ", "で"], correctAnswers: ["です"] });
      assert.equal(isOptionCorrect(item, " です "), true);
      assert.equal(isOptionCorrect(item, "デス"), false);
      assert.equal(isOptionCorrect(item, "ます"), false);
    });
  });

  describe("isValidMultipleChoiceQuestion", () => {
    const valid = quiz({
      type: "multiple-choice",
      options: ["A", "B", "C", "D"],
      correctAnswers: ["A"],
    });

    it("四個互異選項且正解在選項中才算合格", () => {
      assert.equal(isValidMultipleChoiceQuestion(valid), true);
    });

    it("填空題不算合格的多選題", () => {
      assert.equal(isValidMultipleChoiceQuestion(quiz({ options: ["A", "B", "C", "D"] })), false);
    });

    it("選項不足四個或重複時不算合格", () => {
      assert.equal(isValidMultipleChoiceQuestion({ ...valid, options: ["A", "B", "C"] }), false);
      assert.equal(isValidMultipleChoiceQuestion({ ...valid, options: ["A", "A", "B", "C"] }), false);
    });

    it("沒有正解或正解不在選項中時不算合格", () => {
      assert.equal(isValidMultipleChoiceQuestion({ ...valid, correctAnswers: [] }), false);
      assert.equal(isValidMultipleChoiceQuestion({ ...valid, correctAnswers: ["E"] }), false);
    });
  });
});
