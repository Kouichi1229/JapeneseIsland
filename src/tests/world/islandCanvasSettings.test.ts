import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { resolveIslandCanvasSettings } from '@/components/world/shared/islandCanvasSettings';
import {
  LOVE_CANVAS_DPR,
  MAX_CANVAS_PIXEL_RATIO,
  MOBILE_SHADOW_MAP_SIZE,
  canvasShadowMapSize,
  resolveCanvasPixelRatio,
} from '@/utils/canvasQuality';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('共用 3D Canvas 設定', () => {
  it('三個 profile 各自套用自己的 dpr 上限', () => {
    assert.deepEqual(resolveIslandCanvasSettings({ profile: 'love', mobile: false }).dpr, LOVE_CANVAS_DPR);
    assert.deepEqual(resolveIslandCanvasSettings({ profile: 'rpg', mobile: false }).dpr, [1, 1.5]);
    const standard = resolveIslandCanvasSettings({ profile: 'standard', mobile: false }).dpr;
    assert.ok(standard[1] <= MAX_CANVAS_PIXEL_RATIO);
  });

  it('手機端關閉反鋸齒並改用 low-power', () => {
    const mobile = resolveIslandCanvasSettings({ profile: 'rpg', mobile: true });
    assert.equal(mobile.gl.antialias, false);
    assert.equal(mobile.gl.powerPreference, 'low-power');
    const desktop = resolveIslandCanvasSettings({ profile: 'rpg', mobile: false });
    assert.equal(desktop.gl.antialias, true);
  });

  it('RPG 手機端陰影降階為 PCF，桌機用 PCFSoft', () => {
    assert.equal(resolveIslandCanvasSettings({ profile: 'rpg', mobile: true }).shadowMapType, 'pcf');
    assert.equal(resolveIslandCanvasSettings({ profile: 'rpg', mobile: false }).shadowMapType, 'pcf-soft');
    assert.equal(resolveIslandCanvasSettings({ profile: 'love', mobile: true }).shadowMapType, null);
  });

  it('彈窗凍結或分頁隱藏時 frameloop 一律 never', () => {
    assert.equal(resolveIslandCanvasSettings({ profile: 'love', mobile: false }).frameloop, 'always');
    assert.equal(resolveIslandCanvasSettings({ profile: 'love', mobile: false, paused: true }).frameloop, 'never');
    assert.equal(resolveIslandCanvasSettings({ profile: 'standard', mobile: true, hidden: true }).frameloop, 'never');
  });

  it('可覆寫陰影模式（純預覽關閉陰影）', () => {
    assert.equal(resolveIslandCanvasSettings({ profile: 'rpg', mobile: false, shadows: false }).shadows, false);
    assert.equal(resolveIslandCanvasSettings({ profile: 'rpg', mobile: false }).shadows, 'soft');
    assert.equal(resolveIslandCanvasSettings({ profile: 'love', mobile: false }).shadows, 'percentage');
  });
});

describe('renderer 像素比以 profile dpr 上限為準', () => {
  it('戀愛島手機端 844 寬畫布為 1055，不再被固定 1.5 覆蓋', () => {
    assert.equal(resolveCanvasPixelRatio(3, LOVE_CANVAS_DPR[1]), 1.25);
    assert.equal(Math.round(844 * resolveCanvasPixelRatio(3, LOVE_CANVAS_DPR[1])), 1055);
    // 未指定上限時仍套用全站 1.5 硬上限。
    assert.equal(resolveCanvasPixelRatio(3), MAX_CANVAS_PIXEL_RATIO);
    assert.equal(resolveCanvasPixelRatio(1, 1.25), 1);
    // 任何 profile 都不允許繞過 1.5 硬上限。
    assert.equal(resolveCanvasPixelRatio(3, 4), MAX_CANVAS_PIXEL_RATIO);
  });

  it('IslandCanvas 把 profile 的 dpr 上限交給 applyCanvasPixelRatio', () => {
    const canvas = read('src/components/world/shared/IslandCanvas.tsx');
    assert.match(canvas, /applyCanvasPixelRatio\(state\.gl, settings\.dpr\[1\]\)/);
    assert.doesNotMatch(canvas, /applyCanvasPixelRatio\(state\.gl\)/);
  });
});

describe('手機端方向光陰影貼圖統一下降到 512²', () => {
  const SCENES = [
    'src/components/world/tea-street/TeaStreetScene.tsx',
    'src/components/islands/okinawa/OkinawaStreetScene.tsx',
    'src/components/islands/shirakawa/ShirakawaScene.tsx',
  ];

  it('手機端陰影貼圖上限固定 512', () => {
    assert.equal(MOBILE_SHADOW_MAP_SIZE, 512);
    assert.equal(canvasShadowMapSize(true), MOBILE_SHADOW_MAP_SIZE);
  });

  it('茶屋街、沖繩、白川鄉改用 canvasShadowMapSize，不再寫死 1024／768', () => {
    for (const path of SCENES) {
      const source = read(path);
      assert.match(source, /import \{ canvasShadowMapSize \} from '.*utils\/canvasQuality';/, path);
      assert.match(source, /shadow-mapSize-width=\{canvasShadowMapSize\(mobile\)\}/, path);
      assert.match(source, /shadow-mapSize-height=\{canvasShadowMapSize\(mobile\)\}/, path);
      assert.doesNotMatch(source, /shadow-mapSize-width=\{mobile \? \d+ : \d+\}/, path);
      assert.doesNotMatch(source, /shadow-mapSize-width=\{1024\}/, path);
    }
  });
});
