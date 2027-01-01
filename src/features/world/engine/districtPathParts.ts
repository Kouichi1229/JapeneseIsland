/**
 * 首頁世界群島「環島步道」的純幾何描述：蜿蜒石板路、溪流與水岸石、日式庭園、
 * 水池與環島石燈籠。全部沿用原本 JSX 的座標算式，只是改成可合併的片段清單。
 */

import { C } from '../../../data/world/districtPalette';
import {
  geo,
  mat,
  mergeParts,
  nestedPose,
  part,
  transformParts,
  type PartGroup,
  type PartPose,
  type PartVec3,
} from './districtParts';
import { boardwalkParts } from './districtStructureParts';
import { pondParts, stoneLanternClusterParts } from './districtNatureParts';

const WINDING_STEPS = 14;

export function windingStreetParts({ to, seed = 0 }: { to: [number, number]; seed?: number }): PartGroup[] {
  const length = Math.hypot(to[0], to[1]) || 1;
  const dir: [number, number] = [to[0] / length, to[1] / length];
  const perp: [number, number] = [-dir[1], dir[0]];
  const slabs: Record<string, PartPose[]> = {};
  const pebbles: PartPose[] = [];
  for (let i = 0; i < WINDING_STEPS; i += 1) {
    const t = 0.3 + (i / (WINDING_STEPS - 1)) * 0.6;
    const bend = Math.sin(t * Math.PI * 1.7 + seed) * 0.75 * Math.sin(((t - 0.3) / 0.6) * Math.PI);
    const x = to[0] * t + perp[0] * bend;
    const z = to[1] * t + perp[1] * bend;
    const yaw = Math.atan2(dir[0], dir[1]) + Math.cos(t * Math.PI * 1.7 + seed) * 0.45;
    const anchor: PartPose = { position: [x, 0.562, z], rotation: [0, yaw, 0] };
    const key = `${0.32 + (i % 3) * 0.04}|${i % 2}`;
    (slabs[key] ??= []).push(nestedPose(anchor, { rotation: [-Math.PI / 2, 0, 0] }));
    if (i % 4 === 1) pebbles.push(nestedPose(anchor, { position: [0.38, 0.02, 0.06] }));
  }
  return mergeParts(
    Object.entries(slabs).map(([key, poses]) => {
      const [radius, parity] = key.split('|');
      return part(geo.circle(Number(radius), 6), mat(parity === '1' ? C.stone : C.stoneMid, { roughness: 0.98, flatShading: true }), poses, { receiveShadow: true });
    }),
    part(geo.dodecahedron(0.07, 0), mat(C.stoneDark, { roughness: 0.98, flatShading: true }), pebbles),
  );
}

/** 溪流中心線（島嶼半徑座標），與原本 Pathwork 完全相同。 */
function streamPoints(radius: number): [number, number][] {
  return [
    [radius * 0.68, -radius * 0.24],
    [radius * 0.82, -radius * 0.06],
    [radius * 0.84, radius * 0.16],
    [radius * 0.76, radius * 0.34],
    [radius * 0.84, radius * 0.5],
  ];
}

export function streamParts({ radius }: { radius: number }): PartGroup[] {
  const stream = streamPoints(radius);
  const segments = (stream.length - 1) * 5 + 1;
  const water: PartPose[] = [];
  const banks: Record<string, PartPose[]> = { mid: [], dark: [] };
  const bridges: PartGroup[] = [];
  for (let i = 0; i < segments; i += 1) {
    const t = i / 5;
    const index = Math.floor(t);
    const local = t - index;
    const [ax, az] = stream[index];
    const [bx, bz] = stream[Math.min(index + 1, stream.length - 1)];
    const x = ax + (bx - ax) * local;
    const z = az + (bz - az) * local;
    const yaw = Math.atan2(bx - ax, bz - az) + Math.PI / 2;
    const anchor: PartPose = { position: [x, 0.567, z], rotation: [0, yaw, 0] };
    water.push(nestedPose(anchor, { rotation: [-Math.PI / 2, 0, 0] }));
    banks.mid.push(nestedPose(anchor, { position: [0.62, 0.01, 0] }));
    banks.dark.push(nestedPose(anchor, { position: [-0.62, 0.01, 0] }));
    if (i === 10) bridges.push(...transformParts(boardwalkParts({ length: 1.5, width: 0.7 }), nestedPose(anchor, { rotation: [0, 0.3, 0] })));
  }
  return mergeParts(
    part(geo.plane(1.15, 0.7), mat(C.water, { roughness: 0.16, metalness: 0.2 }), water, { receiveShadow: true }),
    part(geo.dodecahedron(0.12, 0), mat(C.stoneMid, { roughness: 0.98, flatShading: true }), banks.mid),
    part(geo.dodecahedron(0.12, 0), mat(C.stoneDark, { roughness: 0.98, flatShading: true }), banks.dark),
    bridges,
  );
}

export function islandPathworkParts({ radius, spots, naturalSpotIds, night = false }: {
  radius: number;
  spots: { id?: string; offset: [number, number] }[];
  naturalSpotIds?: Set<string>;
  night?: boolean;
}): PartGroup[] {
  const pondX = radius * 0.7;
  const pondZ = -radius * 0.42;
  const gardenX = -radius * 0.7;
  const gardenZ = -radius * 0.42;
  const gardenRakes = [-1.0, -0.5, 0, 0.5, 1.0].map((offset) => nestedPose(
    { position: [gardenX, 0.572, gardenZ + offset] },
    { rotation: [-Math.PI / 2, 0, 0] },
  ));
  const gardenRocks = [[-0.6, -0.5], [0.55, -0.2], [-0.15, 0.6]].map(([x, z]) => ({
    position: [gardenX + x, 0.6, gardenZ + z] as PartVec3,
  }));
  const lanterns = spots.flatMap((spot, i) => {
    if (spot.id && naturalSpotIds?.has(spot.id)) return [];
    const t = 0.62;
    return [{
      position: [spot.offset[0] * t + (i % 2 ? 0.7 : -0.7), 0.56, spot.offset[1] * t] as PartVec3,
      scale: 0.75,
    } satisfies PartPose];
  });
  return mergeParts(
    spots.map((spot, i) => windingStreetParts({ to: spot.offset, seed: i * 2.3 })),
    transformParts(pondParts({ radius: radius * 0.15, color: C.water }), { position: [pondX, 0.56, pondZ] }),
    part(geo.circle(0.55, 10), mat('#9fcbb0', { roughness: 1, flatShading: true }), {
      position: [pondX + 1.1, 0.575, pondZ + 1.0],
      rotation: [-Math.PI / 2, 0, 0],
    }, { receiveShadow: true }),
    transformParts(boardwalkParts({ length: 2.2, width: 0.8 }), { position: [pondX - 0.2, 0.56, pondZ + 1.6], rotation: [0, Math.PI / 2, 0] }),
    part(geo.circle(1.5, 10), mat('#efe9db', { roughness: 1, flatShading: true }), {
      position: [gardenX, 0.565, gardenZ],
      rotation: [-Math.PI / 2, 0, 0],
    }, { receiveShadow: true }),
    part(geo.plane(2.3, 0.04), mat('#d9d3c4', { roughness: 1 }), gardenRakes),
    part(geo.dodecahedron(0.16, 0), mat(C.stoneDark, { roughness: 0.98, flatShading: true }), gardenRocks),
    streamParts({ radius }),
    stoneLanternClusterParts(lanterns, { night }),
  );
}
