import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const CSS = readFileSync(join(ROOT, 'src/styles/love.css'), 'utf8');

/** tsconfig target 是 ES2017，測試不能用 dotAll 旗標，跨行比對一律以 [\s\S] 表示。 */
const ruleFor = (selector: string) => new RegExp(`${selector} \\{[\\s\\S]*?\\}`);

describe('2D 立繪比例：所有表情共用 contain 盒', () => {
  it('對話框、日常聊天與心動劇場立繪都使用 object-fit: contain', () => {
    assert.match(CSS, /\.love-portrait img \{[^}]*object-fit: contain;[^}]*object-position: bottom center;/);
    assert.match(CSS, /\.love-portrait-img,\s*\.love-heart-portrait-img,\s*\.love-daily-portrait \.love-portrait-img \{[^}]*object-fit: contain;[^}]*object-position: bottom center;/);
    assert.match(CSS, /\.love-heart-portrait-img \{[^}]*object-fit: contain;[^}]*object-position: bottom center;/);
  });

  it('對話框立繪欄位與展示盒都是固定尺寸，切換 normal／blush／surprise／sad 不會改變盒子', () => {
    const body = ruleFor('\\.love-dialog-body').exec(CSS)?.[0] ?? '';
    assert.match(body, /grid-template-columns: 244px minmax\(0, 1fr\);/, '左側立繪欄位必須固定 244px');
    assert.match(CSS, /\.love-portrait \{[^}]*width: 220px;[^}]*height: 280px;/, '.love-portrait 必須固定 220×280');
    assert.match(CSS, /\.love-daily-portrait \{[^}]*width: 84px;[^}]*height: 112px;/, '.love-daily-portrait 必須固定 84×112');
    assert.match(
      CSS,
      /\.love-heart-portrait \{[^}]*width: calc\(var\(--love-heart-portrait-h\) \* 3 \/ 4\);[^}]*height: var\(--love-heart-portrait-h\);/,
      '.love-heart-portrait 必須由同一個變數推導寬高，維持 3:4 固定盒',
    );
    assert.match(CSS, /\.love-heart-portrait \{[^}]*aspect-ratio: 3 \/ 4;/, '.love-heart-portrait 缺少 3:4 比例');
    assert.match(CSS, /\.love-daily-portrait \{[^}]*aspect-ratio: 3 \/ 4;/, '.love-daily-portrait 缺少 3:4 比例');
  });

  it('立繪圖片填滿固定盒且不靠 max-width 縮圖，避免不同表情可見尺寸跳動', () => {
    assert.match(CSS, /\.love-portrait-img,[\s\S]*?\{[^}]*width: 100%;[^}]*height: 100%;/);
    assert.equal(/\.love-(heart-)?portrait[^{]*\{[^}]*max-width: \d+vw/.test(CSS), false, '立繪圖片不得用 max-width 縮圖');
  });

  it('手機端立繪盒同樣固定尺寸，不會回到依圖片撐開的狀態', () => {
    const mobile = CSS.match(/@media \(max-width: 640px\) \{[\s\S]*?\n\}/)?.[0] ?? '';
    assert.match(mobile, /\.love-portrait \{ width: 180px; height: 240px; \}/);
    assert.equal(/min-height: 1[0-9]{2}px/.test(mobile), false, '手機端不得用 min-height 撐開立繪盒');
  });

  it('不使用會拉長變形的 object-fit: fill', () => {
    assert.equal(/\.love-(heart-)?portrait[^{]*\{[^}]*object-fit: fill/.test(CSS), false);
    assert.equal(/\.love-daily-portrait[^{]*\{[^}]*object-fit: fill/.test(CSS), false);
  });

  it('手機與矮螢幕斷點只調整容器高度，不會改回拉伸填滿', () => {
    const mediaQueries = CSS.match(/@media[^{]+\{[\s\S]*?\n\}/g) ?? [];
    const portraitRules = mediaQueries.filter((query) => /love-(heart-|daily-)?portrait/.test(query));
    assert.ok(portraitRules.length > 0, '找不到立繪的響應式規則');
    for (const rule of portraitRules) {
      assert.equal(/object-fit: fill/.test(rule), false, '響應式樣式不得使用 object-fit: fill');
      assert.equal(/object-fit: cover/.test(rule), false, '響應式樣式不得裁切立繪');
    }
  });
});
