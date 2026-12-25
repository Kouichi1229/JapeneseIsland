/**
 * 第三章「紫金神域」浮空島：深紫岩基座、注連繩結界石柱陣、紫金神社殿閣、
 * 漂浮金色光塵與暮紫光暈。與前兩章的村落、町家島採完全不同的幾何與配色。
 */
import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export interface DivineRealmRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

const ROCK = { day: 0x3b0764, night: 0x1e0b36 } as const;
const ROCK_DEEP = { day: 0x2e1065, night: 0x120624 } as const;
const ROCK_EDGE = { day: 0x4c1d95, night: 0x2e1065 } as const;
const LACQUER = { day: 0x581c87, night: 0x2a1148 } as const;
const GOLD = 0xf5c542;

function pick(pair: { day: number; night: number }, night: boolean): number {
  return night ? pair.night : pair.day;
}

function purpleLayer(profile: readonly (readonly [number, number])[], color: number): THREE.Mesh {
  const points = profile.map(([radius, y]) => new THREE.Vector2(radius, y));
  const mesh = new THREE.Mesh(
    new THREE.LatheGeometry(points, 9),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.94,
      metalness: 0.12,
      emissive: 0x3b0764,
      emissiveIntensity: 0.22,
      flatShading: true,
    }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function shidePaper(): THREE.Group {
  const shide = new THREE.Group();
  const paper = new THREE.MeshStandardMaterial({ color: 0xfaf5ff, roughness: 0.9, side: THREE.DoubleSide });
  for (let index = 0; index < 3; index += 1) {
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.012), paper);
    fold.position.set(index % 2 === 0 ? 0.04 : -0.04, -0.08 - index * 0.1, 0);
    fold.rotation.z = index % 2 === 0 ? 0.42 : -0.42;
    fold.castShadow = true;
    shide.add(fold);
  }
  return shide;
}

function barrierPillar(night: boolean, height: number): THREE.Group {
  const pillar = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({
    color: pick(ROCK_EDGE, night),
    roughness: 0.88,
    metalness: 0.18,
    emissive: 0x7c3aed,
    emissiveIntensity: 0.25,
  });
  const gold = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.26, metalness: 0.85 });
  const rope = new THREE.MeshStandardMaterial({ color: 0xe7d9a7, roughness: 0.95 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.2, 8), stone);
  base.position.y = 0.1;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, height, 8), stone);
  shaft.position.y = height / 2 + 0.18;
  const shimenawa = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 6, 16), rope);
  shimenawa.rotation.x = Math.PI / 2;
  shimenawa.position.y = height + 0.06;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 4), gold);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = height + 0.26;
  const shide = shidePaper();
  shide.position.set(0.1, height - 0.04, 0);
  shide.rotation.y = 0.35;
  [base, shaft, shimenawa, cap].forEach((mesh) => { mesh.castShadow = true; });
  pillar.add(base, shaft, shimenawa, cap, shide);
  pillar.userData.shimenawa = shimenawa;
  pillar.userData.shide = shide;
  return pillar;
}

function shrineHall(night: boolean): THREE.Group {
  const hall = new THREE.Group();
  const lacquer = new THREE.MeshStandardMaterial({
    color: pick(LACQUER, night),
    roughness: 0.5,
    metalness: 0.35,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.35,
  });
  const gold = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.24, metalness: 0.9 });
  const plaster = new THREE.MeshStandardMaterial({ color: pick({ day: 0xf5ecff, night: 0x3b2a5e }, night), roughness: 0.85 });

  const platform = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.2, 8), plaster);
  platform.position.y = 0.1;
  platform.castShadow = true;
  platform.receiveShadow = true;
  hall.add(platform);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.86, 1.1), plaster);
  body.position.y = 0.62;
  body.castShadow = true;
  hall.add(body);

  [[-0.72, -0.5], [0.72, -0.5], [-0.72, 0.5], [0.72, 0.5]].forEach(([x, z]) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.0, 8), lacquer);
    pillar.position.set(x, 0.6, z);
    pillar.castShadow = true;
    hall.add(pillar);
  });

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.66, 0.04),
    new THREE.MeshStandardMaterial({
      color: 0xfff7d6,
      emissive: GOLD,
      emissiveIntensity: night ? 1.5 : 0.85,
      roughness: 0.4,
    }),
  );
  door.position.set(0, 0.6, 0.56);
  hall.add(door);

  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 1.34, 0.52, 4), gold);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.36;
  roof.castShadow = true;
  hall.add(roof);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.12), gold);
  ridge.position.y = 1.63;
  hall.add(ridge);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.035, 8, capSegments(48)),
    new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 1.1, roughness: 0.3, metalness: 0.7 }),
  );
  halo.rotation.x = Math.PI / 2.2;
  halo.position.y = 1.2;
  hall.add(halo);
  hall.userData.halo = halo;
  return hall;
}

function sacredTorii(night: boolean): THREE.Group {
  const torii = new THREE.Group();
  const lacquer = new THREE.MeshStandardMaterial({
    color: pick({ day: 0x7c2d92, night: 0x4c1d95 }, night),
    roughness: 0.5,
    metalness: 0.4,
    emissive: 0x581c87,
    emissiveIntensity: 0.3,
  });
  const gold = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.24, metalness: 0.9 });
  [-0.62, 0.62].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.5, 10), lacquer);
    pillar.position.set(x, 0.75, 0);
    pillar.castShadow = true;
    torii.add(pillar);
  });
  const kasagi = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.12, 0.2), gold);
  kasagi.position.y = 1.56;
  const nuki = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.12), gold);
  nuki.position.y = 1.16;
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.06), gold);
  plaque.position.set(0, 1.34, 0.08);
  [kasagi, nuki, plaque].forEach((mesh) => { mesh.castShadow = true; });
  torii.add(kasagi, nuki, plaque);
  return torii;
}

/** 第三章浮空島：紫金神域結界、神社殿閣、注連繩石柱與漂浮金色光塵。 */
export function createDivineRealmIsland(theme: 'milk-tea' | 'night-sea'): DivineRealmRig {
  const group = new THREE.Group();
  const night = theme === 'night-sea';

  group.add(
    purpleLayer([[0.02, -1.5], [1.55, -1.12], [2.4, -0.56], [2.7, -0.1], [2.68, 0], [0.02, 0.02]], pick(ROCK, night)),
    purpleLayer([[0.02, -2.8], [0.95, -2.25], [1.7, -1.58], [1.95, -1.2], [0.02, -1.18]], pick(ROCK_DEEP, night)),
    purpleLayer([[0.02, -4.05], [0.6, -3.3], [1.05, -2.65], [1.18, -2.4], [0.02, -2.38]], pick(ROCK_EDGE, night)),
  );

  const altar = new THREE.Mesh(
    new THREE.CylinderGeometry(2.9, 2.78, 0.3, capSegments(36)),
    new THREE.MeshStandardMaterial({
      color: pick({ day: 0x4c1d95, night: 0x241046 }, night),
      roughness: 0.78,
      metalness: 0.3,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.25,
    }),
  );
  altar.position.y = 0.14;
  altar.castShadow = true;
  altar.receiveShadow = true;
  group.add(altar);

  const ringMat = new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 1.05, roughness: 0.3, metalness: 0.8 });
  const barrierRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.03, 8, capSegments(64)), ringMat);
  barrierRing.rotation.x = Math.PI / 2;
  barrierRing.position.y = 0.33;
  group.add(barrierRing);

  const pillars = Array.from({ length: 6 }, (_, index) => {
    const pillar = barrierPillar(night, 0.95 + (index % 2) * 0.18);
    const angle = (index / 6) * Math.PI * 2 + Math.PI / 6;
    pillar.position.set(Math.cos(angle) * 2.2, 0.32, Math.sin(angle) * 2.2);
    pillar.rotation.y = -angle;
    group.add(pillar);
    return pillar;
  });

  const hall = shrineHall(night);
  hall.position.set(0, 0.32, -0.85);
  hall.rotation.y = 0.12;
  group.add(hall);

  const gate = sacredTorii(night);
  gate.position.set(0, 0.34, 1.95);
  gate.scale.setScalar(0.92);
  group.add(gate);

  const stairMat = new THREE.MeshStandardMaterial({
    color: pick({ day: 0x6d28d9, night: 0x2e1065 }, night),
    roughness: 0.8,
    metalness: 0.25,
  });
  for (let index = 0; index < 4; index += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.5 - index * 0.12, 0.1, 0.26), stairMat);
    step.position.set(0, 0.36 + index * 0.09, 2.5 - index * 0.24);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  const dustMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.9 });
  const dust = Array.from({ length: 40 }, (_, index) => {
    const mote = new THREE.Mesh(new THREE.IcosahedronGeometry(0.028 + (index % 3) * 0.01, 0), dustMat);
    const angle = (index / 40) * Math.PI * 2;
    const radius = 0.5 + ((index * 17) % 32) / 11;
    mote.position.set(Math.cos(angle) * radius, 0.5 + ((index * 13) % 30) / 12, Math.sin(angle) * radius);
    group.add(mote);
    return { mesh: mote, speed: 0.16 + ((index * 7) % 9) / 50, phase: angle, baseY: mote.position.y };
  });

  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, capSegments(20), capSegments(16)),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: night ? 0.16 : 0.1, side: THREE.BackSide }),
  );
  aura.position.y = 1.1;
  group.add(aura);

  const veilMat = new THREE.MeshStandardMaterial({
    color: night ? 0x6d28d9 : 0xc4b5fd,
    transparent: true,
    opacity: night ? 0.26 : 0.2,
    emissive: 0x8b5cf6,
    emissiveIntensity: night ? 0.5 : 0.28,
    roughness: 1,
    flatShading: true,
  });
  const veilOrbit = new THREE.Group();
  const veils = Array.from({ length: 5 }, (_, index) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62 + (index % 2) * 0.2, 1), veilMat);
    const angle = (index / 5) * Math.PI * 2;
    puff.position.set(Math.cos(angle) * 3.2, -1.7 - (index % 2) * 0.4, Math.sin(angle) * 2.2);
    puff.scale.y = 0.55;
    veilOrbit.add(puff);
    return puff;
  });
  group.add(veilOrbit);

  const halo = hall.userData.halo as THREE.Mesh;

  return {
    group,
    update: (elapsed: number) => {
      hall.rotation.y = 0.12 + Math.sin(elapsed * 0.3) * 0.02;
      (halo.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.9 + Math.sin(elapsed * 1.4) * 0.35;
      halo.rotation.z = elapsed * 0.16;
      barrierRing.rotation.z = elapsed * 0.1;
      aura.scale.setScalar(1 + Math.sin(elapsed * 0.8) * 0.035);
      pillars.forEach((pillar, index) => {
        const shide = pillar.userData.shide as THREE.Group;
        const rope = pillar.userData.shimenawa as THREE.Mesh;
        shide.rotation.z = Math.sin(elapsed * 1.5 + index) * 0.14;
        rope.rotation.z = Math.sin(elapsed * 1.1 + index) * 0.08;
      });
      dust.forEach(({ mesh, speed, phase, baseY }) => {
        mesh.position.y = baseY + Math.sin(elapsed * speed * 2 + phase) * 0.18;
        mesh.rotation.y += 0.01;
      });
      veilOrbit.rotation.y = elapsed * 0.05;
      veils.forEach((puff, index) => {
        puff.position.y += Math.sin(elapsed * 0.6 + index) * 0.0012;
      });
    },
  };
}
