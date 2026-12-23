import * as THREE from 'three';

export interface ShopEnvironmentRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

function stoneMaterial(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0.02 });
}

/** 和風石板地面：交錯灰階石板，比單色平面更有質感。 */
function createStonePatio(): THREE.Group {
  const patio = new THREE.Group();
  patio.name = 'teashop_stone_patio';
  const tones = [0x9ca3af, 0xa8a29e, 0x8b8681, 0xb3aca4];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.06, 0.44),
        stoneMaterial(tones[(row * 3 + col) % tones.length]),
      );
      slab.position.set(-2.2 + col * 0.55, -0.03, -1.2 + row * 0.5);
      slab.receiveShadow = true;
      patio.add(slab);
    }
  }
  return patio;
}

function createCherryTree(x: number, z: number, scale: number): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.09, 0.85, 7),
    new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 }),
  );
  trunk.position.y = 0.42;
  tree.add(trunk);

  const blossoms = [
    { p: [0, 0.95, 0] as const, r: 0.34, c: 0xfbcfe8 },
    { p: [-0.22, 0.82, 0.05] as const, r: 0.24, c: 0xf9a8d4 },
    { p: [0.24, 0.85, -0.04] as const, r: 0.26, c: 0xfbcfe8 },
    { p: [0.05, 1.12, 0.06] as const, r: 0.2, c: 0xf472b6 },
  ];
  for (const blossom of blossoms) {
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(blossom.r, 10, 8),
      new THREE.MeshStandardMaterial({ color: blossom.c, roughness: 0.85 }),
    );
    crown.position.set(blossom.p[0], blossom.p[1], blossom.p[2]);
    crown.castShadow = true;
    tree.add(crown);
  }
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  return tree;
}

/** 暖光石燈籠：火袋帶自發光，入夜後成為攤位的暖色光點。 */
function createStoneLantern(x: number, z: number, isNight: boolean): { group: THREE.Group; flame: THREE.MeshStandardMaterial } {
  const lantern = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0x8f8a82, roughness: 0.95 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.3), stone);
  base.position.y = 0.04;
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.42, 8), stone);
  pillar.position.y = 0.28;
  const flame = new THREE.MeshStandardMaterial({
    color: 0xffe4b5,
    emissive: 0xf97316,
    emissiveIntensity: isNight ? 0.95 : 0.42,
    roughness: 0.6,
  });
  const lightBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.24), flame);
  lightBox.position.y = 0.58;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 4), stone);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.75;
  lantern.add(base, pillar, lightBox, roof);
  lantern.position.set(x, 0, z);
  return { group: lantern, flame };
}

/** 遠山雲霧：淡藍色山巒與半透明雲帶，襯出晨曦／星空的縱深。 */
function createMistyMountains(isNight: boolean): THREE.Group {
  const mountains = new THREE.Group();
  const ridge = [0x7c93a8, 0x91a6b8, 0xa7b8c6];
  ridge.forEach((color, index) => {
    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(3.2 - index * 0.5, 2.4 - index * 0.4, 5),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: isNight ? 0.32 : 0.45, fog: false }),
    );
    peak.position.set(-2.6 + index * 2.4, 0.8, -7.2 - index * 0.4);
    mountains.add(peak);
  });
  const cloudMat = new THREE.MeshBasicMaterial({ color: isNight ? 0xc7d2fe : 0xffffff, transparent: true, opacity: 0.34, fog: false });
  [[-2.4, 1.5, -4.4], [0.4, 1.75, -5.1], [2.5, 1.35, -4.6]].forEach(([x, y, z]) => {
    const cloud = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 8), cloudMat);
    cloud.scale.set(1.9, 0.4, 0.8);
    cloud.position.set(x, y, z);
    mountains.add(cloud);
  });
  return mountains;
}

/** 攤位周邊環境：石板地、兩側櫻花樹、暖光石燈籠與遠山雲霧。 */
export function createShopEnvironment(theme: 'milk-tea' | 'night-sea'): ShopEnvironmentRig {
  const isNight = theme === 'night-sea';
  const group = new THREE.Group();
  group.name = 'teashop_environment';
  group.add(createStonePatio());
  group.add(createMistyMountains(isNight));

  group.add(createCherryTree(-2.55, -1.35, 1.15));
  group.add(createCherryTree(2.55, -1.4, 1.05));
  group.add(createCherryTree(-2.95, -0.15, 0.82));
  group.add(createCherryTree(2.95, -0.2, 0.78));

  const leftLamp = createStoneLantern(-2.05, 0.75, isNight);
  const rightLamp = createStoneLantern(2.05, 0.75, isNight);
  group.add(leftLamp.group, rightLamp.group);

  return {
    group,
    update: (elapsed: number) => {
      const flicker = 0.06 * Math.sin(elapsed * 5.4) + 0.04 * Math.sin(elapsed * 9.1);
      leftLamp.flame.emissiveIntensity = (isNight ? 0.95 : 0.42) + flicker;
      rightLamp.flame.emissiveIntensity = (isNight ? 0.95 : 0.42) - flicker;
    },
  };
}
