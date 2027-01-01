import React from 'react';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { vocabRpgT } from '@/i18n/vocabRpg';
import { BattleTopBar } from '@/components/vocabRpg/BattleTopBar';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const LANDSCAPE_CSS = read('src/styles/vocabRpgMobileLandscape.css');
const t = (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars);

describe('單字冒險島手機橫式一屏：版面契約', () => {
  it('橫式覆寫層在 vocabRpg.css 之後載入，且只作用於短螢幕橫向', () => {
    const globals = read('src/app/globals.css');
    assert.match(globals, /@import '\.\.\/styles\/vocabRpg\.css';\n@import '\.\.\/styles\/vocabRpgMobileLandscape\.css';/);
    assert.match(LANDSCAPE_CSS, /@media \(orientation: landscape\) and \(max-height: 540px\)/);
    // 覆寫層的第一條規則就是媒體查詢：桌機與直向不會讀到任何橫式設定。
    assert.ok(LANDSCAPE_CSS.indexOf('@media') > 0);
    assert.ok(LANDSCAPE_CSS.indexOf('@media') < LANDSCAPE_CSS.indexOf('.vrpg-battle {'));
  });

  it('戰鬥一屏：100dvh 固定高度、戰場吃掉剩餘高度、4 欄選項貼底留安全邊距', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-battle \{[\s\S]*?height: 100dvh;[\s\S]*?max-height: 100dvh;[\s\S]*?overflow: hidden;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-battle \{[\s\S]*?padding-bottom: max\(5px, env\(safe-area-inset-bottom\)\)/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-stage \{\s*flex: 1 1 auto;[\s\S]*?min-height: 74px;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-options \{[\s\S]*?grid-template-columns: repeat\(4, minmax\(0, 1fr\)\);[\s\S]*?grid-template-rows: minmax\(0, 1fr\);/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-control-panel \{\s*flex: 0 0 auto;/);
  });

  it('戰鬥頂列顯示金幣：金幣徽章只在短螢幕橫式出現，桌機與直向維持原樣', () => {
    assert.match(read('src/styles/vocabRpg.css'), /\.vrpg-battle-coins\{display:none\}/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-battle-coins \{[\s\S]*?display: inline-flex;/);
    const html = renderToStaticMarkup(React.createElement(BattleTopBar, {
      t,
      progress: { current: 3, total: 10 },
      combo: 2,
      reachedFever: false,
      onRetreat: () => {},
      gold: 12345,
    }));
    assert.match(html, /vrpg-battle-coins/);
    assert.match(html, /12,345/);
    assert.match(html, /旅行金幣/);
    assert.match(html, /撤退/);
    // 沒傳金幣時（地圖以外的舊呼叫端）頂列不多出金幣節點。
    const plain = renderToStaticMarkup(React.createElement(BattleTopBar, {
      t,
      progress: { current: 1, total: 10 },
      combo: 0,
      reachedFever: false,
      onRetreat: () => {},
    }));
    assert.doesNotMatch(plain, /vrpg-battle-coins/);
  });

  it('英文標籤不直排：頂列與卡片標籤 nowrap，長英文以省略號收尾', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-retreat-label \{ font-size: 10\.5px; white-space: nowrap; \}/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-stage-scroll-text,\n  \.vrpg-combo-flame-text \{ font-size: 10px; white-space: nowrap; \}/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-stage-card-title \{[\s\S]*?white-space: nowrap; overflow: hidden; text-overflow: ellipsis;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-stage-card-enemy \{[\s\S]*?white-space: nowrap; overflow: hidden; text-overflow: ellipsis;/);
  });

  it('章節地圖一屏：左欄標題＋戰區＋行前整備，右欄四欄緊湊關卡，關卡區自己捲動', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-map \{[\s\S]*?height: 100dvh;[\s\S]*?display: grid;[\s\S]*?grid-template-columns: minmax\(0, 320px\) minmax\(0, 1fr\);/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-map > \.vrpg-map-hero \{ grid-column: 1; grid-row: 3; height: auto; min-height: 0;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-map > \.vrpg-stage-grid:not\(:last-of-type\) \{[\s\S]*?overflow-y: auto;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-stage-grid \{ grid-template-columns: repeat\(4, minmax\(0, 1fr\)\); gap: 6px; \}/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-map > \.vrpg-map-toolbar \{[\s\S]*?display: grid; grid-template-columns: minmax\(0, 1\.15fr\) minmax\(0, \.95fr\);/);
    // 橫式收起全站導覽與頁尾，100dvh 的島嶼畫面才不會被推下去。
    assert.match(LANDSCAPE_CSS, /body:has\(\.vrpg-shell\) \.site-nav,\n  body:has\(\.vrpg-shell\) \.site-footer \{ display: none !important; \}/);
  });

  it('道具商店一屏：商品雙欄、分類分頁在商品上方，關閉鈕留在右上角', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-shop \{[\s\S]*?height: 100dvh;[\s\S]*?grid-template-columns: minmax\(0, 320px\) minmax\(0, 1fr\);/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-shop > \.vrpg-shop-grid \{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);[\s\S]*?overflow-y: auto;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-shop > \.vrpg-shop-tabs \{ grid-column: 2; grid-row: 2;/);
    const shop = read('src/components/vocabRpg/TeaShopView.tsx');
    assert.match(shop, /<VrpgNavButton icon="compass" label=\{t\('vrpg\.shop\.close'\)\} onClick=\{onClose\} \/>/);
  });

  it('彈窗開啟時結算卡片在短螢幕內置中', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-sheet-backdrop \{ align-items: center;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-sheet \{ max-height: calc\(100dvh - 16px\);/);
  });

  it('載入殼層一屏置中：上下留 safe-area', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-lock \{[\s\S]*?height: 100dvh;[\s\S]*?padding: calc\(10px \+ env\(safe-area-inset-top\)\)/);
  });

  it('正式開放：島嶼頁不再有站長預覽徽章、鎖島畫面與浮動傳送門', () => {
    const page = read('src/components/vocabRpg/VocabRpgIslandPage.tsx');
    assert.doesNotMatch(page, /vrpg-admin-badge|IslandLockScreen|adminLock/);
    assert.doesNotMatch(read('src/styles/vocabRpg.css'), /vrpg-admin-badge|vrpg-portal-entry|vrpg-lock-card/);
    assert.doesNotMatch(read('src/styles/vocabRpgMobileLandscape.css'), /vrpg-admin-badge|vrpg-portal-entry|vrpg-lock-card/);
  });

  it('JLPT 大廳搬進右半邊：計時開關＋N3／N2 上排、N1 下排，一屏免滑', () => {
    // 大廳整區落在右欄（第 2 欄）並吃滿整頁高度，不再被推到畫面下方。
    assert.match(LANDSCAPE_CSS, /\.vrpg-map > \.vrpg-mock-lobby \{[\s\S]*?grid-column: 2;[\s\S]*?grid-row: 1 \/ span 4;[\s\S]*?min-height: 0;[\s\S]*?overflow: hidden;/);
    // 上排兩張、下排一張：2 欄 × 2 列，N1 橫跨兩欄。
    assert.match(LANDSCAPE_CSS, /\.vrpg-mock-lobby \.vrpg-mock-cards \{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);\s*grid-template-rows: repeat\(2, minmax\(0, 1fr\)\);/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-mock-lobby \.vrpg-mock-card\.level-n1 \{\s*grid-column: 1 \/ span 2;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-shell \.vrpg-mock-mode-btn \{[\s\S]*?white-space: nowrap;/);
  });

  it('JLPT 作答一屏、成績單可捲：頂列不換行、印章不溢出', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-mock-exam \{[\s\S]*?height: 100dvh;[\s\S]*?overflow: hidden;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-mock-exam-top \{[\s\S]*?flex-wrap: nowrap;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-mock-result \{[\s\S]*?height: 100dvh;[\s\S]*?overflow-y: auto;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-mock-result > \* \{ flex: 0 0 auto; \}/);
  });

  it('JLPT 窄視口：大廳卡片與作答選項單欄', () => {
    assert.match(LANDSCAPE_CSS, /@media \(max-width: 900px\) \{[\s\S]*?\.vrpg-mock-cards \{ grid-template-columns: 1fr; \}[\s\S]*?\.vrpg-mock-options \{ grid-template-columns: 1fr; \}/);
  });
});
