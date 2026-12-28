import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  FLOAT_LABEL_MAX_SCALE,
  FLOAT_LABEL_MIN_SCALE,
  NPC_BUBBLE_MAX_WIDTH_PX,
  clampFloatLabelScale,
  floatLabelScaleAtDistance,
} from '@/components/world/floatLabelScale';
import {
  FLOAT_LABEL_BOTTOM_HUD_RESERVE_PX,
  NPC_BUBBLE_BOTTOM_INSET_PX,
  NPC_BUBBLE_TOP_INSET_PX,
  clampFloatLabelToViewport,
} from '@/components/world/floatLabelLayout';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('3D 懸浮標籤的縮放上限', () => {
  it('近距離大幅放大時會夾在最大縮放，不再糊滿螢幕', () => {
    assert.equal(clampFloatLabelScale(6), FLOAT_LABEL_MAX_SCALE);
    assert.equal(clampFloatLabelScale(Number.POSITIVE_INFINITY), FLOAT_LABEL_MAX_SCALE);
    assert.equal(clampFloatLabelScale(Number.NaN), FLOAT_LABEL_MAX_SCALE);
  });

  it('原始尺寸與遠距離維持在上下限之內', () => {
    assert.equal(clampFloatLabelScale(1), 1);
    assert.equal(clampFloatLabelScale(0.6), 0.6);
    assert.equal(clampFloatLabelScale(0.01), FLOAT_LABEL_MIN_SCALE);
  });

  it('依距離換算：距離等於 distanceFactor 時為 1 倍，貼近時封頂', () => {
    assert.equal(floatLabelScaleAtDistance(12, 12), 1);
    assert.equal(floatLabelScaleAtDistance(0.4, 12), 1);
    assert.equal(floatLabelScaleAtDistance(24, 12), 0.5);
    assert.equal(floatLabelScaleAtDistance(1000, 12), FLOAT_LABEL_MIN_SCALE);
  });

  it('可覆寫上限（例如更保守的景點標籤）', () => {
    assert.equal(clampFloatLabelScale(5, { max: 0.8 }), 0.8);
    assert.equal(floatLabelScaleAtDistance(4, 12, { max: 0.8 }), 0.8);
  });

  it('NPC 氣泡最大寬度固定 240px', () => {
    assert.equal(NPC_BUBBLE_MAX_WIDTH_PX, 240);
  });
});

describe('NPC 氣泡在畫面安全區內', () => {
  const landscape = { width: 780, height: 380 };

  it('底部導覽列保留區不會被氣泡中心越過', () => {
    const [, y] = clampFloatLabelToViewport({ x: 390, y: 999 }, landscape, null, {
      top: NPC_BUBBLE_TOP_INSET_PX,
      bottom: NPC_BUBBLE_BOTTOM_INSET_PX,
    });
    assert.equal(y, landscape.height - NPC_BUBBLE_BOTTOM_INSET_PX);
  });

  it('貼近畫面上緣時氣泡仍完整留在畫面內', () => {
    const [, y] = clampFloatLabelToViewport({ x: 390, y: -80 }, landscape, null, {
      top: NPC_BUBBLE_TOP_INSET_PX,
      bottom: NPC_BUBBLE_BOTTOM_INSET_PX,
    });
    assert.equal(y, NPC_BUBBLE_TOP_INSET_PX);
  });

  it('景點標籤也保留底部導覽列高度', () => {
    const size = { width: 1280, height: 800 };
    const [, y] = clampFloatLabelToViewport({ x: 640, y: 900 }, size, null, {
      bottom: FLOAT_LABEL_BOTTOM_HUD_RESERVE_PX,
    });
    assert.equal(y, size.height - FLOAT_LABEL_BOTTOM_HUD_RESERVE_PX);
  });
});

describe('ClampedHtml 與共用氣泡／標籤的實作契約', () => {
  it('ClampedHtml 使用最大縮放夾制，且外層容器不吃觸控', () => {
    const html = read('src/components/world/ClampedHtml.tsx');
    assert.match(html, /floatLabelScaleAtDistance/);
    assert.match(html, /maxScale/);
    assert.match(html, /wrapperClass="clamped-float-html"/);
    const css = read('src/styles/components.css');
    assert.match(css, /\.clamped-float-html\{pointer-events:none!important\}/);
  });

  it('共用 NPC 氣泡套用 ClampedHtml、240px 寬度與底部避讓', () => {
    const bubble = read('src/components/world/NpcSpeechBubble.tsx');
    assert.match(bubble, /<ClampedHtml/);
    assert.match(bubble, /maxScale=\{1\}/);
    assert.match(bubble, /NPC_BUBBLE_MAX_WIDTH_PX/);
    assert.match(bubble, /calculatePosition=\{clampBubblePosition\}/);
    const css = read('src/styles/components.css');
    assert.match(css, /\.npc-speech-panel\{[^}]*max-width:240px/);
  });

  it('探索景點小標籤已移除，NPC 氣泡仍套用 ClampedHtml 與較低 z-index', () => {
    const mesh = read('src/components/world/SpotLandmarkMesh.tsx');
    assert.equal(/<ClampedHtml|clampLabelPosition|spot-name-tag/.test(mesh), false);
    const bubble = read('src/components/world/NpcSpeechBubble.tsx');
    assert.match(bubble, /<ClampedHtml/);
    assert.match(bubble, /zIndexRange=\{\[10, 0\]\}/);
  });

  it('底部導覽列 z-index 高於所有浮動標籤，泡泡不會蓋住導覽按鈕', () => {
    const layout = read('src/styles/layout.css');
    const navZ = Number(/\.island-quick-nav\{[^}]*z-index:(\d+)/.exec(layout)?.[1]);
    assert.ok(Number.isFinite(navZ));
    assert.ok(navZ > 10, `底部導覽列 z-index ${navZ} 必須高於懸浮標籤上限 10`);
  });

  it('手機橫式頁面固定一屏、禁止捲動', () => {
    const okinawa = read('src/styles/okinawa.css');
    assert.match(okinawa, /\.okinawa-page\s*\{[^}]*position:\s*fixed/);
    assert.match(okinawa, /\.okinawa-page\s*\{[^}]*overflow:\s*hidden/);
    const responsive = read('src/styles/responsive.css');
    assert.match(responsive, /\.npc-speech-panel\{[^}]*max-width:240px/);
  });
});
