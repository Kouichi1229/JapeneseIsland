import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export interface BattleArenaRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

/** 圓形和風石板戰場：真實陰影承接面、法陣刻線、散落櫻瓣與草叢。 */
export function createBattleArena(theme: 'milk-tea' | 'night-sea'): BattleArenaRig {
  const group = new THREE.Group();
  const isNight = theme === 'night-sea';

  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(3.5, 3.9, 0.42, capSegments(48)),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x1e293b : 0xd9cfbd, roughness: 0.92 }),
  );
  platform.position.y = -0.21;
  platform.receiveShadow = true;
  platform.castShadow = true;
  group.add(platform);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(3.58, 0.1, capSegments(14), capSegments(64)),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x334155 : 0x84a98c, roughness: 0.9 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.01;
  rim.receiveShadow = true;
  group.add(rim);

  const runeColor = isNight ? 0x64dfdf : 0xd97706;
  const runeMat = new THREE.MeshBasicMaterial({
    color: runeColor,
    transparent: true,
    opacity: isNight ? 0.55 : 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const rings: THREE.Mesh[] = [];
  [0.9, 1.65, 2.42].forEach((radius, index) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius, radius + 0.06, capSegments(72)), runeMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.008 + index * 0.001;
    rings.push(ring);
    group.add(ring);
  });

  const spokes = new THREE.Group();
  for (let i = 0; i < 8; i += 1) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.006, 0.7), runeMat);
    const angle = (i / 8) * Math.PI * 2;
    spoke.position.set(Math.cos(angle) * 2.05, 0.01, Math.sin(angle) * 2.05);
    spoke.rotation.y = -angle;
    spokes.add(spoke);
  }
  group.add(spokes);

  const stonePath = new THREE.Group();
  const pathMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xcbbfae, roughness: 0.95 });
  for (let i = 0; i < 7; i += 1) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.4), pathMat);
    slab.position.set(-0.2 + Math.sin(i * 0.6) * 0.28, 0.03, 1.3 - i * 0.55);
    slab.rotation.y = Math.sin(i * 0.7) * 0.14;
    slab.receiveShadow = true;
    stonePath.add(slab);
  }
  group.add(stonePath);

  const petalMat = new THREE.MeshBasicMaterial({
    color: isNight ? 0x93c5fd : 0xfda4af,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });
  const petals: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i += 1) {
    const petal = new THREE.Mesh(new THREE.CircleGeometry(0.07, 6), petalMat);
    const angle = (i / 18) * Math.PI * 2 + 0.4;
    const radius = 0.8 + ((i * 37) % 100) / 40;
    petal.position.set(Math.cos(angle) * radius, 0.012, Math.sin(angle) * radius * 0.78);
    petal.rotation.set(-Math.PI / 2, 0, angle);
    petals.push(petal);
    group.add(petal);
  }

  const grassMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x166534 : 0x6b8f67, roughness: 0.9 });
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2 + 0.25;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 5), grassMat);
    tuft.position.set(Math.cos(angle) * 3.15, 0.18, Math.sin(angle) * 3.15);
    tuft.rotation.z = Math.sin(i * 2.1) * 0.16;
    tuft.castShadow = true;
    group.add(tuft);
  }

  return {
    group,
    update: (elapsed: number) => {
      rings.forEach((ring, index) => {
        ring.rotation.z = elapsed * (index % 2 === 0 ? 0.1 : -0.075);
      });
      spokes.rotation.y = -elapsed * 0.16;
      petals.forEach((petal, index) => {
        petal.position.y = 0.012 + Math.sin(elapsed * 1.5 + index) * 0.01;
        petal.rotation.z = angleOf(index) + elapsed * 0.05;
      });
    },
  };
}

function angleOf(index: number) {
  return (index / 18) * Math.PI * 2 + 0.4;
}
