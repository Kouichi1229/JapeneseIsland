import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAPTER_1_ID, CHAPTER_2_ID, CHAPTER_3_ID } from '../../utils/vocabRpg/constants';
import {
  CHAPTER_ISLAND_ORDER,
  CHAPTER_ISLAND_THEMES,
  chapterIslandKindOf,
  chapterIslandThemeOf,
} from '../../components/vocabRpg/art/islandHero/chapterIslandThemes';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HERO = 'src/components/vocabRpg/art/IslandHero3D.ts';
const CANVAS = 'src/components/vocabRpg/IslandOverviewCanvas.tsx';

describe('三章節 3D 浮空島主題設定', () => {
  it('三章各自對應獨立的島型：春櫻新手村、秋楓古都、紫金神域', () => {
    expect(chapterIslandKindOf(CHAPTER_1_ID)).toBe('springVillage');
    expect(chapterIslandKindOf(CHAPTER_2_ID)).toBe('autumnCapital');
    expect(chapterIslandKindOf(CHAPTER_3_ID)).toBe('divineRealm');
    expect(chapterIslandKindOf('unknown-chapter')).toBe('springVillage');
    expect(CHAPTER_ISLAND_ORDER).toEqual(['springVillage', 'autumnCapital', 'divineRealm']);
  });

  it('每章的章節 id、天空漸層與背景／霧色互不相同', () => {
    const defs = CHAPTER_ISLAND_ORDER.map((kind) => CHAPTER_ISLAND_THEMES[kind]);
    expect(new Set(defs.map((def) => def.chapterId))).toEqual(new Set([CHAPTER_1_ID, CHAPTER_2_ID, CHAPTER_3_ID]));
    for (const theme of ['milk-tea', 'night-sea'] as const) {
      expect(new Set(defs.map((def) => def.lighting[theme].background)).size).toBe(3);
      expect(new Set(defs.map((def) => def.sky[theme].fog)).size).toBe(3);
      expect(new Set(defs.map((def) => def.sky[theme].top)).size).toBe(3);
    }
  });

  it('第一章春櫻晴空：暖陽綠地與朱紅鳥居沿用既有櫻花村模組', () => {
    const spring = chapterIslandThemeOf(CHAPTER_1_ID);
    expect(spring.lighting['milk-tea'].keyColor).toBe('#FFF1D6');
    const hero = read(HERO);
    expect(hero).toContain('createIslandTerrain');
    expect(hero).toContain('createIslandBuildings');
    expect(hero).toContain('createCherryGrove');
    expect(hero).toContain('createSpringVillageChunk');
  });

  it('第二章秋楓古都：青石板、深褐町家、石燈籠與紅橙楓樹模組', () => {
    const autumn = read('src/components/vocabRpg/art/islandHero/autumnCapitalIsland3D.ts');
    expect(autumn).toContain('createAutumnCapitalIsland');
    expect(autumn).toContain('machiya');
    expect(autumn).toContain('stoneLantern');
    expect(autumn).toContain('mapleTree');
    expect(autumn).toContain('cobbleMat');
    expect(autumn).toContain('0xdc2626');
    expect(autumn).toContain('0xf97316');
    expect(chapterIslandThemeOf(CHAPTER_2_ID).lighting['milk-tea'].background).toBe('#F5A25C');
    expect(read(HERO)).toContain('createAutumnCapitalIsland');
  });

  it('第三章紫金神域：深紫岩基、注連繩石柱、紫金神社與金色光塵模組', () => {
    const divine = read('src/components/vocabRpg/art/islandHero/divineRealmIsland3D.ts');
    expect(divine).toContain('createDivineRealmIsland');
    expect(divine).toContain('barrierPillar');
    expect(divine).toContain('shimenawa');
    expect(divine).toContain('shidePaper');
    expect(divine).toContain('shrineHall');
    expect(divine).toContain('dustMat');
    expect(divine).toContain('0x3b0764');
    expect(divine).toContain('0xf5c542');
    expect(chapterIslandThemeOf(CHAPTER_3_ID).lighting['night-sea'].background).toBe('#0B0618');
    expect(read(HERO)).toContain('createDivineRealmIsland');
  });

  it('島嶼建構依章節切換，並把章節天空調色盤交給漸層天空球', () => {
    const hero = read(HERO);
    expect(hero).toContain('chapterIslandThemeOf(chapterId)');
    expect(hero).toContain('createGradientSky(theme, 28, themeDef.sky[theme])');
    expect(hero).toContain("themeDef.kind === 'autumnCapital'");
    expect(hero).toContain("themeDef.kind === 'divineRealm'");
  });

  it('章節地圖把目前章節傳進 3D 預覽，Canvas 依章節切換天空、霧與打光', () => {
    const view = read('src/components/vocabRpg/ChapterMapView.tsx');
    expect(view).toContain('<IslandOverviewCanvas theme={theme} chapterId={chapterId} />');
    const canvas = read(CANVAS);
    expect(canvas).toContain('chapterIslandThemeOf(chapterId)');
    expect(canvas).toContain('themeDef.lighting[theme]');
    expect(canvas).toContain('createDepthFog(theme, sky)');
  });
});
