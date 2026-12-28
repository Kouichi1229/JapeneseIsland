import { describe, expect, it } from 'vitest';
import { battleFurigana } from '../../features/vocabRpg/engine/furiganaHint';
import type { VocabQuestion, VocabQuestionKind } from '../../features/vocabRpg/types';

function questionOf(kind: VocabQuestionKind): VocabQuestion {
  return {
    id: `q-${kind}`,
    kind,
    wordId: 'n5-001',
    prompt: '題幹',
    options: ['あ', 'い', 'う', 'え'],
    answer: 'あ',
    answerIndex: 0,
  };
}

const READING = 'いぎ';

describe('戰鬥畫面振假名標註', () => {
  it('讀音題（漢字→假名）不顯示讀音，避免洩漏答案', () => {
    expect(battleFurigana({
      enabled: true,
      blindTest: false,
      question: questionOf('reading'),
      reading: READING,
    })).toBeNull();
  });

  it('假名→漢字題的答案就是漢字，同樣不顯示讀音', () => {
    expect(battleFurigana({
      enabled: true,
      blindTest: false,
      question: questionOf('kanji_reverse'),
      reading: READING,
    })).toBeNull();
  });

  it('例句填空題維持顯示讀音', () => {
    expect(battleFurigana({
      enabled: true,
      blindTest: false,
      question: questionOf('example'),
      reading: READING,
    })).toBe(READING);
  });

  it('沒裝備振假名放大鏡、盲測關卡或沒有題目時一律不顯示', () => {
    expect(battleFurigana({
      enabled: false,
      blindTest: false,
      question: questionOf('example'),
      reading: READING,
    })).toBeNull();
    expect(battleFurigana({
      enabled: true,
      blindTest: true,
      question: questionOf('example'),
      reading: READING,
    })).toBeNull();
    expect(battleFurigana({
      enabled: true,
      blindTest: false,
      question: null,
      reading: READING,
    })).toBeNull();
  });

  it('字典沒有讀音時回傳 null，讓題目卡不渲染空的標註列', () => {
    expect(battleFurigana({
      enabled: true,
      blindTest: false,
      question: questionOf('example'),
      reading: undefined,
    })).toBeNull();
  });
});
