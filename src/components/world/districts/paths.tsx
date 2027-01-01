'use client';

import { useNightMode } from '../nightLighting';
import { DistrictInstancedBatch } from './DistrictInstancedBatch';
import { transformParts } from '../../../features/world/engine/districtParts';
import { islandPathworkParts, windingStreetParts } from '../../../features/world/engine/districtPathParts';

export function WindingStreet({ to, seed = 0 }: { to: [number, number]; seed?: number }) {
  return <DistrictInstancedBatch groups={windingStreetParts({ to, seed })} />;
}

export function IslandPathwork({ radius, spots, naturalSpotIds }: { radius: number; spots: { id?: string; offset: [number, number] }[]; naturalSpotIds?: Set<string> }) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={islandPathworkParts({ radius, spots, naturalSpotIds, night })} />;
}

/** 相容用：把單一街區片段搬到指定座標（供外部場景沿用舊介面）。 */
export function PlacedStreet({ to, seed = 0, position }: { to: [number, number]; seed?: number; position: [number, number, number] }) {
  return <DistrictInstancedBatch groups={transformParts(windingStreetParts({ to, seed }), { position })} />;
}
