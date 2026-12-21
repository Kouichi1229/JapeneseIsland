import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { allGrammars } from '@/data/grammarRegistry';
import {
  countGrammarByIsland,
  islandGrammarCount,
} from '@/features/grammar/selectors/grammarProgress';

const totalFor = (islandId: string) => allGrammars.filter((grammar) => grammar.islandId === islandId).length;

describe('路線島文法點亮數', () => {
  it('依 grammars 的 islandId 分組，只計算真實存在的文法', () => {
    const counts = countGrammarByIsland(['particle-1', 'particle-2', 'verb-4', 'not-a-grammar']);
    assert.deepEqual(counts['particle-island'], { lit: 2, total: totalFor('particle-island') });
    assert.deepEqual(counts['verb-island'], { lit: 1, total: totalFor('verb-island') });
    assert.equal(counts['not-a-grammar'], undefined);
  });

  it('沒有點亮的島嶼顯示 0 / 總數', () => {
    const count = islandGrammarCount('contrast-island', []);
    assert.equal(count.lit, 0);
    assert.equal(count.total, totalFor('contrast-island'));
    assert.ok(count.total > 0);
  });

  it('起步島也使用同一套計算', () => {
    assert.deepEqual(
      islandGrammarCount('kana-island', ['kana-1']),
      { lit: 1, total: totalFor('kana-island') },
    );
  });

  it('重複的 completedGrammarIds 不重複計數', () => {
    const count = islandGrammarCount('particle-island', ['particle-1', 'particle-1']);
    assert.equal(count.lit, 1);
  });

  it('沒有文法資料的島嶼回傳 0 / 0', () => {
    assert.deepEqual(islandGrammarCount('karaoke-island', ['particle-1']), { lit: 0, total: 0 });
  });
});
