import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export interface BattleTownBackdropRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

function woodMaterial(color: number, roughness = 0.82): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

/** 三角形剖面沿 z 軸擠出，形成町家切妻屋頂（不使用平面貼片）。 */
function gableRoof(width: number, height: number, depth: number, material: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 4,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** 一棟和風木造町家：格子牆、暖簾樑柱與切妻屋頂。 */
function machiya(x: number, z: number, scale: number, isNight: boolean): THREE.Group {
  const house = new THREE.Group();
  const wall = woodMaterial(isNight ? 0x3f2f26 : 0xcbb094);
  const beam = woodMaterial(isNight ? 0x241a14 : 0x7c4f32);
  const roof = woodMaterial(isNight ? 0x1f2937 : 0x5b4636, 0.7);

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 1.6), wall);
  body.position.y = 0.75;
  body.castShadow = true;
  body.receiveShadow = true;
  house.add(body);

  for (let i = 0; i < 6; i += 1) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.1, 0.08), beam);
    slat.position.set(-0.85 + i * 0.34, 0.78, 0.82);
    slat.castShadow = true;
    house.add(slat);
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.14, 0.46), beam);
  lintel.position.set(0, 1.5, 0.72);
  lintel.castShadow = true;
  house.add(lintel);

  const roofMesh = gableRoof(2.7, 0.72, 1.9, roof);
  roofMesh.position.y = 1.52;
  house.add(roofMesh);

  house.position.set(x, 0, z);
  house.scale.setScalar(scale);
  return house;
}

/** 木造町家圍籬：立柱＋兩道橫木，沿著戰場側邊圍出町家街區。 */
function woodenFence(x: number, z: number, length: number, isNight: boolean): THREE.Group {
  const fence = new THREE.Group();
  const wood = woodMaterial(isNight ? 0x3b2a20 : 0x8a5a37);
  const posts = Math.max(2, Math.round(length / 0.7));
  for (let i = 0; i <= posts; i += 1) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.11), wood);
    post.position.set(-length / 2 + (i / posts) * length, 0.46, 0);
    post.castShadow = true;
    fence.add(post);
  }
  [0.36, 0.74].forEach((y) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.08, 0.08), wood);
    rail.position.set(0, y, 0.02);
    rail.castShadow = true;
    fence.add(rail);
  });
  const cap = new THREE.Mesh(new THREE.BoxGeometry(length + 0.2, 0.07, 0.18), wood);
  cap.position.y = 0.95;
  cap.castShadow = true;
  fence.add(cap);
  fence.position.set(x, 0, z);
  return fence;
}

/** 楓紅樹叢：彎曲樹幹＋多層紅橙葉團，隨時間輕輕搖曳。 */
function mapleShrub(x: number, z: number, scale: number, isNight: boolean): { group: THREE.Group; leaves: THREE.Mesh[] } {
  const shrub = new THREE.Group();
  const trunkMat = woodMaterial(isNight ? 0x3b2a20 : 0x6b4226, 0.9);
  const leaves: THREE.Mesh[] = [];
  const leafMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x7f1d1d : 0xd1432b,
    roughness: 0.78,
    flatShading: true,
  });
  const leafMat2 = new THREE.MeshStandardMaterial({
    color: isNight ? 0x9a3412 : 0xf59e0b,
    roughness: 0.78,
    flatShading: true,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.5, 9), trunkMat);
  trunk.position.y = 0.75;
  trunk.rotation.z = 0.12;
  trunk.castShadow = true;
  shrub.add(trunk);

  [
    { x: 0, y: 1.72, z: 0, r: 0.72, mat: leafMat },
    { x: 0.5, y: 1.45, z: 0.18, r: 0.48, mat: leafMat2 },
    { x: -0.5, y: 1.52, z: -0.14, r: 0.52, mat: leafMat },
    { x: 0.12, y: 2.12, z: -0.24, r: 0.4, mat: leafMat2 },
  ].forEach((leaf) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(leaf.r, 1), leaf.mat);
    puff.position.set(leaf.x, leaf.y, leaf.z);
    puff.castShadow = true;
    leaves.push(puff);
    shrub.add(puff);
  });

  shrub.position.set(x, 0, z);
  shrub.scale.setScalar(scale);
  return { group: shrub, leaves };
}

/** 暖光石燈籠：夜海主題下燈火更亮，白天則呈現柔和暖黃。 */
function warmLantern(x: number, z: number, isNight: boolean): { group: THREE.Group; glow: THREE.Mesh } {
  const lantern = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xb3a596, roughness: 0.95 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.86, 12), stone);
  base.position.y = 0.43;
  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.32),
    new THREE.MeshStandardMaterial({
      color: isNight ? 0xffedc4 : 0xfff1c9,
      emissive: 0xf59e0b,
      emissiveIntensity: isNight ? 1.35 : 0.45,
      roughness: 0.45,
    }),
  );
  glow.position.y = 1.0;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.3, 4), stone);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.32;
  [base, glow, roof].forEach((mesh) => { mesh.castShadow = true; });
  base.receiveShadow = true;
  lantern.add(base, glow, roof);
  lantern.position.set(x, 0, z);
  return { group: lantern, glow };
}

/** 中階古都戰場：木造町家街區、木圍籬、楓紅樹叢與暖光石燈籠（支援日夜雙主題）。 */
export function createBattleTownBackdrop(theme: 'milk-tea' | 'night-sea'): BattleTownBackdropRig {
  const group = new THREE.Group();
  const isNight = theme === 'night-sea';

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(16, capSegments(48)),
    new THREE.MeshStandardMaterial({ color: isNight ? 0x2a2320 : 0xb9a88c, roughness: 0.96 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.43;
  ground.receiveShadow = true;
  group.add(ground);

  const town = new THREE.Group();
  town.add(machiya(-4.2, -6.4, 1.05, isNight));
  town.add(machiya(-1.1, -7.4, 0.92, isNight));
  town.add(machiya(2.4, -6.8, 1.0, isNight));
  town.add(machiya(5.3, -7.9, 0.84, isNight));
  group.add(town);

  group.add(woodenFence(-2.8, -2.6, 3.6, isNight));
  group.add(woodenFence(2.9, -2.9, 3.2, isNight));

  const shrubs: THREE.Mesh[][] = [];
  [
    [-3.4, -3.4, 1.05],
    [3.6, -4.0, 0.95],
    [-5.2, -5.0, 0.8],
    [5.4, -5.4, 0.78],
  ].forEach(([x, z, scale]) => {
    const shrub = mapleShrub(x, z, scale, isNight);
    shrubs.push(shrub.leaves);
    group.add(shrub.group);
  });

  const lanterns: THREE.Mesh[] = [];
  [[-2.05, -1.6], [2.15, -1.9]].forEach(([x, z]) => {
    const lantern = warmLantern(x, z, isNight);
    lanterns.push(lantern.glow);
    group.add(lantern.group);
  });

  return {
    group,
    update: (elapsed: number) => {
      shrubs.forEach((leaves, shrubIndex) => {
        leaves.forEach((leaf, index) => {
          leaf.rotation.z = Math.sin(elapsed * 1.1 + index + shrubIndex) * 0.08;
          leaf.rotation.x = Math.cos(elapsed * 0.8 + index) * 0.05;
        });
      });
      lanterns.forEach((glow, index) => {
        const material = glow.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity = (isNight ? 1.25 : 0.4) + Math.sin(elapsed * 2.4 + index) * 0.15;
      });
    },
  };
}
