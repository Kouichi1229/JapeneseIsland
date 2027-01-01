import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const CSS = readFileSync(join(ROOT, 'src/styles/templeRitual.css'), 'utf8');

/** 取出某個選擇器在一段 CSS 內的宣告區塊。 */
function ruleBody(source: string, selector: string): string {
  const index = source.indexOf(`${selector}{`);
  assert.ok(index >= 0, `找不到 ${selector} 的樣式規則`);
  return source.slice(index, source.indexOf('}', index));
}

describe('108 除夜鐘：2 × 2 選項網格與一屏免滑動', () => {
  it('四個選項強制排成 2 × 2 雙欄網格', () => {
    const options = ruleBody(CSS, '.temple-bell-options');
    assert.match(options, /display:grid/);
    assert.match(options, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    assert.match(options, /gap:/);
    // 選項卡改成「日文在上、中文在下」的縱向排列，雙欄才不會擠成一行。
    const option = ruleBody(CSS, '.temple-bell-option');
    assert.match(option, /flex-direction:column/);
  });

  it('手機版仍然維持 2 × 2，不會被單欄覆蓋', () => {
    const mobile = CSS.slice(CSS.indexOf('@media (max-width:640px){'));
    assert.match(mobile, /\.temple-bell-options\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    assert.equal(/\.temple-bell-options\{grid-template-columns:1fr\}/.test(CSS), false, '不得退回單欄');
  });

  it('彈窗內距、標題、模式切換與進度條同步縮小，整張卡一屏放得下', () => {
    const modal = ruleBody(CSS, '.temple-bell-modal');
    assert.match(modal, /padding:18px/);
    assert.match(modal, /max-width:560px/);
    const title = ruleBody(CSS, '.temple-bell-modal h2');
    assert.match(title, /font-size:1\.02rem/);
    assert.match(title, /margin:0 0 2px/);
    const mode = ruleBody(CSS, '.temple-bell-mode');
    assert.match(mode, /min-height:3[0-4]px/);
    const bar = ruleBody(CSS, '.temple-bell-progress-bar');
    assert.match(bar, /height:8px/);
    assert.match(ruleBody(CSS, '.temple-bell-intro'), /-webkit-line-clamp:2/);
  });
});

describe('古寺參拜說明頁：手機橫屏一屏免滑動', () => {
  it('窄寬與矮視口都套用緊湊排版', () => {
    assert.match(CSS, /@media \(max-width:900px\), \(max-height:540px\)\{/);
    assert.match(CSS, /@media \(max-height:540px\)\{/);
  });

  it('上下內距、標題行高與日文祈福語卡片都被壓縮', () => {
    const compact = CSS.slice(CSS.indexOf('@media (max-width:900px), (max-height:540px){'));
    const modal = ruleBody(compact, '.temple-step-modal');
    assert.match(modal, /padding:12px 14px 10px/);
    assert.match(modal, /max-height:calc\(100dvh - 12px\)/);
    const title = ruleBody(compact, '.temple-step-modal h2');
    assert.match(title, /line-height:1\.25/);
    assert.match(title, /font-size:\.94rem/);
    const phrases = ruleBody(compact, '.temple-step-phrases');
    assert.match(phrases, /padding:6px 9px/);
    assert.match(phrases, /margin:0 0 6px/);
    assert.match(ruleBody(compact, '.temple-step-body'), /-webkit-line-clamp:3/);
  });

  it('「演出 3D 禮儀動作」與「下一步 →」並排成兩欄', () => {
    const compact = CSS.slice(CSS.indexOf('@media (max-width:900px), (max-height:540px){'));
    const actions = ruleBody(compact, '.temple-step-actions');
    assert.match(actions, /display:grid/);
    assert.match(actions, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    const buttons = compact.slice(compact.indexOf('.temple-step-actions .shrine-primary-button'));
    assert.match(buttons, /min-height:34px/);
    assert.match(buttons, /font-size:\.72rem/);
  });

  it('矮視口再收一級內距，橫屏不會出現縱向捲動', () => {
    const shortViewport = CSS.slice(CSS.indexOf('@media (max-height:540px){'));
    assert.match(ruleBody(shortViewport, '.temple-step-modal'), /padding:9px 12px 8px/);
    assert.match(shortViewport, /-webkit-line-clamp:2/);
  });
});

describe('任務 C：手機版右側「參拜動線・古寺五步」面板可順滑捲動', () => {
  const mobileBlock = CSS.slice(CSS.indexOf('/* 任務 C：手機版右側'));

  it('右側面板加上縱向捲動、動量捲動與 touch-action', () => {
    const panel = ruleBody(mobileBlock, '.shrine-island-page .shrine-side .shrine-approach.is-temple');
    assert.match(panel, /max-height:86vh/);
    assert.match(panel, /overflow-y:auto/);
    assert.match(panel, /-webkit-overflow-scrolling:touch/);
    assert.match(panel, /touch-action:pan-y/);
  });

  it('面板內容改成 8px 間距的縱向堆疊，文字不再黏在一起', () => {
    const panel = ruleBody(mobileBlock, '.shrine-island-page .shrine-side .shrine-approach.is-temple');
    assert.match(panel, /display:flex/);
    assert.match(panel, /flex-direction:column/);
    assert.match(panel, /gap:8px/);
  });

  it('底部專屬文化體驗卡片與按鈕不會被 flex 壓扁', () => {
    assert.match(mobileBlock, /\.temple-signature-entry,/);
    assert.match(mobileBlock, /\.temple-bell-entry,/);
    assert.match(mobileBlock, /\.temple-goshuin-button\{/);
    assert.match(mobileBlock, /flex-shrink:0/);
  });
});
