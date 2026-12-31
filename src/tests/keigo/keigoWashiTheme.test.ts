import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const KEIGO_CSS = read('src/styles/keigo.css');
const COACHING_CSS = read('src/styles/keigoCoaching.css');

describe('金澤敬語浮層・和紙高對比亮色系與桌面大字', () => {
  it('面板是暖米和紙底＋深焦茶木框，主要文字為深墨色', () => {
    assert.match(KEIGO_CSS, /\.keigo-frost-panel \{[\s\S]{0,600}?#faf5eb/);
    assert.match(KEIGO_CSS, /\.keigo-frost-panel \{[\s\S]{0,600}?border: 2px solid #4a3525/);
    assert.match(KEIGO_CSS, /\.keigo-frost-line \{[\s\S]{0,220}?color: #1f1916/);
    assert.match(KEIGO_CSS, /\.keigo-frost-trans \{[\s\S]{0,220}?color: #574a3e/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option \{[\s\S]{0,420}?background: #f0e7d8/);
  });

  it('作答狀態四色分明：正確抹茶綠、知識分支琥珀金、選錯朱紅', () => {
    assert.match(KEIGO_CSS, /\.keigo-frost-option\.is-correct \{ border-color: #7eae8e; background: #e3f1e8; \}/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option\.is-correct \.keigo-frost-option-text > span,[\s\S]{0,120}?color: #1b4d2e/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option\.is-knowledge \{ border-color: #d9ac4a; background: #fdf3dc; \}/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option\.is-knowledge \.keigo-frost-option-text > span,[\s\S]{0,120}?color: #6e470b/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option\.is-awkward \{ border-color: #d68a80; background: #fbeae8; \}/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option\.is-awkward \.keigo-frost-option-text > span,[\s\S]{0,120}?color: #8a241c/);
  });

  it('桌面版 ≥901px：NPC 日文 20px、翻譯與選項 17～18px、公式卡 15px', () => {
    assert.match(KEIGO_CSS, /@media \(min-width: 901px\)/);
    assert.match(KEIGO_CSS, /\.keigo-frost-line \{ font-size: 20px; font-weight: 900;/);
    assert.match(KEIGO_CSS, /\.keigo-frost-trans \{ font-size: 17px;/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option-text > span \{ font-size: 18px;/);
    assert.match(KEIGO_CSS, /\.keigo-frost-option-text small \{ font-size: 17px;/);
    assert.match(COACHING_CSS, /@media \(min-width: 901px\)/);
    assert.match(COACHING_CSS, /\.keigo-context-value \{ font-size: 15px;/);
    assert.match(COACHING_CSS, /\.keigo-formula-pattern \{ font-size: 15px;/);
  });

  it('手機橫屏 540px 仍保留一屏免滑動的壓縮規則', () => {
    assert.match(KEIGO_CSS, /@media \(max-height: 540px\)/);
    assert.match(KEIGO_CSS, /\.keigo-frost-line \{ font-size: 11\.5px;/);
    assert.match(COACHING_CSS, /\.keigo-formula-card \{ padding: 4px 8px 5px; \}/);
  });

  it('茶屋街開啟時全站橫向選單收合，右上角只留一顆 ≡ 選單', () => {
    assert.match(KEIGO_CSS, /body:has\(\.tea-street-menu-toggle\) \.landscape-menu-toggle \{ display: none; \}/);
  });
});
