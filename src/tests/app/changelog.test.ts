import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CHANGELOG_ENTRIES, type ChangelogHighlight } from '@/data/changelog';
import { changelogEn } from '@/i18n/content/changelog.en';
import { localizeChangelogEntry } from '@/i18n/localizeChangelog';
import { resolveEnglishText } from '@/i18n/translate';

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;

function highlightText(highlight: ChangelogHighlight): string {
  return typeof highlight === 'string' ? highlight : highlight.text;
}

describe('群島更新日誌 v2.8 / v2.7', () => {
  it('最新兩筆依序是 v2.8（2026-12-31）與 v2.7（2026-12-31）', () => {
    assert.equal(CHANGELOG_ENTRIES[0].version, 'v2.8');
    assert.equal(CHANGELOG_ENTRIES[0].date, '2026-12-31');
    assert.equal(CHANGELOG_ENTRIES[1].version, 'v2.7');
    assert.equal(CHANGELOG_ENTRIES[1].date, '2026-12-31');
  });

  it('v2.8 收錄沖繩正式開放、戀愛島崩潰修復與情境練習改版', () => {
    const entry = CHANGELOG_ENTRIES[0];
    assert.equal(entry.highlights.length, 3);
    const text = entry.highlights.map(highlightText).join('\n');
    for (const keyword of ['沖繩大地遊戲正式開放', '戀愛心動島崩潰修復', '情境練習改版']) {
      assert.ok(text.includes(keyword), `v2.8 缺少亮點：${keyword}`);
    }
  });

  it('v2.8 附沖繩島、戀愛島與進度護照前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[0].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/island/okinawa-island', '/?island=love-island', '/progress']);
  });

  it('v2.7 附單字冒險島、金澤茶街、沖繩島與進度護照前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[1].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/vocab-rpg', '/?tea=1', '/island/okinawa-island', '/progress']);
  });

  it('新條目的標題、亮點與按鈕在英文模式都零中文殘留', () => {
    for (const entry of CHANGELOG_ENTRIES.slice(0, 2)) {
      const strings = [
        entry.title,
        ...entry.highlights.map(highlightText),
        ...(entry.links ?? []).map((link) => link.label),
      ];
      for (const value of strings) {
        const english = resolveEnglishText(value);
        assert.ok(english, `${entry.version} 缺少英文翻譯：${value}`);
        assert.equal(HAN.test(english), false, `${entry.version} 英文仍含中文：${english}`);
      }
    }
  });
});

describe('更新日誌全量英文化', () => {
  it('每一筆版本都有英文標題、等量亮點與按鈕標籤', () => {
    for (const entry of CHANGELOG_ENTRIES) {
      const english = changelogEn[entry.version];
      assert.ok(english, `${entry.version} 缺少 changelogEn 條目`);
      assert.equal(english.highlights.length, entry.highlights.length, `${entry.version} 亮點數量不符`);
      for (const link of entry.links ?? []) {
        assert.ok(english.links?.[link.href], `${entry.version} 缺少按鈕英文：${link.href}`);
      }
    }
  });

  it('英文模式渲染的標題、亮點與按鈕不含純中文', () => {
    for (const entry of CHANGELOG_ENTRIES) {
      const localized = localizeChangelogEntry(entry, 'en');
      const strings = [
        localized.title,
        ...localized.highlights.map(highlightText),
        ...(localized.links ?? []).map((link) => link.label),
      ];
      for (const value of strings) {
        assert.equal(HAN.test(value) && !KANA.test(value), false, `${entry.version} 英文仍含中文：${value}`);
      }
    }
  });

  it('中文模式完整保留原始文案', () => {
    for (const entry of CHANGELOG_ENTRIES) {
      assert.deepEqual(localizeChangelogEntry(entry, 'zh-TW'), entry);
    }
  });
});
