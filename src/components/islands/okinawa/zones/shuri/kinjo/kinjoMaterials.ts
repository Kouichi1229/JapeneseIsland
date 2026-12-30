'use client';

import * as THREE from 'three';
import {
  KINJO_STONE_PATH,
  KINJO_STONE_PATH_PALETTE as P,
} from '../../../../../../data/okinawa/kinjoStonePath';
import { markSharedMaterials } from '../../../../../../utils/threeResources';

/** 金城町石疊道的單例材質：石板、苔綠底板、紅瓦石垣、垂藤與原木共用。 */
function standard(color: string, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...extra });
}

export const KINJO_MATS = {
  /** 三種石灰岩色階，石板依 tone 交錯取用。 */
  slabs: KINJO_STONE_PATH.stoneColors.map((color) => standard(color, { roughness: 0.97, flatShading: true })),
  /** 石板縫底下的深苔綠斜坡底板。 */
  moss: standard(P.moss, { roughness: 1 }),
  curb: standard(P.limestoneTeal, { roughness: 0.98, flatShading: true }),
  limestone: standard(P.limestoneWeathered, { roughness: 1, flatShading: true }),
  limestoneDark: standard(P.limestoneTeal, { roughness: 1, flatShading: true }),
  plaster: standard(P.plaster, { roughness: 0.9 }),
  tile: standard(P.tileRed, { roughness: 0.82, flatShading: true }),
  tileDark: standard('#9C4430', { roughness: 0.82, flatShading: true }),
  ishiganto: standard(P.ishiganto, { roughness: 0.96, flatShading: true }),
  ivy: [
    standard(P.ivyDeep, { roughness: 0.92, flatShading: true }),
    standard(P.ivyMid, { roughness: 0.92, flatShading: true }),
    standard(P.ivyShadow, { roughness: 0.92, flatShading: true }),
  ],
  fence: standard(P.fenceWood, { roughness: 0.93 }),
  signWood: standard(P.signWood, { roughness: 0.95, flatShading: true }),
  signRoof: standard('#6E5945', { roughness: 0.95, flatShading: true }),
} as const;

markSharedMaterials([
  ...KINJO_MATS.slabs,
  ...KINJO_MATS.ivy,
  KINJO_MATS.moss,
  KINJO_MATS.curb,
  KINJO_MATS.limestone,
  KINJO_MATS.limestoneDark,
  KINJO_MATS.plaster,
  KINJO_MATS.tile,
  KINJO_MATS.tileDark,
  KINJO_MATS.ishiganto,
  KINJO_MATS.fence,
  KINJO_MATS.signWood,
  KINJO_MATS.signRoof,
]);
