import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { vocabRpgT } from '../../i18n/vocabRpg';
import { TeaShopView } from '../../components/vocabRpg/TeaShopView';
import { PrepShopBanner } from '../../components/vocabRpg/PrepShopBanner';
import { VrpgMapHeader } from '../../components/vocabRpg/VrpgMapHeader';
import { createDefaultSave } from '../../utils/vocabRpg/progressMigration';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const CSS = read('src/styles/vocabRpg.css');
const tZh = (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars);
const tEn = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);
const HAN = /[\u3400-\u9fff]/;

const APPEARANCE = {
  skin: 'light',
  hair: 'short',
  hairColor: 'black',
  outfit: 'kimono',
  outfitColor: 'indigo',
} as const;

const renderPrep = (t = tZh, gold = 92776) => renderToStaticMarkup(React.createElement(TeaShopView, {
  t,
  theme: 'milk-tea' as const,
  save: createDefaultSave(),
  gold,
  appearance: APPEARANCE as never,
  onBuy: () => {},
  onEquip: () => {},
  onClose: () => {},
}));

describe('行前整備頁：右上角旅行金幣膠囊', () => {
  it('金幣膠囊與「回到地圖」按鈕同列於標題列的動作區塊內', () => {
    const html = renderPrep();
    const actionsStart = html.indexOf('vrpg-prep-head-actions');
    expect(actionsStart).toBeGreaterThan(-1);

    const coinIndex = html.indexOf('vrpg-coin-purse', actionsStart);
    const navIndex = html.indexOf('vrpg-nav-btn', actionsStart);
    expect(coinIndex).toBeGreaterThan(actionsStart);
    expect(navIndex).toBeGreaterThan(coinIndex);
    expect(html.slice(actionsStart, navIndex)).toContain('vrpg-coin-badge');
  });

  it('顯示千分位格式化的旅行金幣，且不再有左上角陽春灰字', () => {
    const html = renderPrep();
    expect(html).toContain('旅行金幣');
    expect(html).toContain('92,776');
    expect(html).not.toContain('92776');
    expect(html).not.toContain('vrpg-eyebrow');
  });

  it('英文模式的金幣膠囊沒有中文殘留', () => {
    const html = renderPrep(tEn);
    const text = html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
    expect(HAN.test(text)).toBe(false);
    expect(html).toContain('92,776');
  });
});

describe('主畫面：行前整備道具屋按鈕與難度分頁視覺區隔', () => {
  it('道具屋按鈕標記專屬靛藍金色變體，且樣式不使用朱紅', () => {
    const html = renderToStaticMarkup(React.createElement(PrepShopBanner, {
      t: tZh,
      gold: 92776,
      onOpenShop: () => {},
    }));
    expect(html).toContain('data-vrpg-variant="indigo-gold"');
    expect(html).toContain('vrpg-prep-cta');

    const cta = CSS.match(/^\.vrpg-prep-cta\{[^}]*\}/m)?.[0] ?? '';
    expect(cta).toContain('var(--vrpg-indigo)');
    expect(cta).toContain('var(--vrpg-gold-edge)');
    expect(cta).not.toContain('var(--vrpg-red)');

    const zoneActive = CSS.match(/^\.vrpg-zone-tab\.active\{[^}]*\}/m)?.[0] ?? '';
    expect(zoneActive).toContain('var(--vrpg-red)');
  });

  it('章節徽章改為「第貳章」和風膠囊印記，並保留暖金副標捲軸', () => {
    const html = renderToStaticMarkup(React.createElement(VrpgMapHeader, {
      t: tZh,
      zone: 'mid',
      chapterNameKey: 'vrpg.island.chapter2Name',
      chapterLevelKey: 'vrpg.island.chapter2Level',
    }));
    expect(html).toContain('第貳章');
    expect(html).toContain('vrpg-title-seal');
    expect(html).toContain('vrpg-title-scroll-text');

    const seal = CSS.match(/^\.vrpg-title-seal\{[^}]*\}/m)?.[0] ?? '';
    expect(seal).toContain('border-radius:999px');
    const scroll = CSS.match(/^\.vrpg-title-scroll\{[^}]*\}/m)?.[0] ?? '';
    expect(scroll).toContain('font-size:13px');
    expect(scroll).toContain('rgba(212,175,55,.16)');
  });

  it('章節印記的中英文文案齊全，英文不含漢字', () => {
    for (const key of ['vrpg.map.chapterSealLow', 'vrpg.map.chapterSealMid', 'vrpg.map.chapterSealHigh']) {
      expect(tZh(key), key).not.toBe(key);
      expect(HAN.test(tEn(key)), `${key} 英文殘留漢字`).toBe(false);
    }
  });
});

describe('角色裝備與屬性卡片質感升級', () => {
  it('裝備槽使用和風序號圓章、放大圖示與底部微光提示膠囊', () => {
    const slots = read('src/components/vocabRpg/EquipmentSlots.tsx');
    expect(slots).toContain('vrpg-equip-slot-seal');
    expect(slots).toContain("t('vrpg.equip.slotSeal1')");
    expect(slots).toContain('w-14 h-14');
    expect(CSS).toMatch(/\.vrpg-equip-slot-seal\{[^}]*border-radius:50%/);
    expect(CSS).toMatch(/\.vrpg-equip-slot-hint\{[^}]*box-shadow:0 0 9px/);
  });

  it('屬性六宮格配置專屬圖示、加成徽章與放大數值', () => {
    const stats = read('src/components/vocabRpg/CharacterStatsPanel.tsx');
    expect(stats).toContain('StatIcon');
    expect(stats).toContain('vrpg-stat-icon');
    expect(stats).toContain('vrpg-stat-bonus');
    expect(stats).toContain('data-vrpg-stat');
    expect(read('src/components/vocabRpg/art/StatIcons.tsx')).toContain('export const StatIcon');
    expect(CSS).toMatch(/\.vrpg-stat-value\{[^}]*font-size:19px/);
    expect(CSS).toMatch(/\.vrpg-stat-bonus\{[^}]*border-radius:999px/);
  });

  it('四個裝備槽的序號在英文模式輸出數字，不殘留漢字', () => {
    for (const key of ['vrpg.equip.slotSeal1', 'vrpg.equip.slotSeal2', 'vrpg.equip.slotSeal3', 'vrpg.equip.slotSeal4']) {
      expect(HAN.test(tEn(key)), `${key} 英文殘留漢字`).toBe(false);
      expect(tZh(key)).not.toBe(key);
    }
  });
});

describe('本次改動檔案規模與分層', () => {
  it('所有新增／修改的元件與測試檔都在 400 行以內', () => {
    const paths = [
      'src/components/vocabRpg/CoinPurse.tsx',
      'src/components/vocabRpg/PrepShopBanner.tsx',
      'src/components/vocabRpg/VrpgMapHeader.tsx',
      'src/components/vocabRpg/TeaShopView.tsx',
      'src/components/vocabRpg/EquipmentSlots.tsx',
      'src/components/vocabRpg/CharacterStatsPanel.tsx',
      'src/components/vocabRpg/CharacterEquipmentPanel.tsx',
      'src/components/vocabRpg/art/StatIcons.tsx',
      'src/tests/vocabRpg/prepShopVisual.vitest.ts',
    ];
    for (const path of paths) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      expect(lines, `${path} 有 ${lines} 行`).toBeLessThanOrEqual(400);
    }
  });

  it('UI 元件只透過 i18n 字典輸出文案，不硬寫中文', () => {
    for (const path of ['src/components/vocabRpg/VrpgMapHeader.tsx', 'src/components/vocabRpg/PrepShopBanner.tsx']) {
      const source = read(path).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
      const withoutKeys = source.replace(/'(vrpg|ja)[^']*'/g, '');
      expect(HAN.test(withoutKeys), `${path} 硬寫中文`).toBe(false);
    }
  });
});
