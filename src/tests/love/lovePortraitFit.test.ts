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

  it('立繪容器固定 3:4 比例，切換 normal／blush／surprise／sad 不會改變盒子', () => {
    for (const selector of ['\\.love-portrait', '\\.love-heart-portrait', '\\.love-daily-portrait']) {
      const rule = ruleFor(selector);
      assert.match(CSS, rule, `${selector} 缺少立繪容器規則`);
      assert.match(CSS, new RegExp(`${selector} \\{[\\s\\S]*?aspect-ratio: 3 \\/ 4;`), `${selector} 缺少 3:4 固定比例`);
    }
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
