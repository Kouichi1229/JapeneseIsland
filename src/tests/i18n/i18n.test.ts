import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import { karaokeSongs } from '@/data/karaokeSongs';
import { openJlptGrammars } from '@/data/grammars/openjlpt';
import { en } from '@/i18n/dictionaries/en';
import { openJlptEn } from '@/i18n/content/openjlpt.en';
import { localizeGrammar, localizeIsland } from '@/i18n/localize';
import { localizeKaraokeSong } from '@/i18n/karaoke';
import { getMissingTranslationKeys, resetMissingTranslationKeys, translate } from '@/i18n/translate';
import { buildAlternateLinks, localeFromSearch, parseLocale, withLocaleParam } from '@/i18n/routing';

const HAN = /[\u3400-\u9fff]/;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe('same-site i18n', () => {
  it('routes ?lang=en and emits zh-Hant / en / x-default hreflang', () => {
    assert.equal(localeFromSearch('?lang=en'), 'en');
    assert.equal(localeFromSearch('?lang=zh-TW'), 'zh-TW');
    assert.equal(parseLocale('ko'), 'ko');
    assert.equal(localeFromSearch('?lang=ko'), null);
    assert.equal(withLocaleParam('/island/kana-island', 'en'), '/island/kana-island?lang=en');
    assert.equal(withLocaleParam('/island/kana-island', 'zh-TW'), '/island/kana-island');

    const links = buildAlternateLinks('/island/kana-island');
    assert.deepEqual(links.map((link) => link.hreflang), ['zh-Hant', 'en', 'x-default']);
    assert.equal(links[1].href, '/island/kana-island?lang=en');
  });

  it('falls back to Chinese and records a missing key instead of inventing text', () => {
    resetMissingTranslationKeys();
    assert.equal(translate('en', '這是一個不存在的測試字串'), '這是一個不存在的測試字串');
    assert.ok(getMissingTranslationKeys().includes('這是一個不存在的測試字串'));
  });

  it('every static t() key used in TSX exists in the English dictionary', () => {
    // 單字冒險島的介面文案由自己的字典模組注入（不是全站 t()），
    // 對應的守門測試在 src/tests/vocabRpg/i18n.vitest.ts，這裡排除該目錄。
    const files = walk('src').filter((path) => (
      path.endsWith('.tsx') && !path.includes('/i18n/') && !path.includes('/components/vocabRpg/')
    ));
    const missing = new Set<string>();
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) {
        if (!(match[1] in en)) missing.add(match[1]);
      }
    }
    assert.deepEqual([...missing].sort(), []);
  });

  it('island names, subtitles and spots switch to English', () => {
    for (const island of islands) {
      const english = localizeIsland(island, 'en');
      assert.ok(english.name.length > 0, island.id);
      assert.ok(!HAN.test(english.name), `${island.id}: ${english.name}`);
      for (const spot of english.spots) {
        assert.ok(!HAN.test(spot.name), `${island.id}/${spot.id}: ${spot.name}`);
      }
    }
  });

  it('all 526 OpenJLPT grammar points use the upstream English source', () => {
    assert.equal(Object.keys(openJlptEn).length, 526);
    for (const grammar of openJlptGrammars) {
      const english = openJlptEn[grammar.id];
      assert.ok(english, grammar.id);
      assert.ok(english.meaning.trim().length > 0, grammar.id);
      assert.ok(!HAN.test(english.meaning), `${grammar.id}: ${english.meaning}`);
      const localized = localizeGrammar(grammar, 'en');
      assert.equal(localized.meaningZh, english.meaning);
      assert.notEqual(localized.explanationZh, grammar.explanationZh, grammar.id);
    }
  });

  it('English karaoke lines never show Chinese and are marked pending without a verified translation', () => {
    for (const song of karaokeSongs) {
      const english = localizeKaraokeSong(song, 'en');
      assert.equal(english.translationStatus, 'pending');
      for (const line of english.lines) {
        assert.ok(!HAN.test(line.zh), `${song.id}: ${line.zh}`);
      }
    }
  });

  it('switching back to zh-TW restores the original source objects', () => {
    const island = islands[0];
    assert.equal(localizeIsland(island, 'zh-TW'), island);
    const grammar = openJlptGrammars[0];
    assert.equal(localizeGrammar(grammar, 'zh-TW'), grammar);
    const song = karaokeSongs[0];
    assert.equal(localizeKaraokeSong(song, 'zh-TW'), song);
  });
});
