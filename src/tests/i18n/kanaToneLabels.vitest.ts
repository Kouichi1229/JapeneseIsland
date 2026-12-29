import { describe, expect, it } from 'vitest';
import { grammars as kanaGrammars } from '../../data/grammars/kana-island';
import { localizeKanaCategory } from '../../i18n/localize';
import { en } from '../../i18n/dictionaries/en';

const HAN = /[\u3400-\u9fff]/;

function flattenStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => flattenStrings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => flattenStrings(item, out));
  return out;
}

describe('kana island tone strip labels', () => {
  it('has exactly eight tone nodes', () => {
    expect(kanaGrammars).toHaveLength(8);
  });

  it('gives every node an English primary label distinct from the Japanese pattern', () => {
    for (const grammar of kanaGrammars) {
      const english = localizeKanaCategory(grammar.pattern, 'en');
      expect(english, grammar.id).not.toBe(grammar.pattern);
      expect(HAN.test(english), `${grammar.id}: ${english}`).toBe(false);
    }
  });

  it('keeps the Japanese pattern untouched for the Chinese edition', () => {
    for (const grammar of kanaGrammars) {
      expect(localizeKanaCategory(grammar.pattern, 'zh-TW')).toBe(grammar.pattern);
    }
  });
});

describe('English copy punctuation', () => {
  it('keeps apostrophes attached to the following letter', () => {
    const broken = flattenStrings(en).filter((text) => /[A-Za-z]'\s+[A-Za-z]/.test(text));
    expect(broken).toEqual([]);
  });
});
