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

describe('群島更新日誌 v2.11 / v2.10 / v2.9 / v2.8', () => {
  it('最新四筆依序是 v2.11、v2.10、v2.9 與 v2.8', () => {
    assert.deepEqual(CHANGELOG_ENTRIES.slice(0, 4).map((entry) => entry.version), ['v2.11', 'v2.10', 'v2.9', 'v2.8']);
    for (const entry of CHANGELOG_ENTRIES.slice(0, 2)) assert.equal(entry.date, '2027-01-01');
    for (const entry of CHANGELOG_ENTRIES.slice(2, 4)) assert.equal(entry.date, '2026-12-31');
  });

  it('v2.11 是神社・寺院文化島擴建與四大古剎御朱印開放公告', () => {
    const entry = CHANGELOG_ENTRIES[0];
    assert.equal(entry.title, '神社・寺院文化島擴建完成！108 除夜鐘與四大古剎御朱印正式開放');
    assert.equal(entry.highlights.length, 3);
    const text = entry.highlights.map(highlightText).join('\n');
    for (const keyword of ['左神社・右古寺雙區領土擴建', '常香爐', '合掌不拍手', '納經所', '108 下除夜鐘', '除夜苦行僧', '四大古剎圖鑑', '浅草金龍古寺', '京都音羽古寺', '奈良大佛古寺', '鎌倉長谷古寺', '除夜百八鐘', '冒險者護照御朱印收藏室']) {
      assert.ok(text.includes(keyword), `v2.11 缺少亮點：${keyword}`);
    }
  });

  it('v2.11 附神社・寺院島與合掌村實境前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[0].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/island/shrine-goshuin', '/shirakawa']);
    assert.deepEqual(links.map((link) => link.label), ['神社・寺院島', '合掌村實境']);
  });

  it('v2.10 是白川鄉合掌村與 JLPT 模擬考卷開放公告', () => {
    const entry = CHANGELOG_ENTRIES[1];
    assert.equal(entry.title, '白川鄉合掌村實境體驗 ＆ JLPT N3–N1 模擬考卷正式開放');
    assert.equal(entry.highlights.length, 3);
    const text = entry.highlights.map(highlightText).join('\n');
    for (const keyword of ['白川鄉冬夜合掌村', '雙筒望遠鏡', '6 枚點燈印章', '村長 N2–N1 語序重組拼圖挑戰', 'JLPT N3–N1 隨機模擬考卷', '15 分鐘考場倒數模式']) {
      assert.ok(text.includes(keyword), `v2.10 缺少亮點：${keyword}`);
    }
  });

  it('v2.10 附合掌村、JLPT 試卷與金澤茶街前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[1].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/shirakawa', '/vocab-rpg', '/island/keigo-island']);
    assert.deepEqual(links.map((link) => link.label), ['合掌村實境', 'JLPT 模擬試卷', '金澤茶街']);
  });

  it('v2.9 是金澤敬語島茶屋街實境體驗開放公告', () => {
    const entry = CHANGELOG_ENTRIES[2];
    assert.equal(entry.title, '金澤敬語島・茶屋街實境體驗正式開放');
    const text = entry.highlights.map(highlightText).join('\n');
    for (const keyword of ['主計町茶屋街', '3D 實境街景', '分站見習', '敬語積木公式', '和紙毛筆結業公告']) {
      assert.ok(text.includes(keyword), `v2.9 缺少亮點：${keyword}`);
    }
  });

  it('v2.9 附金澤茶街與白川鄉前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[2].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/island/keigo-island', '/shirakawa', '/progress']);
    assert.equal(links[0].label, '金澤敬語島・茶屋街');
  });

  it('v2.8 收錄沖繩正式開放、戀愛島崩潰修復與情境練習改版', () => {
    const entry = CHANGELOG_ENTRIES[3];
    assert.equal(entry.highlights.length, 3);
    const text = entry.highlights.map(highlightText).join('\n');
    for (const keyword of ['沖繩大地遊戲正式開放', '戀愛心動島崩潰修復', '情境練習改版']) {
      assert.ok(text.includes(keyword), `v2.8 缺少亮點：${keyword}`);
    }
  });

  it('v2.8 附沖繩島、戀愛島與進度護照前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[3].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/island/okinawa-island', '/?island=love-island', '/progress']);
  });

  it('v2.7 附單字冒險島、金澤茶街、沖繩島與進度護照前往體驗按鈕', () => {
    const links = CHANGELOG_ENTRIES[4].links ?? [];
    assert.deepEqual(links.map((link) => link.href), ['/vocab-rpg', '/?tea=1', '/island/okinawa-island', '/progress']);
  });

  it('新條目的標題、亮點與按鈕在英文模式都零中文殘留', () => {
    for (const entry of CHANGELOG_ENTRIES.slice(0, 5)) {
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
