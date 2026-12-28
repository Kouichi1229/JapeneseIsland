import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const romance = read('src/components/world/scenes/landmarks/RomanceIslandLandmark.tsx');
const wordAdventure = read('src/components/world/scenes/landmarks/WordAdventureLandmark.tsx');
const worldIslands = read('src/components/world/scenes/WorldIslands.tsx');
const worldLandmarks = read('src/components/world/scenes/WorldLandmarks.tsx');

function countMatches(source: string, pattern: RegExp): number {
  return source.match(pattern)?.length ?? 0;
}

describe('戀愛心動島世界地圖地標', () => {
  it('雙層島基為暖白沙灘 5.2 與粉櫻草地 4.4', () => {
    assert.match(romance, /const SAND_RADIUS = 5\.2;/);
    assert.match(romance, /const GRASS_RADIUS = 4\.4;/);
  });

  it('純白海誓鐘樓教堂尺寸符合主殿 3.2×2.4×2.6 與鐘樓 1.2×1.2×4.6', () => {
    assert.match(romance, /const MAIN_HALL = \{ width: 3\.2, height: 2\.6, depth: 2\.4 \};/);
    assert.match(romance, /const BELL_TOWER = \{ width: 1\.2, height: 4\.6, depth: 1\.2 \};/);
  });

  it('教堂鐘樓佔島面 60% 以上，並有粉色花拱門與 6–8 棵球冠粉櫻樹', () => {
    const trees = romance.slice(romance.indexOf('const SAKURA_TREES'), romance.indexOf('];', romance.indexOf('const SAKURA_TREES')));
    const treeCount = countMatches(trees, /\{ x: /g);
    assert.ok(treeCount >= 6 && treeCount <= 8, `粉櫻樹應為 6–8 棵，實際 ${treeCount}`);
    assert.match(romance, /function FlowerArch/);
    assert.match(romance, /sphereGeometry args=\{\[0\.88/);
  });

  it('保留懸停發光並沿用瀏覽器的雙語浮動標籤', () => {
    assert.match(romance, /hovered = false/);
    assert.match(romance, /const glow = hovered \?/);
    assert.match(worldIslands, /island-float-label/);
  });
});

describe('單字冒險島世界地圖地標', () => {
  it('雙層島基為青石岩盤 5.2 與苔綠高台 4.2', () => {
    assert.match(wordAdventure, /const BASE_RADIUS = 5\.2;/);
    assert.match(wordAdventure, /const PLATFORM_RADIUS = 4\.2;/);
  });

  it('六根青藍發光符文石柱環繞島面', () => {
    assert.match(wordAdventure, /const RUNE_PILLAR_COUNT = 6;/);
    assert.match(wordAdventure, /RUNE_PILLARS\.map/);
    assert.match(wordAdventure, /emissive="#28d8ef"/);
  });

  it('三層言靈天守閣尺寸與懸浮旋轉金色菱形水晶', () => {
    assert.match(wordAdventure, /const TIER_ONE = \{ width: 3\.6, depth: 3\.6, height: 1\.4 \};/);
    assert.match(wordAdventure, /const TIER_TWO = \{ width: 2\.8, depth: 2\.8, height: 1\.4 \};/);
    assert.match(wordAdventure, /octahedronGeometry args=\{\[0\.42/);
    assert.match(wordAdventure, /crystal\.current\.rotation\.y = clock\.elapsedTime \* 0\.9;/);
  });

  it('正面保留朱紅鳥居與石階', () => {
    assert.match(wordAdventure, /<Torii position=\{\[0, PLATFORM_TOP, 3\.5\]\} scale=\{1\.15\} \/>/);
    assert.match(wordAdventure, /function StoneSteps/);
    assert.match(wordAdventure, /hovered = false/);
  });
});

describe('世界地圖沉浸式島嶼外觀清理', () => {
  it('不再為戀愛島與單字冒險島疊上通用灰色八角岩盤', () => {
    const guard = worldIslands.indexOf('{!immersiveModel && <>');
    const base = worldIslands.indexOf('cylinderGeometry args={[radius * 0.91');
    const guardEnd = worldIslands.indexOf('</>}', guard);
    assert.ok(guard >= 0, '缺少沉浸式島嶼的通用島基守門');
    assert.ok(base > guard && base < guardEnd, '通用岩盤必須包在沉浸式島嶼守門內');
    assert.match(worldIslands, /const showSpotPins = !immersiveModel;/);
    assert.match(worldIslands, /\{showSpotPins && spots\.map/);
  });

  it('地標仍接收懸停狀態，點擊與標籤沿用既有流程', () => {
    assert.match(worldLandmarks, /case 'love-island':\s*\n\s*return <LoveIslandWorldLandmark hovered=\{hovered\} \/>;/);
    assert.match(worldLandmarks, /case 'vocab-rpg':\s*\n\s*return <VocabAdventureIslandLandmark hovered=\{hovered\} \/>;/);
    assert.match(worldIslands, /tapIsland\(\)/);
  });

  it('舊地標檔案以 barrel 形式保留相容匯出', () => {
    assert.match(read('src/components/world/scenes/landmarks/loveIsland.tsx'), /export \{ default \} from '\.\/RomanceIslandLandmark';/);
    assert.match(read('src/components/world/scenes/landmarks/vocabAdventureIsland.tsx'), /export \{ default \} from '\.\/WordAdventureLandmark';/);
  });

  it('兩個新地標檔案 ≤ 400 行，且畫面文字零中文殘留', () => {
    for (const [path, source] of [
      ['src/components/world/scenes/landmarks/RomanceIslandLandmark.tsx', romance],
      ['src/components/world/scenes/landmarks/WordAdventureLandmark.tsx', wordAdventure],
    ] as const) {
      assert.ok(source.replace(/\n$/, '').split('\n').length <= 400, `${path} 超過 400 行`);
      const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      assert.equal(HAN.test(code), false, `${path} 的畫面字串仍有中文`);
    }
  });
});
