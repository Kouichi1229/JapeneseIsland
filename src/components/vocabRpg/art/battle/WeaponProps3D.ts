import * as THREE from 'three';
import { extrudeMesh, latheMesh, markShadows, ringMesh, sphereMesh, standardMat } from '../yokai3d/shared';
import type { VocabRpgTheme } from '../../../../utils/vocabRpg/types';

export type BattleWeaponId = 'wooden_ema' | 'fox_mask' | 'gold_fan' | 'festival_lanterns';

export interface BattleWeaponRig {
  group: THREE.Group;
  /** 法器尖端在掛載點座標系的位置，言靈光球由此射出。 */
  muzzle: THREE.Vector3;
  update: (elapsed: number, cast: number) => void;
}

const WOOD = 0x8b5a2b;
const WOOD_DARK = 0x5c3418;
const VERMILLION = 0xc0392b;
const PAPER = 0xf8ecd2;
const GOLD = 0xe6b731;
const INK = 0x2b1b17;

function pentagonShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let index = 0; index < 5; index += 1) {
    const angle = Math.PI / 2 + (index / 5) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function fanShape(radius: number, halfAngle: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.absarc(0, 0, radius, Math.PI / 2 - halfAngle, Math.PI / 2 + halfAngle, false);
  shape.closePath();
  return shape;
}

function cord(width: number, length: number, color: number) {
  const material = standardMat(color, { roughness: 0.85 });
  return new THREE.Mesh(new THREE.CylinderGeometry(width, width, length, 6), material);
}

/** 木製祈願牌：五角木繪馬、朱紅圓紋與紅繩流蘇。 */
function createEma(): BattleWeaponRig {
  const group = new THREE.Group();
  const plaque = extrudeMesh(pentagonShape(0.17), standardMat(WOOD, { roughness: 0.75 }), 0.05, 0.012);
  plaque.position.y = 0.22;
  group.add(plaque);

  const grain = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.016, 0.01), standardMat(WOOD_DARK, { roughness: 0.8 }));
  grain.position.set(0, 0.29, 0.031);
  group.add(grain);

  const seal = ringMesh(0.052, 0.013, standardMat(VERMILLION, { roughness: 0.55 }));
  seal.position.set(0, 0.2, 0.034);
  const sealCore = sphereMesh(0.022, standardMat(VERMILLION, { roughness: 0.55 }), [1, 1, 0.4]);
  sealCore.position.set(0, 0.2, 0.036);
  group.add(seal, sealCore);

  const loop = ringMesh(0.038, 0.011, standardMat(VERMILLION, { roughness: 0.8 }));
  loop.position.set(0, 0.41, 0);
  group.add(loop);

  const tassel = new THREE.Group();
  const knot = sphereMesh(0.03, standardMat(VERMILLION, { roughness: 0.75 }), [1, 1.1, 1]);
  knot.position.set(0.075, 0.35, 0.02);
  tassel.add(knot);
  for (let index = 0; index < 3; index += 1) {
    const strand = cord(0.007, 0.14 - index * 0.02, VERMILLION);
    strand.position.set(0.075 + (index - 1) * 0.014, 0.26 - index * 0.008, 0.02);
    tassel.add(strand);
  }
  group.add(tassel);

  let swing = tassel.rotation.x;
  const update = (elapsed: number, cast: number) => {
    swing = THREE.MathUtils.lerp(swing, Math.sin(elapsed * 2.2) * 0.18 - cast * 0.5, 0.12);
    tassel.rotation.x = swing;
    group.rotation.y = Math.sin(elapsed * 1.4) * 0.1;
  };
  return { group, muzzle: new THREE.Vector3(0, 0.43, 0), update };
}

/** 初心白狐面具：白瓷狐面、紅耳尖、金朱和風花紋與懸掛紅繩。 */
function createFoxMask(): BattleWeaponRig {
  const group = new THREE.Group();
  const face = sphereMesh(0.16, standardMat(PAPER, { roughness: 0.42 }), [0.92, 1.05, 0.5]);
  face.position.y = 0.27;
  group.add(face);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 14), standardMat(PAPER, { roughness: 0.45 }));
  snout.position.set(0, 0.23, 0.1);
  snout.rotation.x = Math.PI / 2;
  snout.castShadow = true;
  group.add(snout);

  const earMat = standardMat(PAPER, { roughness: 0.45 });
  const tipMat = standardMat(VERMILLION, { roughness: 0.6 });
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.17, 10), earMat);
    ear.position.set(side * 0.105, 0.45, 0);
    ear.rotation.z = side * -0.32;
    ear.castShadow = true;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.031, 0.08, 10), tipMat);
    tip.position.set(side * 0.13, 0.525, 0);
    tip.rotation.z = side * -0.32;
    tip.castShadow = true;
    group.add(ear, tip);
  });

  [-1, 1].forEach((side) => {
    const eye = sphereMesh(0.021, standardMat(INK, { roughness: 0.3 }), [1.35, 0.7, 0.5]);
    eye.position.set(side * 0.062, 0.3, 0.152);
    group.add(eye);
  });

  const patternMat = standardMat(VERMILLION, { roughness: 0.5 });
  const patternGold = standardMat(GOLD, { roughness: 0.3, metalness: 0.6 });
  [[-0.055, 0.37], [0.055, 0.37], [0, 0.205]].forEach(([x, y], index) => {
    const petal = ringMesh(0.021, 0.006, index === 2 ? patternGold : patternMat);
    petal.position.set(x, y, 0.1);
    group.add(petal);
  });
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.012), patternGold);
  brow.position.set(0, 0.35, 0.11);
  group.add(brow);

  const loop = ringMesh(0.03, 0.009, standardMat(VERMILLION, { roughness: 0.8 }));
  loop.position.set(0, 0.56, 0);
  group.add(loop);

  const update = (elapsed: number, cast: number) => {
    group.rotation.y = Math.sin(elapsed * 1.6) * 0.16;
    group.rotation.z = Math.sin(elapsed * 1.1) * 0.05 + cast * 0.22;
    group.position.y = Math.sin(elapsed * 2.1) * 0.006;
  };
  return { group, muzzle: new THREE.Vector3(0, 0.58, 0), update };
}

/** 金箔和紙摺扇：半展開金色扇面、立體扇骨與出招前揮展開。 */
function createGoldFan(): BattleWeaponRig {
  const group = new THREE.Group();
  const swing = new THREE.Group();
  const blade = extrudeMesh(fanShape(0.34, 0.86), standardMat(GOLD, {
    roughness: 0.28,
    metalness: 0.72,
    emissive: 0x7a4a0a,
    emissiveIntensity: 0.25,
  }), 0.018, 0.004);
  blade.position.y = 0.06;
  swing.add(blade);

  const paperInset = extrudeMesh(fanShape(0.285, 0.8), standardMat(0xfff0b8, {
    roughness: 0.55,
    emissive: 0xf5c542,
    emissiveIntensity: 0.2,
  }), 0.01, 0.002);
  paperInset.position.set(0, 0.06, 0.02);
  swing.add(paperInset);

  const ribMat = standardMat(0x8a5a1a, { roughness: 0.5, metalness: 0.35 });
  for (let index = 0; index < 5; index += 1) {
    const angle = Math.PI / 2 + (index - 2) * 0.4;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.3, 0.014), ribMat);
    rib.position.set(Math.cos(angle) * 0.15, 0.06 + Math.sin(angle) * 0.15, 0.03);
    rib.rotation.z = angle - Math.PI / 2;
    rib.castShadow = true;
    swing.add(rib);
  }

  const rivet = sphereMesh(0.028, standardMat(0x6b3f12, { roughness: 0.35, metalness: 0.7 }));
  rivet.position.set(0, 0.06, 0.035);
  swing.add(rivet);

  const handle = cord(0.017, 0.1, WOOD_DARK);
  handle.position.y = -0.01;
  group.add(handle);
  const tassel = new THREE.Group();
  const knot = sphereMesh(0.022, standardMat(VERMILLION, { roughness: 0.7 }));
  knot.position.set(0, 0.0, 0.03);
  tassel.add(knot);
  const strand = cord(0.005, 0.08, VERMILLION);
  strand.position.set(0, -0.06, 0.03);
  tassel.add(strand);
  group.add(swing, tassel);

  let open = 1;
  let swingX = 0;
  const update = (elapsed: number, cast: number) => {
    open = THREE.MathUtils.lerp(open, 1 + cast * 0.32, 0.18);
    swingX = THREE.MathUtils.lerp(swingX, cast * 0.95, 0.16);
    swing.scale.x = open;
    swing.rotation.x = swingX;
    swing.rotation.z = Math.sin(elapsed * 1.8) * 0.05;
    tassel.rotation.z = Math.sin(elapsed * 2.4) * 0.2;
  };
  return { group, muzzle: new THREE.Vector3(0, 0.4, 0), update };
}

/** 祭典千燈籠：暖橘發光提燈、竹骨箍環與夜海模式柔和點光源（提把在上、燈身垂掛於手掌下）。 */
function createLantern(theme: VocabRpgTheme): BattleWeaponRig {
  const group = new THREE.Group();
  const bodyMat = standardMat(0xffa94d, {
    emissive: 0xf97316,
    emissiveIntensity: 1.15,
    roughness: 0.6,
  });
  const body = latheMesh([[0.02, 0], [0.075, 0.03], [0.105, 0.1], [0.1, 0.18], [0.055, 0.26], [0.02, 0.28]], bodyMat, 24);
  body.position.y = -0.36;
  group.add(body);

  const ribMat = standardMat(0x7c2d12, { roughness: 0.7 });
  [-0.32, -0.25, -0.18, -0.11].forEach((y, index) => {
    const rib = ringMesh(0.106 - Math.abs(index - 1.5) * 0.016, 0.006, ribMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = y;
    group.add(rib);
  });

  const capMat = standardMat(0x3f2312, { roughness: 0.55 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.062, 0.04, 16), capMat);
  top.position.y = -0.07;
  top.castShadow = true;
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.035, 16), capMat);
  bottom.position.y = -0.375;
  bottom.castShadow = true;
  group.add(top, bottom);

  const glow = sphereMesh(0.055, new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  glow.position.y = -0.22;
  group.add(glow);

  const handle = ringMesh(0.05, 0.009, capMat);
  handle.position.y = 0.02;
  group.add(handle);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 8), capMat);
  cord.position.y = -0.04;
  cord.castShadow = true;
  group.add(cord);

  const light = new THREE.PointLight(0xffb066, theme === 'night-sea' ? 1.5 : 0.4, 2.6, 2);
  light.position.y = -0.22;
  group.add(light);

  let sway = 0;
  const update = (elapsed: number, cast: number) => {
    sway = THREE.MathUtils.lerp(sway, Math.sin(elapsed * 1.9) * 0.12, 0.1);
    group.rotation.z = sway + cast * 0.12;
    const pulse = 1 + Math.sin(elapsed * 5.2) * 0.09;
    glow.scale.setScalar(pulse);
    light.intensity = (theme === 'night-sea' ? 1.5 : 0.4) * pulse;
  };
  return { group, muzzle: new THREE.Vector3(0, -0.22, 0), update };
}

/** 依 equippedWeapon 產生迷你 3D 主手奧義法器，所有零件都投射陰影。 */
export function createBattleWeapon(id: string, theme: VocabRpgTheme): BattleWeaponRig {
  let rig: BattleWeaponRig;
  switch (id) {
    case 'fox_mask':
      rig = createFoxMask();
      break;
    case 'gold_fan':
      rig = createGoldFan();
      break;
    case 'festival_lanterns':
      rig = createLantern(theme);
      break;
    case 'wooden_ema':
    default:
      rig = createEma();
      break;
  }
  rig.group.name = `battleWeapon_${id}`;
  markShadows(rig.group);
  return rig;
}
