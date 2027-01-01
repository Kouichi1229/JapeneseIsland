'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { Waterfall } from './nature';
import { DistrictSpot } from './DistrictSpot';
import { mergeParts } from '../../../features/world/engine/districtParts';
import {
  at, groundAt, kotojiAt, lanternAt, many, one, pineAt, pondAt, sakuraAt, shrineAt, toriiAt, yukitsuriAt,
} from '../../../features/world/engine/districtKit';

/** 兼六園內的手水亭（てみずや）：一片基壇＋四柱＋寶形屋頂，全部併入 InstancedMesh。 */
function temizuyaParts() {
  return at(mergeParts(
    one('box|1.05|0.12|0.92', C.woodLight, [0, 0.06, 0], { roughness: 0.92, flatShading: true }, {}, { castShadow: true }),
    many('cylinder|0.045|0.055|0.6|5', C.wood, [-0.42, 0.42].flatMap((x) =>
      [-0.34, 0.34].map((z) => [x, 0.37, z] as const)), { roughness: 0.94, flatShading: true }),
    one('box|1.28|0.08|1.08', C.roof, [0, 0.69, 0], { roughness: 0.86, flatShading: true }, {}, { castShadow: true }),
    one('cone|0.94|0.34|4', C.roof, [0, 0.75, 0], { roughness: 0.82, flatShading: true }, { rotation: [0, Math.PI / 4, 0] }),
    one('sphere|0.07|6|5', C.gold, [0, 0.95, 0], { metalness: 0.5, roughness: 0.45 }),
  ), { position: [0, 0, -0.45] });
}

function temizuyaBridgeParts() {
  return mergeParts(
    [0, 1, 2, 3, 4].flatMap((index) => one('box|0.62|0.06|0.22', index % 2 ? C.wood : C.woodLight, [0, 0.04, 0.08 + index * 0.24], { roughness: 0.94, flatShading: true })),
    many('box|0.045|0.05|1.1', C.woodDark, [[-0.36, 0.15, 0.56], [0.36, 0.15, 0.56]], { roughness: 0.92 }),
    many('box|0.045|0.22|0.045', C.woodDark, [-0.36, 0.36].flatMap((x) =>
      [0.08, 0.56, 1.04].map((z) => [x, 0.1, z] as const)), { roughness: 0.92 }),
  );
}

/** 敬語・挑戰兩島的街區模型 */
export function renderMasteryDistrict(id: string, night = false): ReactElement | null {
  switch (id) {
    case 'keigo-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#e8eef1'),
        pondAt([0, 0, 0.7], 1.15, '#6fb7c4'),
        kotojiAt([1.15, 0, 0.7], -0.5, 1.35, night),
        pineAt([-1.7, 0, -1.3], 0.9),
        lanternAt([-1.6, 0, 1.1], 0.8, night),
        sakuraAt([1.7, 0, -1.4], 0.7, C.pinkPale),
      )} />;
    case 'keigo-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#e8eef1'),
        yukitsuriAt([0, 0, -0.35], 1.15, night),
        lanternAt([1.7, 0, 1.3], 0.85, night),
        lanternAt([-1.7, 0, 1.3], 0.85, night),
        one('circle|0.5|6', C.stoneMid, [0, 0.03, 1.4], { roughness: 0.98, flatShading: true }, { rotation: [-Math.PI / 2, 0, 0] }, { receiveShadow: true }),
      )} />;
    case 'keigo-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#e8eef1'),
        pondAt([0, 0, 0.35], 1.55, '#6fb7c4'),
        temizuyaParts(),
        temizuyaBridgeParts(),
        pineAt([-1.8, 0, -1.5], 0.8),
        lanternAt([1.7, 0, 1.2], 0.8, night),
      )} />;
    case 'challenge-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.7, '#e8eef1'),
        one('cone|1.5|1.2|9', '#4a6a94', [0, 0.6, -0.4], { roughness: 0.95, flatShading: true }, {}, { castShadow: true }),
        one('cone|0.85|0.9|9', C.snow, [0, 1.15, -0.4], { roughness: 0.98, flatShading: true }),
        shrineAt([0, 1.4, -0.4], 0.55, { body: '#f4e6c8', roof: C.vermilionDark, width: 1.0, height: 0.7 }, night),
        toriiAt([0, 1.42, 0.45], 0.35),
        one('sphere|0.14|10|8', '#ffe08a', [0, 2.15, -0.45], { emissive: '#ffc247', emissiveIntensity: 1.6 }),
        one('torus|0.26|0.02|4|20', '#ffd873', [0, 2.15, -0.45], { emissive: '#ffbe3d', emissiveIntensity: 1.2, metalness: 0.4 }, { rotation: [Math.PI / 2, 0, 0] }),
        lanternAt([1.9, 0, 1.5], 0.85, night),
        lanternAt([-1.9, 0, 1.5], 0.85, night),
      )} />;
    case 'challenge-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#d5cdbb'),
        shrineAt([0, 0, -1.1], 1.05, { body: '#f3e7cf', roof: '#5c6b52', width: 1.5, height: 0.9 }, night),
        toriiAt([0, 0, 1.9], 0.9),
        pondAt([1.3, 0, 0.9], 0.6, '#5fc7d8'),
        sakuraAt([-1.75, 0, 0.8], 0.95),
        sakuraAt([1.8, 0, -1.7], 0.8, C.pinkPale),
        lanternAt([-1.5, 0, -1.8], 0.85, night),
      )} />;
    case 'challenge-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#cfd3cf'),
        pineAt([-1.8, 0, 1.4], 1.0),
        pineAt([1.8, 0, 1.3], 0.95),
        lanternAt([1.75, 0, -0.9], 0.8, night),
      )}>
        <Waterfall />
      </DistrictSpot>;
    default:
      return null;
  }
}
