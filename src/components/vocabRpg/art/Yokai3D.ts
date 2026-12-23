import { createChochin3D } from './yokai3d/Chochin3D';
import { createDaruma3D } from './yokai3d/Daruma3D';
import { createScrollBoss3D } from './yokai3d/ScrollBoss3D';
import { createTanuki3D } from './yokai3d/Tanuki3D';
import type { Yokai3DModel, YokaiMood } from './yokai3d/shared';

export type YokaiId = 'daruma' | 'tanuki' | 'chochin' | 'scroll_boss';
export type { Yokai3DModel, YokaiMood };

/** 每隻妖怪的 3D 雕塑尺寸補償，讓不同體型在鏡頭中維持相近的視覺量體。 */
export const YOKAI_SCALE: Record<YokaiId, number> = {
  daruma: 1.25,
  tanuki: 1.18,
  chochin: 1.05,
  scroll_boss: 1.05,
};

/** 妖怪雕塑入口：依 enemyId 回傳多部件 3D 幾何組（絕不使用 PlaneGeometry 貼紙）。 */
export function createYokai3D(enemyId: YokaiId): Yokai3DModel {
  switch (enemyId) {
    case 'tanuki':
      return createTanuki3D();
    case 'chochin':
      return createChochin3D();
    case 'scroll_boss':
      return createScrollBoss3D();
    case 'daruma':
    default:
      return createDaruma3D();
  }
}
