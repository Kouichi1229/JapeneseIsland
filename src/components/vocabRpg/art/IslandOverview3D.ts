import * as THREE from 'three';
import { createGradientSky } from './SceneAtmosphere3D';

export interface IslandOverviewRig {
  root: THREE.Group;
  update: (elapsed: number) => void;
}

/** 浮空島全景鏡頭：拉遠並下修注視點，完整收進三層岩石錐底與周邊雲朵。 */
export function frameIslandCamera(camera: THREE.PerspectiveCamera) {
  camera.position.set(0, 2.9, 7.8);
  camera.lookAt(0, -0.7, 0);
  camera.fov = 44;
  camera.updateProjectionMatrix();
}

/**
 * 群島地圖上的浮空島全景（方塊積木風）。
 * 只用 Box／Cylinder／Cone 等基本幾何，避免載入任何外部模型。
 */
export function createIslandOverview3D(theme: 'milk-tea' | 'night-sea'): IslandOverviewRig {
  const root = new THREE.Group();
  const isNight = theme === 'night-sea';

  root.add(createGradientSky(theme));

  // 浮空島基底：三層向下收束的岩石錐底，做出立體層次
  const rockLayers = [
    { radius: 2.9, height: 1.9, y: -1.15, color: isNight ? 0x2a3550 : 0xc7b79b },
    { radius: 2.15, height: 1.5, y: -2.15, color: isNight ? 0x222c45 : 0xb3a284 },
    { radius: 1.35, height: 1.2, y: -3.0, color: isNight ? 0x1b2338 : 0x9d8d72 },
  ];
  rockLayers.forEach((layer) => {
    const rock = new THREE.Mesh(
      new THREE.ConeGeometry(layer.radius, layer.height, 7),
      new THREE.MeshStandardMaterial({ color: layer.color, roughness: 0.95, flatShading: true }),
    );
    rock.rotation.x = Math.PI;
    rock.position.y = layer.y;
    root.add(rock);
  });

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 2.6, 0.42, 28),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x1F3A44 : 0xA3B18A, roughness: 0.85 })
  );
  grass.position.y = -0.24;
  root.add(grass);

  const toriiMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x9F1239 : 0xD94E34, roughness: 0.6 });
  [-0.55, 0.55].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.5, 0.18), toriiMat);
    pillar.position.set(x, 0.75, -0.7);
    root.add(pillar);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.24), toriiMat);
  beam.position.set(0, 1.5, -0.7);
  const subBeam = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.1, 0.2), toriiMat);
  subBeam.position.set(0, 1.15, -0.7);
  root.add(beam, subBeam);

  const teaHouse = new THREE.Group();
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.5, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x8B5E34, roughness: 0.8 })
  );
  counter.position.y = 0.25;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 0.62, 4),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x1E3A8A : 0x52606D, roughness: 0.7 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.02;
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: 0xFFEDD5, emissive: 0xF97316, emissiveIntensity: isNight ? 0.9 : 0.3 })
  );
  lantern.position.set(0.5, 0.72, 0.32);
  teaHouse.add(counter, roof, lantern);
  teaHouse.position.set(1.35, 0, 0.55);
  root.add(teaHouse);

  const stoneRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.06, 8, 40),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xA8A29E })
  );
  stoneRing.rotation.x = Math.PI / 2;
  stoneRing.position.set(-1.3, 0.02, 0.9);
  root.add(stoneRing);

  // 周邊漂浮 4 朵低多邊形雲朵
  const cloudMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x334155 : 0xffffff,
    transparent: true,
    opacity: isNight ? 0.4 : 0.92,
    roughness: 1,
    flatShading: true,
  });
  const clouds = new THREE.Group();
  [
    { x: -2.9, y: -2.0, z: 1.1, s: 1 },
    { x: -1.1, y: -2.75, z: 1.6, s: 1.25 },
    { x: 1.6, y: -2.5, z: 0.9, s: 0.95 },
    { x: 3.0, y: -1.9, z: -0.4, s: 0.8 },
  ].forEach(({ x, y, z, s }) => {
    const cloud = new THREE.Group();
    const puffA = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 * s, 0), cloudMat);
    const puffB = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34 * s, 0), cloudMat);
    puffB.position.set(0.42 * s, 0.06, 0.12 * s);
    const puffC = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 * s, 0), cloudMat);
    puffC.position.set(-0.4 * s, 0.02, 0.08 * s);
    cloud.add(puffA, puffB, puffC);
    cloud.position.set(x, y, z);
    clouds.add(cloud);
  });
  root.add(clouds);

  // 島上櫻花樹：粉色低多邊形樹冠，增添立體豐富度
  const cherry = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0x5c4033 }));
  trunk.position.y = 0.45;
  const crownMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x93c5fd : 0xfba5c0,
    roughness: 0.8,
    flatShading: true,
  });
  const crownA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), crownMat);
  crownA.position.y = 1.1;
  const crownB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), crownMat);
  crownB.position.set(0.34, 0.92, 0.12);
  const crownC = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), crownMat);
  crownC.position.set(-0.3, 0.96, -0.14);
  cherry.add(trunk, crownA, crownB, crownC);
  cherry.position.set(-1.85, 0.02, 0.05);
  root.add(cherry);

  return {
    root,
    update: (elapsed: number) => {
      root.position.y = Math.sin(elapsed * 0.8) * 0.08;
      clouds.children.forEach((cloud, index) => {
        cloud.position.x += Math.sin(elapsed * 0.4 + index) * 0.0015;
        cloud.position.y += Math.sin(elapsed * 0.7 + index) * 0.0009;
      });
      lantern.rotation.z = Math.sin(elapsed * 2.4) * 0.12;
      cherry.rotation.z = Math.sin(elapsed * 1.1) * 0.02;
    },
  };
}
