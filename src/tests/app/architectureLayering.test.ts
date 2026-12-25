import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

/** PR3 動到的檔案：一律必須 < 400 行。 */
const REFACTORED_FILES = [
  'src/components/world/love/LoveIslandScene.tsx',
  'src/components/world/love/LoveIslandSandbox.tsx',
  'src/components/world/love/LoveIslandEnvironment.tsx',
  'src/components/world/love/LoveIslandCast.tsx',
  'src/components/world/love/LoveNpc.tsx',
  'src/components/world/love/useLoveWalker.ts',
  'src/components/world/shared/IslandCanvas.tsx',
  'src/components/world/shared/islandCanvasSettings.ts',
  'src/components/world/shared/soloCanvasLock.ts',
  'src/components/world/shared/useSoloWebGLCanvas.ts',
  'src/components/islands/okinawa/OkinawaStreetScene.tsx',
  'src/components/islands/okinawa/SouvenirRewardModal.tsx',
  'src/components/vocabRpg/TeaShopCanvas.tsx',
  'src/components/vocabRpg/BattleStageCanvas.tsx',
  'src/components/vocabRpg/IslandOverviewCanvas.tsx',
  'src/components/vocabRpg/CharacterPreviewCanvas.tsx',
  'src/utils/dracoLoader.ts',
  'src/features/love/audio/loveAudioManager.ts',
  'src/features/love/audio/bgm/loveBgmMix.ts',
  'src/features/love/audio/bgm/loveBgmFade.ts',
  'src/features/love/audio/bgm/loveBgmSynth.ts',
  'src/features/love/audio/bgm/loveBgmChannel.ts',
  'src/features/love/audio/loveVisibilityGuard.ts',
  'src/features/love/engine/loveInteractTargets.ts',
];

describe('四層架構分層守則', () => {
  it('src/features/ 不得反向 import src/components/', () => {
    const offenders: string[] = [];
    for (const file of walk(join(ROOT, 'src/features'))) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      const code = stripComments(readFileSync(file, 'utf8'));
      for (const match of code.matchAll(/(?:from\s+|import\(\s*)['"]([^'"]+)['"]/g)) {
        if (/(^|\/)components\//.test(match[1])) offenders.push(`${file} → ${match[1]}`);
      }
    }
    assert.deepEqual(offenders, []);
  });

  it('src/data/ 不得引入 React 或瀏覽器 API', () => {
    const offenders: string[] = [];
    for (const file of walk(join(ROOT, 'src/data'))) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      const code = stripComments(readFileSync(file, 'utf8'));
      if (/from\s+['"]react['"]|from\s+['"]@react-three|from\s+['"]next\//.test(code)) offenders.push(file);
    }
    assert.deepEqual(offenders, []);
  });
});

describe('PR3 檔案行數上限', () => {
  it('所有動到的檔案都必須在 400 行以內', () => {
    const over = REFACTORED_FILES.map((path) => ({
      path,
      lines: readFileSync(join(ROOT, path), 'utf8').split('\n').length,
    })).filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('LoveIslandScene 保持精簡組裝層（250～320 行）', () => {
    const lines = readFileSync(join(ROOT, 'src/components/world/love/LoveIslandScene.tsx'), 'utf8').split('\n').length;
    assert.ok(lines >= 250 && lines <= 320, `LoveIslandScene 目前 ${lines} 行`);
  });
});
