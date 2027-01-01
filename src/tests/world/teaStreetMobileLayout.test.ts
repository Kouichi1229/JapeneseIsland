import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
/** 註解不算介面文案：檢查 JSX 時先剝掉區塊與行註解。 */
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const KEIGO_CSS = read('src/styles/keigo.css');
const KEIGO_COACHING_CSS = read('src/styles/keigoCoaching.css');
const OVERLAY = read('src/components/world/tea-street/KeigoDialogueOverlay.tsx');
const HUD = stripComments(read('src/components/world/tea-street/TeaStreetHud.tsx'));
const MENU = stripComments(read('src/components/world/tea-street/TeaStreetMenu.tsx'));
const SANDBOX = stripComments(read('src/components/world/tea-street/KanazawaTeaStreetSandbox.tsx'));

describe('手機橫屏對話浮層一屏免滑動', () => {
  it('小螢幕與橫屏矮視口各有一層覆寫', () => {
    assert.match(KEIGO_CSS, /@media \(max-width: 900px\)/);
    assert.match(KEIGO_CSS, /@media \(max-height: 540px\)/);
    assert.match(KEIGO_CSS, /@media \(orientation: landscape\) and \(max-height: 540px\)/);
  });

  it('橫屏時面板改成半透明微縮懸浮視窗、標頭壓成單行、選項內距收窄', () => {
    // 面板不再滿版：寬度 82%、高度上限 80dvh，左右兩側仍看得到 3D 場景。
    assert.match(KEIGO_CSS, /\.keigo-frost-panel \{[\s\S]{0,420}?width: min\(82vw, 780px\)/);
    assert.match(KEIGO_CSS, /\.keigo-frost-panel \{[\s\S]{0,460}?max-height: 80dvh/);
    assert.match(KEIGO_CSS, /\.keigo-frost-panel \{[\s\S]{0,700}?rgba\(250, 245, 235, 0\.86\)/);
    assert.match(KEIGO_CSS, /\.keigo-frost-panel \{[\s\S]{0,800}?backdrop-filter: blur\(8px\)/);
    assert.match(KEIGO_CSS, /\.keigo-frost-head h3 \{ font-size: 12px; white-space: nowrap; \}/);
    assert.match(KEIGO_CSS, /\.keigo-frost-options \{ gap: 3px; margin-top: 0; \}/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option \{ padding: 3px 8px; gap: 6px; border-radius: 9px; \}/);
    assert.match(KEIGO_CSS, /\.keigo-frost-primary \{ padding: 4px 11px; font-size: 10\.5px; \}/);
    // 作答後的公式卡與動作徽章同步壓縮，三個選項＋「繼續」才放得進同一屏。
    assert.match(KEIGO_COACHING_CSS, /@media \(max-height: 540px\)/);
    assert.match(KEIGO_COACHING_CSS, /\.keigo-formula-card \{ padding: 4px 8px 5px; \}/);
    assert.match(KEIGO_COACHING_CSS, /\.keigo-action-badge \{ margin: 0 auto; padding: 2px 10px; gap: 6px; \}/);
  });

  it('「重聽語音」縮成膠囊並排於 NPC 台詞旁，不獨立佔一行', () => {
    assert.match(KEIGO_CSS, /\.keigo-frost-line-row \{\n {2}display: flex;/);
    assert.match(KEIGO_CSS, /\.keigo-frost-line-row \.keigo-frost-replay \{ flex: none; \}/);
    assert.match(KEIGO_CSS, /@media \(max-height: 540px\)[\s\S]{0,1600}?\.keigo-frost-replay \{ padding: 1px 8px; font-size: 9\.5px; \}/);
    assert.match(OVERLAY, /<div className="keigo-frost-line-row">/);
    assert.match(OVERLAY, /className="keigo-frost-replay"/);
    // 重聽語音按鈕必須在台詞那一列裡，不能又掉回獨立區塊。
    const row = OVERLAY.slice(OVERLAY.indexOf('keigo-frost-line-row'));
    const rowEnd = row.indexOf('</div>');
    assert.ok(row.slice(0, rowEnd).includes('keigo-frost-replay'));
  });
});

describe('店內出口雙保險與右上角選單', () => {
  it('店內左上角是「走出店面」主按鈕，卡片裡沒有返回敬語島', () => {
    assert.match(HUD, /walk-spot-chip is-talk is-exit/);
    assert.match(HUD, /KEIGO_UI_TEXT\.exitShop/);
    assert.equal(HUD.includes('walk-back-button'), false, '卡片不得再放返回按鈕');
    assert.equal(HUD.includes('返回敬語島'), false, '店內左上角禁止「返回敬語島」');
    assert.equal(SANDBOX.includes('walk-back-button'), false);
    assert.match(KEIGO_CSS, /\.walk-spot-chip\.is-exit \{/);
    // 手機版仍要保留店內兩個動作按鈕，否則玩家出不了店。
    assert.match(KEIGO_CSS, /@media \(max-width: 767px\) \{\n {2}\.walk-hud \.walk-spot-chips\.is-shop \{\n {4}display: flex;/);
  });

  it('「返回敬語島」收進右上角 ≡ 選單，並附二次確認提示', () => {
    assert.match(MENU, /tea-street-menu-toggle/);
    assert.match(MENU, /tea-street-menu-confirm/);
    assert.match(MENU, /KEIGO_UI_TEXT\.leaveConfirmBody/);
    assert.match(SANDBOX, /<TeaStreetMenu/);
    assert.match(KEIGO_CSS, /\.tea-street-menu-toggle \{/);
    assert.match(KEIGO_CSS, /\.tea-street-menu-confirm-actions \{/);
    // 二次確認文案在語系常數表，英文版同步有自然翻譯。
    const ui = read('src/data/keigo/ui.ts');
    assert.match(ui, /leaveConfirmBody: \{/);
    assert.match(ui, /未完成的見習進度將會重置/);
    assert.match(ui, /apprentice progress will be reset/);
  });
});
