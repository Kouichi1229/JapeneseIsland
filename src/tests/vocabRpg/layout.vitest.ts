import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { islands, islandBridges } from '../../data/islands';
import { VOCAB_RPG_ISLAND_ID } from '../../utils/vocabRpg/constants';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const CSS = read('src/styles/vocabRpg.css');

function mobileBlock(css: string): string {
  const index = css.indexOf('/* ---------- 戰鬥：手機直向 100dvh 硬切 ---------- */');
  const end = css.indexOf('/* ---------- 底部抽屜');
  return css.slice(index, end);
}

function filesUnder(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(ROOT, dir, name);
    return statSync(path).isDirectory() ? filesUnder(join(dir, name)) : [path];
  });
}

describe('既有系統與資料隔離', () => {
  it('群島地圖註冊表不含單字冒險島，一般玩家看不到也進不去', () => {
    expect(islands.some((island) => island.id === VOCAB_RPG_ISLAND_ID)).toBe(false);
    expect(islands.some((island) => /vocab-rpg|冒險島/i.test(island.name))).toBe(false);
    expect(islandBridges.flat().includes(VOCAB_RPG_ISLAND_ID)).toBe(false);
  });

  it('不更動既有存檔鍵，也不寫進護照計數資料', () => {
    const constants = read('src/utils/vocabRpg/constants.ts');
    const storage = read('src/utils/vocabRpg/storage.ts');
    expect(constants).toContain("VOCAB_RPG_STORAGE_KEY = 'jli_vocab_rpg_v1'");
    expect(storage).toContain('VOCAB_RPG_STORAGE_KEY');
    const passportSources = ['src/app/page.tsx', 'src/data/islands.ts', 'src/data/islandsDataA.ts', 'src/data/islandsDataB.ts']
      .map((path) => read(path))
      .join('\n');
    expect(passportSources).not.toContain('vocab-rpg-island');
  });
});

describe('手機直向硬性邊界（靜態樣式檢查）', () => {
  it('戰鬥畫面鎖定 100dvh 單屏且不捲動', () => {
    const block = mobileBlock(CSS);
    expect(block).toMatch(/\.vrpg-battle\{[^}]*height:100dvh/);
    expect(block).toMatch(/\.vrpg-battle\{[^}]*overflow:hidden/);
  });

  it('3D 戰場固定 34dvh，題目區 24dvh 不遮擋小人', () => {
    expect(CSS).toMatch(/\.vrpg-stage\{[^}]*height:34dvh/);
    expect(CSS).toMatch(/\.vrpg-stage\{[^}]*min-height:34dvh/);
    expect(CSS).toMatch(/\.vrpg-question\{[^}]*height:24dvh/);
  });

  it('雙方血條絕對定位貼齊戰場頂部左右兩側', () => {
    expect(CSS).toMatch(/\.vrpg-hp-bars\{[^}]*position:absolute[^}]*top:/);
    expect(CSS).toMatch(/\.vrpg-hp-bars\{[^}]*justify-content:space-between/);
    expect(CSS).toMatch(/\.vrpg-hp\{[^}]*width:42%/);
  });

  it('作答區 2×2 觸控格，按鈕最小 48px', () => {
    expect(CSS).toMatch(/\.vrpg-options\{[^}]*grid-template-columns:repeat\(2/);
    expect(CSS).toMatch(/\.vrpg-option\{[^}]*min-height:48px/);
  });

  it('結算與復活使用底部抽屜，最高 75dvh 且按鈕固定底部', () => {
    expect(CSS).toMatch(/\.vrpg-sheet\{[^}]*max-height:75dvh/);
    expect(CSS).toMatch(/\.vrpg-sheet-footer\{[^}]*border-top/);
    expect(CSS).toMatch(/\.vrpg-sheet-body\{[^}]*overflow-y:auto/);
  });

  it('768px 以上改為左右雙欄', () => {
    expect(CSS).toMatch(/@media \(min-width:768px\)\{[\s\S]*grid-template-columns:1fr 1fr/);
  });

  it('樣式已掛進全站 globals.css', () => {
    expect(read('src/app/globals.css')).toContain("@import '../styles/vocabRpg.css';");
  });
});

describe('檔案拆分與純邏輯邊界', () => {
  it('單字冒險島所有檔案都 ≤ 400 行', () => {
    const dirs = [
      'src/components/vocabRpg',
      'src/utils/vocabRpg',
      'src/data/vocabRpg',
      'src/i18n/vocabRpg',
      'src/tests/vocabRpg',
    ];
    const files = dirs.flatMap(filesUnder);
    expect(files.length).toBeGreaterThan(20);
    for (const path of files) {
      const lines = readFileSync(path, 'utf8').split('\n').length;
      expect(lines, `${relative(ROOT, path)} 有 ${lines} 行`).toBeLessThanOrEqual(400);
    }
  });

  it('src/utils/vocabRpg 只含純邏輯，不引入 React／three／next', () => {
    for (const path of filesUnder('src/utils/vocabRpg')) {
      const source = readFileSync(path, 'utf8');
      expect(source, relative(ROOT, path)).not.toMatch(/from ['"](react|three|next)(\/[^'"]*)?['"]/);
      expect(source, relative(ROOT, path)).not.toMatch(/['"]use client['"]/);
    }
  });

  it('純單字與漢字試煉：不引入任何文法題庫', () => {
    for (const path of [...filesUnder('src/utils/vocabRpg'), ...filesUnder('src/components/vocabRpg'), ...filesUnder('src/data/vocabRpg')]) {
      const source = readFileSync(path, 'utf8');
      expect(source, relative(ROOT, path)).not.toMatch(/from ['"][^'"]*grammar(s|Registry)?['"]/i);
      expect(source, relative(ROOT, path)).not.toMatch(/GrammarItem/);
    }
  });

  it('戰鬥邏輯沒有隨機性，同一 seed 可重現', () => {
    for (const path of filesUnder('src/utils/vocabRpg')) {
      expect(readFileSync(path, 'utf8'), relative(ROOT, path)).not.toContain('Math.random');
    }
  });

  it('UI 元件與純程式碼美術分層（art 目錄只放 3D／SVG 產生器）', () => {
    const artFiles = filesUnder('src/components/vocabRpg/art');
    expect(artFiles.length).toBeGreaterThanOrEqual(5);
    for (const path of artFiles) {
      const source = readFileSync(path, 'utf8');
      expect(source).toMatch(/export (function|const)/);
    }
  });
});
