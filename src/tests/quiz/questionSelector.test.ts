import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  matchesJlptLevelFilter,
  selectReviewQuestions,
  selectTrialQuestions,
} from "@/features/quiz/engine/questionSelector";
import type { JLPTLevel, QuizItem } from "@/types";

function choice(id: string, jlptLevel: JLPTLevel, islandId = "kana-island"): QuizItem {
  return {
    id,
    islandId,
    grammarId: `${id}-grammar`,
    type: "multiple-choice",
    jlptLevel,
    question: "題目",
    options: ["A", "B", "C", "D"],
    correctAnswers: ["A"],
    explanation: "說明",
  };
}

const TRIAL_LEVELS: JLPTLevel[] = ["N5", "N4", "N3", "N2", "N1"];

function buildTrialBank(perLevel = 4): QuizItem[] {
  return TRIAL_LEVELS.flatMap((level) => (
    Array.from({ length: perLevel }, (_, index) => choice(`${level}-${index}`, level))
  ));
}

describe("題目選取（questionSelector）", () => {
  describe("selectTrialQuestions", () => {
    it("每個等級各抽 3 題，共 15 題", () => {
      const questions = selectTrialQuestions(buildTrialBank(), { levels: TRIAL_LEVELS });

      assert.equal(questions.length, 15);
      for (const level of TRIAL_LEVELS) {
        assert.equal(
          questions.filter((question) => question.item.jlptLevel === level).length,
          3,
          `${level} 應抽 3 題`,
        );
      }
    });

    it("不重複抽同一題", () => {
      const questions = selectTrialQuestions(buildTrialBank(), { levels: TRIAL_LEVELS });
      assert.equal(new Set(questions.map((question) => question.item.id)).size, 15);
    });

    it("每題選項都會洗牌，但不增減選項", () => {
      const questions = selectTrialQuestions(buildTrialBank(), { levels: TRIAL_LEVELS });
      for (const question of questions) {
        assert.deepEqual([...question.options].sort(), [...(question.item.options ?? [])].sort());
      }
    });

    it("排除不合格的多選題", () => {
      const bank = [...buildTrialBank(), { ...choice("broken-N5", "N5"), options: ["A", "A", "B", "C"] }];
      const questions = selectTrialQuestions(bank, { levels: TRIAL_LEVELS });
      assert.ok(!questions.some((question) => question.item.id === "broken-N5"));
    });

    it("某個等級題目不足時直接拋錯", () => {
      const bank = buildTrialBank().filter((item) => item.jlptLevel !== "N1");
      assert.throws(
        () => selectTrialQuestions(bank, { levels: TRIAL_LEVELS }),
        /at least 3 valid multiple-choice questions for N1/,
      );
    });

    it("可自訂每級題數與總題數", () => {
      const questions = selectTrialQuestions(buildTrialBank(4), { levels: ["N5", "N4"], perLevel: 2, total: 4 });
      assert.equal(questions.length, 4);
      assert.equal(questions.filter((question) => question.item.jlptLevel === "N5").length, 2);
    });
  });

  describe("selectReviewQuestions", () => {
    const bank: QuizItem[] = [
      choice("q1", "N5", "kana-island"),
      choice("q2", "N5", "kana-island"),
      choice("q3", "N3", "verb-island"),
      choice("q4", "N1", "keigo-island"),
      choice("q5", "pre-jlpt", "kana-island"),
    ];
    const incorrectQuizIds = ["q1", "q3", "q4", "q5"];

    it("只保留答錯過的題目", () => {
      const selected = selectReviewQuestions(bank, { incorrectQuizIds, islandId: "all", levelFilter: "all" });
      assert.deepEqual(selected.map((quiz) => quiz.id), ["q1", "q3", "q4", "q5"]);
    });

    it("依島嶼篩選", () => {
      const selected = selectReviewQuestions(bank, { incorrectQuizIds, islandId: "kana-island", levelFilter: "all" });
      assert.deepEqual(selected.map((quiz) => quiz.id), ["q1", "q5"]);
    });

    it("依程度分組篩選", () => {
      const base = selectReviewQuestions(bank, { incorrectQuizIds, islandId: "all", levelFilter: "base" });
      const mid = selectReviewQuestions(bank, { incorrectQuizIds, islandId: "all", levelFilter: "mid" });
      const n1 = selectReviewQuestions(bank, { incorrectQuizIds, islandId: "all", levelFilter: "n1" });
      assert.deepEqual(base.map((quiz) => quiz.id), ["q1", "q5"]);
      assert.deepEqual(mid.map((quiz) => quiz.id), ["q3"]);
      assert.deepEqual(n1.map((quiz) => quiz.id), ["q4"]);
    });

    it("保留題庫原順序，且沒有答錯題時回傳空陣列", () => {
      const selected = selectReviewQuestions(bank, { incorrectQuizIds, islandId: "all", levelFilter: "all" });
      assert.deepEqual(selected.map((quiz) => quiz.id), ["q1", "q3", "q4", "q5"]);
      assert.deepEqual(
        selectReviewQuestions(bank, { incorrectQuizIds: [], islandId: "all", levelFilter: "all" }),
        [],
      );
    });
  });

  describe("matchesJlptLevelFilter", () => {
    it("all 全部通過", () => {
      for (const level of [...TRIAL_LEVELS, "pre-jlpt"] as JLPTLevel[]) {
        assert.equal(matchesJlptLevelFilter(level, "all"), true);
      }
    });

    it("base 涵蓋 N5／N4／pre-jlpt", () => {
      assert.equal(matchesJlptLevelFilter("pre-jlpt", "base"), true);
      assert.equal(matchesJlptLevelFilter("N5", "base"), true);
      assert.equal(matchesJlptLevelFilter("N4", "base"), true);
      assert.equal(matchesJlptLevelFilter("N3", "base"), false);
    });

    it("mid 涵蓋 N3／N2", () => {
      assert.equal(matchesJlptLevelFilter("N3", "mid"), true);
      assert.equal(matchesJlptLevelFilter("N2", "mid"), true);
      assert.equal(matchesJlptLevelFilter("N1", "mid"), false);
    });

    it("n1 只涵蓋 N1", () => {
      assert.equal(matchesJlptLevelFilter("N1", "n1"), true);
      assert.equal(matchesJlptLevelFilter("N2", "n1"), false);
    });
  });
});
