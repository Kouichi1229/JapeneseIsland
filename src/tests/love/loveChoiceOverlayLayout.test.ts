import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const CUTSCENE = read('src/components/world/love/HeartEventCutscene.tsx');
const DIALOG = read('src/components/world/love/LoveCutsceneDialog.tsx');
const CSS = read('src/styles/love.css');
const LANDSCAPE_CSS = read('src/styles/loveMobileLandscape.css');

describe('心動劇場：選項中央浮層與對話框瘦身', () => {
  it('選項不再渲染在底部對話框，改由劇場層在 phase === choice 時顯示浮層', () => {
    assert.doesNotMatch(DIALOG, /love-heart-options/);
    assert.doesNotMatch(DIALOG, /love-heart-choice-title/);
    assert.match(CUTSCENE, /\{phase === 'choice' && <div className="love-heart-choice-layer">/);
    assert.match(CUTSCENE, /className="love-heart-options" role="group"/);
    assert.match(CUTSCENE, /onClick=\{\(\) => choose\(option\)\}/);
  });

  it('選項浮層置中排列、半透明毛玻璃並壓在角色與背景上', () => {
    const layer = /\.love-heart-choice-layer \{[^}]*\}/.exec(CSS)?.[0] ?? '';
    assert.ok(layer.length > 0, '找不到 .love-heart-choice-layer 樣式');
    assert.match(layer, /position: absolute/);
    assert.match(layer, /inset: 0/);
    assert.match(layer, /align-items: center/);
    assert.match(layer, /justify-content: center/);
    assert.match(layer, /z-index: 3/);
    assert.match(layer, /animation: love-heart-choice-in/);
    const option = /\.love-heart-option \{[^}]*\}/.exec(CSS)?.[0] ?? '';
    assert.match(option, /backdrop-filter: blur/);
    assert.match(option, /background: rgba\(/);
    assert.match(option, /width: 100%/);
  });

  it('底部對話框只剩名字與台詞；親密度、進度與繼續鈕同列、提示移出', () => {
    assert.match(DIALOG, /className="love-heart-name"/);
    assert.match(DIALOG, /className="love-heart-tier"/);
    assert.match(DIALOG, /className="love-heart-step"/);
    assert.match(DIALOG, /className="love-heart-next-icon"/);
    assert.doesNotMatch(DIALOG, /love-heart-meta/);
    assert.doesNotMatch(DIALOG, /love-heart-actions/);
    assert.doesNotMatch(DIALOG, /love-cg-hint/);
    // CG 提示與事件地點移到劇場層，不再佔用對話框高度。
    assert.match(CUTSCENE, /className="love-heart-hud"/);
    assert.match(CUTSCENE, /className="love-heart-cg-hint"/);
    const head = /\.love-heart-head \{[^}]*\}/.exec(CSS)?.[0] ?? '';
    assert.match(head, /flex-wrap: nowrap/);
    const script = /\.love-heart-script \{[^}]*\}/.exec(CSS)?.[0] ?? '';
    assert.match(script, /overflow: hidden/);
  });

  it('手機橫式：頭像縮小、標題列一行、親密度與按鈕同列、對話一屏看完不捲動', () => {
    assert.match(LANDSCAPE_CSS, /\.love-heart-portrait \{ --love-heart-portrait-h: min\(30dvh, 30vw\); \}/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-head \{ flex-wrap: nowrap; gap: 5px; \}/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-script \{[\s\S]*?max-height: 38dvh;[\s\S]*?overflow: hidden/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-tier \{ margin-left: auto;/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-next-icon \{ width: 26px; height: 26px; \}/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-choice-layer \{ gap: 5px; padding: 4px 6vw 33dvh; \}/);
  });
});
