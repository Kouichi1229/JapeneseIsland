import * as THREE from 'three';

export interface TeaShopRig {
  root: THREE.Group;
  npcAnchor: THREE.Vector3; // 供掛載既有小人素體（老闆 NPC）的精確座標
  interactiveHitbox: THREE.Mesh; // 供 Raycaster 點擊開啟商店的透明碰撞箱
  update: (elapsed: number) => void;
}

export function createTeaShop3D(theme: 'milk-tea' | 'night-sea'): TeaShopRig {
  const root = new THREE.Group();
  const isNight = theme === 'night-sea';

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const roofMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x1e3a8a : 0x334155, roughness: 0.7 });

  // 1. 和風木造櫃檯（老闆站在後方，露出上半身）
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 0.65), woodMat);
  counter.position.set(0, 0.38, 0.4);
  root.add(counter);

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
