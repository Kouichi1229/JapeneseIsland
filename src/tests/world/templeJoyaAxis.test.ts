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

/** 取出所有 `position={[x, y, z]}` 的三個分量（保留原字串，交給呼叫端判斷）。 */
function positions(source: string): string[][] {
  return Array.from(source.matchAll(/position=\{\[([^\]]+)\]/g), (match) => match[1].split(',').map((part) => part.trim()));
}

/** 取出某個元件「外層 group」的擺位：往回找最近的 `position={[...]}`。 */
function wrapperPosition(source: string, tag: string): string[] {
  const at = source.indexOf(`<${tag}`);
  assert.ok(at > 0, `${tag} 不存在`);
  const before = source.slice(0, at);
  const open = before.lastIndexOf('position={[');
  assert.ok(open > 0, `${tag} 外層沒有擺位`);
  const close = before.indexOf(']', open);
  return before.slice(open + 11, close).split(',').map((part) => part.trim());
}

describe('首頁古剎島縮圖：淺草寺中軸線同步重製', () => {
  it('三個新檔案都在 400 行以內', () => {
    for (const name of ['templeJoya.tsx', 'templeJoyaParts.tsx', 'templeJoyaAxis.tsx']) {
      assert.ok(lineCount(name) <= 400, `${name} 超過 400 行`);
    }
  });

  it('雷門 → 仲見世通四座棚架 → 寶藏門 → 常香爐 → 大本堂沿 +X 依序排列', () => {
    const source = stripComments(read('templeJoya.tsx'));
    const sanmon = source.indexOf('<SanmonGate');
    const stall = source.indexOf('<NakamiseStall');
    const hozomon = source.indexOf('<HozomonGate');
    const censer = source.indexOf('<CenserStand');
    const hondo = source.indexOf('<MainHall');
    assert.ok(sanmon >= 0 && stall >= 0 && hozomon >= 0 && censer >= 0 && hondo >= 0, '中軸線建築缺件');
    assert.ok(sanmon < stall && stall < hozomon && hozomon < censer && censer < hondo, '中軸線順序錯亂');

    // 依 JSX 出現順序取出擺位，X 必須嚴格遞增（筆直中軸線）。
    const xs = ['SanmonGate', 'HozomonGate', 'CenserStand', 'MainHall'].map((tag) => {
      const x = Number(wrapperPosition(source, tag)[0]);
      assert.ok(Number.isFinite(x), `${tag} 沒有明確的 X 擺位`);
      return x;
    });
    for (let index = 1; index < xs.length; index += 1) {
      assert.ok(xs[index] > xs[index - 1], '中軸線必須由入口往深處遞增');
    }
    assert.ok((source.match(/<NakamiseStall/g) ?? []).length === 1, '仲見世通四座店鋪由同一份清單產生');
    assert.match(source, /\[\[-3\.3, -1\.9, 0\], \[-3\.3, 1\.9, Math\.PI\]/, '仲見世通兩側對稱');
  });

  it('鐘樓在大本堂右前方（+Z）、五重塔在左後方（-Z 且更靠深處）', () => {
    const source = stripComments(read('templeJoya.tsx'));
    const bellZ = Number(wrapperPosition(source, 'BellTower')[2]);
    assert.ok(bellZ > 0, '鐘樓必須在大本堂右側（+Z）');
    const [pagodaX, , pagodaZ] = wrapperPosition(source, 'TemplePagoda');
    assert.ok(Number(pagodaZ) < 0, '五重塔必須在大本堂左側（-Z）');
    assert.ok(Number(pagodaX) > 5, '五重塔必須在大本堂後方（更深的 +X）');
  });

  it('所有量體都坐在石板地坪上（DECK_TOP／UPPER_TOP），沒有負高度', () => {
    const source = stripComments(read('templeJoya.tsx'));
    for (const [, y] of positions(source)) {
      assert.equal(y.startsWith('-'), false, `擺位高度不得為負：${y}`);
    }
    assert.match(source, /DECK_TOP/);
    assert.match(source, /UPPER_TOP/);
    const axis = stripComments(read('templeJoyaAxis.tsx'));
    for (const [x, y] of positions(axis)) {
      assert.equal(y.startsWith('-'), false, `中軸線量體不得出現負高度：${x} / ${y}`);
    }
    assert.match(axis, /<TempleRoof/, '寶藏門要用黑瓦屋頂');
    assert.match(axis, /lanternGlow/, '寶藏門要掛朱紅燈籠');
    assert.match(axis, /bronze/, '常香爐要是青銅材質');
  });

  it('松樹改為圓潤樹冠，不再用錐體堆出尖刺；五重塔確實有五層', () => {
    const parts = stripComments(read('templeJoyaParts.tsx'));
    const pine = parts.slice(parts.indexOf('export function PineTree'), parts.indexOf('export function MapleTree'));
    assert.equal(pine.includes('coneGeometry'), false, '松樹不得再用錐體');
    assert.match(pine, /icosahedronGeometry/);
    assert.match(parts, /length: 5/, '五重塔必須有五層');
    assert.match(parts, /tierInset|index \* 0\.22/, '塔身必須逐層內縮');
  });
});
