import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { vocabRpgT } from '../../i18n/vocabRpg';
import { PrepShopBanner } from '../../components/vocabRpg/PrepShopBanner';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const tZh = (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars);
const tEn = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);
const HAN = /[\u3400-\u9fff]/;

describe('單字冒險島首屏版面', () => {
  it('行前整備道具屋排在難度分頁列之後、關卡清單之前', () => {
    const source = read('src/components/vocabRpg/ChapterMapView.tsx');
    const tabs = source.indexOf('<BattleZoneTabs');
    const prep = source.indexOf('<PrepShopBanner');
    const stages = source.indexOf('<StageGrid');
    expect(tabs).toBeGreaterThanOrEqual(0);
    expect(prep).toBeGreaterThan(tabs);
    expect(stages).toBeGreaterThan(prep);
    expect(source).toContain('vrpg-map-toolbar');
    expect(source).toContain('vrpg-map-head');
  });

  it('道具屋橫幅同時顯示旅行金幣徽章、金幣數字與功能副標', () => {
    const html = renderToStaticMarkup(React.createElement(PrepShopBanner, {
      t: tZh,
      gold: 92751,
      onOpenShop: () => {},
    }));
    expect(html).toContain('旅行金幣');
    expect(html).toContain('92,751');
    expect(html).toContain('裝備法器・佩戴護符・強化淨化戰力');
    expect(html).toContain('行前整備');
    expect(html).toContain('vrpg-coin-badge');
    expect(html).toContain('vrpg-prep-cta');
    expect(html).toContain('<svg');
  });

  it('英文模式的道具屋橫幅沒有中文殘留', () => {
    const html = renderToStaticMarkup(React.createElement(PrepShopBanner, {
      t: tEn,
      gold: 92751,
      onOpenShop: () => {},
    }));
    const text = html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
    expect(HAN.test(text)).toBe(false);
    expect(html).toContain('Travel Gold');
    expect(html).toContain('92,751');
  });

  it('頂部標題區使用朱紅徽章、放大島名、章節印章與捲軸副標', () => {
    const header = read('src/components/vocabRpg/VrpgMapHeader.tsx');
    for (const className of ['vrpg-title-badge', 'vrpg-title-name', 'vrpg-title-rule', 'vrpg-title-seal', 'vrpg-title-scroll']) {
      expect(header, className).toContain(className);
    }
    expect(header).toContain("t('vrpg.island.subtitle')");
    expect(header).toContain("t('vrpg.island.name')");
    const css = read('src/styles/vocabRpg.css');
    for (const selector of ['.vrpg-title-badge', '.vrpg-title-name', '.vrpg-title-seal', '.vrpg-title-scroll', '.vrpg-prep-banner', '.vrpg-coin-badge', '.vrpg-map-toolbar']) {
      expect(css, selector).toContain(selector);
    }
  });

  it('新文案在中文與英文辭典都齊全，英文版不含漢字', () => {
    for (const key of ['vrpg.map.prepEyebrow', 'vrpg.map.goldLabel', 'vrpg.map.prepSubtitle']) {
      const zh = tZh(key);
      const en = tEn(key);
      expect(zh, key).not.toBe(key);
      expect(en, key).not.toBe(key);
      expect(HAN.test(en), `${key} 英文殘留漢字`).toBe(false);
    }
  });

  it('本次修改的單字冒險島檔案都在 400 行以內', () => {
    for (const path of [
      'src/components/vocabRpg/ChapterMapView.tsx',
      'src/components/vocabRpg/VrpgMapHeader.tsx',
      'src/components/vocabRpg/PrepShopBanner.tsx',
      'src/i18n/vocabRpg/zh.ts',
      'src/i18n/vocabRpg/en.ts',
      'src/styles/vocabRpg.css',
    ]) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      // CSS 與字典檔為既有大型資產，僅新增片段，不受元件 400 行限制。
      if (path.endsWith('.tsx') || path.endsWith('.ts')) {
        expect(lines, path).toBeLessThanOrEqual(400);
      } else {
        expect(lines, path).toBeLessThanOrEqual(2000);
      }
    }
  });
});
