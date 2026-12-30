'use client';

import { useEffect, useMemo } from 'react';
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import type { OkinawaSceneMapId } from '../../../../features/okinawa/engine/okinawaSceneMaps';
import {
  buildYuiRailGuidewayGeometries,
  yuiRailCurveRuns,
  yuiRailPillars,
  type YuiRailGuidewayGeometries,
} from './yuiRailTrackCurve';

/**
 * ゆいレール 高架導軌：混凝土樑、樑底朱紅飾帶與樑頂雙走行軌都沿同一條
 * `CatmullRomCurve3` 連續擠出，爬坡與轉彎處沒有階梯斷層。
 * 只鋪當前地圖這一段；乘車演出時 `full` 會鋪滿全線。
 */
export function OkinawaRailGuideway({ mapId, full = false }: { mapId: OkinawaSceneMapId; full?: boolean }) {
  const runs = useMemo(() => yuiRailCurveRuns(full ? null : mapId)
    .map((run) => ({ key: run.key, geometries: buildYuiRailGuidewayGeometries(run.curve) })), [mapId, full]);
  const pillars = useMemo(() => yuiRailPillars(full ? null : mapId), [mapId, full]);

  useEffect(() => () => {
    for (const run of runs) disposeGuideway(run.geometries);
  }, [runs]);

  return <group>
    {runs.map((run) => <group key={run.key}>
      <mesh geometry={run.geometries.beam} material={M.railBeam} castShadow receiveShadow />
      <mesh geometry={run.geometries.accent} material={M.railAccent} castShadow />
      {run.geometries.tracks.map((geometry, index) => <mesh key={`running-track-${index}`} geometry={geometry} material={M.railTrack} />)}
    </group>)}

    {pillars.map((pillar) => <group key={pillar.key} position={[pillar.x, 0, pillar.z]}>
      <mesh position={[0, pillar.height / 2, 0]} material={M.stone} castShadow>
        <boxGeometry args={[0.42, pillar.height, 0.42]} />
      </mesh>
      <mesh position={[0, 0.1, 0]} material={M.stoneDark} receiveShadow>
        <boxGeometry args={[0.78, 0.2, 0.78]} />
      </mesh>
      <mesh position={[0, pillar.top - 0.12, 0]} material={M.red}>
        <boxGeometry args={[0.5, 0.14, 0.5]} />
      </mesh>
    </group>)}
  </group>;
}

function disposeGuideway(geometries: YuiRailGuidewayGeometries): void {
  geometries.beam.dispose();
  geometries.accent.dispose();
  for (const track of geometries.tracks) track.dispose();
}
