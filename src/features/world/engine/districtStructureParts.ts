/**
 * 首頁世界群島「建築類」街區片段的純幾何描述。
 *
 * 每個函式回傳該元件在自己的區域座標系裡的片段清單；呼叫端用
 * `transformParts(parts, { position, rotation, scale })` 就能擺到任意位置，
 * 外觀與原本一顆一顆 `<mesh>` 完全相同，但同幾何＋同材質的片段會被合併成
 * 一個 `InstancedMesh`。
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
  type PartVec3,
} from './districtParts';

/* ------------------------------------------------------------------ 屋頂 */

export function gableRoofParts({ width, depth, height, color }: { width: number; depth: number; height: number; color: string }) {
  const slope = Math.atan2(height, width * 0.5);
  return mergeParts(
    part(geo.box(width * 0.56, 0.05, depth), mat(color, { roughness: 0.86, flatShading: true }), [
      { position: [-width * 0.25, height * 0.5, 0], rotation: [0, 0, slope] },
      { position: [width * 0.25, height * 0.5, 0], rotation: [0, 0, -slope] },
    ], { castShadow: true }),
    part(geo.box(0.05, 0.05, depth * 1.03), mat(color, { roughness: 0.86 }), { position: [0, height, 0] }),
  );
}

/* ------------------------------------------------------------------ 町家 */

export type MachiyaOptions = {
  width?: number;
  height?: number;
  depth?: number;
  body?: string;
  roof?: string;
  noren?: string;
  lantern?: boolean;
  glow?: boolean;
  kura?: boolean;
  night?: boolean;
};

export function machiyaParts({
  width = 0.9, height = 1.05, depth = 0.72, body = C.plaster, roof = C.roof,
  noren = C.vermilion, lantern = true, glow = false, kura = false, night = false,
}: MachiyaOptions = {}): PartGroup[] {
  const lit = glow || night;
  const lattice = mat(lit ? '#ffe9c4' : C.woodDark, {
    emissive: night ? NIGHT_AMBER : glow ? '#ffb84a' : '#000000',
    emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : glow ? 1.1 : 0,
    roughness: 0.9,
  });
  return mergeParts(
    part(geo.box(width, height, depth), mat(body, { roughness: 0.92, flatShading: true }), { position: [0, height * 0.5, 0] }, { castShadow: true, receiveShadow: true }),
    kura && part(geo.box(width * 1.006, height * 0.32, depth * 1.006), mat(C.black, { roughness: 0.94, flatShading: true }), { position: [0, height * 0.16, 0] }, { castShadow: true }),
    part(geo.box(width * 0.14, height * 0.42, 0.02), lattice, [-1, 0, 1].map((step) => ({
      position: [step * width * 0.26, height * 0.47, depth * 0.5 + 0.012] as PartVec3,
    }))),
    part(geo.box(width * 0.56, height * 0.26, 0.015), mat(noren, { roughness: 0.9 }), { position: [0, height * 0.74, depth * 0.5 + 0.022] }),
    transformParts(gableRoofParts({ width: width * 1.16, depth: depth * 1.22, height: height * 0.34, color: roof }), { position: [0, height, 0] }),
    lantern && mergeParts(
      part(geo.cylinder(0.055, 0.055, 0.16, 8), mat(night ? '#ffe9c4' : '#d94f3d', {
        emissive: night ? NIGHT_AMBER : '#ff6b4a',
        emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 1.2,
        roughness: 0.7,
      }), [-1, 1].map((side) => ({ position: [side * width * 0.46, height * 0.6, depth * 0.52] as PartVec3 }))),
      part(geo.cylinder(0.03, 0.03, 0.04, 6), mat(C.woodDark), [-1, 1].map((side) => ({
        position: [side * width * 0.46, height * 0.6 + 0.1, depth * 0.52] as PartVec3,
      }))),
    ),
  );
}

export type MachiyaStreetOptions = MachiyaOptions & {
  houses?: number;
  spacing?: number;
  alley?: number;
};

export function machiyaStreetParts({
  houses = 4, spacing = 1.05, alley = 1.0, width = 0.9, depth = 0.72, height = 1.05,
  body = C.plaster, roof = C.roof, noren = C.vermilion, kura = false, lantern = true, glow = false, night = false,
}: MachiyaStreetOptions = {}): PartGroup[] {
  const paving = [-1, 1].map((parity) => part(
    geo.circle(alley * 0.5, 6),
    mat(parity > 0 ? C.stone : C.stoneMid, { roughness: 0.98, flatShading: true }),
    Array.from({ length: houses + 2 }, (_, i) => (i % 2 === (parity > 0 ? 1 : 0)
      ? { position: [0, 0.022, (i - (houses + 1) / 2) * spacing] as PartVec3, rotation: [-Math.PI / 2, 0, 0] as PartVec3 }
      : null)).filter(Boolean) as PartPose[],
    { receiveShadow: true },
  ));
  const houseGroups: PartGroup[] = [];
  for (const row of [-1, 1]) {
    for (let i = 0; i < houses; i += 1) {
      const localHeight = height * (0.88 + ((i * 2 + (row > 0 ? 1 : 0)) % 3) * 0.15);
      houseGroups.push(...transformParts(machiyaParts({
        width,
        height: localHeight,
        depth,
        body,
        roof,
        noren,
        lantern,
        kura,
        glow: glow && i % 2 === 0,
        night,
      }), {
        position: [row * (alley * 0.5 + width * 0.5 + 0.02), 0, (i - (houses - 1) / 2) * spacing],
        rotation: [0, row < 0 ? Math.PI / 2 : -Math.PI / 2, 0],
      }));
    }
  }
  return mergeParts(paving, houseGroups);
}

/* ---------------------------------------------------------------- 鳥居 */

export function toriiGateParts({ color = C.vermilion, top = C.vermilionDark }: { color?: string; top?: string } = {}): PartGroup[] {
  return mergeParts(
    part(geo.box(0.1, 1.24, 0.1), mat(color, { roughness: 0.78 }), [
      { position: [-0.52, 0.62, 0] },
      { position: [0.52, 0.62, 0] },
    ], { castShadow: true }),
    part(geo.box(1.28, 0.08, 0.14), mat(color, { roughness: 0.78 }), { position: [0, 1.12, 0] }),
    part(geo.box(1.5, 0.11, 0.2), mat(top, { roughness: 0.8 }), { position: [0, 1.28, 0] }),
    part(geo.box(1.62, 0.06, 0.22), mat(top, { roughness: 0.8 }), { position: [0, 1.37, 0] }),
  );
}

export function toriiCorridorParts({ count = 8, spacing = 0.55, startZ = -2.0, scale = 1 }: {
  count?: number; spacing?: number; startZ?: number; scale?: number;
} = {}): PartGroup[] {
  const gates = Array.from({ length: count }, (_, i) =>
    transformParts(toriiGateParts(), { position: [0, 0, startZ + i * spacing], scale }));
  const slabs = [-1, 1].map((parity) => part(
    geo.circle(0.5, 6),
    mat(parity > 0 ? C.stone : C.stoneMid, { roughness: 0.98, flatShading: true }),
    Array.from({ length: count + 1 }, (_, i) => (i % 2 === (parity > 0 ? 1 : 0)
      ? { position: [0, 0.022, startZ - 0.28 + i * spacing] as PartVec3, rotation: [-Math.PI / 2, 0, 0] as PartVec3 }
      : null)).filter(Boolean) as PartPose[],
    { receiveShadow: true },
  ));
  return mergeParts(gates, slabs);
}

/* ---------------------------------------------------------------- 神社 */

export function shrineHallParts({
  body = C.plaster, roof = C.vermilionDark, width = 1.1, height = 0.8, depth = 0.9, night = false,
}: { body?: string; roof?: string; width?: number; height?: number; depth?: number; night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    part(geo.box(width * 1.24, 0.18, depth * 1.24), mat(C.stone, { roughness: 0.96, flatShading: true }), { position: [0, 0.09, 0] }, { receiveShadow: true }),
    part(geo.box(width, height, depth), mat(body, { roughness: 0.9, flatShading: true }), { position: [0, 0.18 + height / 2, 0] }, { castShadow: true }),
    part(geo.box(width * 0.36, height * 0.58, 0.02), mat(night ? '#ffe9c4' : '#4a3c34', {
      emissive: night ? NIGHT_AMBER : '#000000',
      emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 0,
    }), { position: [0, 0.18 + height * 0.55, depth / 2 + 0.008] }),
    part(geo.cylinder(0.055, 0.055, 0.14, 8), mat(night ? '#ffe9c4' : '#d94f3d', {
      emissive: night ? NIGHT_AMBER : '#ff6b4a',
      emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 1.1,
    }), [-1, 1].map((side) => ({ position: [side * width * 0.34, 0.18 + height * 0.72, depth / 2 + 0.1] as PartVec3 }))),
    transformParts(gableRoofParts({ width: width * 1.3, depth: depth * 1.32, height: height * 0.42, color: roof }), { position: [0, 0.18 + height, 0] }),
    part(geo.cylinder(0.035, 0.035, height * 0.9, 5), mat(C.vermilion, { roughness: 0.85 }), [-1, 1].map((side) => ({
      position: [side * width * 0.42, 0.18 + height * 0.5, depth / 2 + 0.04] as PartVec3,
    }))),
  );
}

/* ------------------------------------------------------- 多層塔與天守閣 */

export function pagodaParts({ tiers = 5, body = '#8c493b', roof = '#3b3433' }: { tiers?: number; body?: string; roof?: string } = {}): PartGroup[] {
  const tierH = 0.3;
  const bodies: PartGroup[] = [];
  const roofs: PartGroup[] = [];
  for (let i = 0; i < tiers; i += 1) {
    const base = [0, 0.2 + i * tierH, 0] as PartVec3;
    bodies.push(part(geo.box(0.6 - i * 0.055, tierH * 0.76, 0.6 - i * 0.055), mat(body, { roughness: 0.9, flatShading: true }),
      nestedPose({ position: base }, { position: [0, tierH * 0.38, 0] }), { castShadow: true }));
    const width = (0.95 - i * 0.08) * 1.414;
    roofs.push(part(geo.cone(0.5, 0.16, 4), mat(roof, { roughness: 0.85, flatShading: true }),
      nestedPose({ position: base }, { position: [0, tierH * 0.8, 0], rotation: [0, Math.PI / 4, 0], scale: [width, 1, width] })));
  }
  return mergeParts(
    part(geo.box(1.0, 0.2, 1.0), mat(C.stone, { roughness: 0.95, flatShading: true }), { position: [0, 0.1, 0] }),
    bodies,
    roofs,
    part(geo.cylinder(0.03, 0.04, 0.55, 5), mat(C.gold, { metalness: 0.5, roughness: 0.35 }), { position: [0, 0.2 + tiers * tierH + 0.14, 0] }),
  );
}

export function castleKeepParts({ body = '#f2ecdf', roof = '#2f3b4c' }: { body?: string; roof?: string } = {}): PartGroup[] {
  const walls: PartGroup[] = [];
  const roofs: PartGroup[] = [];
  for (let i = 0; i < 3; i += 1) {
    const base = [0, 0.4 + i * 0.62, 0] as PartVec3;
    walls.push(part(geo.box(1.5 - i * 0.36, 0.56, 1.2 - i * 0.3), mat(i === 0 ? body : '#fffaf0', { roughness: 0.86, flatShading: true }),
      nestedPose({ position: base }, { position: [0, 0.28, 0] }), { castShadow: true }));
    roofs.push(part(geo.cone(0.5, 0.3, 4), mat(roof, { roughness: 0.8, flatShading: true }),
      nestedPose({ position: base }, {
        position: [0, 0.62, 0],
        rotation: [0, Math.PI / 4, 0],
        scale: [(1.02 - i * 0.22) * 1.414, 1, (0.86 - i * 0.19) * 1.414],
      })));
  }
  return mergeParts(
    part(geo.box(1.9, 0.4, 1.5), mat(C.stoneMid, { roughness: 0.98, flatShading: true }), { position: [0, 0.2, 0] }),
    walls,
    roofs,
    part(geo.cylinder(0.02, 0.03, 0.3, 5), mat(C.gold, { metalness: 0.4, roughness: 0.45 }), { position: [0, 2.34, 0] }),
  );
}

/* ------------------------------------------------------ 攤位、茶屋、石狐 */

export function marketStallParts({ awning = C.vermilion, night = false }: { awning?: string; night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    part(geo.box(0.9, 0.16, 0.55), mat(C.wood, { roughness: 0.92, flatShading: true }), { position: [0, 0.5, 0] }, { castShadow: true }),
    part(geo.box(0.06, 0.5, 0.06), mat(C.woodDark), [
      { position: [-0.4, 0.25, 0.2] },
      { position: [0.4, 0.25, 0.2] },
    ]),
    part(geo.box(1.0, 0.05, 0.68), mat(awning, { roughness: 0.9, flatShading: true }), { position: [0, 0.86, 0], rotation: [0.18, 0, 0] }),
    part(geo.box(0.72, 0.1, 0.42), mat(C.woodLight, { roughness: 0.9 }), { position: [0, 0.6, 0] }),
    part(geo.box(0.14, 0.12, 0.14), mat('#e8c26a', { roughness: 0.8, flatShading: true }), { position: [-0.24, 0.7, 0] }),
    part(geo.box(0.14, 0.12, 0.14), mat('#d96f5f', { roughness: 0.8, flatShading: true }), { position: [0, 0.7, 0] }),
    part(geo.box(0.14, 0.12, 0.14), mat('#7fa9c9', { roughness: 0.8, flatShading: true }), { position: [0.24, 0.7, 0] }),
    part(geo.cylinder(0.05, 0.05, 0.13, 8), mat(night ? '#ffe9c4' : '#d94f3d', {
      emissive: night ? NIGHT_AMBER : '#ff6b4a',
      emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 1.1,
    }), { position: [0.34, 0.74, 0.24] }),
  );
}

export function teaHouseParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    part(geo.box(1.2, 0.24, 1.0), mat(C.wood, { roughness: 0.94, flatShading: true }), { position: [0, 0.12, 0] }, { receiveShadow: true }),
    part(geo.box(1.0, 0.76, 0.86), mat(C.plaster, { roughness: 0.92, flatShading: true }), { position: [0, 0.62, 0] }, { castShadow: true }),
    part(geo.box(0.7, 0.5, 0.02), mat(night ? '#ffe9c4' : '#6b5a4a', {
      emissive: night ? NIGHT_AMBER : '#000000',
      emissiveIntensity: night ? NIGHT_AMBER_INTENSITY : 0,
      roughness: 0.9,
    }), { position: [0, 0.56, 0.44] }),
    transformParts(gableRoofParts({ width: 1.24, depth: 1.04, height: 0.34, color: '#3f4a44' }), { position: [0, 1.0, 0] }),
    part(geo.cylinder(0.1, 0.08, 0.1, 8), mat('#5b8a4a', { roughness: 0.7 }), { position: [0.34, 0.72, 0.46] }),
  );
}

export function foxStatueParts(): PartGroup[] {
  const ears = [-1, 1].map((side) => part(geo.cone(0.035, 0.14, 4), mat('#e8e2d5', { flatShading: true }), {
    position: [side * 0.06, 0.9, 0],
    rotation: [0, 0, side * 0.25],
  }));
  return mergeParts(
    part(geo.box(0.34, 0.24, 0.34), mat(C.stone, { roughness: 0.96, flatShading: true }), { position: [0, 0.12, 0] }),
    part(geo.cone(0.14, 0.5, 5), mat('#f2eee5', { roughness: 0.9, flatShading: true }), { position: [0, 0.48, 0] }),
    part(geo.sphere(0.1, 8, 6), mat('#f7f3e8', { roughness: 0.9, flatShading: true }), { position: [0, 0.78, 0] }),
    ears,
    part(geo.box(0.14, 0.1, 0.03), mat(C.vermilion), { position: [0, 0.56, 0.08] }),
    part(geo.box(0.18, 0.04, 0.03), mat(C.vermilion), { position: [0, 0.3, 0.16] }),
  );
}

/* ------------------------------------------------------ 地面與木棧道 */

export function districtGroundParts({ radius = 2.4, tone = C.gravel }: { radius?: number; tone?: string } = {}): PartGroup[] {
  const rocks = [-1, 1].map((parity) => part(
    geo.dodecahedron(0.11, 0),
    mat(parity > 0 ? C.stoneMid : C.stoneDark, { roughness: 0.98, flatShading: true }),
    Array.from({ length: 12 }, (_, i) => (i % 2 === (parity > 0 ? 1 : 0) ? (() => {
      const angle = (i / 12) * Math.PI * 2;
      return {
        position: [Math.cos(angle) * radius * 0.95, 0.03, Math.sin(angle) * radius * 0.95] as PartVec3,
        rotation: [0, angle, 0] as PartVec3,
      };
    })() : null)).filter(Boolean) as PartPose[],
  ));
  return mergeParts(
    part(geo.circle(radius, 12), mat(tone, { roughness: 0.98, flatShading: true }), { position: [0, 0.006, 0], rotation: [-Math.PI / 2, 0, 0] }, { receiveShadow: true }),
    rocks,
  );
}

export function boardwalkParts({ length = 2.6, width = 0.7 }: { length?: number; width?: number } = {}): PartGroup[] {
  const planks = Math.max(4, Math.round(length / 0.28));
  const plankPose = (parity: number): PartPose[] => Array.from({ length: planks }, (_, i) => (i % 2 === parity
    ? { position: [0, 0.06, -length / 2 + (i + 0.5) * (length / planks)] as PartVec3 }
    : null)).filter(Boolean) as PartPose[];
  return mergeParts(
    part(geo.box(width, 0.05, (length / planks) * 0.88), mat(C.wood, { roughness: 0.94, flatShading: true }), plankPose(1), { receiveShadow: true }),
    part(geo.box(width, 0.05, (length / planks) * 0.88), mat(C.woodLight, { roughness: 0.94, flatShading: true }), plankPose(0), { receiveShadow: true }),
    part(geo.box(0.04, 0.04, length), mat(C.woodDark, { roughness: 0.9 }), [
      { position: [-width * 0.46, 0.2, 0] },
      { position: [width * 0.46, 0.2, 0] },
    ]),
    part(geo.box(0.04, 0.24, 0.04), mat(C.woodDark, { roughness: 0.9 }), [-1, 1].flatMap((side) =>
      [-length * 0.4, 0, length * 0.4].map((z) => ({ position: [side * width * 0.46, 0.12, z] as PartVec3 })))),
  );
}
