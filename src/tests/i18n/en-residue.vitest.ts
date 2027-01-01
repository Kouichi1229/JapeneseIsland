import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { en } from '../../i18n/dictionaries/en';
import { resolveEnglishText } from '../../i18n/translate';
import { islandShops } from '../../data/islandShops';
import { OKINAWA_PASSPORT_CARDS, OKINAWA_SOUVENIRS } from '../../data/okinawa';
import ShopModal from '../../components/shop/ShopModal';
import SouvenirCollectionModal from '../../components/shop/SouvenirCollectionModal';

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;

/**
 * Decorative Japanese labels that should stay Japanese in English mode:
 * hanko glyphs, hanafuda flower names and shop-sign kanji.
 */
const JAPANESE_UI_ALLOWLIST = new Set([
  '狐', '兜', '冠', '桶', '柴', '鳥', '鹿', '蟹', '椿',
  '松', '竹', '梅', '櫻', '月', '楓', '花',
  '届', '私', '我', '朱', '印', '礼', '型', '吉',
  '封', '魔', '退', '散', '百', '目', '酒',
  '団子', '祭', '茶', '和', '菓', '子',
  '沖縄到着記念', '沖縄旅行',
  '首里城公園', '奉神門', '御差床', '首里城 正殿',
  /** ポカポカ印章畫布上的設計字樣（印面文字，不是介面翻譯）。 */
  '原創企劃/個人開發',
  /**
   * 御朱印印面毛筆字（施工單 3/3）：`specs/temple-goshuin-design.md` 指定的
   * 印面文字與山号方印，和八座神社的印面一樣屬設計字樣，不做英譯。
   */
  '金', '龍', '浅', '草', '納経', '之印',
  '音', '羽', '京', '都', '慈悲',
  '大', '佛', '奈', '良', '南', '蓮華', '寶印',
  '長', '谷', '鎌', '倉', '海', '光', '佛光',
  '古', '寺', '山', '除', '夜', '鐘', '心', '願', '成', '就', '心願', '成就', '八',
  /** 除夜百八鐘紀念印的毛筆大字與落款（百八／煩悩／達成）。 */
  '煩', '悩', '達', '百八', '達成',
]);

(globalThis as unknown as { React: typeof React }).React = React;

function hasUntranslatedChinese(value: string): boolean {
  return HAN.test(value) && !KANA.test(value);
}

function resolvesToEnglish(value: string): boolean {
  const english = resolveEnglishText(value);
  return english !== null && !hasUntranslatedChinese(english);
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function candidatesIn(source: string): string[] {
  const candidates: string[] = [];
  for (const line of source.split('\n')) {
    for (const match of line.matchAll(/>([^<>{}]+)</g)) candidates.push(match[1]);
    for (const match of line.matchAll(/(['"`])((?:(?!\1).)*)\1/g)) candidates.push(match[2]);
  }
  return candidates.map((value) => value.trim()).filter(Boolean);
}

/**
 * Runtime strings may contain `${...}` expressions. Check the composed shape
 * first, then fall back to the literal Chinese fragments so nested literals are
 * covered by the dictionary check as well.
 */
function unresolvedCandidate(text: string): boolean {
  if (!HAN.test(text) || KANA.test(text)) return false;
  if (text.includes('t(') || JAPANESE_UI_ALLOWLIST.has(text)) return false;
  if (!text.includes('${')) return !resolvesToEnglish(text);

  const sample = text.replace(/\$\{[^}]*\}/g, '{}');
  if (resolvesToEnglish(sample)) return false;

  const fragments = [text.replace(/\$\{[^}]*\}/g, ' ')];
  for (const match of text.matchAll(/(['"])([^'"]*)\1/g)) fragments.push(match[2]);
  return fragments.some((fragment) => (
    HAN.test(fragment)
    && !KANA.test(fragment)
    && !JAPANESE_UI_ALLOWLIST.has(fragment.trim())
    && !resolvesToEnglish(fragment)
  ));
}

function probesFromMarkup(html: string): string[] {
  const probes: string[] = [];
  for (const match of html.matchAll(/>([^<>]+)</g)) probes.push(match[1]);
  for (const match of html.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]*)"/g)) probes.push(match[1]);
  return probes
    .map((value) => value.replace(/&[a-z]+;/gi, ' ').trim())
    .filter(Boolean);
}

function residueInMarkup(html: string): string[] {
  return probesFromMarkup(html).filter((value) => (
    hasUntranslatedChinese(value)
    && !JAPANESE_UI_ALLOWLIST.has(value)
    && !resolvesToEnglish(value)
  ));
}

describe('English locale has no Traditional Chinese residue', () => {
  it('the English dictionary never stores untranslated Chinese values', () => {
    const failures = Object.entries(en)
      .filter(([, value]) => hasUntranslatedChinese(value))
      .map(([key, value]) => `${key} => ${value}`);
    expect(failures).toEqual([]);
  });

  it('every Chinese source key resolves to an English value', () => {
    const failures = Object.keys(en)
      .filter((key) => HAN.test(key) && !KANA.test(key))
      .filter((key) => {
        const english = resolveEnglishText(key);
        return english === null || hasUntranslatedChinese(english);
      });
    expect(failures).toEqual([]);
  });

  it('composes interpolated messages and 3D labels in English', () => {
    const cases = [
      ['打卡成功！清水寺 · 獲得 +10 金幣！', 'Checked in at Kiyomizudera Temple · +10 coins!'],
      ['景點打卡 3 / 8', 'Spot check-ins 3 / 8'],
      ['切換黃昏氛圍', 'Switch to dusk mood'],
      ['已穿戴「黃金武士兜」，回到 3D 地圖就能看見！', 'Wearing “Golden samurai helmet”. Return to the 3D map to see it!'],
      ['全島制霸進度 62%', 'Archipelago completion 62%'],
    ];
    for (const [source, expected] of cases) {
      expect(resolveEnglishText(source)).toBe(expected);
      expect(hasUntranslatedChinese(resolveEnglishText(source) ?? '')).toBe(false);
    }
  });

  it('named core surfaces (loading, shop, wardrobe, bottle, progress, 3D labels) resolve', () => {
    const core = [
      // Loading screen
      '正在準備群島…',
      '點擊「登島開始旅行」載入 3D 群島',
      '群島地圖載入中…',
      // Shop purchase buttons
      '購買並穿戴（{price} 幣）',
      '收藏名產（{price} 幣）',
      '已收入和風伴手禮圖鑑冊',
      // Wardrobe tabs
      '衣櫃與配件',
      '髮型與髮色',
      '五官臉型',
      '頭飾',
      '服裝',
      '小跟班',
      '手持物',
      // Daily drifting bottle
      '今日漂流瓶',
      '每日限定',
      '今天的漂流瓶已經開過了，明天再來看看吧！',
      // Home practice route
      '下一站：{name} · {subtitle}',
      '下一站：',
      // Progress page
      '全島制霸進度 {percent}%',
      '放大檢視 {title} 御朱印',
      '御朱印已收集',
      // 3D accessibility labels
      '景點打卡 {visited} / {total}',
      '祭典屋台試吃 {tasted} / {total}',
      '切換{name}氛圍',
      '互動或前往最近的景點',
      '第 {n} 題，共 {total} 題',
    ];
    const failures = core.filter((key) => {
      const english = resolveEnglishText(key);
      return english === null || hasUntranslatedChinese(english);
    });
    expect(failures).toEqual([]);
  });

  it('every Chinese literal in a TSX component resolves or is Japanese design text', () => {
    const files = walk('src').filter((path) => (
      path.endsWith('.tsx') && !path.includes('/tests/') && !path.includes('/i18n/')
    ));
    const failures: string[] = [];
    for (const file of files) {
      const source = stripComments(readFileSync(file, 'utf8'));
      for (const candidate of candidatesIn(source)) {
        if (unresolvedCandidate(candidate)) failures.push(`${relative('src', file)}: ${candidate}`);
      }
    }
    expect([...new Set(failures)]).toEqual([]);
  });

  it('shop purchase buttons and souvenir cards render without Chinese', () => {
    const failures: string[] = [];
    for (const shop of islandShops) {
      const html = renderToStaticMarkup(React.createElement(ShopModal, {
        shop,
        coins: 9999,
        unlockedSet: new Set<string>(),
        purchasedSouvenirIds: [],
        onClose: () => {},
        onBuyCosmetic: () => true,
        onBuySouvenir: () => true,
        onEquip: () => {},
      }));
      failures.push(...residueInMarkup(html).map((value) => `${shop.islandId}: ${value}`));
    }

    const collected = islandShops.map((shop) => shop.souvenir.id);
    const okinawaUnlocked = [
      ...OKINAWA_SOUVENIRS.filter((souvenir) => souvenir.kind === 'svg').map((souvenir) => souvenir.id),
      ...OKINAWA_PASSPORT_CARDS.map((card) => card.id),
    ];
    for (const [purchasedIds, unlocked] of [[[], []], [collected, []], [collected, okinawaUnlocked]] as const) {
      const html = renderToStaticMarkup(React.createElement(SouvenirCollectionModal, {
        purchasedIds: [...purchasedIds],
        okinawaUnlocked: [...unlocked],
      }));
      failures.push(...residueInMarkup(html));
    }
    expect([...new Set(failures)]).toEqual([]);
  });
});
