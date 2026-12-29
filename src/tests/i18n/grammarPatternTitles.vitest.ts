import { describe, expect, it } from 'vitest';
import { grammars as adjectiveGrammars } from '../../data/grammars/adjective-island';
import { grammars as verbGrammars } from '../../data/grammars/verb-island';
import { grammars as conjectureGrammars } from '../../data/grammars/conjecture-island';
import { localizeGrammarPattern } from '../../i18n/localize';
import { grammarPatternTitlesEn } from '../../i18n/content/grammarPatternTitles.en';

const HAN = /[\u3400-\u9fff]/;

describe('grammar terminology English titles', () => {
  it('gives every adjective island node an English primary line and a Japanese subtitle', () => {
    expect(adjectiveGrammars).toHaveLength(8);
    for (const grammar of adjectiveGrammars) {
      const label = localizeGrammarPattern(grammar.pattern, 'en');
      expect(label.translated, grammar.id).toBe(true);
      expect(label.title).not.toBe(grammar.pattern);
      expect(HAN.test(label.title), `${grammar.id}: ${label.title}`).toBe(false);
      expect(label.japanese).toBe(grammar.pattern);
    }
  });

  it('uses the requested English terms for potential and appearance/hearsay', () => {
    const potential = verbGrammars.find((grammar) => grammar.pattern === '可能形');
    expect(potential).toBeDefined();
    expect(localizeGrammarPattern('可能形', 'en').title).toBe('Potential form');
    expect(localizeGrammarPattern('〜そうだ（樣態／傳聞）', 'en').title).toBe('Appearance / hearsay');
    expect(conjectureGrammars.some((grammar) => grammar.pattern === '〜そうだ（樣態／傳聞）')).toBe(true);
  });

  it('keeps Japanese patterns untouched for the Chinese edition', () => {
    for (const pattern of Object.keys(grammarPatternTitlesEn)) {
      expect(localizeGrammarPattern(pattern, 'zh-TW')).toEqual({
        title: pattern,
        japanese: pattern,
        translated: false,
      });
    }
  });

  it('leaves plain target patterns in Japanese', () => {
    const label = localizeGrammarPattern('〜ざるを得ない', 'en');
    expect(label.translated).toBe(false);
    expect(label.title).toBe('〜ざるを得ない');
  });
});
