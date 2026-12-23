import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';
import {
  breatheYokai,
  createEye,
  extrudeMesh,
  latheMesh,
  markShadows,
  ringMesh,
  sphereMesh,
  standardMat,
  type Yokai3DModel,
  type YokaiMood,
} from './shared';

const MASK_RED = 0xc0392b;
const MASK_DEEP = 0x7f1d1d;
const ROBE_BLACK = 0x1f1b18;
const CAP_BLACK = 0x111111;
const FEATHER_GOLD = 0xf2c14e;
const WING_BLACK = 0x1a1a1a;

function featherShape(width: number, length: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width, length * 0.35, width * 0.55, length);
  shape.quadraticCurveTo(0, length * 1.12, -width * 0.55, length);
  shape.quadraticCurveTo(-width, length * 0.35, 0, 0);
  return shape;
}

/** 朱紅天狗面具：立體臉譜、突出長鼻與怒眉眼眶。 */
function createMask(): { group: THREE.Group; eyes: THREE.Group[] } {
  const group = new THREE.Group();
  const mask = sphereMesh(0.42, standardMat(MASK_RED, { roughness: 0.4 }), [1, 1.2, 0.42]);
  mask.position.y = 1.28;
  group.add(mask);

  const nose = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.05, 0.56, capSegments(16)),
    standardMat(MASK_DEEP, { roughness: 0.35 }),
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.22, 0.52);
  nose.castShadow = true;
  const noseTip = sphereMesh(0.075, standardMat(MASK_DEEP, { roughness: 0.3 }));
  noseTip.position.set(0, 1.22, 0.8);
  group.add(nose, noseTip);

  const eyes: THREE.Group[] = [];
  [-0.2, 0.2].forEach((x) => {
    const eye = createEye(0xfef3c7, 0x111111, 0.095);
    eye.position.set(x, 1.38, 0.36);
    eyes.push(eye);
    group.add(eye);
    const brow = ringMesh(0.11, 0.022, standardMat(0x111111, { roughness: 0.4 }));
    brow.rotation.z = x < 0 ? -0.5 : 0.5;
    brow.position.set(x, 1.5, 0.35);
    group.add(brow);
  });

  const grin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.05), standardMat(0x2b1b17));
  grin.position.set(0, 1.08, 0.4);
  group.add(grin);
  return { group, eyes };
}

/** 黑色山伏小帽（頭襟）＋金環。 */
function createCap(): THREE.Group {
  const cap = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.2, 0.2, capSegments(18)),
    standardMat(CAP_BLACK, { roughness: 0.5 }),
  );
  body.position.y = 1.75;
  body.castShadow = true;
  const knot = sphereMesh(0.07, standardMat(CAP_BLACK, { roughness: 0.5 }));
  knot.position.y = 1.88;
  const band = ringMesh(0.19, 0.02, standardMat(FEATHER_GOLD, { roughness: 0.3, metalness: 0.65 }));
  band.rotation.x = Math.PI / 2;
  band.position.y = 1.68;
  cap.add(body, knot, band);
  return cap;
}

/** 金色羽毛團扇：木柄＋扇形排列的金羽。 */
function createFeatherFan(): THREE.Group {
  const fan = new THREE.Group();
  const gold = standardMat(FEATHER_GOLD, { roughness: 0.28, metalness: 0.7 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.5, 12), standardMat(0x5b3a1e));
  handle.position.y = -0.2;
  handle.castShadow = true;
  fan.add(handle);
  for (let i = -2; i <= 2; i += 1) {
    const feather = extrudeMesh(featherShape(0.11, 0.46), gold, 0.03, 0.012);
    feather.position.set(0, 0.05, 0);
    feather.rotation.z = i * 0.28;
    feather.position.x = i * 0.045;
    fan.add(feather);
  }
  return fan;
}

/** 黑色羽翼：多層橢圓羽片，會隨呼吸節奏上下拍動。 */
function createWings(): { group: THREE.Group; sides: THREE.Group[] } {
  const group = new THREE.Group();
  const sides: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const wing = new THREE.Group();
    for (let i = 0; i < 3; i += 1) {
      const feather = sphereMesh(
        0.22 + i * 0.04,
        standardMat(WING_BLACK, { roughness: 0.6 }),
        [1.9, 0.55, 0.28],
      );
      feather.position.set(side * (0.35 + i * 0.16), 1.28 - i * 0.16, -0.32);
      feather.rotation.z = side * (-0.35 - i * 0.12);
      wing.add(feather);
    }
    sides.push(wing);
    group.add(wing);
  });
  return { group, sides };
}

/** 三層環繞護盾：朱紅木牌＋金環，首領戰專用。 */
function createShieldLayers(): THREE.Group {
  const shields = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const plaque = new THREE.Group();
    const board = extrudeMesh(
      (() => {
        const shape = new THREE.Shape();
        shape.absarc(0, 0, 0.2, 0, Math.PI * 2, false);
        return shape;
      })(),
      standardMat(MASK_DEEP, { roughness: 0.5 }),
      0.08,
      0.02,
    );
    const emblem = ringMesh(0.12, 0.025, standardMat(FEATHER_GOLD, { roughness: 0.3, metalness: 0.7 }));
    emblem.position.z = 0.07;
    plaque.add(board, emblem);
    const angle = (i / 3) * Math.PI * 2;
    plaque.position.set(Math.cos(angle) * 1.15, 1.2 + Math.sin(angle) * 0.24, Math.sin(angle) * 0.8);
    plaque.rotation.y = -angle;
    shields.add(plaque);
  }
  return shields;
}

/**
 * 天狗面具客（`boss = true` 時為大天狗首領）：
 * 朱紅臉譜、立體長鼻、黑色山伏小帽、金色羽毛團扇與黑色羽翼；
 * 首領另外環繞三層朱紅護盾。
 */
export function createTengu3D(boss = false): Yokai3DModel {
  const group = new THREE.Group();
  const anim = new THREE.Group();
  group.add(anim);

  const robe = latheMesh(
    [
      [0.02, 0],
      [0.42, 0.05],
      [0.56, 0.28],
      [0.5, 0.7],
      [0.36, 0.98],
      [0.14, 1.06],
      [0.02, 1.08],
    ],
    standardMat(ROBE_BLACK, { roughness: 0.55 }),
    36,
  );
  anim.add(robe);

  const sash = ringMesh(0.4, 0.06, standardMat(MASK_DEEP, { roughness: 0.5 }));
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 0.5;
  anim.add(sash);

  anim.add(createMask().group);
  anim.add(createCap());

  const wings = createWings();
  anim.add(wings.group);

  const fan = createFeatherFan();
  fan.position.set(0.66, 1.02, 0.24);
  fan.rotation.z = -0.5;
  anim.add(fan);

  const arm = sphereMesh(0.13, standardMat(ROBE_BLACK, { roughness: 0.5 }), [0.8, 1.3, 0.8]);
  arm.position.set(0.5, 0.78, 0.18);
  arm.rotation.z = -0.95;
  anim.add(arm);

  const shields = boss ? createShieldLayers() : null;
  if (shields) anim.add(shields);

  markShadows(group);

  return {
    group,
    focusHeight: 1.4,
    update: (elapsed: number, mood: YokaiMood) => {
      breatheYokai(anim, elapsed, mood, 0);
      wings.sides.forEach((wing, index) => {
        wing.rotation.y = Math.sin(elapsed * 1.6 + index * Math.PI) * 0.22;
      });
      fan.rotation.z = -0.5 + Math.sin(elapsed * 1.9) * 0.12;
      if (shields) shields.rotation.y = elapsed * 0.7;
    },
  };
}

/** 天狗面具客：中階小關的巡守妖怪。 */
export function createTenguMask3D(): Yokai3DModel {
  return createTengu3D(false);
}
