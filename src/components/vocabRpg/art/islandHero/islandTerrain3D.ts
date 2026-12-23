import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export interface IslandTerrainRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

function rockLayer(profile: readonly (readonly [number, number])[], color: number): THREE.Mesh {
  const points = profile.map(([radius, y]) => new THREE.Vector2(radius, y));
  const mesh = new THREE.Mesh(
    new THREE.LatheGeometry(points, 9),
    new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function satelliteIslet(theme: 'milk-tea' | 'night-sea', scale: number): THREE.Group {
  const group = new THREE.Group();
  const isNight = theme === 'night-sea';

  const rock = rockLayer(
    [[0.02, -0.9], [0.45, -0.35], [0.62, 0], [0.55, 0.18], [0.02, 0.22]],
    isNight ? 0x2a2558 : 0x9c4a24,
  );
  group.add(rock);

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.54, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x14532d : 0x65a30d, roughness: 0.9 }),
  );
  grass.position.y = 0.18;
  grass.castShadow = true;
  grass.receiveShadow = true;
  group.add(grass);

  const pine = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.06, 0.5, 7),
    new THREE.MeshStandardMaterial({ color: 0x4a2f1b, roughness: 0.9 }),
  );
  trunk.position.y = 0.42;
  trunk.castShadow = true;
  pine.add(trunk);
  [0.72, 0.92, 1.08].forEach((y, index) => {
    const tier = new THREE.Mesh(
      new THREE.ConeGeometry(0.3 - index * 0.07, 0.32, 8),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9, flatShading: true }),
    );
    tier.position.y = y;
    tier.castShadow = true;
    pine.add(tier);
  });
  pine.position.set(-0.2, 0.25, 0.1);
  group.add(pine);

  const lantern = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xa8a29e, roughness: 0.95 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.32, 8), stone);
  post.position.y = 0.2;
  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.13, 0.13),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.9 }),
  );
  light.position.y = 0.4;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.1, 4), stone);
  cap.position.y = 0.5;
  lantern.add(post, light, cap);
  lantern.position.set(0.32, 0.24, -0.05);
  group.add(lantern);

  group.scale.setScalar(scale);
  return group;
}

function cloudPuff(scale: number, material: THREE.Material) {
  const cloud = new THREE.Group();
  const parts: [number, number, number, number][] = [
    [0, 0, 0, 0.62],
    [0.52, 0.08, 0.1, 0.44],
    [-0.5, 0.04, -0.06, 0.4],
    [0.18, 0.3, -0.02, 0.34],
  ];
  parts.forEach(([x, y, z, radius]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), material);
    puff.position.set(x, y, z);
    puff.scale.y = 0.7;
    cloud.add(puff);
  });
  cloud.scale.setScalar(scale);
  return cloud;
}

/** 倒錐形多層次和風浮空岩島：翠綠草坡、赤褐層岩、鐘乳石、發光飛瀑、衛星小島與六朵雲海。 */
export function createIslandTerrain(theme: 'milk-tea' | 'night-sea'): IslandTerrainRig {
  const group = new THREE.Group();
  const isNight = theme === 'night-sea';

  const rockTop = rockLayer(
    [[0.02, -1.5], [1.5, -1.1], [2.35, -0.55], [2.62, -0.12], [2.6, 0], [0.02, 0.02]],
    isNight ? 0x2f2a5e : 0xa84f27,
  );
  const rockMid = rockLayer(
    [[0.02, -2.7], [0.9, -2.2], [1.65, -1.55], [1.9, -1.2], [0.02, -1.18]],
    isNight ? 0x272353 : 0x8c3a1f,
  );
  const rockLow = rockLayer(
    [[0.02, -3.9], [0.55, -3.2], [1.0, -2.6], [1.12, -2.4], [0.02, -2.38]],
    isNight ? 0x1e1b4b : 0x6b2e1a,
  );
  group.add(rockTop, rockMid, rockLow);

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(2.86, 2.72, 0.42, capSegments(40)),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x14532d : 0x65a30d, roughness: 0.92 }),
  );
  grass.position.y = 0.18;
  grass.castShadow = true;
  grass.receiveShadow = true;
  group.add(grass);

  const mounds: [number, number, number, number][] = [
    [-1.7, 0.34, 0.9, 0.75],
    [1.9, 0.3, -1.0, 0.62],
    [0.6, 0.36, -1.8, 0.7],
    [-0.9, 0.32, -1.3, 0.55],
  ];
  mounds.forEach(([x, y, z, radius]) => {
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 14, 10),
      new THREE.MeshStandardMaterial({ color: isNight ? 0x166534 : 0x84cc16, roughness: 0.95 }),
    );
    mound.position.set(x, y, z);
    mound.scale.y = 0.4;
    mound.castShadow = true;
    mound.receiveShadow = true;
    group.add(mound);
  });

  const pathMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xcbbfae, roughness: 0.95 });
  for (let i = 0; i < 12; i += 1) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.34), pathMat);
    slab.position.set(Math.sin(i * 0.42) * 0.75, 0.4, 2.3 - i * 0.36);
    slab.rotation.y = Math.sin(i * 0.5) * 0.2;
    slab.receiveShadow = true;
    group.add(slab);
  }

  const stalactites = [
    [1.3, -1.7, 0.6, 1.5],
    [-1.0, -1.9, 0.9, 2.0],
    [0.2, -2.1, -0.7, 2.4],
    [1.6, -2.3, -0.4, 1.8],
    [-0.5, -1.6, -1.2, 1.3],
  ];
  stalactites.forEach(([x, y, z, height]) => {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, height, 7),
      new THREE.MeshStandardMaterial({ color: isNight ? 0x1e1b4b : 0x7c2d12, roughness: 1, flatShading: true }),
    );
    spike.rotation.x = Math.PI;
    spike.position.set(x, y, z);
    spike.castShadow = true;
    group.add(spike);
  });

  const waterfall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.46, 3.2, 14, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: isNight ? 1.1 : 0.55,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      roughness: 0.2,
    }),
  );
  waterfall.position.set(1.75, -1.55, 0.55);
  waterfall.rotation.z = -0.12;
  group.add(waterfall);
  const spray = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 }),
  );
  spray.position.set(1.9, -3.05, 0.6);
  group.add(spray);

  const satelliteA = satelliteIslet(theme, 0.62);
  satelliteA.position.set(-3.55, -0.9, 0.5);
  const satelliteB = satelliteIslet(theme, 0.46);
  satelliteB.position.set(3.45, -1.65, -0.3);
  group.add(satelliteA, satelliteB);

  const cloudMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x818cf8 : 0xffffff,
    transparent: true,
    opacity: isNight ? 0.34 : 0.78,
    roughness: 1,
    emissive: isNight ? 0x4338ca : 0xffffff,
    emissiveIntensity: isNight ? 0.25 : 0.12,
    flatShading: true,
  });
  const cloudOrbit = new THREE.Group();
  const clouds = Array.from({ length: 6 }, (_, index) => {
    const cloud = cloudPuff(0.7 + (index % 3) * 0.18, cloudMat);
    const angle = (index / 6) * Math.PI * 2;
    const radius = 3.2 + (index % 2) * 0.7;
    cloud.position.set(Math.cos(angle) * radius, -1.5 - (index % 3) * 0.4, Math.sin(angle) * radius * 0.7);
    cloudOrbit.add(cloud);
    return cloud;
  });
  group.add(cloudOrbit);

  return {
    group,
    update: (elapsed: number) => {
      cloudOrbit.rotation.y = elapsed * 0.05;
      clouds.forEach((cloud, index) => {
        cloud.position.y += Math.sin(elapsed * 0.6 + index) * 0.0012;
      });
      waterfall.material.opacity = 0.52 + Math.sin(elapsed * 3) * 0.1;
      waterfall.scale.x = 1 + Math.sin(elapsed * 2.4) * 0.08;
      spray.scale.setScalar(1 + Math.sin(elapsed * 3.4) * 0.14);
      satelliteA.position.y = -0.9 + Math.sin(elapsed * 0.7) * 0.08;
      satelliteB.position.y = -1.65 + Math.sin(elapsed * 0.9 + 1.3) * 0.07;
    },
  };
}
