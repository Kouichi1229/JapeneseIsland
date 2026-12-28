import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  FLOAT_LABEL_HUD_GAP,
  clampFloatLabelToViewport,
  floatLabelEdgeMargin,
  floatLabelSideMargin,
} from '@/components/world/floatLabelLayout';

/** 橫屏筆電：左上角「沖繩縣・那霸｜沖繩旅行島」資訊卡約 354×270。 */
const DESKTOP = { width: 1280, height: 800 };
const WALK_HUD = { right: 354, bottom: 270 };

describe('3D 地標膠囊的螢幕邊界避讓', () => {
  it('畫面中央的標籤原樣保留', () => {
    const [x, y] = clampFloatLabelToViewport({ x: 700, y: 420 }, DESKTOP, WALK_HUD);
    assert.equal(x, 700);
    assert.equal(y, 420);
  });

  it('太靠左右邊緣的標籤會被推回留白之內', () => {
    const side = floatLabelSideMargin(DESKTOP.width);
    assert.equal(side, Math.min(170, Math.max(124, DESKTOP.width * 0.2)));
    const [left] = clampFloatLabelToViewport({ x: 4, y: 400 }, DESKTOP, WALK_HUD);
    const [right] = clampFloatLabelToViewport({ x: DESKTOP.width - 2, y: 400 }, DESKTOP, WALK_HUD);
    assert.equal(left, side);
    assert.equal(right, DESKTOP.width - side);
  });

  it('落進左上角資訊卡的膠囊會整顆右移，不會被面板切掉左半邊', () => {
    const [x, y] = clampFloatLabelToViewport({ x: 150, y: 120 }, DESKTOP, WALK_HUD);
    assert.equal(x, WALK_HUD.right + FLOAT_LABEL_HUD_GAP);
    assert.equal(y, 120);
  });

  it('面板太寬（手機直向接近滿版）時改把膠囊壓到面板下緣', () => {
    const narrow = { width: 420, height: 780 };
    const fullWidthHud = { right: 410, bottom: 300 };
    const [x, y] = clampFloatLabelToViewport({ x: 180, y: 100 }, narrow, fullWidthHud);
    assert.equal(y, fullWidthHud.bottom + FLOAT_LABEL_HUD_GAP);
    assert.ok(x <= narrow.width - floatLabelSideMargin(narrow.width));
  });

  it('面板下方或面板右側的標籤不受影響', () => {
    const below = clampFloatLabelToViewport({ x: 200, y: 380 }, DESKTOP, WALK_HUD);
    assert.deepEqual(below, [200, 380]);
    const rightOf = clampFloatLabelToViewport({ x: 520, y: 90 }, DESKTOP, WALK_HUD);
    assert.deepEqual(rightOf, [520, 90]);
  });

  it('沒有面板時只套用一般留白，手機橫屏也不會推出畫框', () => {
    assert.equal(floatLabelEdgeMargin(800), 64);
    const [x, y] = clampFloatLabelToViewport({ x: 300, y: 2 }, { width: 780, height: 380 }, null);
    assert.equal(x, 300);
    assert.ok(y >= floatLabelEdgeMargin(380));
    assert.ok(y <= 380 - floatLabelEdgeMargin(380));
  });
});

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('左上角控制面板與 3D 標籤的層級關係', () => {
  it('群島景點小標籤已移除，只保留島名浮動標籤', () => {
    for (const path of [
      'src/components/world/SpotLandmarkMesh.tsx',
      'src/components/world/scenes/WorldLandmarks.tsx',
      'src/components/world/scenes/landmarks/kyoto.tsx',
      'src/components/world/scenes/landmarks/miyajima.tsx',
      'src/components/world/KyotoNinenzaka.tsx',
    ]) {
      const source = read(path);
      assert.equal(/SPOT_LANDMARK_CLASS|spot-name-tag|spot-name-text/.test(source), false, `${path} 仍有景點小標籤`);
    }
    assert.match(read('src/components/world/scenes/WorldIslands.tsx'), /island-float-label/);
    assert.match(read('src/components/world/WorldFloatLabel.tsx'), /measureTopLeftHud\(\)/);
  });

  it('左上角登島資訊卡的 z-index 高於地標膠囊，面板永遠完整蓋在標籤之上', () => {
    const layout = read('src/styles/layout.css');
    const hudZ = Number(/\.walk-hud\{z-index:(\d+)\}/.exec(layout)?.[1]);
    assert.ok(Number.isFinite(hudZ));
    assert.ok(hudZ > 9, `登島資訊卡 z-index ${hudZ} 必須高於地標膠囊`);
  });
});
