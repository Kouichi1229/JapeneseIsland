import * as THREE from 'three';

export interface IslandTreesRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

function cherryTree(
  x: number,
  z: number,
  scale: number,
  blossom: number,
  accent: number,
  night: boolean,
): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: night ? 0x3b2a20 : 0x5c4033, roughness: 0.9 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: blossom, roughness: 0.8, flatShading: true });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.78, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 1.25, 10), trunkMat);
  trunk.position.y = 0.62;
  trunk.rotation.z = 0.06;
  trunk.castShadow = true;
  tree.add(trunk);

  [
    { x: 0.32, y: 1.02, z: 0.1, tilt: -0.85 },
    { x: -0.3, y: 1.14, z: -0.1, tilt: 0.85 },
    { x: 0.02, y: 1.2, z: 0.28, tilt: -0.35 },
  ].forEach((branch) => {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.7, 8), trunkMat);
    limb.position.set(branch.x * 0.6, branch.y - 0.18, branch.z);
    limb.rotation.z = branch.tilt;
    limb.castShadow = true;
    tree.add(limb);
  });

  const clusters: [number, number, number, number, boolean][] = [
    [0, 1.55, 0, 0.56, false],
    [0.46, 1.36, 0.14, 0.42, true],
    [-0.44, 1.44, -0.12, 0.44, false],
    [0.16, 1.8, -0.24, 0.34, true],
    [-0.2, 1.76, 0.26, 0.3, false],
  ];
  clusters.forEach(([cx, cy, cz, radius, isAccent]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), isAccent ? accentMat : blossomMat);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  });

  tree.position.set(x, 0.38, z);
  tree.scale.setScalar(scale);
  return tree;
}

/** 多簇粉白櫻花林與緩緩飄落的立體花瓣粒子。 */
export function createCherryGrove(theme: 'milk-tea' | 'night-sea'): IslandTreesRig {
  const group = new THREE.Group();
  const night = theme === 'night-sea';
  const blossom = night ? 0x93c5fd : 0xfbcfe8;
  const accent = night ? 0xa5b4fc : 0xf472b6;

  [
    [-2.1, 1.15, 1.05],
    [2.35, 0.45, 0.9],
    [-1.85, -1.55, 0.82],
    [0.35, -2.0, 0.95],
    [2.35, -1.55, 0.7],
    [-0.55, 1.85, 0.62],
  ].forEach(([x, z, scale]) => {
    group.add(cherryTree(x, z, scale, blossom, accent, night));
  });

  const petals = new THREE.Group();
  const petalMat = new THREE.MeshBasicMaterial({
    color: night ? 0xc7d2fe : 0xfbcfe8,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
  });
  const petalMeshes = Array.from({ length: 28 }, (_, index) => {
    const petal = new THREE.Mesh(new THREE.CircleGeometry(0.055, 6), petalMat);
    const angle = (index / 28) * Math.PI * 2;
    const radius = 0.6 + ((index * 13) % 24) / 10;
    petal.position.set(Math.cos(angle) * radius, 0.7 + ((index * 7) % 20) / 8, Math.sin(angle) * radius);
    petal.rotation.set(-Math.PI / 2, index, angle);
    petals.add(petal);
    return { mesh: petal, speed: 0.12 + ((index * 5) % 9) / 60, phase: angle };
  });
  group.add(petals);

  return {
    group,
    update: (elapsed: number) => {
      petalMeshes.forEach(({ mesh, speed, phase }) => {
        mesh.position.y -= speed * 0.012;
        mesh.position.x += Math.sin(elapsed * 0.8 + phase) * 0.0025;
        mesh.rotation.z += 0.01;
        if (mesh.position.y < 0.36) mesh.position.y = 2.4;
      });
    },
  };
}
