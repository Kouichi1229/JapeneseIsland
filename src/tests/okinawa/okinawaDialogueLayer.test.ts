import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

const CSS = read('src/styles/okinawa.css');

function ruleBody(css: string, selector: string): string {
  const match = css.match(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
  return match ? match[1] : '';
}

function zIndexOf(css: string, selector: string): number {
  const found = ruleBody(css, selector).match(/z-index:\s*(\d+)/);
  return found ? Number(found[1]) : Number.NaN;
}

/** 所有可能壓在對話卡附近的浮動提示／底板。 */
const FLOATING_LAYERS = [
  '.okinawa-shaved-ice-prompt',
  '.okinawa-bench-prompt',
  '.okinawa-rail-hint',
  '.okinawa-rail-ticket-notice',
  '.okinawa-shuttle-bus-overlay',
  '.okinawa-shuttle-bus-backdrop',
  '.okinawa-rail-backdrop',
];

describe('NPC 對話卡的圖層與浮動按鈕互斥', () => {
  it('對話卡 z-index 高於畫面上所有浮動提示與底板', () => {
    const dialogue = zIndexOf(CSS, '.okinawa-dialogue-dock');
    assert.ok(Number.isFinite(dialogue), '對話卡必須有 z-index');
    for (const selector of FLOATING_LAYERS) {
      const value = zIndexOf(CSS, selector);
      assert.ok(Number.isFinite(value), `${selector} 缺少 z-index`);
      assert.ok(dialogue > value, `對話卡 z-index ${dialogue} 必須高於 ${selector} 的 ${value}`);
    }
  });

  it('對話卡開啟時收起長椅「起身繼續觀光」與民宿入口提示', () => {
    const hideBlocks = CSS.match(/\.okinawa-page\.is-dialogue-open[^{]*\{[^}]*\}/g) ?? [];
    const hidden = hideBlocks.join('\n');
    assert.match(hidden, /\.okinawa-bench-prompt/);
    assert.match(hidden, /\.okinawa-inn-door-marker/);
    assert.match(hidden, /display:\s*none/);
  });

  it('頁面依對話卡開關加上 is-dialogue-open 狀態', () => {
    const page = stripComments(read('src/components/islands/okinawa/OkinawaIslandPage.tsx'));
    assert.match(page, /const dialogueCardOpen = Boolean\(activeCasual \|\| activeLevel\)/);
    assert.match(page, /is-dialogue-open/);
    assert.match(page, /data-dialogue-open/);
  });

  it('被收起的兩個浮動提示仍由原本元件輸出對應 class', () => {
    const bench = read('src/components/islands/okinawa/OkinawaBenchPrompt.tsx');
    assert.match(bench, /className=\{`okinawa-bench-prompt/);
    const inn = read('src/components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx');
    assert.match(inn, /className=\{`okinawa-inn-door-marker/);
  });
});
