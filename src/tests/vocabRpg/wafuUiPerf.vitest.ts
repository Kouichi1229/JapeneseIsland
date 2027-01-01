import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { vocabRpgT } from '../../i18n/vocabRpg';
import {
  MAX_CANVAS_PIXEL_RATIO,
  capSegments,
  LOVE_CANVAS_DPR,
  MAX_MOBILE_SEGMENTS,
  resolveCanvasPixelRatio,
  setLowDetailMode,
} from '../../utils/canvasQuality';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const CSS = read('src/styles/vocabRpg.css');

const CANVASES = [
  'src/components/vocabRpg/IslandOverviewCanvas.tsx',
  'src/components/vocabRpg/TeaShopCanvas.tsx',
  'src/components/vocabRpg/CharacterPreviewCanvas.tsx',
  'src/components/vocabRpg/BattleStageCanvas.tsx',
];

describe('全島和風 UI 按鈕美容', () => {
  it('導航鈕為圓潤膠囊、雙層描邊與底部立體厚度，並內嵌鳥居／羅盤 SVG', () => {
    const nav = read('src/components/vocabRpg/VrpgNavButton.tsx');
    expect(nav).toContain('rounded-full');
    expect(nav).toContain('border-b-4');
    expect(nav).toContain('active:translate-y-0.5');
    expect(nav).toContain('transition-all');
    expect(nav).toContain('<svg');
    expect(nav).toContain('torii');
    expect(nav).toContain('compass');
    expect(CSS).toMatch(/\.vrpg-nav-btn\{[^}]*border:2px solid[^}]*border-bottom-width:4px/);
    expect(CSS).toMatch(/\.vrpg-nav-btn\{[^}]*inset 0 0 0 1px/);
    expect(CSS).toContain('html[data-theme="night-sea"] .vrpg-nav-btn');
  });

  it('分頁與購買／裝備按鈕有立體厚底邊框、漸層光澤與朱紅裝備中印章', () => {
    expect(CSS).toMatch(/\.vrpg-prep-tab\{[^}]*border-bottom-width:4px/);
    expect(CSS).toMatch(/\.vrpg-shop-tab\{[^}]*border-bottom-width:4px/);
    expect(CSS).toMatch(/\.vrpg-btn\{[^}]*background:linear-gradient/);
    expect(CSS).toMatch(/\.vrpg-seal-badge\{[^}]*color:var\(--vrpg-red\)/);
    expect(read('src/components/vocabRpg/ShopItemList.tsx')).toContain('vrpg-seal-badge');
    expect(read('src/components/vocabRpg/EquipmentPicker.tsx')).toContain('vrpg-seal-badge');
    expect(read('src/components/vocabRpg/TeaShopView.tsx')).toContain('border-b-4');
    expect(read('src/components/vocabRpg/ShopStorefront.tsx')).toContain('border-b-4');
  });

  it('關卡卡片為和風木牌／和紙質感，首領朱紅金邊、錯題鎖定半透明', () => {
    const grid = read('src/components/vocabRpg/StageGrid.tsx');
    expect(grid).toContain('shadow-sm hover:shadow-md');
    expect(grid).toContain('vrpg-stage-card-title');
    expect(grid).toContain('vrpg-boss-seal');
    expect(grid).toContain('review shadow-sm');
    expect(CSS).toMatch(/\.vrpg-stage-card\{[^}]*inset 0 0 0 4px/);
    expect(CSS).toMatch(/\.vrpg-stage-card\.boss\{[^}]*border-color:var\(--vrpg-gold-edge\)/);
    expect(CSS).toMatch(/\.vrpg-stage-card\.review\.locked\{[^}]*border-style:dashed/);
    expect(CSS).toMatch(/\.vrpg-star\.on\{[^}]*text-shadow/);
  });

  it('首領印章文字支援中英文，不會在英文模式殘留中文', () => {
    expect(vocabRpgT('zh', 'vrpg.map.bossSeal')).toBe('首');
    expect(vocabRpgT('en', 'vrpg.map.bossSeal')).toBe('B');
  });

  it('章節浮空島說明文字採高對比淺色字與深色磨砂膠囊，晴空／秋暮／神域三背景皆可讀', () => {
    const view = read('src/components/vocabRpg/ChapterMapView.tsx');
    expect(view).toContain('vrpg-map-hero-note');
    expect(view).toContain('text-amber-50');
    expect(view).toContain('font-medium');
    expect(view).toContain('bg-stone-950/65');
    expect(view).toContain('backdrop-blur-sm');
    expect(view).toContain('border-amber-200/30');
    expect(CSS).toMatch(/\.vrpg-map-hero-note\{[^}]*color:#FFFBEB/);
    expect(CSS).toMatch(/\.vrpg-map-hero-note\{[^}]*text-shadow/);
  });
});

describe('手機端 WebGL 與 GPU 生命週期', () => {
  it('四個 Canvas 共用單一活躍名額、暫停背景迴圈並在卸載時釋放資源', () => {
    // 四個 Canvas 統一走共用 IslandCanvas（solo 名額、背景凍結、像素比、資源釋放）。
    for (const path of CANVASES) {
      const source = read(path);
      expect(source, path).toContain("import IslandCanvas from '../world/shared/IslandCanvas'");
      expect(source, path).toContain('profile="rpg"');
      expect(source, path).toContain('solo');
    }
    const canvas = read('src/components/world/shared/IslandCanvas.tsx');
    expect(canvas).toContain('useSoloWebGLCanvas');
    expect(canvas).toContain('usePageHidden');
    expect(canvas).toContain('applyCanvasPixelRatio');
    expect(canvas).toContain('<SceneResourceCleanup />');
    expect(canvas).toContain('frameloop');
    const lifecycle = read('src/components/world/shared/soloCanvasLock.ts');
    expect(lifecycle).toContain('activeId');
    expect(lifecycle).toContain('wakeWaiters');
    // 舊路徑保留相容 re-export，外部 import 不會壞。
    expect(read('src/components/vocabRpg/webglLifecycle.ts')).toContain('useSoloWebGLCanvas');
  });

  it('renderer 像素比遵循 profile 上限，且永不超過 1.5 倍硬上限', () => {
    const quality = read('src/utils/canvasQuality.ts');
    expect(quality).toContain('Math.min(maxPixelRatio, MAX_CANVAS_PIXEL_RATIO)');
    expect(resolveCanvasPixelRatio(3)).toBe(MAX_CANVAS_PIXEL_RATIO);
    // 戀愛島上限 1.25 不可再被固定 1.5 蓋掉。
    expect(resolveCanvasPixelRatio(3, LOVE_CANVAS_DPR[1])).toBe(1.25);
    const settings = read('src/components/world/shared/islandCanvasSettings.ts');
    expect(settings).toContain('const RPG_CANVAS_DPR: [number, number] = [1, 1.5];');
    expect(read('src/components/world/shared/IslandCanvas.tsx')).toContain('applyCanvasPixelRatio(state.gl, settings.dpr[1])');
  });

  it('手機端即時陰影降階為 512²＋PCF，幾何分段不超過 20', () => {
    const settings = read('src/components/world/shared/islandCanvasSettings.ts');
    expect(settings).toContain("shadowMapType: mobile ? 'pcf' : 'pcf-soft'");
    expect(read('src/components/world/shared/IslandCanvas.tsx')).toContain('THREE.PCFShadowMap');
    expect(read('src/components/vocabRpg/BattleStageCanvas.tsx')).toContain('canvasShadowMapSize(mobile)');
    setLowDetailMode(true);
    expect(capSegments(64)).toBe(MAX_MOBILE_SEGMENTS);
    expect(capSegments(14)).toBe(14);
    setLowDetailMode(false);
    expect(capSegments(64)).toBe(64);
    expect(read('src/components/vocabRpg/art/yokai3d/shared.ts')).toContain('capSegments(segments)');
  });

  it('觸控按鈕使用 manipulation，手機端移除大面積 backdrop-blur', () => {
    expect(CSS).toMatch(/\.vrpg-shell button\{[^}]*touch-action:manipulation/);
    expect(CSS).toContain('@media (max-width:767px)');
    expect(CSS).toMatch(/@media \(max-width:767px\)\{[^}]*\.vrpg-hp[^}]*backdrop-filter:none/);
  });
});
