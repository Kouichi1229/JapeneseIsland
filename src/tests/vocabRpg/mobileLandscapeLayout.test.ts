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
    assert.match(LANDSCAPE_CSS, /body:has\(\.vrpg-shell\) \.site-nav,\n  body:has\(\.vrpg-shell\) \.site-footer,\n  body:has\(\.vrpg-shell\) \.vrpg-portal-entry \{ display: none !important; \}/);
  });

  it('道具商店一屏：商品雙欄、分類分頁在商品上方，關閉鈕不被站長預覽徽章遮住', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-shop \{[\s\S]*?height: 100dvh;[\s\S]*?grid-template-columns: minmax\(0, 320px\) minmax\(0, 1fr\);/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-shop > \.vrpg-shop-grid \{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);[\s\S]*?overflow-y: auto;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-shop > \.vrpg-shop-tabs \{ grid-column: 2; grid-row: 2;/);
    // 預覽徽章移到左下，右上角只留金幣與「回到地圖」關閉鈕。
    assert.match(LANDSCAPE_CSS, /button\.vrpg-admin-badge \{[\s\S]*?left: calc\(8px \+ env\(safe-area-inset-left\)\);[\s\S]*?right: auto;[\s\S]*?bottom: calc\(6px \+ env\(safe-area-inset-bottom\)\);/);
    const shop = read('src/components/vocabRpg/TeaShopView.tsx');
    assert.match(shop, /<VrpgNavButton icon="compass" label=\{t\('vrpg\.shop\.close'\)\} onClick=\{onClose\} \/>/);
  });

  it('彈窗開啟時站長預覽徽章完全隱藏，結算卡片在短螢幕內置中', () => {
    assert.match(LANDSCAPE_CSS, /body:has\(\.vrpg-sheet-backdrop\) \.vrpg-admin-badge,\n  body:has\(\.vrpg-picker\) \.vrpg-admin-badge \{ display: none; \}/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-sheet-backdrop \{ align-items: center;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-sheet \{ max-height: calc\(100dvh - 16px\);/);
  });

  it('鎖島／登入畫面一屏置中：上下留 safe-area、卡片可自捲、底部按鈕不貼邊', () => {
    assert.match(LANDSCAPE_CSS, /\.vrpg-lock \{[\s\S]*?height: 100dvh;[\s\S]*?padding: calc\(10px \+ env\(safe-area-inset-top\)\)/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-lock-card \{[\s\S]*?max-height: 100%;[\s\S]*?overflow-y: auto;/);
    assert.match(LANDSCAPE_CSS, /\.vrpg-lock-card \.vrpg-nav-btn:last-child \{ margin-top: 2px; margin-bottom: 2px; \}/);
    assert.match(read('src/components/vocabRpg/IslandLockScreen.tsx'), /vrpg-lock-card/);
  });
});
