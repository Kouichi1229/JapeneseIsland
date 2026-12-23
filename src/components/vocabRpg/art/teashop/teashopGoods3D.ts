import * as THREE from 'three';

export interface GoodsDisplayRig {
  group: THREE.Group;
  /** 商品材質：慶祝時統一閃爍金光。 */
  glowMaterials: THREE.MeshStandardMaterial[];
}

function glowMaterial(color: number, options: { metalness?: number; roughness?: number } = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: options.metalness ?? 0.05,
    roughness: options.roughness ?? 0.65,
    emissive: 0xffb703,
    emissiveIntensity: 0,
  });
}

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const item = new THREE.Mesh(geometry, material);
  item.castShadow = true;
  return item;
}

/** 左側武器架：木製繪馬、白狐面具、金箔摺扇、迷你燈籠。 */
function createWeaponRackGoods(glow: THREE.MeshStandardMaterial[]): THREE.Group {
  const group = new THREE.Group();
  const plaqueMat = glowMaterial(0xfde68a);
  const ema = mesh(new THREE.BoxGeometry(0.17, 0.22, 0.025), plaqueMat);
  ema.position.set(-1.56, 1.18, -0.06);
  const emaDot = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 12), glowMaterial(0xe07a5f));
  emaDot.rotation.x = Math.PI / 2;
  emaDot.position.set(-1.56, 1.19, 0.02);
  const emaCord = mesh(new THREE.BoxGeometry(0.12, 0.015, 0.015), glowMaterial(0xb91c1c));
  emaCord.position.set(-1.56, 1.31, -0.05);

  const maskMat = glowMaterial(0xfffbeb, { roughness: 0.5 });
  const mask = mesh(new THREE.SphereGeometry(0.11, 14, 12), maskMat);
  mask.scale.set(1, 1.15, 0.38);
  mask.position.set(-1.16, 1.18, -0.06);
  [-0.07, 0.07].forEach((x) => {
    const ear = mesh(new THREE.ConeGeometry(0.035, 0.09, 5), maskMat);
    ear.position.set(-1.16 + x, 1.3, -0.06);
    ear.rotation.z = x > 0 ? -0.3 : 0.3;
    group.add(ear);
  });
  [-0.045, 0.045].forEach((x) => {
    const eye = mesh(new THREE.SphereGeometry(0.016, 8, 6), glowMaterial(0x2d2926, { roughness: 0.4 }));
    eye.position.set(-1.16 + x, 1.19, 0.0);
    group.add(eye);
  });

  const fanMat = glowMaterial(0xfbbf24, { metalness: 0.4, roughness: 0.35 });
  fanMat.side = THREE.DoubleSide;
  const fan = mesh(new THREE.CircleGeometry(0.17, 10, 0, Math.PI), fanMat);
  fan.position.set(-1.56, 0.96, 0.12);
  fan.rotation.z = Math.PI;
  const fanRibs = mesh(new THREE.BoxGeometry(0.02, 0.1, 0.012), glowMaterial(0xb45309));
  fanRibs.position.set(-1.56, 0.88, 0.14);

  const lanternMat = glowMaterial(0xffedd5);
  const miniLantern = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 12), lanternMat);
  lanternMat.emissive.setHex(0xf97316);
  lanternMat.emissiveIntensity = 0.4;
  miniLantern.position.set(-1.16, 0.9, 0.1);
  [-0.09, 0.09].forEach((dy) => {
    const cap = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.025, 12), glowMaterial(0x1f2937));
    cap.position.set(-1.16, 0.9 + dy, 0.1);
    group.add(cap);
  });

  group.add(ema, emaDot, emaCord, mask, fan, fanRibs, miniLantern);
  glow.push(plaqueMat, maskMat, fanMat);
  return group;
}

/** 中央護符木托盤：小判鈴鐺、放大鏡、茶筅、御幣。 */
function createAmuletTrayGoods(glow: THREE.MeshStandardMaterial[]): THREE.Group {
  const group = new THREE.Group();
  const kobanMat = glowMaterial(0xfacc15, { metalness: 0.55, roughness: 0.3 });
  const koban = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12), kobanMat);
  koban.scale.set(1.3, 1, 1);
  koban.position.set(-0.6, 0.66, 0.44);
  const bell = mesh(new THREE.SphereGeometry(0.04, 10, 8), kobanMat);
  bell.position.set(-0.6, 0.7, 0.44);

  const brassMat = glowMaterial(0xb45309, { metalness: 0.6, roughness: 0.35 });
  const magnifier = mesh(new THREE.TorusGeometry(0.06, 0.013, 8, 18), brassMat);
  magnifier.position.set(-0.22, 0.71, 0.44);
  magnifier.rotation.x = 0.35;
  const lensMat = glowMaterial(0xbae6fd, { roughness: 0.2 });
  lensMat.transparent = true;
  lensMat.opacity = 0.55;
  const lens = mesh(new THREE.CircleGeometry(0.052, 16), lensMat);
  lens.position.set(-0.22, 0.71, 0.438);
  lens.rotation.x = 0.35;
  const handle = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.09, 8), brassMat);
  handle.position.set(-0.22, 0.63, 0.45);
  handle.rotation.z = 0.25;

  const bambooMat = glowMaterial(0xc4a35a);
  const chasen = mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.11, 8), bambooMat);
  chasen.position.set(0.12, 0.7, 0.44);
  const whisk = mesh(new THREE.ConeGeometry(0.05, 0.11, 12, 1, true), bambooMat);
  whisk.position.set(0.12, 0.8, 0.44);
  whisk.rotation.x = Math.PI;
  const ring = mesh(new THREE.TorusGeometry(0.036, 0.007, 6, 12), bambooMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0.12, 0.76, 0.44);

  const goheiStick = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 8), bambooMat);
  goheiStick.position.set(0.48, 0.8, 0.42);
  const paperMat = glowMaterial(0xfffdf4);
  [-1, 1].forEach((side) => {
    const paper = mesh(new THREE.BoxGeometry(0.08, 0.11, 0.008), paperMat);
    paper.position.set(0.48 + side * 0.035, 0.9, 0.42);
    paper.rotation.z = side * 0.35;
    group.add(paper);
  });

  group.add(koban, bell, magnifier, lens, handle, chasen, whisk, ring, goheiStick);
  glow.push(kobanMat, brassMat, bambooMat, paperMat);
  return group;
}

/** 右側茶點區：抹茶大福、御神籤筒、粗陶茶壺。 */
function createTeaSnackGoods(glow: THREE.MeshStandardMaterial[]): THREE.Group {
  const group = new THREE.Group();
  const plateMat = glowMaterial(0xfef3c7, { roughness: 0.8 });
  const plate = mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.03, 16), plateMat);
  plate.position.set(1.14, 1.08, -0.04);
  const daifukuMat = glowMaterial(0x86efac, { roughness: 0.9 });
  const daifuku = mesh(new THREE.SphereGeometry(0.085, 12, 10), daifukuMat);
  daifuku.scale.set(1, 0.7, 1);
  daifuku.position.set(1.14, 1.13, -0.04);

  const tubeMat = glowMaterial(0xb45309, { roughness: 0.7 });
  const tube = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 6), tubeMat);
  tube.position.set(1.54, 1.18, -0.04);
  const tubeRim = mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 12), glowMaterial(0x7f1d1d));
  tubeRim.rotation.x = Math.PI / 2;
  tubeRim.position.set(1.54, 1.29, -0.04);
  [-0.03, 0, 0.03].forEach((x) => {
    const stick = mesh(new THREE.BoxGeometry(0.012, 0.14, 0.012), glowMaterial(0xfef3c7));
    stick.position.set(1.54 + x, 1.36, -0.04);
    stick.rotation.z = x * 1.5;
    group.add(stick);
  });

  const potteryMat = glowMaterial(0x9a6b4f, { roughness: 0.85 });
  const pot = mesh(new THREE.SphereGeometry(0.12, 14, 12), potteryMat);
  pot.scale.set(1, 0.85, 1);
  pot.position.set(1.35, 0.87, 0.24);
  const spout = mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.12, 8), potteryMat);
  spout.position.set(1.46, 0.9, 0.24);
  spout.rotation.z = -1.0;
  const lid = mesh(new THREE.SphereGeometry(0.055, 10, 8), potteryMat);
  lid.scale.set(1, 0.5, 1);
  lid.position.set(1.35, 0.98, 0.24);
  const handle = mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14), potteryMat);
  handle.position.set(1.35, 0.9, 0.12);
  handle.rotation.y = Math.PI / 2;

  group.add(plate, daifuku, tube, tubeRim, pot, spout, lid, handle);
  glow.push(plateMat, daifukuMat, tubeMat, potteryMat);
  return group;
}

/** 兩層原木階梯展示架上的全部商品模型。 */
export function createGoodsDisplay(): GoodsDisplayRig {
  const group = new THREE.Group();
  group.name = 'teashop_goods';
  const glowMaterials: THREE.MeshStandardMaterial[] = [];
  group.add(createWeaponRackGoods(glowMaterials));
  group.add(createAmuletTrayGoods(glowMaterials));
  group.add(createTeaSnackGoods(glowMaterials));
  return { group, glowMaterials };
}
