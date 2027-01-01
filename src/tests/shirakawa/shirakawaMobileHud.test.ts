import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_COPY } from '@/data/shirakawa/ui';
import { SHIRAKAWA_ZONES } from '@/data/shirakawa/zones';
import { SHIRAKAWA_VIEW_COPY } from '@/data/shirakawa/uiView';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const CSS = read('src/styles/shirakawa.css');
const HUD = read('src/components/islands/shirakawa/ShirakawaHud.tsx');

/** 取出指定 media query 的內容（含巢狀大括號）。 */
function mediaBlock(query: string): string {
  const start = CSS.indexOf(`@media ${query}`);
  assert.ok(start >= 0, `找不到 media query：${query}`);
  const open = CSS.indexOf('{', start);
  let depth = 0;
  for (let index = open; index < CSS.length; index += 1) {
    if (CSS[index] === '{') depth += 1;
    else if (CSS[index] === '}') {
      depth -= 1;
      if (depth === 0) return CSS.slice(open, index + 1);
    }
  }
  return CSS.slice(open);
}

const COMPACT = mediaBlock('(max-width: 900px), (max-height: 540px)');
const SHORT = mediaBlock('(max-height: 540px)');

describe('白川鄉手機版底部導覽面板緊湊化', () => {
  it('手機與矮視口各有一層覆寫，涵蓋施工單指定的兩個斷點', () => {
    assert.match(CSS, /@media \(max-width: 900px\), \(max-height: 540px\) \{/);
    assert.match(CSS, /@media \(max-height: 540px\) \{/);
  });

  it('分區面板壓成單行迷你條，總高度不超過螢幕 18%', () => {
    assert.match(COMPACT, /\.shirakawa-zone-card \{[\s\S]{0,240}?display: flex;/);
    assert.match(COMPACT, /\.shirakawa-zone-card \{[\s\S]{0,260}?max-height: 18vh;/);
    assert.match(COMPACT, /\.shirakawa-zone-card \{[\s\S]{0,300}?max-height: 18dvh;/);
    assert.match(COMPACT, /\.shirakawa-zone-card \{[\s\S]{0,320}?overflow: hidden;/);
    // 矮視口再壓一階，仍鎖在 18% 以內。
    assert.match(SHORT, /\.shirakawa-zone-card \{[\s\S]{0,120}?max-height: 18vh;/);
  });

  it('冗長的副標題與操作說明在手機上整組收掉，不再佔畫面', () => {
    assert.match(COMPACT, /\.shirakawa-zone-heading p,\n {2}\.shirakawa-zone-card \.shirakawa-hint \{\n {4}display: none;\n {2}\}/);
    // 標題本身改成單行省略號，不會撐高面板。
    assert.match(COMPACT, /\.shirakawa-zone-heading h2 \{[\s\S]{0,160}?white-space: nowrap;/);
    assert.match(COMPACT, /\.shirakawa-zone-heading h2 \{[\s\S]{0,200}?text-overflow: ellipsis;/);
    // 按鈕與進度膠囊在迷你條裡不換行。
    assert.match(COMPACT, /\.shirakawa-zone-card \.shirakawa-actions \{[\s\S]{0,140}?flex-wrap: nowrap;/);
  });

  it('分區 2 的巴士按鈕文字永遠是高對比深棕字 on 亮金底，不會黑底黑字', () => {
    // 亮金實色後備＋深棕字：漸層若沒畫出來，實色底仍保證可讀。
    assert.match(CSS, /\.shirakawa-primary \{[\s\S]{0,220}?background-color: #ffcf7a;/);
    assert.match(CSS, /\.shirakawa-primary \{[\s\S]{0,260}?color: #23170a;/);
    assert.match(CSS, /\.shirakawa-primary \{[\s\S]{0,320}?-webkit-text-fill-color: #23170a;/);
    assert.match(CSS, /\.shirakawa-primary \{[\s\S]{0,400}?background-image: linear-gradient\(160deg, #ffcf7a, #f0a93c\);/);
    // 次要按鈕同樣補實色後備與亮白文字。
    assert.match(CSS, /\.shirakawa-secondary \{[\s\S]{0,200}?color: #eef6ff;/);
    // 任何分區都共用同一組按鈕樣式：HUD 內不得為個別分區另寫顏色。
    assert.equal(/style=\{\{[^}]*color/.test(HUD), false, 'HUD 不得在行內改寫按鈕顏色');
    assert.equal(/#000|#000000|black/.test(CSS), false, '樣式表不得再出現純黑字色');
    assert.match(HUD, /className="shirakawa-primary"/);
    assert.match(HUD, /copy\.busButton/);
  });

  it('四個分區都吃同一顆巴士按鈕，沒有分區專屬的暗色樣式', () => {
    const busButtons = HUD.match(/className="shirakawa-primary"/g) ?? [];
    assert.equal(busButtons.length, 1, '巴士轉場只留一顆主按鈕');
    for (const zone of SHIRAKAWA_ZONES) {
      assert.ok(SHIRAKAWA_COPY.zh.busButton.length > 0);
      assert.ok(SHIRAKAWA_COPY.en.busButton.length > 0);
      assert.equal(SHIRAKAWA_COPY.zh.busButton, '搭乘白川鄉接駁巴士');
    }
    // 分區 2 另外兩行提示也是同一組 .shirakawa-hint，手機版一起收掉。
    assert.match(HUD, /zoneId === 'wada_village' && pendingInterior/);
  });
});

describe('和田家室內說明卡：手機收合成單行迷你膠囊', () => {
  const HAN = /[\u3400-\u9fff]/;
  const KANA = /[\u3040-\u30ff]/;
  const hasChinese = (value: string) => HAN.test(value) && !KANA.test(value);

  it('手機與矮視口把室內長篇說明壓成 ≤40px 的單行膠囊，露出女將與出口光圈', () => {
    assert.match(COMPACT, /\.shirakawa-interior-card \{\n {4}display: flex;[\s\S]{0,200}?max-height: 40px;/);
    assert.match(COMPACT, /\.shirakawa-interior-card \{[\s\S]{0,400}?border-radius: 999px;/);
    assert.match(COMPACT, /\.shirakawa-interior-card \{[\s\S]{0,500}?overflow: hidden;/);
    // 長篇說明在手機上整組收掉，不佔 3D 視野。
    assert.match(COMPACT, /\.shirakawa-interior-card \.shirakawa-interior-hints \{\n {4}display: none;\n {2}\}/);
    assert.match(COMPACT, /\.shirakawa-interior-card \.shirakawa-eyebrow \{[\s\S]{0,220}?text-overflow: ellipsis;/);
    // 橫屏矮視口再壓一階。
    assert.match(SHORT, /\.shirakawa-interior-card \{\n {4}max-height: 34px;/);
  });

  it('長篇說明改由右上角提示按鈕展開，桌面版仍直接攤開', () => {
    assert.match(HUD, /className="shirakawa-interior-hint-toggle"/);
    assert.match(HUD, /aria-expanded=\{interiorHintsOpen\}/);
    assert.match(HUD, /viewCopy\.interiorHintToggle/);
    assert.match(HUD, /shirakawa-interior-hints/);
    // 桌面版（media query 外）這顆按鈕不存在，說明直接顯示。
    assert.match(CSS, /\.shirakawa-interior-hint-toggle \{\n {2}display: none;\n\}/);
    assert.match(COMPACT, /\.shirakawa-interior-hint-toggle \{\n {4}display: inline-flex;/);
    // 展開態才把說明放回來，且高度仍鎖在視口內。
    assert.match(COMPACT, /\.shirakawa-interior-card\.is-expanded \{[\s\S]{0,220}?max-height: 46dvh;/);
    assert.match(COMPACT, /\.shirakawa-interior-card\.is-expanded \.shirakawa-interior-hints \{\n {4}display: block;/);
    assert.match(HUD, /interiorHintsOpen \? ' is-expanded' : ''/);
  });

  it('提示按鈕文案中英成對，英文版零中文殘留', () => {
    assert.equal(SHIRAKAWA_VIEW_COPY.zh.interiorHintToggle, '提示');
    assert.equal(SHIRAKAWA_VIEW_COPY.en.interiorHintToggle, 'Hints');
    assert.equal(hasChinese(SHIRAKAWA_VIEW_COPY.en.interiorHintToggle), false);
    // HUD 不得留中文常值（文案一律走語系表）。
    assert.equal(hasChinese(HUD.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')), false);
  });
});
