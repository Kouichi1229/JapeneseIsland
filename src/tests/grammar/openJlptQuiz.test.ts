import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { allGrammars, grammarById } from '@/data/grammarRegistry';
import {
  OPENJLPT_ISLAND_ID,
  OPENJLPT_LEVELS,
  openJlptGrammars,
  openJlptGrammarsByLevel,
} from '@/data/grammars/openjlpt';
import { karaokeSongs } from '@/data/karaokeSongs';
import {
  buildOpenJlptQuizDeck,
  filterOpenJlptGrammars,
  findPatternKeyword,
  matchesOpenJlptAnswer,
  patternKeywords,
} from '@/features/grammar/engine/openJlptQuiz';

describe('OpenJLPT 文法題庫', () => {
  it('匯入 526 個文法點，依級別分布正確', () => {
    assert.equal(openJlptGrammars.length, 526);
    assert.deepEqual(
      Object.fromEntries(OPENJLPT_LEVELS.map((level) => [level, openJlptGrammarsByLevel[level].length])),
      { N5: 81, N4: 98, N3: 101, N2: 123, N1: 123 },
    );
  });

  it('id 不與既有文法衝突，且全部註冊進 grammarRegistry', () => {
    const ids = new Set(openJlptGrammars.map((grammar) => grammar.id));
    assert.equal(ids.size, openJlptGrammars.length);
    assert.equal(allGrammars.length, grammarById.size);

    for (const grammar of openJlptGrammars) {
      assert.ok(grammar.id.startsWith('openjlpt-'), grammar.id);
      assert.equal(grammarById.get(grammar.id), grammar);
      assert.equal(grammar.islandId, OPENJLPT_ISLAND_ID);
    }

    const legacy = allGrammars.filter((grammar) => grammar.islandId !== OPENJLPT_ISLAND_ID);
    assert.ok(legacy.length >= 166, `既有文法點只剩 ${legacy.length} 條`);
  });

  it('卡啦 OK 膠囊既有 grammarId 全部保留', () => {
    const missing: string[] = [];
    for (const song of karaokeSongs) {
      for (const line of song.lines) {
        for (const capsule of line.capsules) {
          if (capsule.grammarId && !grammarById.has(capsule.grammarId)) missing.push(capsule.grammarId);
        }
      }
    }
    assert.deepEqual(missing, []);
  });

  it('敘述與接續皆為繁體中文，例句帶假名', () => {
    let exampleCount = 0;
    for (const grammar of openJlptGrammars) {
      assert.ok(grammar.meaningZh && /[\u4e00-\u9fff]/.test(grammar.meaningZh), `${grammar.id} 缺少中文釋義`);
      assert.ok(!/[A-Za-z]{2,}/.test(grammar.connection), `${grammar.id} 接續含英文：${grammar.connection}`);
      assert.ok(!/[A-Za-z]{2,}/.test(grammar.pattern), `${grammar.id} 句型含英文：${grammar.pattern}`);
      assert.ok(grammar.examples.length > 0, `${grammar.id} 缺少例句`);
      for (const example of grammar.examples) {
        exampleCount += 1;
        assert.ok(example.furigana && example.furigana.length > 0, `${grammar.id} 例句缺少假名標註`);
      }
    }
    assert.equal(exampleCount, 1526);
  });

  it('依級別篩選只回傳該級別', () => {
    assert.equal(filterOpenJlptGrammars('all').length, 526);
    for (const level of OPENJLPT_LEVELS) {
      const filtered = filterOpenJlptGrammars(level);
      assert.ok(filtered.length > 0, level);
      assert.ok(filtered.every((grammar) => grammar.jlptLevel === level), level);
    }
  });

  it('每局 10 題，混合選擇題與例句填空', () => {
    const deck = buildOpenJlptQuizDeck({ level: 'all', seed: 'test' });
    assert.equal(deck.length, 10);
    assert.ok(deck.some((card) => card.quiz.type === 'multiple-choice'));
    assert.ok(deck.some((card) => card.quiz.type === 'fill-in'));

    for (const card of deck) {
      assert.equal(card.quiz.islandId, OPENJLPT_ISLAND_ID);
      assert.ok(card.quiz.question.includes('中文釋義：'), card.quiz.id);
      if (card.quiz.type === 'multiple-choice') {
        assert.equal(card.quiz.options?.length, 4, card.quiz.id);
        assert.equal(new Set(card.quiz.options).size, 4, card.quiz.id);
        assert.ok(card.quiz.options?.includes(card.quiz.correctAnswers[0]), card.quiz.id);
      } else {
        assert.ok(card.quiz.question.includes('＿＿'), card.quiz.id);
        assert.ok(card.example?.japanese.includes(card.quiz.correctAnswers[0]), card.quiz.id);
        assert.ok((card.keyword ?? '').length >= 2, card.quiz.id);
      }
    }
  });

  it('同 seed 題目固定，換 seed 會換題', () => {
    const first = buildOpenJlptQuizDeck({ level: 'N1', seed: 'same' }).map((card) => card.quiz.id);
    const second = buildOpenJlptQuizDeck({ level: 'N1', seed: 'same' }).map((card) => card.quiz.id);
    const other = buildOpenJlptQuizDeck({ level: 'N1', seed: 'other' }).map((card) => card.quiz.id);
    assert.deepEqual(first, second);
    assert.notDeepEqual(first, other);
  });

  it('填空比對忽略半形與全形空白', () => {
    const deck = buildOpenJlptQuizDeck({ level: 'all', seed: 'answer' });
    const fillIn = deck.find((card) => card.quiz.type === 'fill-in');
    assert.ok(fillIn);
    assert.ok(matchesOpenJlptAnswer(fillIn, ` ${fillIn.quiz.correctAnswers[0]}　`));
    assert.ok(!matchesOpenJlptAnswer(fillIn, 'ちがう答え'));
    assert.ok(!matchesOpenJlptAnswer(fillIn, ''));
  });

  it('關鍵字抽取保留 (よ) 這類假名變化', () => {
    assert.deepEqual(patternKeywords('〜(よ)うと思う'), ['ようと思う', 'うと思う']);
    assert.equal(findPatternKeyword('日本へ行こうと思う。', '〜(よ)うと思う'), 'うと思う');
    assert.equal(findPatternKeyword('私は学生です。', '〜は'), 'は');
  });
});
