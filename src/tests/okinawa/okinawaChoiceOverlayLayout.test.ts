import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const OVERLAY = read('src/components/islands/okinawa/shared/OkinawaChoiceOverlay.tsx');
const INN_PANEL = read('src/components/islands/okinawa/shuri/ShuriInnStayPanel.tsx');
const GRANDMA_PANEL = read('src/components/islands/okinawa/casual/OkinawaGrandmaCgPanel.tsx');
const CSS = read('src/styles/okinawa.css');
const INN_CSS = read('src/styles/okinawaInn.css');

const rule = (css: string, selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`${escaped} \\{[^}]*\\}`).exec(css)?.[0] ?? '';
};

describe('沖繩兩個對話共用中央選項浮層', () => {
  it('民宿三幕與老奶奶 CG 都用同一個浮層元件，選項不再塞進底部對話框', () => {
    assert.match(OVERLAY, /className=\{`okinawa-choice-layer okinawa-choice-layer--\$\{variant\}`\}/);
    assert.match(OVERLAY, /className="okinawa-choice-options"/);
    assert.doesNotMatch(OVERLAY, /is-row/);

    assert.doesNotMatch(INN_PANEL, /layout="row"/);
    assert.doesNotMatch(INN_PANEL, /okinawa-inn-choices/);
    assert.doesNotMatch(INN_PANEL, /okinawa-inn-choice\b/);
    assert.match(INN_PANEL, /<OkinawaChoiceOverlay[\s\S]*?variant="inn"/);
    assert.match(INN_PANEL, /bottomOffset=\{cardHeight\}/);
    assert.match(INN_PANEL, /\{act\.replies && !reply && !collapsed && <OkinawaChoiceOverlay/);

    assert.doesNotMatch(GRANDMA_PANEL, /layout="row"/);
    assert.doesNotMatch(GRANDMA_PANEL, /okinawa-grandma-cg-choice-box/);
    assert.match(GRANDMA_PANEL, /<OkinawaChoiceOverlay[\s\S]*?variant="grandma-cg"/);
    assert.match(GRANDMA_PANEL, /bottomOffset=\{panelHeight\}/);
    assert.match(GRANDMA_PANEL, /\{state\.stage === 'choice' && <OkinawaChoiceOverlay/);
  });

  it('浮層置中、半透明毛玻璃，並依對話框實測高度讓出底部空間', () => {
    const layer = rule(CSS, '.okinawa-choice-layer');
    assert.ok(layer.length > 0, '找不到 .okinawa-choice-layer 樣式');
    assert.match(layer, /position: fixed/);
    assert.match(layer, /inset: 0/);
    assert.match(layer, /align-items: center/);
    assert.match(layer, /justify-content: center/);
    assert.match(layer, /padding: 10px 12px var\(--okinawa-choice-bottom, 42dvh\)/);

    const option = rule(CSS, '.okinawa-choice-option');
    assert.match(option, /backdrop-filter: blur/);
    assert.match(option, /background: rgba\(/);
    assert.match(option, /width: 100%/);
  });

  it('民宿：選項框與對話卡共用同一個寬度變數，桌機與手機橫式都同寬同中心線', () => {
    assert.match(INN_CSS, /\.okinawa-inn-dock,\s*\.okinawa-choice-layer--inn \{\s*--okinawa-inn-card-w: min\(96vw, 640px\);/);
    assert.match(INN_CSS, /\.okinawa-choice-layer--inn \{\s*--okinawa-choice-w: var\(--okinawa-inn-card-w\);/);
    assert.match(rule(INN_CSS, '.okinawa-inn-card'), /width: var\(--okinawa-inn-card-w\)/);
    assert.match(
      INN_CSS,
      /@media \(min-width: 761px\) and \(min-height: 541px\) \{[\s\S]*?--okinawa-inn-card-w: min\(90vw, 760px\)/,
    );
    const options = rule(CSS, '.okinawa-choice-options');
    assert.match(options, /width: var\(--okinawa-choice-w, min\(96vw, 640px\)\)/);
    assert.match(options, /grid-auto-flow: row/);
    assert.doesNotMatch(CSS, /grid-auto-flow: column/);
  });

  it('老奶奶：選項條與 40dvh 對話框同寬，手機橫式仍一屏看完', () => {
    const grandmaLayer = rule(CSS, '.okinawa-choice-layer--grandma-cg');
    assert.match(grandmaLayer, /--okinawa-choice-w: 100%/);
    assert.match(grandmaLayer, /padding-left: max\(12px, env\(safe-area-inset-right, 0px\)\)/);
    assert.match(rule(CSS, '.okinawa-grandma-cg-panel'), /max-height: 40dvh/);

    const landscape = /@media \(orientation: landscape\) and \(max-height: 540px\)[^{]*\{([\s\S]*?)\n\}/.exec(CSS)?.[1] ?? '';
    assert.match(landscape, /\.okinawa-choice-layer--grandma-cg \{[\s\S]*?padding-left: max\(10px/);
    assert.doesNotMatch(landscape, /\.okinawa-choice-option-sub \{[^}]*display: none/);
    assert.match(landscape, /\.okinawa-choice-option-sub \{\s*font-size: 10\.5px;/);
  });

  it('老奶奶：桌機選項條上限 780px 置中，手機橫式仍與對話框同寬', () => {
    const desktop = /@media \(min-width: 761px\) and \(min-height: 541px\)[^{]*\{([\s\S]*?)\n\}/.exec(CSS)?.[1] ?? '';
    assert.match(
      desktop,
      /\.okinawa-choice-layer--grandma-cg \{\s*--okinawa-choice-w: min\(780px, calc\(100vw - 96px\)\);/,
    );

    // 手機橫式（短螢幕橫向）維持 100%，不套用桌機上限。
    const landscape = /@media \(orientation: landscape\) and \(max-height: 540px\)[^{]*\{([\s\S]*?)\n\}/.exec(CSS)?.[1] ?? '';
    assert.doesNotMatch(landscape, /--okinawa-choice-w: min\(780px/);
  });
});
