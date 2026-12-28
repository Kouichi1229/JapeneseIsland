import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CHANGELOG_ENTRIES, type ChangelogHighlight } from '@/data/changelog';
import { resolveEnglishText } from '@/i18n/translate';

const HAN = /[\u3400-\u9fff]/;

function highlightText(highlight: ChangelogHighlight): string {
  return typeof highlight === 'string' ? highlight : highlight.text;
}

describe('群島更新日誌 v2.6 / v2.5', () => {
  it('最新兩筆依序是 v2.6（2026-12-27）與 v2.5（2026-12-26）', () => {
    assert.equal(CHANGELOG_ENTRIES[0].version, 'v2.6');
    assert.equal(CHANGELOG_ENTRIES[0].date, '2026-12-27');
    assert.equal(CHANGELOG_ENTRIES[1].version, 'v2.5');
    assert.equal(CHANGELOG_ENTRIES[1].date, '2026-12-26');
  });

  it('v2.6 附戀愛島與單字冒險島前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[0].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/?island=love-island', '/vocab-rpg']);
  });

  it('v2.5 附沖繩島前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[1].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/island/okinawa-island']);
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
