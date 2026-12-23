import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LOVE_SCENARIOS,
  loveScenarioQuizId,
  loveScenariosForNpc,
} from '@/data/love/dialogues';
import { LOVE_NPC_IDS } from '@/features/love/types';
import { LOVE_QUIZ_ITEMS } from '@/features/love/quiz';
import { LOVE_BOTTLE_QUOTES } from '@/data/love/island';
import { LOVE_FORTUNES, LOVE_LUCKY_COLORS } from '@/data/love/omikuji';

const EMOTIONS = new Set(['normal', 'blush', 'surprise']);
const LEVELS = new Set(['N5', 'N4', 'N3', 'N2']);

describe('戀愛心動島劇本資料', () => {
  it('6 位角色各有至少 2 組情境，且程度在 N5～N2', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const scenarios = loveScenariosForNpc(npcId);
      assert.ok(scenarios.length >= 2, `${npcId} 只有 ${scenarios.length} 組情境`);
      for (const scenario of scenarios) {
        assert.equal(scenario.npcId, npcId);
        assert.ok(LEVELS.has(scenario.level), scenario.id);
        assert.ok(scenario.situationJa.kanji.length > 0, scenario.id);
        assert.ok(scenario.situationJa.kana.length > 0, scenario.id);
        assert.notEqual(scenario.situationJa.kanji, scenario.situationJa.kana, scenario.id);
        assert.ok(scenario.titleZh.length > 0 && scenario.titleEn.length > 0);
        assert.ok(scenario.hintZh.length > 0 && scenario.hintEn.length > 0);
        assert.ok(scenario.situationZh.length > 0 && scenario.situationEn.length > 0);
      }
    }
  });

  it('每個選項都有 delta、表情、三語反應與語氣解析，且至少一個不自然選項', () => {
    for (const scenario of LOVE_SCENARIOS) {
      assert.ok(scenario.options.length >= 3, scenario.id);
      assert.ok(scenario.options.some((option) => option.natural), scenario.id);
      assert.ok(scenario.options.some((option) => !option.natural), scenario.id);
      const ids = new Set(scenario.options.map((option) => option.id));
      assert.equal(ids.size, scenario.options.length, scenario.id);
      for (const option of scenario.options) {
        assert.ok(Number.isFinite(option.delta), option.id);
        assert.ok(option.delta !== 0, option.id);
        assert.ok(EMOTIONS.has(option.emotion), option.id);
        assert.ok(option.labelJa.kanji.length > 0 && option.labelJa.kana.length > 0, option.id);
        assert.ok(option.replyJa.length > 0, option.id);
        assert.ok(option.replyZh.length > 0, option.id);
        assert.ok(option.replyEn.length > 0, option.id);
        assert.ok(option.grammarNoteZh.length > 0, option.id);
        assert.ok(option.grammarNoteEn.length > 0, option.id);
        if (!option.natural) assert.ok(option.delta < 0, option.id);
      }
    }
  });

  it('錯題本題目與情境一一對應', () => {
    assert.equal(LOVE_QUIZ_ITEMS.length, LOVE_SCENARIOS.length);
    for (const item of LOVE_QUIZ_ITEMS) {
      const scenario = LOVE_SCENARIOS.find((entry) => loveScenarioQuizId(entry.id) === item.id);
      assert.ok(scenario, item.id);
      assert.equal(item.islandId, 'love-island');
      assert.equal(item.type, 'multiple-choice');
      assert.equal(item.options?.length, scenario?.options.length);
      assert.deepEqual(
        item.correctAnswers,
        scenario?.options.filter((option) => option.natural).map((option) => option.labelJa.kanji),
      );
      assert.ok(item.question.includes(scenario?.situationZh ?? '__never__'));
      assert.ok(item.explanation.includes(scenario?.titleZh ?? '__never__'));
    }
  });
});

describe('漂流瓶與御神籤資料', () => {
  it('5 個漂流瓶都有日文短句、中英翻譯與文化吐槽', () => {
    assert.equal(LOVE_BOTTLE_QUOTES.length, 5);
    const ids = new Set(LOVE_BOTTLE_QUOTES.map((bottle) => bottle.id));
    assert.equal(ids.size, 5);
    for (const bottle of LOVE_BOTTLE_QUOTES) {
      assert.ok(bottle.ja.length > 0);
      assert.ok(bottle.kana.length > 0);
      assert.ok(bottle.zh.length > 0);
      assert.ok(bottle.en.length > 0);
      assert.ok(bottle.cultureNoteZh.length > 0);
      assert.ok(bottle.cultureNoteEn.length > 0);
    }
    const moon = LOVE_BOTTLE_QUOTES.find((bottle) => bottle.ja.includes('月が綺麗ですね'));
    assert.ok(moon);
    assert.ok(moon?.cultureNoteZh.includes('気象') || moon?.cultureNoteZh.includes('氣象'));
  });

  it('御神籤與幸運色資料完整', () => {
    assert.ok(LOVE_FORTUNES.length >= 4);
    assert.equal(LOVE_FORTUNES.reduce((sum, fortune) => sum + fortune.weight, 0), 100);
    for (const fortune of LOVE_FORTUNES) {
      assert.ok(fortune.labelJa.length > 0);
      assert.ok(fortune.labelZh.length > 0);
      assert.ok(fortune.labelEn.length > 0);
      assert.ok(fortune.messageJa.length > 0);
      assert.ok(fortune.outfitZh.length > 0);
      assert.ok(fortune.outfitEn.length > 0);
      assert.match(fortune.color, /^#[0-9a-f]{6}$/i);
    }
    for (const color of LOVE_LUCKY_COLORS) {
      assert.match(color.hex, /^#[0-9a-f]{6}$/i);
      assert.ok(color.nameZh.length > 0 && color.nameEn.length > 0);
    }
  });
});
