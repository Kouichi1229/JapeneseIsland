'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { Windmill } from './props';
import { DistrictSpot } from './DistrictSpot';
import { mergeParts, type PartGroup } from '../../../features/world/engine/districtParts';
import {
  at, boardwalkAt, deerAt, fenceRing, flowerFieldAt, groundAt, lanternAt, machiyaAt, one, pagodaAt, pineAt,
  pondAt, rockGardenAt, sakuraAt, shrineAt, stallAt, teaHouseAt,
} from '../../../features/world/engine/districtKit';

/** 形容詞・理由・對比三島的街區模型 */
export function renderModifierDistrict(id: string, night = false): ReactElement | null {
  switch (id) {
    case 'adj-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#cfd3ae'),
        flowerFieldAt([0, 0, 0]),
        machiyaAt([-1.85, 0, -1.5], 0.55, { width: 1.1, height: 1.0, body: '#e9d8b8', roof: '#6b4b45', noren: '#8a5a8f' }, night),
        sakuraAt([1.9, 0, 0.4], 0.7, '#f7d36b'),
        stallAt([0, 0, 2.1], 0, '#9b72b0', night),
      )}>
        <Windmill position={[1.7, 0, -1.55]} scale={0.9} />
      </DistrictSpot>;
    case 'adj-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#c8c6b4'),
        machiyaAt([-1.35, 0, -1.2], Math.PI / 2, { width: 0.9, height: 0.9, body: '#7a5237', roof: '#4a3a2f', noren: '#d9a04f' }, night),
        machiyaAt([-1.35, 0, 0.1], Math.PI / 2, { width: 0.9, height: 1.0, body: '#8a6246', roof: '#4a3a2f', noren: '#7fa9c9' }, night),
        machiyaAt([1.35, 0, -0.6], -Math.PI / 2, { width: 0.9, height: 0.95, body: '#7a5237', roof: '#4a3a2f', noren: '#c2452f' }, night),
        machiyaAt([1.35, 0, 0.7], -Math.PI / 2, { width: 0.9, height: 1.05, body: '#8a6246', roof: '#4a3a2f', noren: '#f3c74f' }, night),
        boardwalkAt([0, 0, 0], 4.0, 0.9),
        pineAt([-1.9, 0, -1.9], 0.9, C.greenDark),
        pineAt([1.9, 0, -1.9], 0.9, C.greenDark),
      )} />;
    case 'adj-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#c8d3a8'),
        machiyaAt([1.5, 0, -1.2], -0.6, { width: 1.0, height: 0.9, body: '#f4f1e6', roof: '#8a5a4a', noren: '#6b9a5e', lantern: false }, night),
        fenceRing(2.05, 10, 0.18, C.woodLight),
        ...[[1.0, 0.3], [1.6, 1.1], [0.4, 1.5]].map(([x, z]) => at(mergeParts(
          one('dodecahedron|0.18|0', '#f7f4ec', [0, 0.2, 0], { roughness: 0.95, flatShading: true }),
          one('sphere|0.09|8|6', '#3a3634', [0.18, 0.28, 0], { roughness: 0.9 }),
        ), { position: [x, 0, z] })),
      )}>
        <Windmill position={[-0.7, 0, -0.6]} scale={1.1} />
      </DistrictSpot>;
    case 'reason-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#cfc9b4'),
        pondAt([0.45, 0, 0.9], 1.1, '#64b9be'),
        ...[0, 1].flatMap((i) => [
          one(`box|${1.5 - i * 0.36}|0.58|${1.15 - i * 0.28}`, '#d9ae42', [-0.35, i * 0.62 + 0.3, -1.0], { metalness: 0.68, roughness: 0.28, flatShading: true }, {}, { castShadow: true }),
          one('cone|0.5|0.28|4', '#54433c', [-0.35, i * 0.62 + 0.64, -1.0], { roughness: 0.85, flatShading: true }, {
            rotation: [0, Math.PI / 4, 0],
            scale: [(1.02 - i * 0.22) * 1.414, 1, (0.84 - i * 0.2) * 1.414],
          }),
        ]),
        one('cone|0.07|0.34|5', '#f4d16b', [-0.35, 1.6, -1.0], { emissive: '#f0c13e', emissiveIntensity: 0.8, metalness: 0.6 }),
        one('box|0.9|0.4|0.03', '#8a6a3a', [-0.35, 0.66, -0.4], { roughness: 0.5, metalness: 0.4 }),
        pineAt([1.7, 0, -1.6], 1.0),
        pineAt([-1.7, 0, 1.2], 0.9),
        lanternAt([1.65, 0, 1.5], 0.8, night),
      )} />;
    case 'reason-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#d8d0bd'),
        rockGardenAt([0, 0, 0]),
        teaHouseAt([0, 0, 2.0], Math.PI, 0.8, night),
        pineAt([-1.9, 0, 1.4], 0.85),
        pineAt([1.9, 0, 1.5], 0.8),
      )} />;
    case 'reason-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#d5cebc'),
        pagodaAt([0, 0, -0.7], 1.0),
        sakuraAt([-1.75, 0, 0.9], 0.95),
        sakuraAt([1.75, 0, 0.9], 0.9),
        sakuraAt([-1.5, 0, 2.1], 0.7, C.pinkPale),
        sakuraAt([1.5, 0, 2.1], 0.75, C.pinkPale),
      )} />;
    case 'contrast-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#d2c9b4'),
        pagodaAt([0, 0, -0.6], 1.05, '#7a4a3a'),
        deerAt([1.45, 0, 1.5], -0.6, 0.85),
        deerAt([-1.3, 0, 1.9], 0.9, 0.7),
        pineAt([-1.8, 0, -1.4], 1.0, C.maple),
        lanternAt([1.7, 0, -1.2], 0.8, night),
      )} />;
    case 'contrast-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#b9cf9a'),
        deerAt([-0.7, 0, 0.4], 0.5, 0.95),
        deerAt([0.8, 0, -0.3], -0.8, 0.85),
        deerAt([0.1, 0, 1.4], 2.4, 0.7),
        sakuraAt([-1.8, 0, -1.5], 1.0, '#f7c6d3'),
        pineAt([1.8, 0, -1.6], 0.95),
        lanternAt([1.7, 0, 1.4], 0.85, night),
      )} />;
    case 'contrast-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#d2c9b4'),
        one('box|2.4|0.18|1.4', C.stone, [0, 0.09, 0.4], { roughness: 0.98, flatShading: true }, {}, { receiveShadow: true }),
        shrineAt([0, 0.18, 0.3], 1.1, { body: '#a9784c', roof: '#3a3b3c', width: 2.1, height: 1.2, depth: 1.0 }, night),
        one('cylinder|0.1|0.12|1.1|6', '#8a5a3a', [-1.0, 0.7, 0.95], { roughness: 0.94, flatShading: true }),
        one('cylinder|0.1|0.12|1.1|6', '#8a5a3a', [1.0, 0.7, 0.95], { roughness: 0.94, flatShading: true }),
        lanternAt([-1.75, 0, 1.8], 1.0, night),
        lanternAt([1.75, 0, 1.8], 1.0, night),
        pineAt([1.9, 0, -1.4], 0.9),
      )} />;
    default:
      return null;
  }
}
