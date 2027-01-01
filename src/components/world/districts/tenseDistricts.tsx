'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { ChimeCorridor, DamWall, FujiTVBuilding, LibertyStatue, RainbowBridge, SnowWalls, SuspensionBridge } from './props';
import { DistrictSpot } from './DistrictSpot';
import { GasshoHouse } from './structures';
import { mergeParts } from '../../../features/world/engine/districtParts';
import {
  at, boardwalkAt, groundAt, lanternAt, machiyaAt, machiyaStreetAt, many, one, pineAt, pondAt,
  sakuraAt, shrineAt, stallAt, toriiAt, hillDeckAt,
} from '../../../features/world/engine/districtKit';

const RIM_ROCK_ANGLES = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);
const RIM_ROCK_GROUPS: Array<[number, number]> = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1]];

/** 時間・條件・推量・程度四島的街區模型 */
export function renderTenseDistrict(id: string, night = false): ReactElement | null {
  switch (id) {
    case 'time-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.4, '#d6cdbb'),
        one('box|0.9|0.2|0.9', C.stone, [0, 0.1, -0.3], { roughness: 0.96, flatShading: true }, {}, { receiveShadow: true }),
        one('box|0.7|1.3|0.7', '#443632', [0, 0.85, -0.3], { roughness: 0.98, flatShading: true }, {}, { castShadow: true }),
        one('cone|0.5|0.5|4', '#34343a', [0, 1.5, -0.3], { roughness: 0.86, flatShading: true }, { rotation: [0, Math.PI / 4, 0], scale: [0.62, 1, 0.62] }),
        one('cone|0.06|0.4|5', '#51443b', [0, 1.85, -0.3]),
        one('cylinder|0.22|0.22|0.08|16', '#bc9b5f', [0, 0.95, 0.06], { metalness: 0.5, roughness: 0.48 }, { rotation: [Math.PI / 2, 0, 0] }),
        one('box|0.015|0.13|0.01', '#3a2f2a', [0, 0.95, 0.11]),
        one('box|0.015|0.09|0.01', '#3a2f2a', [0, 0.95, 0.11], {}, { rotation: [0, 0, Math.PI / 2] }),
        machiyaAt([-1.65, 0, 1.1], Math.PI / 2, { width: 0.9, height: 1.0, body: '#e9e1d2', roof: '#24292e', noren: '#35507a', kura: true }, night),
        machiyaAt([1.65, 0, 1.1], -Math.PI / 2, { width: 0.9, height: 0.95, body: '#e9e1d2', roof: '#24292e', noren: '#7a4a6b', kura: true }, night),
        stallAt([0, 0, 1.9], 0, '#c2452f', night),
      )} />;
    case 'time-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.7, '#d6cdbb'),
        machiyaStreetAt({ houses: 4, body: '#e9e1d2', roof: '#24292e', noren: '#35507a', kura: true, glow: true }, night),
        one('box|0.45|1.2|0.45', '#443632', [0, 1.2, -2.5], { roughness: 0.98, flatShading: true }),
        one('cone|0.5|0.4|4', '#34343a', [0, 1.9, -2.5], { roughness: 0.86, flatShading: true }, { rotation: [0, Math.PI / 4, 0], scale: [0.4, 1, 0.4] }),
        ...[-1, 1].map((side) => at(mergeParts(
          one('cylinder|0.19|0.16|0.44|10', '#d9c19a', [0, 0.22, 0], { roughness: 0.92, flatShading: true }),
          one('torus|0.19|0.02|4|10', '#8a6a42', [0, 0.22, 0]),
        ), { position: [side * 1.7, 0, 2.15] })),
        lanternAt([0, 0, 2.4], 0.75, night),
      )} />;
    case 'time-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#d8cfc0'),
        toriiAt([0, 0, 2.1], 0.75),
        shrineAt([0, 0, -1.0], 0.85, { body: '#f6ecd6', roof: C.vermilionDark }, night),
        lanternAt([-1.75, 0, -1.7], 0.85, night),
        lanternAt([1.75, 0, -1.7], 0.85, night),
      )}>
        <ChimeCorridor position={[0, 0, 0.6]} />
      </DistrictSpot>;
    case 'condition-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.7, '#dfe6e8'),
        pineAt([-1.85, 0, -1.6], 0.9, '#4a6b52'),
        pineAt([1.9, 0, 1.3], 0.85, '#4a6b52'),
        lanternAt([1.8, 0, -1.7], 0.8, night),
      )}>
        <GasshoRow />
      </DistrictSpot>;
    case 'condition-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.4, '#dfe6e8'),
        hillDeckAt([0, 0, 0], 1.4, '#dbe9eb'),
        one('cylinder|0.02|0.02|1.2|4', '#5a4a3a', [0.9, 1.55, 0.9]),
        one('box|0.3|0.18|0.02', C.vermilion, [1.05, 2.1, 0.9]),
        pineAt([-1.7, 0, 1.1], 0.9, '#4a6b52'),
        pineAt([1.7, 0, -0.9], 0.8, '#4a6b52'),
      )} />;
    case 'condition-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#dbe3e6'),
        one('box|4.2|0.05|1.3', '#6fb8c4', [0, 0.02, 0], { roughness: 0.18, metalness: 0.2 }),
        pineAt([-1.85, 0, 1.5], 0.95, '#4a6b52'),
        pineAt([1.85, 0, 1.5], 0.9, '#4a6b52'),
        lanternAt([-1.7, 0, -1.5], 0.8, night),
      )}>
        <SuspensionBridge span={3.6} />
      </DistrictSpot>;
    case 'conjecture-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#cfd3d6'),
        one('circle|1.1|14', '#dfe2e4', [0, 0.03, 1.7], { roughness: 0.9, flatShading: true }, { rotation: [-Math.PI / 2, 0, 0] }, { receiveShadow: true }),
        many('cylinder|0.03|0.04|0.7|5', '#8d99a0', [[-1.4, 0.35, 1.5], [1.4, 0.35, 1.5]], { metalness: 0.5, roughness: 0.4 }),
        pineAt([-1.9, 0, -1.6], 0.85),
        pineAt([1.9, 0, -1.6], 0.85),
      )}>
        <FujiTVBuilding position={[0, 0, -0.6]} />
      </DistrictSpot>;
    case 'conjecture-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#d5cdbb'),
        boardwalkAt([1.1, 0, 0.2], 3.4, 0.9, Math.PI / 2),
        one('box|4.4|0.05|0.8', '#5ba9c4', [0, 0.01, 2.1], { roughness: 0.16, metalness: 0.2 }),
        many('box|0.05|0.6|0.05', '#eef2f4', [-1.6, -0.8, 0, 0.8, 1.6].map((x) => [x, 0.3, 1.7] as const), { roughness: 0.7 }),
        one('box|4.0|0.05|0.05', '#eef2f4', [0, 0.62, 1.7], { roughness: 0.7 }),
        pineAt([1.9, 0, -1.7], 0.9),
      )}>
        <LibertyStatue position={[-0.75, 0, -0.4]} rotation={0.2} />
      </DistrictSpot>;
    case 'conjecture-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#d3d6d8'),
        one('box|4.6|0.05|1.5', '#4f9fbe', [0, 0.01, 0], { roughness: 0.16, metalness: 0.2 }),
        many('box|0.6|0.8|0.6', '#9aa6ad', [[-1.7, 0.4, -1.7], [1.7, 0.4, -1.7]], { roughness: 0.8, flatShading: true }),
        pineAt([0, 0, -1.9], 0.85),
      )}>
        <RainbowBridge span={4.2} />
      </DistrictSpot>;
    case 'extent-spot-1':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.6, '#e8eef1'),
        one('box|1.5|0.2|0.03', '#3f6fa8', [0, 0.55, -2.2], { roughness: 0.85 }),
        one('box|1.5|0.9|0.2', C.snow, [0, 1.2, -2.2], { roughness: 0.98, flatShading: true }),
        lanternAt([1.9, 0, 1.6], 0.8, night),
      )}>
        <SnowWalls />
      </DistrictSpot>;
    case 'extent-spot-2':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.7, '#d3d5d2'),
        one('box|1.6|0.06|0.5', '#8d8b82', [0, 1.2, 1.9], { roughness: 0.9 }),
        pineAt([-1.95, 0, 0.9], 0.9),
        pineAt([1.95, 0, 0.9], 0.9),
      )}>
        <DamWall />
      </DistrictSpot>;
    case 'extent-spot-3':
      return <DistrictSpot parts={mergeParts(
        groundAt(2.5, '#e2e9ec'),
        pondAt([0, 0, 0], 1.25, '#4cc9d8'),
        ...RIM_ROCK_GROUPS.map(([size, parity]) => many(
          `dodecahedron|${0.13 + size * 0.03}|0`,
          parity > 0 ? '#7d786f' : '#9a958b',
          RIM_ROCK_ANGLES.filter((angle, i) => i % 3 === size && i % 2 === (parity > 0 ? 1 : 0))
            .map((angle) => [Math.cos(angle) * 1.35, 0.08, Math.sin(angle) * 1.35] as const),
          { roughness: 0.98, flatShading: true },
        )),
        one('cone|0.7|1.6|6', '#e8f3f7', [-1.6, 0.6, -1.5], { roughness: 0.96, flatShading: true }),
        one('cone|0.6|1.3|6', '#dce9ee', [1.6, 0.5, -1.4], { roughness: 0.96, flatShading: true }),
        lanternAt([1.8, 0, 1.6], 0.8, night),
      )} />;
    default:
      return null;
  }
}

/** 白川鄉合掌屋：屋身仍是獨立 mesh（大量椽木與窗格），位置與原本完全一致。 */
function GasshoRow() {
  return <>
    <GasshoHouse position={[-1.15, 0, 0.4]} rotation={0.4} />
    <GasshoHouse position={[1.05, 0, -0.5]} rotation={-0.5} scale={0.9} />
    <GasshoHouse position={[0.15, 0, 1.5]} rotation={0.2} scale={0.75} />
  </>;
}
