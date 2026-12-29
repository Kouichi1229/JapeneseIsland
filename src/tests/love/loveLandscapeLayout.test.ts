import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_EMA_TEMPLATES } from '@/data/love/ema';
import { loveEmaWishSubtitleZh } from '@/features/love/selectors/loveEmaWishes';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const LANDSCAPE_CSS = read('src/styles/loveMobileLandscape.css');

describe('手機橫式一屏：版面契約', () => {
  it('橫式覆寫層在 love.css 之後載入，且只作用於短螢幕橫向', () => {
    const globals = read('src/app/globals.css');
    assert.match(globals, /@import '\.\.\/styles\/love\.css';\n@import '\.\.\/styles\/loveCasual\.css';\n@import '\.\.\/styles\/loveMobileLandscape\.css';/);
    assert.match(LANDSCAPE_CSS, /@media \(orientation: landscape\) and \(max-height: 540px\)/);
  });

  it('特殊劇情 CG：插畫完整露出、對話框貼底且壓在畫面 38% 內', () => {
    assert.match(LANDSCAPE_CSS, /\.love-cg-cutscene-img \{ object-fit: contain; background: #05040a; \}/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-stage \{[\s\S]*?bottom: 0;[\s\S]*?align-items: flex-end/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-script \{[\s\S]*?max-height: 38dvh/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-head \{[\s\S]*?flex-wrap: nowrap/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-portrait \{ --love-heart-portrait-h: min\(30dvh, 30vw\); \}/);
    assert.match(LANDSCAPE_CSS, /\.love-heart-choice-layer \{[\s\S]*?padding: 4px 6vw 33dvh/);
    assert.match(LANDSCAPE_CSS, /\.love-cg-subtitle-toggle \{[\s\S]*?top: calc\(6px \+ env\(safe-area-inset-top\)\);[\s\S]*?bottom: auto/);
  });

  it('彈窗或劇場開啟時收起左側 HUD 與 NPC 泡泡，避免遮住內容或被畫面裁切', () => {
    assert.match(LANDSCAPE_CSS, /body:has\(\.love-radar-backdrop\) \.love-hud,[\s\S]*?body:has\(\.love-namecard-backdrop\) \.love-hud,[\s\S]*?body:has\(\.love-cg-backdrop\) \.love-hud \{ display: none; \}/);
    const cast = read('src/components/world/love/LoveIslandCast.tsx');
    assert.match(cast, /hideBubble/);
    const npc = read('src/components/world/love/LoveNpc.tsx');
    assert.match(npc, /\{!hideBubble && <NpcBubbleDialogue/);
  });

  it('公告欄改雙欄、籤詩與繪馬壓縮在同一屏，彈窗關閉鈕不再被選單蓋住', () => {
    assert.match(LANDSCAPE_CSS, /\.love-radar-body \{[\s\S]*?grid-template-columns: minmax\(0, 1\.25fr\) minmax\(0, \.75fr\)/);
    assert.match(LANDSCAPE_CSS, /\.love-omikuji \{ width: min\(760px, 100%\); \}/);
    assert.match(LANDSCAPE_CSS, /\.love-ema-body \{[\s\S]*?grid-template-columns: minmax\(0, 1\.05fr\) minmax\(0, \.95fr\)/);
    assert.match(LANDSCAPE_CSS, /body:has\(\.love-radar-backdrop\) \.landscape-menu-toggle[\s\S]*?display: none/);
  });
});

describe('繪馬願望：日文為主、中文只當小字副行', () => {
  it('範本填入的是日文原文，中文由純函式反查', () => {
    for (const template of LOVE_EMA_TEMPLATES) {
      assert.equal(loveEmaWishSubtitleZh(template.textJa), template.textZh);
    }
    assert.equal(loveEmaWishSubtitleZh('  よき縁が結ばれますように。  '), '願良緣悄悄牽起。');
    assert.equal(loveEmaWishSubtitleZh('願能與喜歡的人一起看夕陽。'), '');
    assert.equal(loveEmaWishSubtitleZh('   '), '');
  });

  it('繪馬彈窗不再依語系把範本換成中文，存檔仍只寫日文', () => {
    const modal = read('src/components/world/love/LoveEmaModal.tsx');
    assert.match(modal, /setDraft\(template\.textJa\)/);
    assert.doesNotMatch(modal, /template\.textZh\)/);
    assert.match(modal, /className="love-ema-preview-text" lang="ja"/);
    assert.match(modal, /className="love-ema-card-zh"/);
  });
});
