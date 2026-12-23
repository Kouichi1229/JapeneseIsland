import * as THREE from 'three';

export interface IslandOverviewRig {
  root: THREE.Group;
  update: (elapsed: number) => void;
}

/**
 * 群島地圖上的浮空島全景（方塊積木風）。
 * 只用 Box／Cylinder／Cone 等基本幾何，避免載入任何外部模型。
 */
export function createIslandOverview3D(theme: 'milk-tea' | 'night-sea'): IslandOverviewRig {
  const root = new THREE.Group();
  const isNight = theme === 'night-sea';

  const rock = new THREE.Mesh(
    new THREE.ConeGeometry(2.9, 1.9, 7),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x2A3550 : 0xC7B79B, roughness: 0.95 })
  );
  rock.rotation.x = Math.PI;
  rock.position.y = -1.15;
  root.add(rock);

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

  const cloudMat = new THREE.MeshBasicMaterial({
    color: isNight ? 0x334155 : 0xFFFFFF,
    transparent: true,
    opacity: isNight ? 0.35 : 0.85,
  });
  const clouds = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const cloud = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 12), cloudMat);
    cloud.scale.set(1.6, 0.55, 1);
    cloud.position.set(-2.6 + i * 2.6, -2.1 - i * 0.12, 1.2 - i * 0.5);
    clouds.add(cloud);
  }
  root.add(clouds);

  return {
    root,
    update: (elapsed: number) => {
      root.position.y = Math.sin(elapsed * 0.8) * 0.08;
      clouds.children.forEach((cloud, index) => {
        cloud.position.x += Math.sin(elapsed * 0.4 + index) * 0.0015;
      });
      lantern.rotation.z = Math.sin(elapsed * 2.4) * 0.12;
    },
  };
}
