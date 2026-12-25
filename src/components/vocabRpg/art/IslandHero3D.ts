import * as THREE from 'three';
import { setLowDetailMode } from '../../../utils/canvasQuality';
import { CHAPTER_1_ID } from '../../../data/vocabRpg/constants';
import { createGradientSky } from './SceneAtmosphere3D';
import { chapterIslandThemeOf } from './islandHero/chapterIslandThemes';
import { createIslandTerrain } from './islandHero/islandTerrain3D';
import { createIslandBuildings } from './islandHero/islandBuildings3D';
import { createCherryGrove } from './islandHero/islandTrees3D';
import { createAutumnCapitalIsland } from './islandHero/autumnCapitalIsland3D';
import { createDivineRealmIsland } from './islandHero/divineRealmIsland3D';

type VocabRpgThemeLike = 'milk-tea' | 'night-sea';

export interface IslandHeroRig {
  root: THREE.Group;
  update: (elapsed: number) => void;
}

interface SceneChunk {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

/** 浮空島英雄鏡頭：拉遠略俯視，完整收進三層岩底、鐘乳石、飛瀑與環島雲海。 */
export const ISLAND_HERO_CAMERA = {
  home: new THREE.Vector3(0, 3.4, 8.6),
  look: new THREE.Vector3(0, -0.55, 0),
  fov: 43,
};

export function frameIslandCamera(camera: THREE.PerspectiveCamera) {
  camera.position.copy(ISLAND_HERO_CAMERA.home);
  camera.lookAt(ISLAND_HERO_CAMERA.look);
  camera.fov = ISLAND_HERO_CAMERA.fov;
  camera.updateProjectionMatrix();
}

/** 第一章春櫻新手村：沿用綠色草坡、千本鳥居與櫻花林模組。 */
function createSpringVillageChunk(theme: VocabRpgThemeLike): SceneChunk {
  const group = new THREE.Group();
  const terrain = createIslandTerrain(theme);
  const buildings = createIslandBuildings(theme);
  const trees = createCherryGrove(theme);
  group.add(terrain.group, buildings.group, trees.group);
  return {
    group,
    update: (elapsed: number) => {
      terrain.update(elapsed);
      buildings.update(elapsed);
      trees.update(elapsed);
    },
  };
}

/**
 * 3D 單字冒險島浮空島（IslandHero3D）：
 * 依章節切換三種完全不同的島型——春櫻新手村、秋楓古都町家島、紫金神域結界島。
 */
export function createIslandHero3D(
  theme: VocabRpgThemeLike,
  mobile = false,
  chapterId: string = CHAPTER_1_ID,
): IslandHeroRig {
  setLowDetailMode(mobile);
  const themeDef = chapterIslandThemeOf(chapterId);
  const root = new THREE.Group();
  root.add(createGradientSky(theme, 28, themeDef.sky[theme]));

  const island = new THREE.Group();
  const chunk = themeDef.kind === 'autumnCapital'
    ? createAutumnCapitalIsland(theme)
    : themeDef.kind === 'divineRealm'
      ? createDivineRealmIsland(theme)
      : createSpringVillageChunk(theme);
  island.add(chunk.group);
  root.add(island);

  return {
    root,
    update: (elapsed: number) => {
      island.position.y = Math.sin(elapsed * 0.55) * 0.1;
      island.rotation.y = -0.12 + Math.sin(elapsed * 0.28) * 0.04;
      chunk.update(elapsed);
    },
  };
}
