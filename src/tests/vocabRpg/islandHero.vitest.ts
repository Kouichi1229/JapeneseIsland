import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const HERO = 'src/components/vocabRpg/art/IslandHero3D.ts';
const TERRAIN = 'src/components/vocabRpg/art/islandHero/islandTerrain3D.ts';
const BUILDINGS = 'src/components/vocabRpg/art/islandHero/islandBuildings3D.ts';
const TREES = 'src/components/vocabRpg/art/islandHero/islandTrees3D.ts';

describe('3D 單字冒險島浮空島（IslandHero3D）', () => {
  it('由地形、建築與櫻花林三個模組組裝，並持續更新', () => {
    const hero = read(HERO);
    expect(hero).toContain('createIslandTerrain');
    expect(hero).toContain('createIslandBuildings');
    expect(hero).toContain('createCherryGrove');
    expect(hero).toContain('ISLAND_HERO_CAMERA');
    expect(hero).toContain('frameIslandCamera');
    expect(hero).toContain('update');
  });

  it('倒錐形多層次岩島、鐘乳石、飛瀑、衛星小島與六朵雲海', () => {
    const terrain = read(TERRAIN);
    expect(terrain).toContain('LatheGeometry');
    expect(terrain).toContain('rockTop');
    expect(terrain).toContain('rockMid');
    expect(terrain).toContain('rockLow');
    expect(terrain).toContain('stalactites');
    expect(terrain).toContain('waterfall');
    expect(terrain).toContain('satelliteIslet');
    expect(terrain).toContain('Array.from({ length: 6 }');
    expect(terrain).toContain('cloudOrbit');
    expect(terrain).toContain('castShadow');
    expect(terrain).toContain('receiveShadow');
  });

  it('千本鳥居階梯、三層塔、開放式茶亭與石燈籠', () => {
    const buildings = read(BUILDINGS);
    expect(buildings).toContain('toriiSpecs');
    expect(buildings).toContain('glazedRoof');
    expect(buildings).toContain('sorin');
    expect(buildings).toContain('teaPavilion');
    expect(buildings).toContain('norenMat');
    expect(buildings).toContain('hangingLantern');
    expect(buildings).toContain('stoneLantern');
    expect((buildings.match(/torii\(\{/g) ?? []).length).toBeGreaterThanOrEqual(1);
  });

  it('多簇粉白櫻花與飄落花瓣粒子', () => {
    const trees = read(TREES);
    expect(trees).toContain('cherryTree');
    expect(trees).toContain('0xfbcfe8');
    expect(trees).toContain('0xf472b6');
    expect(trees).toContain('petalMeshes');
    expect(trees).toContain('petalMat');
  });

  it('三段日系晨曦／夜海漸層天空與 FogExp2 景深', () => {
    const atmosphere = read('src/components/vocabRpg/art/SceneAtmosphere3D.ts');
    expect(atmosphere).toContain('0xfdf6e3');
    expect(atmosphere).toContain('0xfde68a');
    expect(atmosphere).toContain('0xfed7aa');
    expect(atmosphere).toContain('0x1e1b4b');
    expect(atmosphere).toContain('0x312e81');
    expect(atmosphere).toContain('FogExp2');
    expect(atmosphere).toContain('midColor');
  });

  it('柔和投影與暖金主光＋天藍半球補光', () => {
    const canvas = read('src/components/vocabRpg/IslandOverviewCanvas.tsx');
    expect(canvas).toContain('createIslandHero3D');
    expect(canvas).toContain('chapterIslandThemeOf');
    expect(read('src/components/vocabRpg/art/islandHero/chapterIslandThemes.ts')).toContain('#BFDBFE');
    // 柔和陰影由共用 IslandCanvas 的 standard profile 統一開啟（PCFSoftShadowMap）。
    expect(canvas).toContain('<IslandCanvas');
    expect(canvas).toContain('profile="rpg"');
    const settings = read('src/components/world/shared/islandCanvasSettings.ts');
    expect(settings).toContain("shadowMapType: mobile ? 'pcf' : 'pcf-soft'");
    expect(read('src/components/world/shared/IslandCanvas.tsx')).toContain('THREE.PCFSoftShadowMap');
    expect(canvas).toContain('hemisphereLight');
    expect(canvas).toContain('castShadow');
    expect(canvas).toContain('shadow-mapSize');
  });
});
