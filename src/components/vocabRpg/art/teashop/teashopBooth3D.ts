import * as THREE from 'three';

export interface ShopBoothRig {
  group: THREE.Group;
  interactiveHitbox: THREE.Mesh;
  update: (elapsed: number) => void;
}

/** 老闆 NPC 站位：站在櫃檯後方的踏台上，上半身完整露出櫃檯。 */
export const SHOP_NPC_ANCHOR = new THREE.Vector3(0, 0.18, -0.5);

function box(width: number, height: number, depth: number, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const part = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  part.position.set(x, y, z);
  part.castShadow = true;
  part.receiveShadow = true;
  return part;
}

function createLantern(x: number, y: number, z: number, isNight: boolean): { group: THREE.Group; paper: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const paper = new THREE.MeshStandardMaterial({
    color: 0xffedd5,
    emissive: 0xf97316,
    emissiveIntensity: isNight ? 1.0 : 0.4,
    roughness: 0.7,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 14), paper);
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0x1f2937 }));
  capTop.position.y = 0.17;
  const capBottom = capTop.clone();
  capBottom.position.y = -0.17;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), new THREE.MeshStandardMaterial({ color: 0x78350f }));
  cord.position.y = 0.29;
  group.add(body, capTop, capBottom, cord);
  group.position.set(x, y, z);
  return { group, paper };
}

/** 開放式原木道具屋攤位：雙層階梯展示櫃檯、後方踏台、挑高屋簷與暖光燈籠，視線可完整看見老闆。 */
export function createShopBooth(theme: 'milk-tea' | 'night-sea'): ShopBoothRig {
  const isNight = theme === 'night-sea';
  const group = new THREE.Group();
  group.name = 'teashop_booth';

  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.78 });
  const lightWood = new THREE.MeshStandardMaterial({ color: 0xc08552, roughness: 0.7 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x5b3a1d, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x1e293b : 0x475569, roughness: 0.7 });

  // 下層櫃體與櫃檯檯面
  const base = box(3.3, 0.52, 0.9, wood, 0, 0.26, 0.4);
  const counterTop = box(3.5, 0.07, 1.0, lightWood, 0, 0.56, 0.4);
  const skirt = box(3.34, 0.1, 0.02, darkWood, 0, 0.12, 0.86);
  group.add(base, counterTop, skirt);

  // 櫃面木紋壓條
  [-1.1, -0.4, 0.4, 1.1].forEach((x) => {
    group.add(box(0.02, 0.42, 0.02, darkWood, x, 0.28, 0.86));
  });

  // 左右兩側原木階梯展示架（後高前低，商品分層陳列）
  [-1, 1].forEach((side) => {
    const lower = box(1.0, 0.22, 0.36, lightWood, side * 1.36, 0.67, 0.27);
    const upper = box(1.0, 0.5, 0.34, wood, side * 1.36, 0.81, -0.06);
    const trim = box(1.02, 0.03, 0.02, darkWood, side * 1.36, 0.785, 0.45);
    group.add(lower, upper, trim);
  });

  // 中央護符木托盤
  const tray = box(1.42, 0.05, 0.46, darkWood, 0, 0.6, 0.44);
  const trayInner = box(1.3, 0.02, 0.38, lightWood, 0, 0.63, 0.44);
  group.add(tray, trayInner);

  // 老闆站立踏台（讓 0.9 高的小人上半身完整高於櫃面）
  const podium = box(1.2, 0.18, 0.5, wood, 0, 0.09, -0.5);
  const podiumTop = box(1.24, 0.04, 0.54, darkWood, 0, 0.2, -0.5);
  group.add(podium, podiumTop);

  // 挑高立柱與屋簷：開放式結構，櫃檯後方的老闆完整露出
  [-1.82, 1.82].forEach((x) => {
    group.add(box(0.1, 2.28, 0.1, wood, x, 1.14, -0.4));
    group.add(box(0.1, 1.4, 0.1, wood, x, 0.7, 0.75));
  });
  const beam = box(3.8, 0.12, 0.14, wood, 0, 2.3, -0.4);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 0.55, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 2.62, -0.15);
  group.add(beam, roof);

  // 屋簷下暖光燈籠（左右各一）
  const leftLantern = createLantern(-1.4, 1.92, 0.1, isNight);
  const rightLantern = createLantern(1.4, 1.92, 0.1, isNight);
  group.add(leftLantern.group, rightLantern.group);

  // 攤位招牌：木牌＋金色家紋圓盤（不使用任何外部圖片）
  const sign = box(0.9, 0.34, 0.05, darkWood, 0, 2.05, -0.38);
  const crest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.02, 18),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.45, roughness: 0.35, emissive: 0xb45309, emissiveIntensity: 0.25 }),
  );
  crest.rotation.x = Math.PI / 2;
  crest.position.set(0, 2.05, -0.35);
  group.add(sign, crest);

  // 點擊感應區（點擊攤位任一處都能開啟道具屋）
  const interactiveHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 2.4, 1.6),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  interactiveHitbox.position.set(0, 1.2, 0);
  interactiveHitbox.name = 'vocab_rpg_tea_shop';
  group.add(interactiveHitbox);

  return {
    group,
    interactiveHitbox,
    update: (elapsed: number) => {
      leftLantern.group.rotation.z = Math.sin(elapsed * 2.1) * 0.07;
      rightLantern.group.rotation.z = Math.sin(elapsed * 2.1 + 1.2) * 0.07;
    },
  };
}
