import { createChochin3D } from './yokai3d/Chochin3D';
import { createDaruma3D } from './yokai3d/Daruma3D';
import { createKappa3D } from './yokai3d/Kappa3D';
import { createKitsune3D } from './yokai3d/Kitsune3D';
import { createOniBoss3D } from './yokai3d/OniBoss3D';
import { createScrollBoss3D } from './yokai3d/ScrollBoss3D';
import { createTanuki3D } from './yokai3d/Tanuki3D';
import { createTenguMask3D } from './yokai3d/Tengu3D';
import { createTenguBoss3D } from './yokai3d/TenguBoss3D';
import { groundYokai, type Yokai3DModel, type YokaiMood } from './yokai3d/shared';

export type YokaiId =
  | 'daruma'
  | 'tanuki'
  | 'chochin'
  | 'scroll_boss'
  | 'kappa'
  | 'tengu'
  | 'tengu_boss'
  | 'kitsune'
  | 'oni_boss';
export type { Yokai3DModel, YokaiMood };

/** 每隻妖怪的 3D 雕塑尺寸補償，讓不同體型在鏡頭中維持相近的視覺量體。 */
export const YOKAI_SCALE: Record<YokaiId, number> = {
  daruma: 1.25,
  tanuki: 1.18,
  chochin: 1.05,
  scroll_boss: 1.05,
  kappa: 1.12,
  tengu: 1.08,
  tengu_boss: 1.0,
  kitsune: 1.14,
  oni_boss: 1.02,
};

/** 妖怪雕塑入口：依 enemyId 回傳多部件 3D 幾何組（絕不使用 PlaneGeometry 貼紙）。 */
export function createYokai3D(enemyId: YokaiId): Yokai3DModel {
  const model = createYokaiModel(enemyId);
  // 每隻妖怪組裝完都量一次最低點並對齊 y = 0，腳底才不會陷進石舞台。
  return { ...model, groundOffset: groundYokai(model.group) };
}

function createYokaiModel(enemyId: YokaiId): Yokai3DModel {
  switch (enemyId) {
    case 'tanuki':
      return createTanuki3D();
    case 'chochin':
      return createChochin3D();
    case 'scroll_boss':
      return createScrollBoss3D();
    case 'kappa':
      return createKappa3D();
    case 'tengu':
      return createTenguMask3D();
    case 'tengu_boss':
      return createTenguBoss3D();
    case 'kitsune':
      return createKitsune3D();
    case 'oni_boss':
      return createOniBoss3D();
    case 'daruma':
    default:
      return createDaruma3D();
  }
}
