import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_COPY } from '@/data/shirakawa/ui';
import { SHIRAKAWA_ZONES } from '@/data/shirakawa/zones';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function lineCount(path: string): number {
  return readFileSync(path, 'utf8').replace(/\n$/, '').split('\n').length;
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectStrings);
  return [];
}

const SHIRAKAWA_DIRS = [
  'src/data/shirakawa',
  'src/features/shirakawa',
  'src/components/islands/shirakawa',
  'src/app/shirakawa',
];

describe('白川鄉實境體驗檔案規模與分層', () => {
  it('新增與修改的 .ts／.tsx 全部在 400 行以內', () => {
    const over = SHIRAKAWA_DIRS.flatMap((dir) => walk(join(ROOT, dir)))
      .filter((file) => /\.(ts|tsx)$/.test(file))
      .map((file) => ({ file: relative(ROOT, file), lines: lineCount(file) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('features/ 不得反向 import components/，data/ 不得引入 React 或 three', () => {
    const offenders: string[] = [];
    for (const file of walk(join(ROOT, 'src/features/shirakawa')).filter((path) => /\.ts$/.test(path))) {
      const code = stripComments(readFileSync(file, 'utf8'));
      for (const match of code.matchAll(/(?:from\s+|import\(\s*)['"]([^'"]+)['"]/g)) {
        if (/(^|\/)components\//.test(match[1])) offenders.push(`${relative(ROOT, file)} → ${match[1]}`);
      }
    }
    for (const file of walk(join(ROOT, 'src/data/shirakawa')).filter((path) => /\.ts$/.test(path))) {
      const code = stripComments(readFileSync(file, 'utf8'));
      if (/from\s+['"](react|three|@react-three|next)/.test(code)) offenders.push(relative(ROOT, file));
    }
    assert.deepEqual(offenders, []);
  });

  it('站牌、NPC 群與室內出口都掛進 3D 場景', () => {
    const walk = readFileSync(join(ROOT, 'src/components/world/IslandWalkScene.tsx'), 'utf8');
    assert.match(walk, /ShirakawaPortal/);
    assert.match(walk, /onEnterShirakawa/);
    const scene = readFileSync(join(ROOT, 'src/components/islands/shirakawa/ShirakawaScene.tsx'), 'utf8');
    assert.match(scene, /ShirakawaNpcField/);
    assert.match(scene, /onTalkNpc/);
    const interior = readFileSync(join(ROOT, 'src/components/islands/shirakawa/ShirakawaInterior.tsx'), 'utf8');
    assert.match(interior, /ShirakawaInteriorExit/);
    assert.match(interior, /ShirakawaNpcActor/);
    const hud = readFileSync(join(ROOT, 'src/components/islands/shirakawa/ShirakawaHud.tsx'), 'utf8');
    assert.match(hud, /shirakawa-exit-button/);
    assert.match(hud, /ShirakawaMenu/);
    const menu = readFileSync(join(ROOT, 'src/components/islands/shirakawa/ShirakawaMenu.tsx'), 'utf8');
    assert.match(menu, /menuConfirmHint/);
  });

  it('入口檔與條件島入口卡都已掛上', () => {
    assert.ok(existsSync(join(ROOT, 'src/app/shirakawa/page.tsx')));
    const islandPage = readFileSync(join(ROOT, 'src/app/island/[islandId]/page.tsx'), 'utf8');
    assert.match(islandPage, /ShirakawaEntrance/);
    assert.match(islandPage, /islandId === 'condition-island'/);
    const globals = readFileSync(join(ROOT, 'src/app/globals.css'), 'utf8');
    assert.ok(globals.includes("@import '../styles/shirakawa.css';"));
  });
});

describe('白川鄉文案雙語零殘留', () => {
  it('英文文案沒有中文殘留', () => {
    const offenders = collectStrings(SHIRAKAWA_COPY.en).filter((value) => HAN.test(value));
    assert.deepEqual(offenders, []);
  });

  it('中英文文案都不得出現沙盒、幕次等開發術語', () => {
    const forbidden = ['沙盒', '幕次', 'Sandbox', 'sandbox'];
    for (const locale of ['zh', 'en'] as const) {
      for (const value of collectStrings(SHIRAKAWA_COPY[locale])) {
        for (const word of forbidden) {
          assert.equal(value.includes(word), false, `${locale} 文案含開發術語：${value}`);
        }
        assert.equal(/\bAct\b/.test(value), false, `${locale} 文案含 Act：${value}`);
      }
    }
  });

  it('四大分區標題與英文名稱一一對應', () => {
    assert.equal(SHIRAKAWA_ZONES.length, 4);
    for (const zone of SHIRAKAWA_ZONES) {
      assert.equal(SHIRAKAWA_COPY.zh.zones[zone.id].title, zone.titleZh);
      assert.equal(SHIRAKAWA_COPY.en.zones[zone.id].title, zone.titleEn);
    }
    assert.equal(SHIRAKAWA_COPY.zh.title, '白川鄉・合掌村實境體驗');
    assert.equal(SHIRAKAWA_COPY.en.title, 'Shirakawa-go Winter Immersion');
  });
});
