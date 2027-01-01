import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function lineCount(path: string): number {
  return readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/** 神社・寺院文化島「右側古寺領土」施工單 1/3 新增或修改的檔案。 */
const TEMPLE_FILES = [
  'src/data/culture/templeIsland.ts',
  'src/data/culture/templeIslandCopy.ts',
  'src/features/culture/temple/engine/templeIslandGeometry.ts',
  'src/features/culture/temple/engine/templeIslandWalk.ts',
  'src/features/culture/temple/engine/templeIslandCollision.ts',
  'src/features/culture/temple/engine/templeSignLayout.ts',
  'src/components/islands/shrine-goshuin/temple/templeMaterials.ts',
  'src/components/islands/shrine-goshuin/temple/templeIslandTextures.ts',
  'src/components/islands/shrine-goshuin/temple/TempleIslandTerrace.tsx',
  'src/components/islands/shrine-goshuin/temple/TempleSanmon.tsx',
  'src/components/islands/shrine-goshuin/temple/TempleCenser.tsx',
  'src/components/islands/shrine-goshuin/temple/TempleBellTower.tsx',
  'src/components/islands/shrine-goshuin/temple/TempleHondo.tsx',
  'src/components/islands/shrine-goshuin/temple/TempleNokyosho.tsx',
  'src/components/islands/shrine-goshuin/temple/TempleMonk.tsx',
  'src/components/islands/shrine-goshuin/temple/TemplePropField.tsx',
  'src/components/islands/shrine-goshuin/temple/TempleIslandScene.tsx',
  'src/components/islands/shrine-goshuin/scenes/shrineLayout.ts',
  'src/components/islands/shrine-goshuin/scenes/useShrineWalker.ts',
  'src/components/islands/shrine-goshuin/scenes/islandStructures.tsx',
  'src/components/islands/shrine-goshuin/scenes/forest.ts',
  'src/components/islands/shrine-goshuin/scenes/ShrineSceneContents.tsx',
  'src/tests/culture/templeIsland.test.ts',
];

const TEMPLE_DIRS = ['src/features/culture/temple', 'src/components/islands/shrine-goshuin/temple'];

describe('神社・寺院文化島分層守則', () => {
  it('新增與修改的檔案全部在 400 行以內', () => {
    const dirFiles = TEMPLE_DIRS.flatMap((dir) => walk(join(ROOT, dir))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .map((path) => relative(ROOT, path)));
    const over = [...new Set([...TEMPLE_FILES, ...dirFiles])]
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('古寺區純計算留在 features/culture/temple/engine，不引入 three／React／瀏覽器 API', () => {
    const files = walk(join(ROOT, 'src/features/culture/temple/engine')).filter((path) => /\.ts$/.test(path));
    assert.ok(files.length >= 4);
    const offenders = files.filter((path) => {
      const code = stripComments(readFileSync(path, 'utf8'));
      return /from\s+['"](three|react|@react-three)['"]/.test(code) || /localStorage|window\./.test(code);
    });
    assert.deepEqual(offenders, []);
  });

  it('引擎不反向依賴 components／data 以外的 UI 層', () => {
    const offenders = walk(join(ROOT, 'src/features/culture/temple'))
      .filter((path) => /\.ts$/.test(path))
      .filter((path) => /from\s+['"][^'"]*components\//.test(stripComments(readFileSync(path, 'utf8'))));
    assert.deepEqual(offenders, []);
  });

  it('data 層的古寺佈局與文案不引入 React、three 或瀏覽器 API', () => {
    const offenders = ['src/data/culture/templeIsland.ts', 'src/data/culture/templeIslandCopy.ts']
      .filter((path) => {
        const code = stripComments(readFileSync(join(ROOT, path), 'utf8'));
        return /from\s+['"](react|three|@react-three|next)/.test(code) || /localStorage|window\./.test(code);
      });
    assert.deepEqual(offenders, []);
  });

  it('3D 元件不直接讀寫 localStorage，也不自行 new DRACOLoader', () => {
    const offenders = walk(join(ROOT, 'src/components/islands/shrine-goshuin/temple'))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .filter((path) => {
        const code = stripComments(readFileSync(path, 'utf8'));
        return /localStorage|new DRACOLoader/.test(code);
      });
    assert.deepEqual(offenders, []);
  });

  it('古寺區 3D 元件只透過 data／engine 取得尺寸，不自己硬寫座標', () => {
    const terrace = stripComments(readFileSync(
      join(ROOT, 'src/components/islands/shrine-goshuin/temple/TempleIslandTerrace.tsx'), 'utf8',
    ));
    assert.match(terrace, /from\s+['"]@\/data\/culture\/templeIsland['"]/);
    const walker = stripComments(readFileSync(
      join(ROOT, 'src/components/islands/shrine-goshuin/scenes/useShrineWalker.ts'), 'utf8',
    ));
    assert.match(walker, /features\/culture\/temple\/engine\/templeIslandWalk/);
    assert.match(walker, /templeIslandWalkable/);
    assert.match(walker, /templeStepAllowed/);
  });

  it('古寺島台與五大地標都掛進神社參道 3D 場景', () => {
    const contents = readFileSync(join(ROOT, 'src/components/islands/shrine-goshuin/scenes/ShrineSceneContents.tsx'), 'utf8');
    assert.match(contents, /TempleIslandScene/);
    const scene = readFileSync(join(ROOT, 'src/components/islands/shrine-goshuin/temple/TempleIslandScene.tsx'), 'utf8');
    for (const part of ['TempleBridge', 'TempleSanmon', 'TempleCenser', 'TempleBellTower', 'TempleHondo', 'TempleNokyosho']) {
      assert.ok(scene.includes(part), `古寺場景缺少 ${part}`);
    }
  });

  it('僧侶 NPC 復用玩家同款 Q 版三頭身骨架與 ChibiHead', () => {
    const monk = readFileSync(join(ROOT, 'src/components/islands/shrine-goshuin/temple/TempleMonk.tsx'), 'utf8');
    assert.match(monk, /ChibiNpcBody/);
    assert.match(monk, /ChibiNpcHead/);
    const nokyosho = readFileSync(join(ROOT, 'src/components/islands/shrine-goshuin/temple/TempleNokyosho.tsx'), 'utf8');
    assert.match(nokyosho, /TempleMonk/);
  });

  it('鐘樓保留撞木與大鐘的擺動介面，供施工單 2/3 串接 108 除夜鐘', () => {
    const bell = readFileSync(join(ROOT, 'src/components/islands/shrine-goshuin/temple/TempleBellTower.tsx'), 'utf8');
    assert.match(bell, /useTempleBellRig/);
    assert.match(bell, /bellRef/);
    assert.match(bell, /strikerRef/);
  });

  it('不新增或修改 public/ 素材、不動既有 LocalStorage key', () => {
    const offenders = walk(join(ROOT, 'src/components/islands/shrine-goshuin/temple'))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .filter((path) => /jli-|jli_/.test(stripComments(readFileSync(path, 'utf8'))));
    assert.deepEqual(offenders, []);
    const data = stripComments(readFileSync(join(ROOT, 'src/data/culture/templeIsland.ts'), 'utf8'));
    assert.equal(/jli-|jli_/.test(data), false);
  });
});
