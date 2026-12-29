import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractOptionComparisons,
  parseQuizQuestion,
  splitExplanation,
} from "@/features/quiz/engine/questionParser";

describe("題庫字串解析（questionParser）", () => {
  it("拆出標題、中文提示、情境、日文克漏句與作答指示", () => {
    const raw = [
      "【N5 助詞】",
      "中文句意：我在學校讀書。",
      "情境：在教室裡",
      "日文克漏句：",
      "私は学校（　）勉強します。",
      "請選出正確的助詞",
    ].join("\n");

    const parts = parseQuizQuestion(raw);

    assert.equal(parts.titleTag, "【N5 助詞】");
    assert.equal(parts.zhHint, "我在學校讀書。");
    assert.equal(parts.contextHint, "在教室裡");
    assert.equal(parts.jaSentence, "私は学校（　）勉強します。");
    assert.equal(parts.instruction, "請選出正確的助詞");
  });

  it("認得英文模式的作答指示，不併入日文例句", () => {
    const raw = [
      "【N5 particles】",
      "中文句意：I study at school.",
      "情境：In a classroom",
      "日文克漏句：",
      "私は学校（　）勉強します。",
      "Choose the correct particle.",
    ].join("\n");

    const parts = parseQuizQuestion(raw);

    assert.equal(parts.jaSentence, "私は学校（　）勉強します。");
    assert.equal(parts.instruction, "Choose the correct particle.");
  });

  it("沒有標籤的行會併入日文例句", () => {
    const parts = parseQuizQuestion("彼は学生です。\n請選出正確的讀音");
    assert.equal(parts.jaSentence, "彼は学生です。");
    assert.equal(parts.instruction, "請選出正確的讀音");
    assert.equal(parts.titleTag, "");
  });

  it("空字串回傳全空欄位", () => {
    assert.deepEqual(parseQuizQuestion(""), {
      titleTag: "",
      zhHint: "",
      contextHint: "",
      jaSentence: "",
      instruction: "",
    });
  });

  it("依 ①② 拆解說明段落", () => {
    const raw = "正解は「に」です。①場所を表す助詞。②「で」は動作の場所。";
    const parts = splitExplanation(raw);

    assert.equal(parts.lead, "正解は「に」です。");
    assert.equal(parts.keyPoint, "場所を表す助詞。");
    assert.equal(parts.comparison, "「で」は動作の場所。");
    assert.equal(parts.raw, raw);
  });

  it("沒有編號標記時保留全文", () => {
    const parts = splitExplanation("只有一段說明");
    assert.equal(parts.lead, "只有一段說明");
    assert.equal(parts.keyPoint, "");
    assert.equal(parts.comparison, "");
  });

  it("抓出「・「選項」說明」形式的比較條目", () => {
    const comparisons = extractOptionComparisons("・「で」動作進行的場所\n・「を」受詞\n不是條目的說明");
    assert.deepEqual(comparisons, [
      { option: "で", reason: "動作進行的場所" },
      { option: "を", reason: "受詞" },
    ]);
  });

  it("沒有「」標記的條目仍保留說明文字", () => {
    assert.deepEqual(extractOptionComparisons("・沒有引號的說明"), [
      { option: "", reason: "沒有引號的說明" },
    ]);
  });
});
