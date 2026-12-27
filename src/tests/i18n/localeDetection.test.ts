import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  detectLocaleFromLanguages,
  resolveInitialLocale,
} from '@/i18n/detectLocale';

describe('首次造訪瀏覽器語系自動偵測', () => {
  it('中文語系（含所有 zh-* 變體）預設繁體中文', () => {
    for (const language of ['zh', 'zh-TW', 'zh-HK', 'zh-CN', 'zh-Hant']) {
      assert.equal(detectLocaleFromLanguages([language]), 'zh-TW', language);
    }
  });

  it('非中文語系（en-US／ja-JP／ko-KR）預設英文版', () => {
    for (const language of ['en-US', 'ja-JP', 'ko-KR', 'fr-FR', 'en-GB']) {
      assert.equal(detectLocaleFromLanguages([language]), 'en', language);
    }
    assert.equal(detectLocaleFromLanguages(['en-US', 'ja-JP']), 'en');
  });

  it('瀏覽器語言清單中只要先出現中文就採用中文', () => {
    assert.equal(detectLocaleFromLanguages(['ja-JP', 'zh-TW', 'en-US']), 'zh-TW');
  });

  it('沒有可用語言資訊時回退站方預設語系', () => {
    assert.equal(detectLocaleFromLanguages([]), 'zh-TW');
    assert.equal(detectLocaleFromLanguages(null), 'zh-TW');
    assert.equal(detectLocaleFromLanguages(undefined), 'zh-TW');
  });

  it('沒有任何存檔時，en-US／ja-JP 判定英文、zh-TW 判定中文', () => {
    assert.deepEqual(
      resolveInitialLocale({ browserLanguages: ['en-US'] }),
      { locale: 'en', source: 'detected' },
    );
    assert.deepEqual(
      resolveInitialLocale({ browserLanguages: ['ja-JP'] }),
      { locale: 'en', source: 'detected' },
    );
    assert.deepEqual(
      resolveInitialLocale({ browserLanguages: ['zh-TW'] }),
      { locale: 'zh-TW', source: 'detected' },
    );
    assert.deepEqual(
      resolveInitialLocale({ storedLocale: null, urlLocale: null, browserLanguages: ['en-US'] }),
      { locale: 'en', source: 'detected' },
    );
  });

  it('已有玩家手動設定的語系時，絕不被瀏覽器語系覆蓋', () => {
    assert.deepEqual(
      resolveInitialLocale({ storedLocale: 'zh-TW', browserLanguages: ['en-US'] }),
      { locale: 'zh-TW', source: 'stored' },
    );
    assert.deepEqual(
      resolveInitialLocale({ storedLocale: 'en', browserLanguages: ['zh-TW'] }),
      { locale: 'en', source: 'stored' },
    );
  });

  it('明確的網址 ?lang= 優先於既有設定，讓分享連結維持指定語言', () => {
    assert.deepEqual(
      resolveInitialLocale({ urlLocale: 'en', storedLocale: 'zh-TW', browserLanguages: ['zh-TW'] }),
      { locale: 'en', source: 'url' },
    );
    assert.deepEqual(
      resolveInitialLocale({ urlLocale: 'zh-TW', storedLocale: 'en', browserLanguages: ['en-US'] }),
      { locale: 'zh-TW', source: 'url' },
    );
  });
});
