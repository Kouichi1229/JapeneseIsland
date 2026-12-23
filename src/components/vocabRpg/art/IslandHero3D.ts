import * as THREE from 'three';
import { setLowDetailMode } from '../../../utils/canvasQuality';
import { createGradientSky } from './SceneAtmosphere3D';
import { createIslandTerrain } from './islandHero/islandTerrain3D';
import { createIslandBuildings } from './islandHero/islandBuildings3D';
import { createCherryGrove } from './islandHero/islandTrees3D';

export interface IslandHeroRig {
  root: THREE.Group;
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

/**
 * 3D 單字冒險島浮空島（IslandHero3D）：
 * 倒錐形多層次和風岩島、千本鳥居階梯、三層修行塔、開放式茶亭、櫻花林與雲海。
 */
export function createIslandHero3D(theme: 'milk-tea' | 'night-sea', mobile = false): IslandHeroRig {
  setLowDetailMode(mobile);
  const root = new THREE.Group();
  root.add(createGradientSky(theme));

  const island = new THREE.Group();
  const terrain = createIslandTerrain(theme);
  const buildings = createIslandBuildings(theme);
  const trees = createCherryGrove(theme);
  island.add(terrain.group, buildings.group, trees.group);
  root.add(island);

  return {
    root,
    update: (elapsed: number) => {
      island.position.y = Math.sin(elapsed * 0.55) * 0.1;
      island.rotation.y = -0.12 + Math.sin(elapsed * 0.28) * 0.04;
      terrain.update(elapsed);
      buildings.update(elapsed);
      trees.update(elapsed);
    },
  };
}
