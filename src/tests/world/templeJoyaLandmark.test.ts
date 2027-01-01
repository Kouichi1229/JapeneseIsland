import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const LANDMARK_DIR = join(ROOT, 'src/components/world/scenes/landmarks');

function read(name: string): string {
  return readFileSync(join(LANDMARK_DIR, name), 'utf8');
}

function lineCount(name: string): number {
  return read(name).replace(/\n$/, '').split('\n').length;
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

describe('首頁「古剎・除夜鐘島」外部 3D 島嶼模型', () => {
  it('地標與零件檔都在 400 行以內，且零件檔不得引入瀏覽器 API', () => {
    for (const name of ['templeJoya.tsx', 'templeJoyaParts.tsx']) {
      assert.ok(lineCount(name) <= 400, `${name} 超過 400 行`);
    }
    const parts = stripComments(read('templeJoyaParts.tsx'));
    assert.equal(/localStorage|window\.|new DRACOLoader/.test(parts), false);
  });

  it('雙層和風石砌台階：下層參道庭院與上層主殿平台各自獨立', () => {
    const source = stripComments(read('templeJoya.tsx'));
    assert.match(source, /const DECK = \{/);
    assert.match(source, /const UPPER = \{/);
    assert.match(source, /DECK_TOP/);
    assert.match(source, /UPPER_TOP/);
    // 兩層之間要有一段石階（庭院 → 高台）。
    assert.equal((source.match(/<StoneSteps/g) ?? []).length >= 2, true);
  });

  it('青灰石板參道、枯山水白砂與外環松楓樹叢', () => {
    const source = stripComments(read('templeJoya.tsx'));
    assert.match(source, /<StonePath/);
    assert.match(source, /<DryGarden/);
    assert.match(source, /kind: 'pine'/);
    assert.match(source, /kind: 'maple'/);
    const parts = stripComments(read('templeJoyaParts.tsx'));
    assert.ok(parts.includes('#2E5A36'), '松樹必須用翠綠 #2E5A36');
    assert.ok(parts.includes('#9E3B2B'), '楓樹必須用秋楓 #9E3B2B');
  });

  it('氣派古寺地標群：風雷山門、雙層大本堂、鐘樓與三重古塔全部掛進島上', () => {
    const source = stripComments(read('templeJoya.tsx'));
    for (const part of ['<SanmonGate', '<MainHall', '<BellTower', '<TemplePagoda', '<StoneLantern']) {
      assert.ok(source.includes(part), `古剎島缺少 ${part}`);
    }
    const parts = stripComments(read('templeJoyaParts.tsx'));
    // 山門：重簷＋巨型紅燈籠；大本堂：金色屋脊＋暖黃透光格窗；鐘樓：青銅梵鐘與撞木。
    assert.equal((parts.match(/<TempleRoof/g) ?? []).length >= 5, true);
    assert.match(parts, /lanternGlow/);
    assert.match(parts, /gold/);
    assert.match(parts, /window/);
    assert.match(parts, /bronze/);
    assert.match(parts, /rotation=\{\[0, 0, Math\.PI \/ 2\]\}/);
  });

  it('不動 public/ 既有素材，也不新增存檔欄位', () => {
    for (const name of ['templeJoya.tsx', 'templeJoyaParts.tsx']) {
      const source = stripComments(read(name));
      assert.equal(/jli-|jli_|localStorage|\/audio\//.test(source), false, `${name} 動到了存檔或素材`);
    }
  });
});
