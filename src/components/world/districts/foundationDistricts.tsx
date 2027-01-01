'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { WoodenBoat, RiceScoopMonument } from './props';
import { DistrictSpot } from './DistrictSpot';
import { mat, mergeParts, singlePart, transformParts, type PartGroup, type PartPose, type PartVec3 } from '../../../features/world/engine/districtParts';
import {
  boardwalkParts, castleKeepParts, districtGroundParts, foxStatueParts, machiyaParts, machiyaStreetParts,
  marketStallParts, shrineHallParts, teaHouseParts, toriiCorridorParts, toriiGateParts,
} from '../../../features/world/engine/districtStructureParts';
import { hillDeckParts, pineTreeParts, pondParts, sakuraTreeParts, stoneLanternParts } from '../../../features/world/engine/districtNatureParts';

const at = (parts: PartGroup[], pose: PartPose) => transformParts(parts, pose);
const one = (geometry: string, color: string, position: PartVec3, options: Parameters<typeof mat>[1] = {}, extra: Omit<PartPose, 'position'> = {}, shadows: { castShadow?: boolean; receiveShadow?: boolean } = {}) =>
  singlePart(geometry, mat(color, options), position, extra, shadows);

/** 假名・助詞・動詞三島的街區模型 */
export function renderFoundationDistrict(id: string, night = false): ReactElement | null {
  const lantern = (position: PartVec3, scale = 1) => at(stoneLanternParts({ night }), { position, scale });
  const machiya = (options: Parameters<typeof machiyaParts>[0], pose: PartPose) => at(machiyaParts({ ...options, night }), pose);
  switch (id) {
    case 'kana-spot-1':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.5, tone: '#d8cec0' }),
        toriiCorridorParts({ count: 9, spacing: 0.55, startZ: -2.2 }),
        at(shrineHallParts({ body: '#f7ecd7', roof: C.vermilionDark, night }), { position: [0, 0, -2.95], scale: 0.8 }),
        at(foxStatueParts(), { position: [-0.95, 0, 1.75], rotation: [0, 0.35, 0] }),
        at(foxStatueParts(), { position: [0.95, 0, 1.75], rotation: [0, -0.35, 0] }),
        lantern([-1.45, 0, -0.55], 0.9),
        lantern([1.45, 0, -0.55], 0.9),
      )} />;
    case 'kana-spot-2':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.5, tone: '#d3cbb8' }),
        one('box|1.8|0.05|4.5', C.water, [0, 0.02, 0], { roughness: 0.16, metalness: 0.2 }),
        one('box|0.22|0.16|4.5', C.stoneMid, [-1.0, 0.07, 0], { roughness: 0.98, flatShading: true }, {}, { receiveShadow: true }),
        one('box|0.22|0.16|4.5', C.stoneMid, [1.0, 0.07, 0], { roughness: 0.98, flatShading: true }, {}, { receiveShadow: true }),
        one('box|2.1|0.09|0.5', C.wood, [0, 0.55, -1.5], { roughness: 0.92, flatShading: true }),
        one('box|2.1|0.05|0.04', C.woodDark, [0, 0.75, -1.26]),
        one('box|2.1|0.05|0.04', C.woodDark, [0, 0.75, -1.74]),
        machiya({ width: 0.85, height: 1.0, noren: '#3f6fa8' }, { position: [-1.75, 0, 1.5], rotation: [0, Math.PI / 2, 0] }),
        machiya({ width: 0.85, height: 0.9, noren: '#7a4a6b' }, { position: [-1.75, 0, 0.4], rotation: [0, Math.PI / 2, 0] }),
        at(sakuraTreeParts({ color: '#9bc48a' }), { position: [1.7, 0, -1.6], scale: 0.9 }),
        at(pineTreeParts(), { position: [1.75, 0, 1.7], scale: 0.95 }),
      )}>
        <WoodenBoat position={[0.1, 0.04, 0.6]} rotation={0.18} />
      </DistrictSpot>;
    case 'kana-spot-3':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.6, tone: '#d9d0c0' }),
        machiyaStreetParts({ houses: 4, body: '#efe8d8', roof: C.black, noren: '#3f5f8a', kura: true, night }),
        ...[-1, 1].map((side) => at(mergeParts(
          one('cylinder|0.19|0.16|0.44|10', '#d9c19a', [0, 0.22, 0], { roughness: 0.92, flatShading: true }),
          one('torus|0.19|0.02|4|10', '#8a6a42', [0, 0.22, 0]),
          one('cylinder|0.12|0.12|0.03|8', '#e7d3b0', [0, 0.42, 0]),
        ), { position: [side * 1.55, 0, 1.85] })),
        one('cylinder|0.03|0.03|1.2|4', C.woodDark, [0, 1.35, -2.1]),
        one('sphere|0.19|8|7', '#4f6b3c', [0, 1.9, -2.1], { roughness: 0.95, flatShading: true }),
        lantern([0, 0, 2.3], 0.8),
      )} />;
    case 'particle-spot-1':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.5, tone: '#cfc7b8' }),
        at(pondParts({ radius: 2.0, color: C.waterDeep }), { position: [0, 0, 0.2] }),
        at(toriiGateParts(), { position: [0, 0.06, 0.7], scale: 1.7 }),
        at(boardwalkParts({ length: 1.6, width: 0.8 }), { position: [0, 0, 1.5] }),
        at(shrineHallParts({ body: '#f6ecd6', roof: C.vermilionDark, width: 1.5, night }), { position: [0, 0, -1.85], scale: 0.9 }),
        lantern([-1.6, 0, -0.9], 0.85),
        lantern([1.6, 0, -0.9], 0.85),
      )} />;
    case 'particle-spot-2':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.4, tone: '#c9cfb8' }),
        hillDeckParts({ height: 1.3, body: '#4f6b4a' }),
        at(toriiGateParts(), { position: [0, 1.36, 0.5], scale: 0.4 }),
        at(pineTreeParts(), { position: [-1.6, 0, 0.9], scale: 1.1 }),
        at(pineTreeParts(), { position: [1.5, 0, 0.4], scale: 0.95 }),
        at(pineTreeParts(), { position: [0.6, 0, 1.7], scale: 0.8 }),
        lantern([-1.4, 0, -1.4], 0.8),
      )} />;
    case 'particle-spot-3':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.6, tone: '#d8cec0' }),
        machiyaStreetParts({ houses: 3, body: '#efe6d2', roof: C.black, noren: '#2f4a6b', night }),
        at(marketStallParts({ awning: '#c2452f', night }), { position: [-1.75, 0, -1.9], rotation: [0, Math.PI / 2, 0] }),
        at(marketStallParts({ awning: '#3f6fa8', night }), { position: [1.75, 0, -1.9], rotation: [0, -Math.PI / 2, 0] }),
      )}>
        <RiceScoopMonument position={[0, 0, 2.1]} scale={0.9} />
      </DistrictSpot>;
    case 'verb-spot-1':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.6, tone: '#d5ccb9' }),
        at(castleKeepParts(), { position: [0, 0, -0.7], scale: 0.95 }),
        one('box|1.1|0.7|0.3', '#e8e2d5', [-1.35, 0.35, 1.5], { roughness: 0.94, flatShading: true }, { rotation: [0, -0.12, 0] }),
        one('box|1.1|0.7|0.3', '#e8e2d5', [1.35, 0.35, 1.5], { roughness: 0.94, flatShading: true }, { rotation: [0, 0.12, 0] }),
        one('box|1.6|0.14|0.36', C.roof, [0, 0.5, 1.5], { roughness: 0.9, flatShading: true }),
        one('box|0.8|0.5|0.14', '#4a3a2f', [0, 0.28, 1.5]),
        at(pineTreeParts(), { position: [-1.9, 0, -1.6], scale: 1.1 }),
        at(pineTreeParts(), { position: [1.9, 0, -1.4], scale: 1.0 }),
        at(pineTreeParts(), { position: [-1.6, 0, 2.1], scale: 0.8 }),
      )} />;
    case 'verb-spot-2':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.5, tone: '#cfc7b0' }),
        at(pondParts({ radius: 1.2, color: '#67b8be' }), { position: [0.1, 0, 0.3] }),
        one('box|1.6|0.08|0.42', C.wood, [-0.9, 0.5, 0.2], { roughness: 0.92, flatShading: true }, { rotation: [0, 0.5, 0] }),
        one('box|1.6|0.04|0.04', C.woodDark, [-0.9, 0.68, 0.0], {}, { rotation: [0, 0.5, 0] }),
        one('box|1.6|0.04|0.04', C.woodDark, [-0.9, 0.68, 0.4], {}, { rotation: [0, 0.5, 0] }),
        at(teaHouseParts({ night }), { position: [-1.25, 0, -1.5], rotation: [0, 0.6, 0], scale: 0.85 }),
        at(pineTreeParts(), { position: [1.55, 0, -1.4], scale: 1.0 }),
        lantern([1.6, 0, 1.2], 0.8),
        at(sakuraTreeParts({ color: C.pinkPale }), { position: [1.7, 0, 0.1], scale: 0.7 }),
      )} />;
    case 'verb-spot-3':
      return <DistrictSpot parts={mergeParts(
        districtGroundParts({ radius: 2.5, tone: '#cdc5b2' }),
        ...[0, 1, 2].map((i) => one(`box|${1.5 - i * 0.1}|0.09|0.3`, C.stone, [0, 0.05 + i * 0.08, 2.2 - i * 0.28], { roughness: 0.98, flatShading: true }, {}, { receiveShadow: true })),
        at(shrineHallParts({ body: '#f2e6cf', roof: '#4a3f36', width: 1.5, height: 0.9, night }), { position: [0, 0.18, -0.9], scale: 1.0 }),
        at(toriiGateParts(), { position: [0, 0, 1.9], scale: 0.8 }),
        at(pineTreeParts(), { position: [-1.7, 0, -1.7], scale: 1.0 }),
        at(pineTreeParts(), { position: [1.7, 0, -1.6], scale: 0.9 }),
      )} />;
    default:
      return null;
  }
}
