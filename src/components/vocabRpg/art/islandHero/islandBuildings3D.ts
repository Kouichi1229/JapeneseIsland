import * as THREE from 'three';

export interface IslandBuildingsRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

const VERMILION = 0xd94e34;
const BLACK_LACQUER = 0x1f1b18;
const GOLD = 0xf2c14e;
const INDIGO = 0x1e3a8a;

interface ToriiOptions {
  scale: number;
  night: boolean;
}

function torii({ scale, night }: ToriiOptions): THREE.Group {
  const group = new THREE.Group();
  const vermilion = new THREE.MeshStandardMaterial({ color: night ? 0x9f1239 : VERMILION, roughness: 0.6 });
  const black = new THREE.MeshStandardMaterial({ color: BLACK_LACQUER, roughness: 0.5 });
  const gold = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.28, metalness: 0.7 });

  [-0.72, 0.72].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 1.7, 14), vermilion);
    pillar.position.set(x, 0.85, 0);
    pillar.castShadow = true;
    group.add(pillar);
  });
  const kasagi = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.13, 0.22), black);
  kasagi.position.y = 1.72;
  const shimaki = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.1, 0.18), vermilion);
  shimaki.position.y = 1.56;
  const nuki = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.14), vermilion);
  nuki.position.y = 1.22;
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.08), gold);
  plaque.position.set(0, 1.4, 0.1);
  [kasagi, shimaki, nuki, plaque].forEach((mesh) => { mesh.castShadow = true; });
  group.add(kasagi, shimaki, nuki, plaque);
  group.scale.setScalar(scale);
  return group;
}

function glazedRoof(radius: number, height: number, night: boolean): THREE.Group {
  const roof = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: night ? 0x312e81 : INDIGO,
    roughness: 0.42,
    metalness: 0.18,
    emissive: night ? 0x1e1b4b : 0x000000,
    emissiveIntensity: night ? 0.5 : 0,
  });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.22, radius, height, 4, 1), material);
  cone.rotation.y = Math.PI / 4;
  cone.castShadow = true;
  cone.receiveShadow = true;
  roof.add(cone);

  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 6), material);
    tip.position.set(Math.cos(angle) * radius * 0.92, height * 0.22, Math.sin(angle) * radius * 0.92);
    tip.rotation.z = Math.cos(angle) * -0.7;
    tip.rotation.x = Math.sin(angle) * 0.7;
    tip.castShadow = true;
    roof.add(tip);
  }
  return roof;
}

function hangingLantern(night: boolean, x: number, y: number, z: number): THREE.Group {
  const group = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6),
    new THREE.MeshStandardMaterial({ color: 0x3f3f46 }),
  );
  cord.position.y = 0.11;
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 12),
    new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xf97316,
      emissiveIntensity: night ? 1.4 : 0.7,
      roughness: 0.5,
    }),
  );
  body.scale.y = 1.25;
  body.castShadow = true;
  group.add(cord, body);
  group.position.set(x, y, z);
  return group;
}

function pagoda(night: boolean): THREE.Group {
  const tower = new THREE.Group();
  const plaster = new THREE.MeshStandardMaterial({ color: night ? 0x312e81 : 0xfef3c7, roughness: 0.8 });
  const timber = new THREE.MeshStandardMaterial({ color: night ? 0x7f1d1d : 0x8b3a2b, roughness: 0.7 });
  const gold = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.25, metalness: 0.8 });
  const lanterns: THREE.Group[] = [];

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.22, 8), plaster);
  base.position.y = 0.11;
  base.castShadow = true;
  base.receiveShadow = true;
  tower.add(base);

  const tiers = [
    { y: 0.34, radius: 0.82, height: 0.52, roof: 0.98, roofH: 0.34 },
    { y: 0.9, radius: 0.64, height: 0.46, roof: 0.82, roofH: 0.3 },
    { y: 1.4, radius: 0.48, height: 0.4, roof: 0.66, roofH: 0.28 },
  ];
  tiers.forEach((tier, index) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(tier.radius, tier.radius * 1.08, tier.height, 8), plaster);
    body.position.y = tier.y + tier.height / 2;
    body.castShadow = true;
    tower.add(body);

    const roof = glazedRoof(tier.roof, tier.roofH, night);
    roof.position.y = tier.y + tier.height + tier.roofH / 2;
    tower.add(roof);

    [Math.PI * 0.25, Math.PI * 0.75].forEach((angle) => {
      const lantern = hangingLantern(night, Math.cos(angle) * tier.roof * 0.82, tier.y + tier.height + 0.02, Math.sin(angle) * tier.roof * 0.82);
      lanterns.push(lantern);
      tower.add(lantern);
    });

    if (index === 0) {
      [-0.5, 0.5].forEach((x) => {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.1, tier.height, 0.1), timber);
        beam.position.set(x, tier.y + tier.height / 2, 0.42);
        beam.castShadow = true;
        tower.add(beam);
      });
    }
  });

  const sorin = new THREE.Group();
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.62, 8), gold);
  spire.position.y = 0.3;
  spire.castShadow = true;
  sorin.add(spire);
  [0.18, 0.28, 0.38, 0.48].forEach((y, index) => {
    const disc = new THREE.Mesh(new THREE.TorusGeometry(0.12 - index * 0.012, 0.014, 6, 20), gold);
    disc.rotation.x = Math.PI / 2;
    disc.position.y = y;
    disc.castShadow = true;
    sorin.add(disc);
  });
  const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), gold);
  jewel.position.y = 0.64;
  jewel.castShadow = true;
  sorin.add(jewel);
  sorin.position.y = 1.66;
  tower.add(sorin);

  tower.userData.lanterns = lanterns;
  tower.userData.sorin = sorin;
  return tower;
}

function teaPavilion(night: boolean): THREE.Group {
  const pavilion = new THREE.Group();
  const redWood = new THREE.MeshStandardMaterial({ color: night ? 0x991b1b : 0xb23a2a, roughness: 0.65 });
  const roofMat = new THREE.MeshStandardMaterial({ color: night ? 0x1e1b4b : 0x334155, roughness: 0.6 });
  const norenMat = new THREE.MeshStandardMaterial({ color: night ? 0x312e81 : INDIGO, roughness: 0.9, side: THREE.DoubleSide });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.2), redWood);
  floor.position.y = 0.06;
  floor.castShadow = true;
  floor.receiveShadow = true;
  pavilion.add(floor);

  [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.5], [0.62, 0.5]].forEach(([x, z]) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.15, 10), redWood);
    pillar.position.set(x, 0.63, z);
    pillar.castShadow = true;
    pavilion.add(pillar);
  });

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.56, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.42;
  roof.castShadow = true;
  pavilion.add(roof);

  [-0.4, 0, 0.4].forEach((x) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.03), norenMat);
    panel.position.set(x, 1.02, 0.52);
    panel.castShadow = true;
    pavilion.add(panel);
  });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.4), redWood);
  seat.position.set(0, 0.32, -0.06);
  seat.castShadow = true;
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.075, 0.09, 16),
    new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.5 }),
  );
  bowl.position.set(0.12, 0.42, 0.03);
  bowl.castShadow = true;
  const kettle = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.4, metalness: 0.5 }),
  );
  kettle.position.set(-0.16, 0.44, 0.02);
  kettle.castShadow = true;
  pavilion.add(seat, bowl, kettle);

  const lantern = hangingLantern(night, 0, 1.12, 0.34);
  pavilion.add(lantern);
  pavilion.userData.lantern = lantern;
  return pavilion;
}

function stoneLantern(night: boolean): THREE.Group {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: night ? 0x475569 : 0xa8a29e, roughness: 0.95 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.36, 10), stone);
  base.position.y = 0.18;
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.16, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: night ? 1.2 : 0.45 }),
  );
  core.position.y = 0.44;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 4), stone);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.58;
  [base, core, roof].forEach((mesh) => { mesh.castShadow = true; });
  group.add(base, core, roof);
  return group;
}

/** 千本鳥居階梯、三層和風修行塔、開放式行前茶亭與石燈籠。 */
export function createIslandBuildings(theme: 'milk-tea' | 'night-sea'): IslandBuildingsRig {
  const group = new THREE.Group();
  const night = theme === 'night-sea';

  const stairs = new THREE.Group();
  const stepMat = new THREE.MeshStandardMaterial({ color: night ? 0x334155 : 0xcbbfae, roughness: 0.95 });
  for (let i = 0; i < 4; i += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.7 - i * 0.12, 0.12, 0.26), stepMat);
    step.position.set(0, 0.42 + i * 0.1, 2.15 - i * 0.24);
    step.receiveShadow = true;
    step.castShadow = true;
    stairs.add(step);
  }
  const toriiSpecs = [
    { z: 2.0, y: 0.48, scale: 0.92 },
    { z: 1.34, y: 0.78, scale: 0.8 },
    { z: 0.7, y: 1.08, scale: 0.68 },
  ];
  toriiSpecs.forEach((spec) => {
    const gate = torii({ scale: spec.scale, night });
    gate.position.set(0, spec.y, spec.z);
    stairs.add(gate);
  });
  group.add(stairs);

  const tower = pagoda(night);
  tower.position.set(-1.45, 0.36, -0.95);
  group.add(tower);

  const pavilion = teaPavilion(night);
  pavilion.position.set(1.55, 0.36, 0.55);
  pavilion.rotation.y = -0.55;
  group.add(pavilion);

  const lantern = stoneLantern(night);
  lantern.position.set(2.2, 0.38, -1.35);
  group.add(lantern);

  const lanterns = tower.userData.lanterns as THREE.Group[];
  const sorin = tower.userData.sorin as THREE.Group;

  return {
    group,
    update: (elapsed: number) => {
      lanterns.forEach((item, index) => {
        item.rotation.z = Math.sin(elapsed * 1.6 + index) * 0.14;
        item.position.y += Math.sin(elapsed * 2.4 + index) * 0.0006;
      });
      sorin.rotation.y = elapsed * 0.18;
    },
  };
}
