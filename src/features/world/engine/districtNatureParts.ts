/**
 * 首頁世界群島「植栽與自然類」街區片段的純幾何描述（同 districtStructureParts 慣例）。
 * 帶逐幀動畫的物件（蒸氣、風車轉子、螢火蟲）不在這裡，仍由原本的獨立元件繪製。
 */

import { C } from '../../../data/world/districtPalette';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../../data/world/nightAmber';
import {
  geo,
  mat,
  mergeParts,
  nestedPose,
  part,
  transformParts,
  type PartGroup,
  type PartPose,
} from './districtParts';

const FLOWER_BANDS = ['#9b72b0', '#f3c74f', '#d95b5e', '#88b8d3', '#f3dfaa'];
const FLOWER_ROWS = [-0.85, -0.4, 0.05, 0.5, 0.95];

export function sakuraTreeParts({ color = C.pink, trunk = C.woodDark }: { color?: string; trunk?: string } = {}): PartGroup[] {
  return mergeParts(
    part(geo.cylinder(0.07, 0.11, 0.84, 5), mat(trunk, { roughness: 0.95, flatShading: true }), { position: [0, 0.42, 0] }, { castShadow: true }),
    part(geo.icosahedron(0.42, 0), mat(color, { roughness: 0.86, flatShading: true }), { position: [0, 1.0, 0] }, { castShadow: true }),
    part(geo.dodecahedron(0.28, 0), mat(color, { roughness: 0.86, flatShading: true }), { position: [0.2, 1.26, 0.06] }),
    part(geo.dodecahedron(0.24, 0), mat(color, { roughness: 0.86, flatShading: true }), { position: [-0.2, 1.16, -0.06] }),
  );
}

export function pineTreeParts({ color = C.greenDark }: { color?: string } = {}): PartGroup[] {
  return mergeParts(
    part(geo.cylinder(0.06, 0.1, 0.8, 5), mat(C.woodDark, { roughness: 0.95, flatShading: true }), { position: [0, 0.4, 0] }, { castShadow: true }),
    part(geo.cone(0.4, 0.7, 6), mat(color, { roughness: 0.9, flatShading: true }), { position: [0, 0.9, 0] }, { castShadow: true }),
    part(geo.cone(0.28, 0.52, 6), mat(C.green, { roughness: 0.9, flatShading: true }), { position: [0, 1.28, 0] }),
  );
}

export function stoneLanternParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    part(geo.cylinder(0.09, 0.13, 0.2, 6), mat(C.stoneDark, { flatShading: true }), { position: [0, 0.1, 0] }),
    part(geo.cylinder(0.055, 0.07, 0.4, 6), mat(C.stoneMid, { flatShading: true }), { position: [0, 0.4, 0] }),
    part(geo.box(0.24, 0.2, 0.24), mat(C.stone, { flatShading: true }), { position: [0, 0.66, 0] }),
    part(geo.box(0.17, 0.13, 0.26), mat(night ? '#ffe9c4' : '#ffe2a1', {
      emissive: night ? NIGHT_AMBER : '#ffcb67',
      emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 0.6,
    }), { position: [0, 0.66, 0] }),
    part(geo.cone(0.21, 0.16, 4), mat(C.stoneDark, { flatShading: true }), { position: [0, 0.83, 0] }),
  );
}

/** 一次擺多盞石燈籠：整座島的路燈壓成 5 個 InstancedMesh。 */
export function stoneLanternClusterParts(
  poses: readonly PartPose[],
  { night = false }: { night?: boolean } = {},
): PartGroup[] {
  return mergeParts(...poses.map((pose) => transformParts(stoneLanternParts({ night }), pose)));
}

export function kotojiLanternParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    part(geo.cylinder(0.05, 0.07, 0.5, 6), mat(C.stoneMid, { roughness: 0.96, flatShading: true }), { position: [0.19, 0.25, 0], rotation: [0, 0, 0.16] }),
    part(geo.cylinder(0.05, 0.07, 0.6, 6), mat(C.stoneDark, { roughness: 0.96, flatShading: true }), { position: [-0.19, 0.3, 0], rotation: [0, 0, -0.16] }),
    part(geo.cylinder(0.23, 0.25, 0.26, 6), mat(C.stone, { roughness: 0.95, flatShading: true }), { position: [0, 0.63, 0] }),
    part(geo.cylinder(0.15, 0.17, 0.18, 6), mat(night ? '#ffe9c4' : '#d9cfb8', {
      emissive: night ? NIGHT_AMBER : '#ffcf7a',
      emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 0.3,
    }), { position: [0, 0.63, 0] }),
    part(geo.cylinder(0.46, 0.4, 0.1, 6), mat(C.stoneDark, { roughness: 0.95, flatShading: true }), { position: [0, 0.83, 0], rotation: [0, Math.PI / 6, 0] }),
    part(geo.sphere(0.08, 6, 5), mat(C.stoneDark, { roughness: 0.95 }), { position: [0, 0.93, 0] }),
  );
}

export function yukitsuriPineParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  const topY = 2.55;
  const ringY = 1.05;
  const ringR = 0.92;
  const ropeLength = Math.hypot(ringR, topY - ringY);
  const tilt = Math.atan2(-ringR, ringY - topY);
  const ropes = Array.from({ length: 10 }, (_, index) => {
    const angle = (index / 10) * Math.PI * 2;
    return nestedPose({ rotation: [0, angle, 0] }, {
      position: [ringR / 2, (topY + ringY) / 2, 0],
      rotation: [0, 0, tilt],
    });
  });
  return mergeParts(
    pineTreeParts(),
    part(geo.cylinder(0.035, 0.05, 2.4, 5), mat(C.woodDark, { roughness: 0.95 }), { position: [0, 1.7, 0] }),
    part(geo.sphere(0.07, 6, 5), mat(C.gold, { metalness: 0.35, roughness: 0.5 }), { position: [0, 2.92, 0] }),
    part(geo.cylinder(0.013, 0.013, ropeLength, 4), mat(C.gold, {
      emissive: night ? '#3a2c10' : '#000000',
      emissiveIntensity: night ? 0.35 : 0,
      roughness: 0.9,
    }), ropes),
    part(geo.coneOpen(0.94, 2.05, 10), mat(C.gold, {
      transparent: true,
      opacity: 0.16,
      doubleSide: true,
      roughness: 0.92,
      flatShading: true,
    }), { position: [0, 1.8, 0] }),
    part(geo.torus(0.9, 0.02, 4, 28), mat(C.gold, { roughness: 0.9 }), { position: [0, 0.78, 0], rotation: [-Math.PI / 2, 0, 0] }),
  );
}

export function pondParts({ radius = 1.2, color = C.water }: { radius?: number; color?: string } = {}): PartGroup[] {
  const rockPoses = (size: number): PartPose[] => Array.from({ length: 8 }, (_, i) => {
    if ((i % 2 === 0) !== (size === 0)) return null;
    const angle = (i / 8) * Math.PI * 2;
    return {
      position: [Math.cos(angle) * radius * 1.02, 0.05, Math.sin(angle) * radius * 1.02] as [number, number, number],
      rotation: [0, angle, 0] as [number, number, number],
    };
  }).filter(Boolean) as PartPose[];
  return mergeParts(
    part(geo.circle(radius, 20), mat(color, { roughness: 0.16, metalness: 0.22 }), { position: [0, 0.03, 0], rotation: [-Math.PI / 2, 0, 0] }, { receiveShadow: true }),
    part(geo.dodecahedron(0.12, 0), mat(C.stoneMid, { roughness: 0.98, flatShading: true }), rockPoses(0)),
    part(geo.dodecahedron(0.17, 0), mat(C.stoneDark, { roughness: 0.98, flatShading: true }), rockPoses(1)),
  );
}

export function rockGardenParts(): PartGroup[] {
  const rocks = [[-0.6, 0.1], [0.15, -0.22], [0.66, 0.24]].map(([x, z], index) => mergeParts(
    part(geo.dodecahedron(0.19, 0), mat(C.stoneDark, { roughness: 0.98, flatShading: true }), { position: [x, 0.08 + 0.13, z] }),
    part(geo.dodecahedron(0.11, 0), mat(C.stoneMid, { roughness: 0.98, flatShading: true }), { position: [x + 0.13, 0.08 + 0.08, z + 0.1] }),
  ));
  return mergeParts(
    part(geo.box(2.7, 0.08, 1.9), mat('#f4f1e6', { roughness: 1 }), { position: [0, 0.04, 0] }, { receiveShadow: true }),
    part(geo.box(2.4, 0.008, 0.03), mat('#d9d3c4', { roughness: 1 }), Array.from({ length: 9 }, (_, i) => ({
      position: [0, 0.085, -0.8 + i * 0.2] as [number, number, number],
    }))),
    rocks,
    part(geo.box(0.06, 0.68, 1.9), mat('#cbbfa6', { roughness: 0.98 }), [
      { position: [-1.36, 0.34, 0] },
      { position: [1.36, 0.34, 0] },
    ]),
    part(geo.box(2.7, 0.68, 0.06), mat('#cbbfa6', { roughness: 0.98 }), { position: [0, 0.34, -0.96] }),
    part(geo.box(0.12, 0.06, 1.96), mat(C.roof, { roughness: 0.9 }), [
      { position: [-1.36, 0.7, 0] },
      { position: [1.36, 0.7, 0] },
    ]),
  );
}

/** 薰衣草／花田：25 朵花壓成 1 個逐實例顏色的 InstancedMesh，花壇土條各合併成一條。 */
export function flowerFieldParts(): PartGroup[] {
  const bands = FLOWER_BANDS.map((color, row) => part(geo.box(1, 1, 1), mat(color, { roughness: 1, flatShading: true }), {
    position: [-1.6 + row * 0.8, 0.03, 0],
    scale: [0.62, 0.06, 2.3],
  }, { receiveShadow: true }));
  const petals: PartPose[] = FLOWER_BANDS.flatMap((color, row) => FLOWER_ROWS.map((z, column) => ({
    position: [-1.6 + row * 0.8, 0.15, z] as [number, number, number],
    color,
  } as PartPose)));
  return mergeParts(
    bands,
    part(geo.dodecahedron(0.12, 0), mat('#ffffff', { roughness: 0.86, flatShading: true }), petals),
  );
}

export function deerParts(): PartGroup[] {
  const antlers = [-1, 1].map((side) => mergeParts(
    part(geo.cylinder(0.015, 0.022, 0.32, 4), mat('#8a5f3c'), nestedPose({ position: [0.42, 0.94, side * 0.05] }, { rotation: [0, 0, -0.2] })),
    part(geo.cylinder(0.012, 0.017, 0.2, 4), mat('#8a5f3c'), nestedPose({ position: [0.42, 0.94, side * 0.05] }, { position: [0.04, 0.2, 0], rotation: [0, 0, 0.5] })),
  ));
  return mergeParts(
    part(geo.sphere(0.18, 8, 6), mat('#b97c45', { roughness: 0.9, flatShading: true }), { position: [0, 0.42, 0], scale: [1.6, 0.95, 0.85] }, { castShadow: true }),
    part(geo.cylinder(0.07, 0.09, 0.36, 5), mat('#c88b52', { roughness: 0.9, flatShading: true }), { position: [0.32, 0.62, 0], rotation: [0, 0, -0.5] }),
    part(geo.sphere(0.12, 8, 6), mat('#d29a62', { roughness: 0.9, flatShading: true }), { position: [0.42, 0.82, 0] }),
    part(geo.sphere(0.08, 6, 5), mat('#f3e4cf', { roughness: 0.9, flatShading: true }), { position: [0.5, 0.84, 0], scale: [1.3, 0.7, 0.8] }),
    antlers,
    part(geo.cylinder(0.025, 0.03, 0.36, 4), mat('#9a6a42'), [-0.2, 0.2].flatMap((x) =>
      [-0.1, 0.1].map((z) => ({ position: [x, 0.18, z] as [number, number, number] })))),
  );
}

export function volcanoRocksParts(): PartGroup[] {
  return mergeParts(
    part(geo.dodecahedron(0.2, 0), mat('#6f695e', { roughness: 0.98, flatShading: true }), [
      { position: [-0.6, 0.16, -0.3], scale: 1.3 },
      { position: [0.05, 0.14, -0.6], scale: 1.0 },
    ], { castShadow: true }),
    part(geo.dodecahedron(0.2, 0), mat('#5b554b', { roughness: 0.98, flatShading: true }), [
      { position: [0.5, 0.2, 0.1], scale: 1.6 },
      { position: [-0.2, 0.15, 0.55], scale: 1.1 },
    ], { castShadow: true }),
    part(geo.sphere(0.09, 10, 8), mat('#1f1f22', { roughness: 0.55, metalness: 0.15 }), [
      { position: [-0.45, 0.34, 0.1] },
      { position: [0.35, 0.38, -0.15] },
      { position: [0.05, 0.3, 0.35] },
    ]),
  );
}

export function waterfallParts(): PartGroup[] {
  return mergeParts(
    part(geo.box(2.0, 2.4, 0.4), mat('#2f3438', { roughness: 0.98, flatShading: true }), { position: [0, 1.2, -0.5] }, { castShadow: true }),
    part(geo.box(0.16, 1, 0.04), mat('#eef9ff', { emissive: '#bde8f5', emissiveIntensity: 0.5, transparent: true, opacity: 0.9 }), [
      { position: [-0.55, 0.7, -0.28], scale: [1, 1.3, 1] },
      { position: [-0.2, 0.85, -0.28], scale: [1, 1.1, 1] },
      { position: [0.15, 0.65, -0.28], scale: [1, 1.45, 1] },
      { position: [0.5, 0.75, -0.28], scale: [1, 1.2, 1] },
    ]),
    part(geo.circle(0.75, 16), mat('#5fb8c8', { roughness: 0.2, metalness: 0.15 }), { position: [0, 0.06, 0.1], rotation: [-Math.PI / 2, 0, 0] }),
  );
}

export function hillDeckParts({ height = 1.1, body = C.greenDark }: { height?: number; body?: string } = {}): PartGroup[] {
  return mergeParts(
    part(geo.cone(1.3, height, 7), mat(body, { roughness: 0.98, flatShading: true }), { position: [0, height * 0.5, 0] }, { castShadow: true }),
    part(geo.cylinder(0.7, 0.8, 0.1, 10), mat(C.wood, { roughness: 0.94, flatShading: true }), { position: [0, height + 0.04, 0] }),
    part(geo.box(1.1, 0.04, 0.04), mat(C.woodDark), { position: [0, height + 0.2, 0] }),
    part(geo.box(0.04, 0.3, 0.04), mat(C.woodDark), Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      return { position: [Math.cos(angle) * 0.66, height + 0.16, Math.sin(angle) * 0.66] as [number, number, number] };
    })),
    part(geo.box(0.4, 0.05, 0.8), mat(C.stoneMid, { roughness: 0.96 }), [-0.55, 0.55].map((x) => ({
      position: [x * 0.5, height * 0.45, 0.95] as [number, number, number],
      rotation: [0.3, 0, 0] as [number, number, number],
    }))),
  );
}
