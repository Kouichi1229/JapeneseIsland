import assert from "node:assert/strict";
import { describe, it } from "node:test";
import verbKarutaData, {
  getVerbExamplePhrase,
  verbKarutaGroupCounts,
  type VerbKarutaEntry,
} from "@/data/verbKarutaData";
import { buildKarutaRound, formatMistakeTip } from "@/data/verbKarutaQuestions";

const CJK = /[\u3400-\u9fff]/;
const FORMS = [
  "polite",
  "te",
  "ta",
  "nai",
  "potential",
  "volitional",
  "causative",
  "passive",
] as const;

function find(dictionary: string): VerbKarutaEntry {
  const entry = verbKarutaData.find((item) => item.dictionary === dictionary);
  assert.ok(entry, `題庫應包含「${dictionary}」`);
  return entry;
}

describe("動詞歌牌題庫資料", () => {
  it("題庫已擴充至 500 組以上高頻動詞", () => {
    assert.ok(verbKarutaData.length >= 500, `目前僅 ${verbKarutaData.length} 組`);
  });

  it("id 與辭書形皆不重複", () => {
    assert.equal(new Set(verbKarutaData.map((entry) => entry.id)).size, verbKarutaData.length);
    assert.equal(new Set(verbKarutaData.map((entry) => entry.dictionary)).size, verbKarutaData.length);
  });

  it("每筆資料的八種活用形皆非空", () => {
    for (const entry of verbKarutaData) {
      for (const key of FORMS) {
        assert.ok(entry.forms[key]?.length, `${entry.dictionary} 缺少 ${key}`);
      }
    }
  });

  it("語意與情境皆為繁體中文，不使用全英文", () => {
    for (const entry of verbKarutaData) {
      assert.match(entry.meaningZh, CJK, `${entry.dictionary} 的語意需含中文`);
      assert.match(entry.scenarioZh, CJK, `${entry.dictionary} 的情境需含中文`);
    }
  });

  it("JLPT 級別與動詞分組標籤完整", () => {
    for (const entry of verbKarutaData) {
      assert.match(entry.jlptLevel, /^N[1-5]$/);
      assert.ok(entry.groupLabel.length > 0);
      assert.ok(entry.mnemonic.length > 0);
    }
  });

  it("涵蓋五段、一段、カ變與サ變動詞", () => {
    const groups = new Set(verbKarutaData.map((entry) => entry.group));
    for (const group of ["godan", "godan-special", "ichidan", "kuru", "suru"]) {
      assert.ok(groups.has(group as VerbKarutaEntry["group"]), `缺少 ${group} 動詞`);
    }
  });

  it("五段動詞涵蓋イ音便、促音便、撥音便與サ行音便", () => {
    const labels = Object.keys(verbKarutaGroupCounts);
    for (const fragment of ["イ音便", "促音便", "撥音便", "サ行"]) {
      assert.ok(labels.some((label) => label.includes(fragment)), `缺少 ${fragment} 分類`);
    }
  });

  it("特殊五段動詞標示為特殊五段", () => {
    for (const dictionary of ["帰る", "走る", "切る", "知る", "入る", "滑る", "蹴る"]) {
      assert.equal(find(dictionary).group, "godan-special", `${dictionary} 應為特殊五段`);
      assert.equal(find(dictionary).groupLabel, "五段動詞（特殊五段：る結尾但屬五段）");
    }
  });

  it("音便與不規則活用正確", () => {
    assert.equal(find("書く").forms.te, "書いて");
    assert.equal(find("泳ぐ").forms.te, "泳いで");
    assert.equal(find("待つ").forms.te, "待って");
    assert.equal(find("読む").forms.te, "読んで");
    assert.equal(find("話す").forms.te, "話して");
    assert.equal(find("行く").forms.te, "行って");
    assert.equal(find("帰る").forms.te, "帰って");
    assert.equal(find("食べる").forms.polite, "食べます");
    assert.equal(find("来る").forms.nai, "来ない");
    assert.equal(find("する").forms.potential, "できる");
    assert.equal(find("勉強する").forms.te, "勉強して");
  });

  it("ます形錯誤提示使用ます句型而非まい", () => {
    const tip = formatMistakeTip(buildKarutaRound(find("乾く"), "polite", "test-polite"));
    assert.match(tip, /ます/);
    assert.doesNotMatch(tip, /まい/);
  });

  it("每筆資料都有歌牌例句片語", () => {
    for (const entry of verbKarutaData) {
      assert.ok(getVerbExamplePhrase(entry).length > 0, `${entry.dictionary} 缺少例句片語`);
    }
  });
});
