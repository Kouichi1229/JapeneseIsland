'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { OnsenPool, PirateShip, SteamPuffs } from './props';
import { DistrictSpot } from './DistrictSpot';
import { BambooGrove, VolcanoRocks } from './nature';
import { mergeParts } from '../../../features/world/engine/districtParts';
import {
  at, groundAt, lanternAt, machiyaAt, many, one, pineAt, pondAt, sakuraAt, shrineAt, toriiAt,
} from '../../../features/world/engine/districtKit';

const BAMBOO_STALKS = [-1.15, -0.85, 0.85, 1.15].flatMap((x) =>
  [-1.8, -1.1, -0.4, 0.4, 1.1, 1.8].map((z) => ({ x, z, height: 2.2 + ((z * 3) % 5) * 0.14, lean: x * 0.1 })));

/** 語態・擬聲擬態兩島的街區模型 */
export function renderExpressionDistrict(id: string, night = false): ReactElement | null {
  switch (id) {
    case 'voice-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#d3cbb8'),
        one('box|4.6|0.05|1.7', '#5aa8c0', [0, 0.01, 0], { roughness: 0.18, metalness: 0.2 }),
        one('box|4.4|0.12|0.7', '#a46b45', [0, 0.42, 0], { roughness: 0.92, flatShading: true }, {}, { castShadow: true }),
        many('cylinder|0.05|0.06|0.5|5', '#7d5237', [-2.0, -1.0, 0, 1.0, 2.0].map((x) => [x, 0.66, 0] as const), { roughness: 0.9 }),
        many('box|4.4|0.06|0.06', '#b9815a', [[0, 0.86, -0.32], [0, 0.86, 0.32]], { roughness: 0.9 }),
        sakuraAt([-1.9, 0, 1.7], 0.95),
        pineAt([1.9, 0, 1.7], 0.9),
        lanternAt([1.9, 0, -1.5], 0.85, night),
      )} />;
    case 'voice-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#c9c7b0'),
        one('box|1.1|0.06|4.6', '#cfc7b5', [0, 0.03, 0], { roughness: 0.98, flatShading: true }, {}, { receiveShadow: true }),
        lanternAt([0, 0, 2.0], 0.8, night),
      )}>
        <BambooGrove stalks={BAMBOO_STALKS} />
      </DistrictSpot>;
    case 'voice-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#d3cbb8'),
        pondAt([0.5, 0, 0.8], 1.1, '#5fb4bd'),
        shrineAt([-0.25, 0, -1.4], 0.95, { body: '#f0e8d8', roof: '#3b4a48', width: 1.6, height: 0.85 }, night),
        pineAt([1.9, 0, -1.6], 1.0),
        pineAt([-1.8, 0, 1.4], 0.9),
        sakuraAt([1.85, 0, 1.7], 0.75, C.maple),
        lanternAt([-1.6, 0, -0.2], 0.8, night),
      )} />;
    case 'onoma-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#d8cfbe'),
        machiyaAt([-1.6, 0, -1.5], 0.7, { width: 1.3, height: 1.15, body: '#8a6246', roof: '#3f4a4c', noren: '#3f6fa8' }, night),
        many('box|1.3|0.5|0.06', C.wood, [[-1.5, 0.25, 1.7], [1.5, 0.25, 1.7]], { roughness: 0.94, flatShading: true }),
        lanternAt([1.75, 0, -0.9], 0.8, night),
      )}>
        <OnsenPool position={[0.15, 0, 0.5]} radius={1.0} />
        <SteamPuffs position={[0.15, 0.3, 0.5]} scale={1.3} />
      </DistrictSpot>;
    case 'onoma-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#cfc7b8'),
        pondAt([0, 0, 0], 1.85, C.waterDeep),
        toriiAt([-1.05, 0.06, 0.6], 0.7),
        pineAt([-1.9, 0, -1.6], 0.95),
        pineAt([1.9, 0, -1.6], 0.9),
        lanternAt([1.8, 0, 1.6], 0.8, night),
      )}>
        <PirateShip position={[0.7, 0.06, 0.1]} rotation={0.7} scale={0.9} />
      </DistrictSpot>;
    case 'onoma-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#8a7f6c'),
        many('box|0.09|1.8|0.09', '#9aa6ad', [[-0.6, 0.9, -1.8], [0.6, 0.9, -1.8]], { metalness: 0.4, roughness: 0.5 }),
        one('box|1.3|0.08|0.12', '#9aa6ad', [0, 1.7, -1.8], { metalness: 0.4, roughness: 0.5 }),
        one('box|0.24|0.2|0.24', '#d9534f', [0.35, 1.5, -1.8], { roughness: 0.7 }),
        lanternAt([1.9, 0, 1.4], 0.8, night),
      )}>
        <VolcanoRocks />
      </DistrictSpot>;
    default:
      return null;
  }
}
