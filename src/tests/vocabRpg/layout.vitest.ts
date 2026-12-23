import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { islands, islandBridges } from '../../data/islands';
import { VOCAB_RPG_ISLAND_ID } from '../../utils/vocabRpg/constants';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const CSS = read('src/styles/vocabRpg.css');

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

describe('全平台寬幅舞台（靜態樣式檢查）', () => {
  it('戰鬥畫面鎖定 100dvh 單屏、居中寬幅且不捲動', () => {
    expect(CSS).toMatch(/\.vrpg-battle\{[^}]*height:100dvh/);
    expect(CSS).toMatch(/\.vrpg-battle\{[^}]*overflow:hidden/);
    expect(CSS).toMatch(/\.vrpg-battle\{[^}]*max-width:56rem/);
    expect(CSS).toMatch(/\.vrpg-battle\{[^}]*margin:0 auto/);
  });

  it('上半戰場佔 52dvh 且寬度滿幅，下半操作面板自動填滿剩餘高度', () => {
    expect(CSS).toMatch(/\.vrpg-stage\{[^}]*flex:0 0 52dvh/);
    expect(CSS).toMatch(/\.vrpg-stage\{[^}]*min-height:0/);
    expect(CSS).toMatch(/\.vrpg-control-panel\{[^}]*flex:1/);
    expect(CSS).toMatch(/\.vrpg-control-panel\{[^}]*min-height:0/);
  });

  it('雙方血條絕對定位貼齊戰場左上與右上角落', () => {
    expect(CSS).toMatch(/\.vrpg-hp-bars\{[^}]*position:absolute[^}]*top:/);
    expect(CSS).toMatch(/\.vrpg-hp-bars\{[^}]*justify-content:space-between/);
    expect(CSS).toMatch(/\.vrpg-hp\{[^}]*width:42%/);
  });

  it('作答區 2×2 觸控格，按鈕最小 48px', () => {
    expect(CSS).toMatch(/\.vrpg-options\{[^}]*grid-template-columns:repeat\(2/);
    expect(CSS).toMatch(/\.vrpg-option\{[^}]*min-height:48px/);
  });

  it('題目框為和風卷軸，奧義按鈕採朱紅印章造型', () => {
    expect(CSS).toMatch(/\.vrpg-question-card\{[^}]*border:2px solid #C9A46A/);
    expect(CSS).toMatch(/\.vrpg-question-card::before/);
    expect(CSS).toMatch(/\.vrpg-ultimate-btn\{[^}]*background:linear-gradient/);
    expect(CSS).toMatch(/\.vrpg-ultimate-btn\{[^}]*transform:rotate\(-2deg\)/);
  });

  it('扁平 2D 妖怪立牌與 DOM 光球特效樣式已全部移除', () => {
    expect(CSS).not.toContain('.vrpg-yokai-wrap');
    expect(CSS).not.toContain('.vrpg-spirit-orb');
    expect(CSS).not.toContain('@keyframes vrpg-orb-fly');
  });

  it('言靈光球改由 3D 場景演出，只保留答錯暈影', () => {
    const fx = read('src/components/vocabRpg/BattleFx.tsx');
    expect(fx).toContain('wrongPulse');
    expect(fx).not.toContain('vrpg-spirit-orb');
    expect(read('src/components/vocabRpg/BattleActors.tsx')).toContain('createBattleProjectile');
  });

  it('結算與復活使用底部抽屜，最高 75dvh 且按鈕固定底部', () => {
    expect(CSS).toMatch(/\.vrpg-sheet\{[^}]*max-height:75dvh/);
    expect(CSS).toMatch(/\.vrpg-sheet-footer\{[^}]*border-top/);
    expect(CSS).toMatch(/\.vrpg-sheet-body\{[^}]*overflow-y:auto/);
  });

  it('768px 以上不再切成左右雙欄，仍維持同一寬幅舞台', () => {
    const desktop = CSS.slice(CSS.indexOf('@media (min-width:768px)'));
    expect(desktop).toContain('flex-basis:52dvh');
    expect(desktop).not.toContain('grid-template-columns:1fr 1fr');
  });

  it('樣式已掛進全站 globals.css', () => {
    expect(read('src/app/globals.css')).toContain("@import '../styles/vocabRpg.css';");
  });
});

describe('戰鬥操作與寬幅舞台元件', () => {
  it('主容器使用 max-w-4xl mx-auto 居中，不再有左右雙欄', () => {
    const battle = read('src/components/vocabRpg/BattleView.tsx');
    expect(battle).toContain('vrpg-battle mx-auto max-w-4xl');
    expect(battle).not.toContain('BattleStageCanvas');
  });

  it('2×2 選項支援鍵盤 1～4 與滑鼠／觸控', () => {
    const options = read('src/components/vocabRpg/OptionsGrid.tsx');
    expect(options).toContain("window.addEventListener('keydown'");
    expect(options).toContain('aria-keyshortcuts');
    expect(options).toContain('Number(event.key)');
    expect(options).toContain('onClick={() => onPick(option, index)}');
  });

  it('上半戰場由 3D 玩家、3D 妖怪與 DOM 傷害層組成', () => {
    const stage = read('src/components/vocabRpg/BattleStage.tsx');
    expect(stage).toContain('BattleStageCanvas');
    expect(stage).toContain('enemyId');
    expect(stage).toContain('BattleFx');
    expect(stage).toContain('damagePopups');
  });

  it('題目大字 text-4xl、選項 h-14 與 text-xl font-bold', () => {
    const card = read('src/components/vocabRpg/QuestionCard.tsx');
    expect(card).toContain('text-4xl');
    const options = read('src/components/vocabRpg/OptionsGrid.tsx');
    expect(options).toContain('h-14');
    expect(options).toContain('text-xl font-bold');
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
