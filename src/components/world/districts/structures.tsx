'use client';

import { useNightMode } from '../nightLighting';
import { ShirakawaHouse } from '../ShirakawaVillage';
import { C, type Vec3 } from './palette';
import { DistrictInstancedBatch } from './DistrictInstancedBatch';
import { transformParts } from '../../../features/world/engine/districtParts';
import {
  boardwalkParts,
  castleKeepParts,
  districtGroundParts,
  foxStatueParts,
  gableRoofParts,
  machiyaParts,
  machiyaStreetParts,
  marketStallParts,
  pagodaParts,
  shrineHallParts,
  teaHouseParts,
  toriiCorridorParts,
  toriiGateParts,
  type MachiyaOptions,
  type MachiyaStreetOptions,
} from '../../../features/world/engine/districtStructureParts';

export function GableRoof({ position, width, depth, height, color, rotation = 0 }: { position: Vec3; width: number; depth: number; height: number; color: string; rotation?: number }) {
  return <DistrictInstancedBatch groups={transformParts(gableRoofParts({ width, depth, height, color }), { position, rotation: [0, rotation, 0] })} />;
}

export function Machiya({ position, rotation = 0, ...options }: MachiyaOptions & { position: Vec3; rotation?: number }) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={transformParts(machiyaParts({ ...options, night }), { position, rotation: [0, rotation, 0] })} />;
}

export function MachiyaStreet({ houses = 4, spacing = 1.05, alley = 1.0, ...options }: MachiyaStreetOptions = {}) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={machiyaStreetParts({ houses, spacing, alley, ...options, night })} />;
}

export function ToriiGate({ position, rotation = 0, scale = 1, color = C.vermilion, top = C.vermilionDark }: { position: Vec3; rotation?: number; scale?: number; color?: string; top?: string }) {
  return <DistrictInstancedBatch groups={transformParts(toriiGateParts({ color, top }), { position, rotation: [0, rotation, 0], scale })} />;
}

export function ToriiCorridor({ count = 8, spacing = 0.55, startZ = -2.0, scale = 1 }: { count?: number; spacing?: number; startZ?: number; scale?: number }) {
  return <DistrictInstancedBatch groups={toriiCorridorParts({ count, spacing, startZ, scale })} />;
}

export function ShrineHall({ position, rotation = 0, scale = 1, body = C.plaster, roof = C.vermilionDark, width = 1.1, height = 0.8, depth = 0.9 }: {
  position: Vec3; rotation?: number; scale?: number; body?: string; roof?: string; width?: number; height?: number; depth?: number;
}) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={transformParts(shrineHallParts({ body, roof, width, height, depth, night }), { position, rotation: [0, rotation, 0], scale })} />;
}

export function Pagoda({ position = [0, 0, 0], tiers = 5, scale = 1, body = '#8c493b', roof = '#3b3433' }: { position?: Vec3; tiers?: number; scale?: number; body?: string; roof?: string }) {
  return <DistrictInstancedBatch groups={transformParts(pagodaParts({ tiers, body, roof }), { position, scale })} />;
}

export function CastleKeep({ position = [0, 0, 0], rotation = 0, scale = 1, body = '#f2ecdf', roof = '#2f3b4c' }: { position?: Vec3; rotation?: number; scale?: number; body?: string; roof?: string }) {
  return <DistrictInstancedBatch groups={transformParts(castleKeepParts({ body, roof }), { position, rotation: [0, rotation, 0], scale })} />;
}

export function GasshoHouse({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  const night = useNightMode();
  return <ShirakawaHouse position={position} rotation={rotation} scale={scale * 0.8} width={1.05} depth={1.3} wallHeight={0.58} night={night} snowy />;
}

export function MarketStall({ position, rotation = 0, awning = C.vermilion }: { position: Vec3; rotation?: number; awning?: string }) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={transformParts(marketStallParts({ awning, night }), { position, rotation: [0, rotation, 0] })} />;
}

export function TeaHouse({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  const night = useNightMode();
  return <DistrictInstancedBatch groups={transformParts(teaHouseParts({ night }), { position, rotation: [0, rotation, 0], scale })} />;
}

export function DistrictGround({ radius = 2.4, tone = C.gravel }: { radius?: number; tone?: string }) {
  return <DistrictInstancedBatch groups={districtGroundParts({ radius, tone })} />;
}

export function FoxStatue({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  return <DistrictInstancedBatch groups={transformParts(foxStatueParts(), { position, rotation: [0, rotation, 0], scale })} />;
}

export function Boardwalk({ position = [0, 0, 0], rotation = 0, length = 2.6, width = 0.7 }: { position?: Vec3; rotation?: number; length?: number; width?: number }) {
  return <DistrictInstancedBatch groups={transformParts(boardwalkParts({ length, width }), { position, rotation: [0, rotation, 0] })} />;
}
