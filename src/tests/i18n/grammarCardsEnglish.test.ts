import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { allGrammars } from '@/data/grammarRegistry';
import type { GrammarItem } from '@/types';
import {
  GRAMMAR_CARD_ENGLISH_BATCH_ISLANDS,
  grammarCardsEn,
} from '@/i18n/content/grammarCards.en';
import { openJlptEn } from '@/i18n/content/openjlpt.en';
import { localizeGrammar } from '@/i18n/localize';

const HAN = /[\u3400-\u9fff]/;
const BATCH_ISLANDS = new Set<string>(GRAMMAR_CARD_ENGLISH_BATCH_ISLANDS);
const handWritten = allGrammars.filter((grammar) => !openJlptEn[grammar.id]);
const batchCards = handWritten.filter((grammar) => BATCH_ISLANDS.has(grammar.islandId));
const untranslatedCards = handWritten.filter((grammar) => !(grammar.id in grammarCardsEn));

/** Fields a learner reads as teaching content; `pattern` stays Japanese by design. */
function chineseTeachingFields(grammar: GrammarItem): string[] {
  const fields: string[] = [
    grammar.connection,
    grammar.explanationZh,
    grammar.comparisonNote,
    grammar.restrictions ?? '',
    ...grammar.nuanceTags,
    ...grammar.examples.flatMap((example) => [example.chinese, example.context ?? '']),
  ];
  return fields.filter((field) => HAN.test(field));
}

describe('hand-written grammar cards: first English batch', () => {
  it('covers the beginner archipelago and the Mt. Fuji line (47 cards)', () => {
    assert.equal(batchCards.length, 47);
    for (const grammar of batchCards) {
      assert.ok(grammarCardsEn[grammar.id], `${grammar.id} is missing an English translation`);
    }
  });

  it('keeps the 166 core teaching cards distinct from the 8 Okinawa travel entries', () => {
    const coreHandWritten = handWritten.filter((grammar) => grammar.islandId !== 'okinawa-island');
    assert.equal(coreHandWritten.length, 166);
    assert.equal(handWritten.length, 174);
  });

  it('translated cards have zero Chinese in English mode', () => {
    for (const grammar of batchCards) {
      const english = localizeGrammar(grammar, 'en');
      assert.equal(english.englishStatus, 'available', grammar.id);
      assert.deepEqual(chineseTeachingFields(english), [], grammar.id);
      assert.ok(english.connection.length > 0, grammar.id);
      assert.ok(english.explanationZh.length > 0, grammar.id);
      assert.ok(english.comparisonNote.length > 0, grammar.id);
      assert.ok(english.nuanceTags.length > 0 && english.nuanceTags.every((tag) => tag.length > 0), grammar.id);
      assert.equal(english.examples.length, grammar.examples.length, grammar.id);
      assert.ok(english.examples.every((example) => example.chinese.length > 0), grammar.id);
    }
  });

  it('keeps the Chinese edition untouched', () => {
    for (const grammar of batchCards) {
      assert.equal(localizeGrammar(grammar, 'zh-TW'), grammar, grammar.id);
    }
  });

  it('labels every untranslated hand-written card English Beta and hides Chinese', () => {
    assert.equal(untranslatedCards.length, 127);
    for (const grammar of untranslatedCards) {
      const english = localizeGrammar(grammar, 'en');
      assert.equal(english.englishStatus, 'beta', grammar.id);
      assert.ok(english.nuanceTags.includes('English Beta'), grammar.id);
      assert.match(english.explanationZh, /English Beta/, grammar.id);
      assert.deepEqual(chineseTeachingFields(english), [], grammar.id);
    }
  });

  it('English mode never shows Chinese for any hand-written card', () => {
    const failures = handWritten
      .map((grammar) => ({ id: grammar.id, fields: chineseTeachingFields(localizeGrammar(grammar, 'en')) }))
      .filter((entry) => entry.fields.length > 0);
    assert.deepEqual(failures, []);
  });
});
