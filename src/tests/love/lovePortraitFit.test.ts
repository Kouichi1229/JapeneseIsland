import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const CSS = readFileSync(join(ROOT, 'src/styles/love.css'), 'utf8');

describe('2D 立繪比例：所有表情共用 contain 盒', () => {
  it('對話框、日常聊天與心動劇場立繪都使用 object-fit: contain', () => {
    assert.match(CSS, /\.love-portrait img \{[^}]*object-fit: contain;[^}]*object-position: bottom center;/);
    assert.match(CSS, /\.love-portrait-img,\s*\.love-heart-portrait-img,\s*\.love-daily-portrait \.love-portrait-img \{[^}]*object-fit: contain;[^}]*object-position: bottom center;/s);
    assert.match(CSS, /\.love-heart-portrait-img \{[^}]*object-fit: contain;[^}]*object-position: bottom center;/s);
  });

  it('立繪容器固定 3:4 比例，切換 normal／blush／surprise／sad 不會改變盒子', () => {
    assert.match(CSS, /\.love-portrait \{[^}]*aspect-ratio: 3 \/ 4;/s);
    assert.match(CSS, /\.love-heart-portrait \{[^}]*aspect-ratio: 3 \/ 4;/s);
    assert.match(CSS, /\.love-daily-portrait \{[^}]*aspect-ratio: 3 \/ 4;/s);
  });

  it('不使用會拉長變形的 object-fit: fill', () => {
    assert.equal(/\.love-(heart-)?portrait[^{]*\{[^}]*object-fit: fill/s.test(CSS), false);
  });
});
