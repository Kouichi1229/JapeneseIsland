'use client';

import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import {
  OKINAWA_RAIL_BEAM_THICKNESS,
  OKINAWA_RAIL_BEAM_WIDTH,
} from '../../../../features/okinawa/engine/okinawaYuiRailLayout';
import {
  OKINAWA_RAIL_LENGTH,
  OKINAWA_RAIL_PATH,
  railBeamHeightAt,
} from '../../../../features/okinawa/engine/okinawaYuiRailPath';
import {
  isPointInOkinawaSceneMap,
  type OkinawaSceneMapId,
} from '../../../../features/okinawa/engine/okinawaSceneMaps';

interface BeamSegment {
  key: string;
  x: number;
  y: number;
  z: number;
  length: number;
  heading: number;
}

interface Pillar {
  key: string;
  x: number;
  y: number;
  z: number;
  height: number;
}

const SEGMENT_STEP = 3;
const PILLAR_SPACING = 4.6;

/** 把等弧長取樣點切成短樑段：每一段是一根水泥樑＋兩條鋼軌。 */
function buildSegments(): BeamSegment[] {
  const segments: BeamSegment[] = [];
  for (let index = 0; index + SEGMENT_STEP < OKINAWA_RAIL_PATH.length; index += SEGMENT_STEP) {
    const from = OKINAWA_RAIL_PATH[index];
    const to = OKINAWA_RAIL_PATH[index + SEGMENT_STEP];
    const fromY = railBeamHeightAt(from.s / OKINAWA_RAIL_LENGTH);
    const toY = railBeamHeightAt(to.s / OKINAWA_RAIL_LENGTH);
    const length = Math.hypot(to.x - from.x, to.z - from.z, toY - fromY);
    segments.push({
      key: `beam-${index}`,
      x: (from.x + to.x) / 2,
      y: (fromY + toY) / 2,
      z: (from.z + to.z) / 2,
      length: length + 0.14,
      heading: Math.atan2(to.x - from.x, to.z - from.z),
    });
  }
  return segments;
}

/** 沿線橋墩：每隔約 4.6m 一根，從地面一路撐到軌道樑下緣。 */
function buildPillars(): Pillar[] {
  const pillars: Pillar[] = [];
  let nextAt = PILLAR_SPACING * 0.6;
  for (const sample of OKINAWA_RAIL_PATH) {
    if (sample.s < nextAt) continue;
    nextAt += PILLAR_SPACING;
    const beamY = railBeamHeightAt(sample.s / OKINAWA_RAIL_LENGTH);
    const height = beamY - OKINAWA_RAIL_BEAM_THICKNESS / 2;
    if (height < 0.35) continue;
    pillars.push({ key: `pillar-${sample.s.toFixed(2)}`, x: sample.x, y: height, z: sample.z, height });
  }
  return pillars;
}

const SEGMENTS = buildSegments();
const PILLARS = buildPillars();

/** ゆいレール 高架導軌：只鋪當前地圖這一段，其他站之間的高架不在畫面上。 */
export function OkinawaRailGuideway({ mapId, full = false }: { mapId: OkinawaSceneMapId; full?: boolean }) {
  const segments = full ? SEGMENTS : SEGMENTS.filter((segment) => isPointInOkinawaSceneMap(mapId, segment.x, segment.z));
  const pillars = full ? PILLARS : PILLARS.filter((pillar) => isPointInOkinawaSceneMap(mapId, pillar.x, pillar.z));
  return <group>
    {segments.map((segment) => <group key={segment.key} position={[segment.x, segment.y, segment.z]} rotation={[0, segment.heading, 0]}>
      <mesh material={M.stoneLight} castShadow receiveShadow>
        <boxGeometry args={[OKINAWA_RAIL_BEAM_WIDTH, OKINAWA_RAIL_BEAM_THICKNESS, segment.length]} />
      </mesh>
      <mesh position={[0, -OKINAWA_RAIL_BEAM_THICKNESS / 2 - 0.05, 0]} material={M.red}>
        <boxGeometry args={[OKINAWA_RAIL_BEAM_WIDTH * 0.82, 0.1, segment.length]} />
      </mesh>
      {[-0.2, 0.2].map((offset) => <mesh key={`rail-${offset}`} position={[offset, OKINAWA_RAIL_BEAM_THICKNESS / 2 + 0.05, 0]} material={M.metal}>
        <boxGeometry args={[0.1, 0.1, segment.length]} />
      </mesh>)}
    </group>)}

    {pillars.map((pillar) => <group key={pillar.key} position={[pillar.x, 0, pillar.z]}>
      <mesh position={[0, pillar.height / 2, 0]} material={M.stone} castShadow>
        <boxGeometry args={[0.42, pillar.height, 0.42]} />
      </mesh>
      <mesh position={[0, 0.1, 0]} material={M.stoneDark} receiveShadow>
        <boxGeometry args={[0.78, 0.2, 0.78]} />
      </mesh>
      <mesh position={[0, pillar.height - 0.12, 0]} material={M.red}>
        <boxGeometry args={[0.5, 0.14, 0.5]} />
      </mesh>
    </group>)}
  </group>;
}
