import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_VIEW_COPY } from '@/data/shirakawa/uiView';
import {
  SHIRAKAWA_BINOCULAR_VIEW,
  binocularCameraPose,
  binocularFov,
  binocularPinchZoom,
  binocularPitchFromDrag,
  binocularPitchFromKeys,
  binocularZoomFromWheel,
  binocularZoomStep,
  clampBinocularPitch,
  clampBinocularZoom,
} from '@/features/shirakawa/engine/shirakawaBinocularView';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;
const hasChinese = (value: string) => HAN.test(value) && !KANA.test(value);

describe('任務 B：望遠鏡上下俯仰（Pitch）', () => {
  it('俯仰角夾在 ±pitchLimit，預設是微微往下看山谷', () => {
    assert.equal(clampBinocularPitch(9), SHIRAKAWA_BINOCULAR_VIEW.pitchLimit);
    assert.equal(clampBinocularPitch(-9), -SHIRAKAWA_BINOCULAR_VIEW.pitchLimit);
    assert.ok(SHIRAKAWA_BINOCULAR_VIEW.pitch < 0);
    assert.ok(SHIRAKAWA_BINOCULAR_VIEW.pitchLimit > 0.3, '至少要有 ±17 度的上下俯仰空間');
  });

  it('往上拖與方向鍵 ↑ 都讓鏡頭抬頭，往下拖俯瞰山谷', () => {
    const level = 0;
    // deltaY = 上一幀指標 y − 這一幀指標 y：往上拖是正值。
    assert.ok(binocularPitchFromDrag(level, 120) > 0, '往上拖鏡頭要抬頭');
    assert.ok(binocularPitchFromDrag(level, -120) < 0, '往下拖鏡頭要俯瞰山谷');
    assert.ok(Math.abs(binocularPitchFromKeys(level, 1, 0.2) - SHIRAKAWA_BINOCULAR_VIEW.keySpeed * 0.2) < 1e-9);
    assert.equal(binocularPitchFromDrag(level, 99999), SHIRAKAWA_BINOCULAR_VIEW.pitchLimit);
  });

  it('注視點真的跟著俯仰角上下移動', () => {
    const eye = SHIRAKAWA_BINOCULAR_VIEW.eye;
    const down = binocularCameraPose(0, -SHIRAKAWA_BINOCULAR_VIEW.pitchLimit);
    const level = binocularCameraPose(0, 0);
    const up = binocularCameraPose(0, SHIRAKAWA_BINOCULAR_VIEW.pitchLimit);
    assert.ok(down.target[1] < eye.y, '低頭要看向目鏡下方的山谷');
    assert.ok(Math.abs(level.target[1] - eye.y) < 1e-9);
    assert.ok(up.target[1] > eye.y, '抬頭要看向屋脊與夜空');
    assert.ok(down.target[1] < level.target[1] && level.target[1] < up.target[1]);
    // 俯仰不改變水平距離的量級，長焦依然看進 -z 的山谷。
    assert.ok(level.target[2] < eye.z - 20);
  });
});

describe('任務 B：望遠鏡倍率縮放（Zoom）', () => {
  it('倍率夾在 1.0x ～ 2.5x，視野角隨倍率收窄', () => {
    const { min, max, step } = SHIRAKAWA_BINOCULAR_VIEW.zoom;
    assert.equal(min, 1);
    assert.equal(max, 2.5);
    assert.equal(clampBinocularZoom(9), max);
    assert.equal(clampBinocularZoom(0.2), min);
    assert.equal(clampBinocularZoom(Number.NaN), min);
    assert.equal(binocularFov(min), SHIRAKAWA_BINOCULAR_VIEW.fov);
    assert.ok(binocularFov(max) < binocularFov(min));
    assert.ok(Math.abs(binocularFov(max) - SHIRAKAWA_BINOCULAR_VIEW.fov / max) < 1e-9);
    assert.equal(binocularZoomStep(min, 1), min + step);
    assert.equal(binocularZoomStep(max, 1), max);
    assert.equal(binocularZoomStep(min, -1), min);
    assert.equal(binocularCameraPose(0, 0, max).fov, binocularFov(max));
  });

  it('滾輪、雙指捏合與 ＋／－ 按鈕都走同一組夾制', () => {
    // 往上滾（deltaY 負值）拉近，往下滾拉遠。
    assert.ok(binocularZoomFromWheel(1.5, -100) > 1.5);
    assert.ok(binocularZoomFromWheel(1.5, 100) < 1.5);
    assert.equal(binocularZoomFromWheel(1, 100000), SHIRAKAWA_BINOCULAR_VIEW.zoom.min);
    // 兩指距離拉開一倍就放大一倍，捏合則縮小。
    assert.ok(Math.abs(binocularPinchZoom(1.2, 100, 200) - 2.4) < 1e-9);
    assert.ok(binocularPinchZoom(1.2, 200, 100) < 1.2);
    assert.equal(binocularPinchZoom(1.2, 0, 0), 1.2, '手勢剛開始時維持原倍率');
    assert.equal(binocularPinchZoom(2.4, 100, 1000), SHIRAKAWA_BINOCULAR_VIEW.zoom.max);
  });
});

describe('任務 B：✕ 結束眺望按鈕與操作提示', () => {
  it('按鈕不進入拖曳、不搶走指標捕獲，z-index 高於暗角遮罩', () => {
    const overlay = read('src/components/islands/shirakawa/ShirakawaBinocularOverlay.tsx');
    const guard = overlay.indexOf('if (event.target !== event.currentTarget) return;');
    const capture = overlay.indexOf('setPointerCapture');
    assert.ok(guard > 0, '拖曳起點必須先排除按鈕等控制項');
    assert.ok(capture > guard, '指標捕獲只能在確認是畫面本體後才設定，否則 ✕ 點不到');
    assert.match(overlay, /className="shirakawa-binocular-exit"[\s\S]{0,200}onClick=\{onExit\}/);
    assert.match(overlay, /className="shirakawa-binocular-exit"[\s\S]{0,200}onPointerDown=\{\(event\) => event\.stopPropagation\(\)\}/);

    const css = read('src/styles/shirakawa.css');
    assert.match(css, /\.shirakawa-binocular-layer \{[\s\S]{0,160}?z-index: 58;/);
    assert.match(css, /\.shirakawa-binocular-exit \{[\s\S]{0,400}?z-index: 60;/);
    assert.match(css, /\.shirakawa-binocular-mask \{[\s\S]{0,700}?pointer-events: none;/);
    assert.match(css, /\.shirakawa-binocular-lens \{[\s\S]{0,400}?pointer-events: none;/);
  });

  it('浮層接上滾輪、雙指、＋／－ 按鈕與方向鍵俯仰', () => {
    const overlay = read('src/components/islands/shirakawa/ShirakawaBinocularOverlay.tsx');
    assert.match(overlay, /addEventListener\('wheel', wheel, \{ passive: false \}\)/);
    assert.match(overlay, /binocularZoomFromWheel/);
    assert.match(overlay, /binocularPinchZoom/);
    assert.match(overlay, /binocularPitchFromDrag/);
    assert.match(overlay, /binocularPitchFromKeys/);
    assert.match(overlay, /binocularZoomStep/);
    assert.match(overlay, /className="shirakawa-binocular-zoom"/);
    assert.match(overlay, /className="shirakawa-binocular-zoom-button"/);
    assert.match(overlay, /aria-label=\{copy\.binocularZoomIn\}/);
    assert.match(overlay, /aria-label=\{copy\.binocularZoomOut\}/);

    // 頁面把浮層群組抽到 ShirakawaStageModals，兩支檔案合起來才是完整的接線。
    const page = read('src/components/islands/shirakawa/ShirakawaIslandPage.tsx')
      + read('src/components/islands/shirakawa/ShirakawaStageModals.tsx');
    assert.match(page, /pitch=\{binocular\.binocularPitch\}/);
    assert.match(page, /zoom=\{binocular\.binocularZoom\}/);
    assert.match(page, /onPitch=\{binocular\.pitchBinoculars\}/);
    assert.match(page, /onZoom=\{binocular\.zoomBinoculars\}/);

    const hook = read('src/features/shirakawa/hooks/useShirakawaBinocular.ts');
    assert.match(hook, /binocularPitch: pitch/);
    assert.match(hook, /binocularZoom: zoom/);
    assert.match(hook, /pitchBinoculars/);
    assert.match(hook, /zoomBinoculars/);
  });

  it('操作提示改成上下左右環視與縮放倍率，英文版零中文殘留', () => {
    assert.match(SHIRAKAWA_VIEW_COPY.zh.binocularDragHint, /上下左右環視/);
    assert.match(SHIRAKAWA_VIEW_COPY.zh.binocularDragHint, /縮放倍率/);
    assert.match(SHIRAKAWA_VIEW_COPY.en.binocularDragHint, /zoom/i);
    for (const value of Object.values(SHIRAKAWA_VIEW_COPY.en)) {
      assert.equal(hasChinese(value), false, `英文文案殘留中文：${value}`);
    }
    for (const value of Object.values(SHIRAKAWA_VIEW_COPY.zh)) {
      assert.equal(value.length > 0, true);
    }
  });
});
