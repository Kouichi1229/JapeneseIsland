/**
 * 街區組裝用的小工具（純 TS）：把「原本一個 `<mesh>`」或「原本一個元件」
 * 縮成一行片段，讓各島街區模型只描述擺放位置，不再複製貼上大量幾何宣告。
 */

import { C } from '../../../data/world/districtPalette';
import {
  geo,
  mat,
  part,
  singlePart,
  transformParts,
  type PartGroup,
  type PartMaterial,
  type PartPose,
  type PartVec3,
} from './districtParts';
import {
  boardwalkParts,
  districtGroundParts,
  machiyaParts,
  machiyaStreetParts,
  marketStallParts,
  pagodaParts,
  shrineHallParts,
  teaHouseParts,
  toriiGateParts,
  type MachiyaOptions,
  type MachiyaStreetOptions,
} from './districtStructureParts';
import {
  deerParts,
  flowerFieldParts,
  hillDeckParts,
  kotojiLanternParts,
  pineTreeParts,
  pondParts,
  rockGardenParts,
  sakuraTreeParts,
  stoneLanternParts,
  yukitsuriPineParts,
} from './districtNatureParts';

export const at = (parts: PartGroup[], pose: PartPose) => transformParts(parts, pose);

/** 單一房舍格：`one('box|1|1|1', '#fff', [0, 0.5, 0], { roughness: 0.9 })`。 */
export const one = (
  geometry: string,
  color: string,
  position: PartVec3,
  options: Omit<PartMaterial, 'color'> = {},
  extra: Omit<PartPose, 'position'> = {},
  shadows: { castShadow?: boolean; receiveShadow?: boolean } = {},
) => singlePart(geometry, mat(color, options), position, extra, shadows);

/** 一整排同幾何的石頭／木樁：位置清單直接壓成一個 InstancedMesh。 */
export const many = (
  geometry: string,
  color: string,
  positions: readonly PartVec3[],
  options: Omit<PartMaterial, 'color'> = {},
  extra: Omit<PartPose, 'position'> = {},
  shadows: { castShadow?: boolean; receiveShadow?: boolean } = {},
) => part(geometry, mat(color, options), positions.map((position) => ({ ...extra, position })), shadows);

export const groundAt = (radius: number, tone?: string) => districtGroundParts({ radius, tone });
export const pondAt = (position: PartVec3, radius: number, color?: string) => at(pondParts({ radius, color }), { position });
export const lanternAt = (position: PartVec3, scale = 1, night = false) => at(stoneLanternParts({ night }), { position, scale });
export const pineAt = (position: PartVec3, scale = 1, color?: string) => at(pineTreeParts({ color }), { position, scale });
export const sakuraAt = (position: PartVec3, scale = 1, color?: string) => at(sakuraTreeParts({ color }), { position, scale });
export const kotojiAt = (position: PartVec3, rotation = 0, scale = 1, night = false) =>
  at(kotojiLanternParts({ night }), { position, rotation: [0, rotation, 0], scale });
export const yukitsuriAt = (position: PartVec3, scale = 1, night = false) => at(yukitsuriPineParts({ night }), { position, scale });
export const deerAt = (position: PartVec3, rotation = 0, scale = 1) => at(deerParts(), { position, rotation: [0, rotation, 0], scale });
export const rockGardenAt = (position: PartVec3, rotation = 0) => at(rockGardenParts(), { position, rotation: [0, rotation, 0] });
export const flowerFieldAt = (position: PartVec3, rotation = 0) => at(flowerFieldParts(), { position, rotation: [0, rotation, 0] });
export const hillDeckAt = (position: PartVec3, height?: number, body?: string) => at(hillDeckParts({ height, body }), { position });
export const boardwalkAt = (position: PartVec3, length?: number, width?: number, rotation = 0) =>
  at(boardwalkParts({ length, width }), { position, rotation: [0, rotation, 0] });
export const toriiAt = (position: PartVec3, scale = 1, rotation = 0) =>
  at(toriiGateParts(), { position, rotation: [0, rotation, 0], scale });
export const machiyaAt = (position: PartVec3, rotation: number, options: MachiyaOptions, night: boolean) =>
  at(machiyaParts({ ...options, night }), { position, rotation: [0, rotation, 0] });
export const machiyaStreetAt = (options: MachiyaStreetOptions, night: boolean) => machiyaStreetParts({ ...options, night });
export const shrineAt = (position: PartVec3, scale: number, options: Parameters<typeof shrineHallParts>[0], night: boolean) =>
  at(shrineHallParts({ ...options, night }), { position, scale });
export const pagodaAt = (position: PartVec3, scale: number, body?: string, roof?: string) =>
  at(pagodaParts({ body, roof }), { position, scale });
export const stallAt = (position: PartVec3, rotation: number, awning: string, night: boolean) =>
  at(marketStallParts({ awning, night }), { position, rotation: [0, rotation, 0] });
export const teaHouseAt = (position: PartVec3, rotation: number, scale: number, night: boolean) =>
  at(teaHouseParts({ night }), { position, rotation: [0, rotation, 0], scale });

/** 環形柵欄木樁（羊圈、花園圍籬）：一整圈只留一個 InstancedMesh。 */
export function fenceRing(radius: number, count: number, y: number, color: string = C.woodLight): PartGroup {
  return part(geo.box(0.05, 0.36, 0.05), mat(color, { roughness: 0.94 }), Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return {
      position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as PartVec3,
      rotation: [0, -angle, 0] as PartVec3,
    };
  }));
}

