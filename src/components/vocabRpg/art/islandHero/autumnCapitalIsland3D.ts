/**
 * 第二章「秋楓古都」浮空島：青石板浮島、深褐木造町家、石燈籠與紅橙漸層楓樹。
 * 與第一章的櫻花新手村共用鏡頭框架，但地形、建築與植栽全部獨立建構。
 */
import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export interface AutumnCapitalRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

const STONE = { day: 0x78716c, night: 0x292524 } as const;
const COBBLE = { day: 0x9ca3af, night: 0x44403c } as const;
const WOOD = { day: 0x4a2f1b, night: 0x241812 } as const;
const PLASTER = { day: 0xf3ead8, night: 0x3a322b } as const;
const TILE = { day: 0x334155, night: 0x0f172a } as const;
const MAPLE = [0xdc2626, 0xef4444, 0xf97316, 0xfbbf24] as const;

function pick(pair: { day: number; night: number }, night: boolean): number {
  return night ? pair.night : pair.day;
}

function stoneLayer(profile: readonly (readonly [number, number])[], color: number): THREE.Mesh {
  const points = profile.map(([radius, y]) => new THREE.Vector2(radius, y));
  const mesh = new THREE.Mesh(
    new THREE.LatheGeometry(points, 9),
    new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function stoneLantern(night: boolean): THREE.Group {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: pick(COBBLE, night), roughness: 0.96 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.18, 8), stone);
  base.position.y = 0.09;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 8), stone);
  shaft.position.y = 0.34;
  const firebox = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xf59e0b, emissiveIntensity: night ? 1.5 : 0.85 }),
  );
  firebox.position.y = 0.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 4), stone);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.78;
  [base, shaft, firebox, roof].forEach((mesh) => { mesh.castShadow = true; });
  group.add(base, shaft, firebox, roof);
  return group;
}

function machiya(night: boolean, scale: number): THREE.Group {
  const house = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: pick(WOOD, night), roughness: 0.82 });
  const plaster = new THREE.MeshStandardMaterial({ color: pick(PLASTER, night), roughness: 0.9 });
  const tile = new THREE.MeshStandardMaterial({ color: pick(TILE, night), roughness: 0.62, metalness: 0.1 });
  const glow = new THREE.MeshStandardMaterial({
    color: 0xfff3d1,
    emissive: 0xf59e0b,
    emissiveIntensity: night ? 1.6 : 0.7,
    roughness: 0.5,
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.05), wood);
  floor.position.y = 0.07;
  floor.castShadow = true;
  floor.receiveShadow = true;
  house.add(floor);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.86, 0.94), plaster);
  upper.position.y = 0.58;
  upper.castShadow = true;
  house.add(upper);

  [[-0.68, -0.46], [0.68, -0.46], [-0.68, 0.46], [0.68, 0.46]].forEach(([x, z]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.02, 0.09), wood);
    post.position.set(x, 0.51, z);
    post.castShadow = true;
    house.add(post);
  });

  const lattice = new THREE.Group();
  for (let i = 0; i < 4; i += 1) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.03), wood);
    bar.position.set(-0.36 + i * 0.24, 0.62, 0.48);
    lattice.add(bar);
  }
  const shoji = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.54, 0.02), glow);
  shoji.position.set(0, 0.62, 0.465);
  house.add(shoji, lattice);

  const roof = new THREE.Group();
  const slope = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 1.34), tile);
  slope.position.y = 1.09;
  slope.rotation.x = 0.06;
  slope.castShadow = true;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.12, 0.16), tile);
  ridge.position.set(0, 1.18, 0);
  ridge.castShadow = true;
  const eave = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.12), tile);
  eave.position.set(0, 1.0, 0.66);
  roof.add(slope, ridge, eave);
  house.add(roof);

  const noren = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.32, 0.02),
    new THREE.MeshStandardMaterial({ color: night ? 0x1e1b4b : 0x1e3a8a, roughness: 0.92 }),
  );
  noren.position.set(0, 0.78, 0.5);
  house.add(noren);

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xf97316,
      emissiveIntensity: night ? 1.6 : 0.9,
      roughness: 0.45,
    }),
  );
  lantern.position.set(0.55, 0.86, 0.56);
  lantern.scale.y = 1.2;
  lantern.castShadow = true;
  house.add(lantern);
  house.userData.lantern = lantern;

  house.scale.setScalar(scale);
  return house;
}

function mapleTree(night: boolean, scale: number): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: night ? 0x2a1a12 : 0x5b3a24, roughness: 0.92 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 1.15, 8), trunkMat);
  trunk.position.y = 0.58;
  trunk.castShadow = true;
  tree.add(trunk);

  [[0.24, 1.02], [-0.2, 1.12], [0, 1.3]].forEach(([x, y], index) => {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.62, 7), trunkMat);
    limb.position.set(x * 0.7, y - 0.16, (index - 1) * 0.12);
    limb.rotation.z = (index - 1) * 0.6;
    limb.castShadow = true;
    tree.add(limb);
  });

  const clusters: [number, number, number, number, number][] = [
    [0, 1.5, 0, 0.5, 1],
    [0.42, 1.36, 0.12, 0.38, 2],
    [-0.4, 1.42, -0.1, 0.4, 0],
    [0.12, 1.72, -0.18, 0.32, 3],
    [-0.18, 1.66, 0.24, 0.28, 2],
  ];
  clusters.forEach(([x, y, z, radius, tone]) => {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(radius, 1),
      new THREE.MeshStandardMaterial({
        color: night ? MAPLE[(tone + 1) % MAPLE.length] : MAPLE[tone],
        roughness: 0.85,
        flatShading: true,
      }),
    );
    puff.position.set(x, y, z);
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  });

  tree.scale.setScalar(scale);
  return tree;
}

/** 第二章浮空島：青石板基座、町家街屋、石燈籠、楓樹林與飄落楓葉。 */
export function createAutumnCapitalIsland(theme: 'milk-tea' | 'night-sea'): AutumnCapitalRig {
  const group = new THREE.Group();
  const night = theme === 'night-sea';

  group.add(
    stoneLayer([[0.02, -1.5], [1.55, -1.12], [2.4, -0.56], [2.68, -0.1], [2.66, 0], [0.02, 0.02]], pick({ day: 0x57534e, night: 0x1c1917 }, night)),
    stoneLayer([[0.02, -2.7], [0.95, -2.2], [1.7, -1.56], [1.95, -1.2], [0.02, -1.18]], pick({ day: 0x44403c, night: 0x171412 }, night)),
    stoneLayer([[0.02, -3.9], [0.6, -3.2], [1.05, -2.6], [1.15, -2.4], [0.02, -2.38]], pick({ day: 0x292524, night: 0x0c0a09 }, night)),
  );

  const paving = new THREE.Mesh(
    new THREE.CylinderGeometry(2.88, 2.76, 0.34, capSegments(36)),
    new THREE.MeshStandardMaterial({ color: pick(STONE, night), roughness: 0.95 }),
  );
  paving.position.y = 0.16;
  paving.castShadow = true;
  paving.receiveShadow = true;
  group.add(paving);

  const cobbleMat = new THREE.MeshStandardMaterial({ color: pick(COBBLE, night), roughness: 0.98 });
  for (let i = 0; i < 14; i += 1) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.32), cobbleMat);
    slab.position.set(Math.sin(i * 0.45) * 0.7, 0.35, 2.25 - i * 0.34);
    slab.rotation.y = Math.sin(i * 0.6) * 0.22;
    slab.receiveShadow = true;
    group.add(slab);
  }

  const wallMat = new THREE.MeshStandardMaterial({ color: pick({ day: 0x8a807a, night: 0x292524 }, night), roughness: 0.96 });
  for (let i = 0; i < 3; i += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.9 - i * 0.16, 0.12, 0.3), wallMat);
    step.position.set(0, 0.38 + i * 0.1, 2.35 - i * 0.26);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  const houses: THREE.Group[] = [
    machiya(night, 0.82),
    machiya(night, 0.72),
    machiya(night, 0.64),
  ];
  houses[0].position.set(-1.35, 0.34, -0.72);
  houses[0].rotation.y = 0.42;
  houses[1].position.set(1.35, 0.34, -0.6);
  houses[1].rotation.y = -0.5;
  houses[2].position.set(0.15, 0.34, -1.75);
  houses[2].rotation.y = 0.08;
  group.add(...houses);

  const lanterns: THREE.Group[] = [
    stoneLantern(night),
    stoneLantern(night),
    stoneLantern(night),
  ];
  lanterns[0].position.set(1.95, 0.32, 0.9);
  lanterns[1].position.set(-1.95, 0.32, 1.0);
  lanterns[2].position.set(0.45, 0.32, 2.15);
  group.add(...lanterns);

  const grove = new THREE.Group();
  ([
    [-2.05, 0.55, 0.95],
    [2.25, -0.15, 0.82],
    [-1.7, -1.5, 0.74],
    [0.95, -1.95, 0.7],
    [2.2, 1.6, 0.6],
  ] as [number, number, number][]).forEach(([x, z, scale]) => {
    const tree = mapleTree(night, scale);
    tree.position.set(x, 0.34, z);
    grove.add(tree);
  });
  group.add(grove);

  const leafMat = new THREE.MeshBasicMaterial({ color: night ? 0xf97316 : 0xea580c, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const leaves = Array.from({ length: 24 }, (_, index) => {
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.055, 5), leafMat);
    const angle = (index / 24) * Math.PI * 2;
    const radius = 0.7 + ((index * 11) % 22) / 10;
    leaf.position.set(Math.cos(angle) * radius, 0.9 + ((index * 7) % 18) / 8, Math.sin(angle) * radius);
    leaf.rotation.set(-Math.PI / 2.2, index, angle);
    group.add(leaf);
    return { mesh: leaf, speed: 0.1 + ((index * 5) % 8) / 70, phase: angle };
  });

  const mistMat = new THREE.MeshStandardMaterial({
    color: night ? 0x7c2d12 : 0xffe4c4,
    transparent: true,
    opacity: night ? 0.3 : 0.55,
    emissive: night ? 0x7c2d12 : 0xf97316,
    emissiveIntensity: night ? 0.3 : 0.18,
    roughness: 1,
    flatShading: true,
  });
  const mistOrbit = new THREE.Group();
  const mists = Array.from({ length: 4 }, (_, index) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 + (index % 2) * 0.16, 1), mistMat);
    const angle = (index / 4) * Math.PI * 2;
    puff.position.set(Math.cos(angle) * 3.1, -1.65 - (index % 2) * 0.35, Math.sin(angle) * 2.1);
    puff.scale.y = 0.6;
    mistOrbit.add(puff);
    return puff;
  });
  group.add(mistOrbit);

  return {
    group,
    update: (elapsed: number) => {
      houseLanternGlow(houses, elapsed);
      lanterns.forEach((lantern, index) => {
        lantern.rotation.z = Math.sin(elapsed * 0.9 + index) * 0.03;
      });
      leaves.forEach(({ mesh, speed, phase }) => {
        mesh.position.y -= speed * 0.012;
        mesh.position.x += Math.sin(elapsed * 0.7 + phase) * 0.0022;
        mesh.rotation.z += 0.012;
        if (mesh.position.y < 0.34) mesh.position.y = 2.3;
      });
      mistOrbit.rotation.y = elapsed * 0.06;
      mists.forEach((puff, index) => {
        puff.position.y += Math.sin(elapsed * 0.7 + index) * 0.0011;
      });
    },
  };
}

function houseLanternGlow(houses: readonly THREE.Group[], elapsed: number) {
  houses.forEach((house, index) => {
    const lantern = house.userData.lantern as THREE.Mesh | undefined;
    const material = lantern?.material as THREE.MeshStandardMaterial | undefined;
    if (material) material.emissiveIntensity = 0.85 + Math.sin(elapsed * 2 + index) * 0.18;
  });
}
