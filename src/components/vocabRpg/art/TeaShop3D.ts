import * as THREE from 'three';
import { createGradientSky } from './SceneAtmosphere3D';

/** 茶屋鏡頭：拉遠並抬高視角，完整收入屋頂、燈籠與櫃檯後老闆。 */
export function frameTeaShopCamera(camera: THREE.PerspectiveCamera) {
  camera.position.set(0, 2.1, 5.6);
  camera.lookAt(0, 1.25, 0);
  camera.fov = 46;
  camera.updateProjectionMatrix();
}

export interface TeaShopRig {
  root: THREE.Group;
  npcAnchor: THREE.Vector3; // 供掛載既有小人素體（老闆 NPC）的精確座標
  interactiveHitbox: THREE.Mesh; // 供 Raycaster 點擊開啟商店的透明碰撞箱
  update: (elapsed: number) => void;
}

export function createTeaShop3D(theme: 'milk-tea' | 'night-sea'): TeaShopRig {
  const root = new THREE.Group();
  const isNight = theme === 'night-sea';

  root.add(createGradientSky(theme));

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const roofMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x1e3a8a : 0x334155, roughness: 0.7 });
  const counterMat = new THREE.MeshStandardMaterial({ color: 0xb97a46, roughness: 0.62, metalness: 0.04 });

  // 1. 和風木造櫃檯（暖木色＋木紋壓條，老闆站在後方，露出上半身）
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 0.65), counterMat);
  counter.position.set(0, 0.38, 0.4);
  root.add(counter);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.08, 0.74), counterMat);
  counterTop.position.set(0, 0.79, 0.4);
  root.add(counterTop);

  const grainMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.75 });
  [0.24, 0.42, 0.6].forEach((y) => {
    const grain = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.025, 0.02), grainMat);
    grain.position.set(0, y, 0.732);
    root.add(grain);
  });

  // 1b. 掛簾（のれん）：櫃檯上方橫桿與四片藏青布簾
  const noren = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 10), woodMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 1.56, 0.66);
  noren.add(rod);
  const clothMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x1e3a8a : 0x1d4ed8,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const emblemMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  [-0.9, -0.3, 0.3, 0.9].forEach((x) => {
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.03), clothMat);
    cloth.position.set(x, 1.32, 0.66);
    noren.add(cloth);
    const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.012, 14), emblemMat);
    emblem.rotation.x = Math.PI / 2;
    emblem.position.set(x, 1.34, 0.68);
    noren.add(emblem);
  });
  root.add(noren);

  // 櫃檯上展示的茶點盤與武器架示意
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.18, 0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
  );
  plate.position.set(-0.65, 0.78, 0.4);
  const daifuku = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x4ade80 }) // 抹茶大福
  );
  daifuku.scale.set(1, 0.7, 1);
  daifuku.position.set(-0.65, 0.84, 0.4);
  root.add(plate, daifuku);

  // 2. 四根茶屋立柱與和風屋頂
  const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.1, 12);
  [
    [-1.2, -0.6],
    [1.2, -0.6],
    [-1.2, 0.6],
    [1.2, 0.6],
  ].forEach(([x, z]) => {
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(x, 1.05, z);
    root.add(post);
  });

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.85, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 2.45, 0);
  root.add(roof);

  // 3. 屋簷下懸掛的暖光茶屋燈籠（夜海模式下亮燈）
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.36, 16),
    new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xf97316,
      emissiveIntensity: isNight ? 0.9 : 0.35,
    })
  );
  lantern.position.set(0.95, 1.75, 0.75);
  root.add(lantern);

  // 4. 點擊感應區（點擊整座茶屋或老闆都能開啟裝備補給選單）
  const interactiveHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.6, 1.8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  interactiveHitbox.position.set(0, 1.3, 0);
  interactiveHitbox.name = 'vocab_rpg_tea_shop';
  root.add(interactiveHitbox);

  return {
    root,
    // 老闆 NPC（沿用既有小人資產）站立在櫃檯正後方
    npcAnchor: new THREE.Vector3(0, 0, -0.15),
    interactiveHitbox,
    update: (elapsed: number) => {
      // 燈籠微幅隨風擺動
      lantern.rotation.z = Math.sin(elapsed * 2.2) * 0.08;
    },
  };
}
