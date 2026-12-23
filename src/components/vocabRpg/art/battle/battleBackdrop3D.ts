import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export interface BattleBackdropRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

function mountain(
  x: number,
  z: number,
  radius: number,
  height: number,
  color: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.ConeGeometry(radius, height, 9, 3),
    new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }),
  );
  mesh.position.set(x, height / 2 - 0.6, z);
  mesh.rotation.y = x * 0.4;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cherryTree(x: number, z: number, scale: number, blossom: number, isNight: boolean): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x3b2a20 : 0x5c4033, roughness: 0.9 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: blossom, roughness: 0.78, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 1.7, 10), trunkMat);
  trunk.position.y = 0.85;
  trunk.rotation.z = 0.08;
  trunk.castShadow = true;
  tree.add(trunk);

  [
    { x: 0.45, y: 1.35, r: 0.34, z: 0.1 },
    { x: -0.4, y: 1.5, r: 0.3, z: -0.12 },
  ].forEach((branch) => {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, 0.9, 8), trunkMat);
    limb.position.set(branch.x * 0.6, branch.y - 0.2, branch.z);
    limb.rotation.z = branch.x > 0 ? -0.8 : 0.8;
    limb.castShadow = true;
    tree.add(limb);
  });

  const clusters: [number, number, number, number][] = [
    [0, 2.05, 0, 0.72],
    [0.55, 1.78, 0.16, 0.52],
    [-0.52, 1.85, -0.12, 0.55],
    [0.18, 2.35, -0.3, 0.44],
    [-0.25, 2.28, 0.34, 0.4],
  ];
  clusters.forEach(([cx, cy, cz, radius]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), blossomMat);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    tree.add(puff);
  });

  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  return tree;
}

function stoneLantern(x: number, z: number, isNight: boolean): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xa8a29e, roughness: 0.95 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.9, 12), stoneMat);
  base.position.y = 0.45;
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.3, 0.3),
    new THREE.MeshStandardMaterial({
      color: isNight ? 0xfef08a : 0xfef3c7,
      emissive: isNight ? 0xf59e0b : 0xfbbf24,
      emissiveIntensity: isNight ? 1.2 : 0.25,
      roughness: 0.5,
    }),
  );
  core.position.y = 1.02;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.28, 4), stoneMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.3;
  [base, core, roof].forEach((mesh) => { mesh.castShadow = true; });
  base.receiveShadow = true;
  group.add(base, core, roof);
  group.position.set(x, 0, z);
  return group;
}

function torii(isNight: boolean): THREE.Group {
  const group = new THREE.Group();
  const vermilion = new THREE.MeshStandardMaterial({ color: isNight ? 0x9f1239 : 0xd94e34, roughness: 0.6 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1f1b18, roughness: 0.55 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.3, metalness: 0.6 });

  [-1.05, 1.05].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 2.9, 16), vermilion);
    pillar.position.set(x, 1.45, 0);
    pillar.castShadow = true;
    group.add(pillar);
  });
  const kasagi = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.2, 0.3), black);
  kasagi.position.y = 2.82;
  const shimaki = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.16, 0.26), vermilion);
  shimaki.position.y = 2.55;
  const nuki = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 0.2), vermilion);
  nuki.position.y = 2.0;
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.52, 0.12), gold);
  plaque.position.set(0, 2.32, 0.14);
  [kasagi, shimaki, nuki, plaque].forEach((mesh) => { mesh.castShadow = true; });
  group.add(kasagi, shimaki, nuki, plaque);
  return group;
}

/** 遠近多層次 3D 山巒、櫻花樹林、石燈籠與朱紅鳥居，拉出強烈景深。 */
export function createBattleBackdrop(theme: 'milk-tea' | 'night-sea'): BattleBackdropRig {
  const group = new THREE.Group();
  const isNight = theme === 'night-sea';

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(16, capSegments(48)),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x0f2a20 : 0x7f9c6a, roughness: 0.96 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.43;
  ground.receiveShadow = true;
  group.add(ground);

  const mountains = new THREE.Group();
  mountains.add(mountain(-4.5, -9.5, 5.2, 4.6, isNight ? 0x1e1b4b : 0xc7b79b));
  mountains.add(mountain(2.5, -10.5, 6.0, 5.4, isNight ? 0x17163d : 0xd7c8b0));
  mountains.add(mountain(7.5, -9.0, 4.0, 3.6, isNight ? 0x24214f : 0xbfae96));
  mountains.add(mountain(-7.5, -7.5, 3.2, 2.8, isNight ? 0x2a2558 : 0xd4c5ad));
  mountains.add(mountain(-1.2, -6.8, 3.4, 2.4, isNight ? 0x1b1a42 : 0xa3b18a));
  mountains.add(mountain(4.2, -6.4, 2.6, 2.0, isNight ? 0x27234f : 0x9fb28a));
  group.add(mountains);

  const toriiGroup = torii(isNight);
  toriiGroup.position.set(0.4, 0, -4.1);
  toriiGroup.scale.setScalar(1.08);
  group.add(toriiGroup);

  const blossom = isNight ? 0x93c5fd : 0xfbcfe8;
  [
    [-3.2, -3.6, 1.12],
    [3.3, -4.2, 1.0],
    [-4.4, -5.6, 0.85],
    [4.7, -6.4, 0.78],
  ].forEach(([x, z, scale]) => {
    group.add(cherryTree(x, z, scale, blossom, isNight));
  });

  group.add(stoneLantern(-2.35, -1.75, isNight));
  group.add(stoneLantern(2.55, -2.1, isNight));

  const dustMat = new THREE.MeshBasicMaterial({
    color: isNight ? 0x64dfdf : 0xfbbf24,
    transparent: true,
    opacity: 0.7,
  });
  const dusts: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i += 1) {
    const dust = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), dustMat);
    dust.position.set((i % 7 - 3) * 1.1, 0.7 + (i % 5) * 0.5, -2.5 - (i % 4) * 1.4);
    dusts.push(dust);
    group.add(dust);
  }

  return {
    group,
    update: (elapsed: number) => {
      dusts.forEach((dust, index) => {
        dust.position.y += Math.sin(elapsed * 1.4 + index) * 0.0015;
        dust.position.x += Math.cos(elapsed * 0.6 + index) * 0.001;
      });
    },
  };
}
