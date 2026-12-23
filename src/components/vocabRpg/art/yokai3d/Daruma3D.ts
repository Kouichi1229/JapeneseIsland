import * as THREE from 'three';
import {
  YOKAI_PALETTE,
  breatheYokai,
  createEye,
  curvedStroke,
  latheMesh,
  markShadows,
  sphereMesh,
  standardMat,
  type Yokai3DModel,
  type YokaiMood,
} from './shared';

const BODY_PROFILE: readonly (readonly [number, number])[] = [
  [0.02, 0],
  [0.5, 0.04],
  [0.64, 0.2],
  [0.68, 0.46],
  [0.66, 0.72],
  [0.56, 0.98],
  [0.36, 1.18],
  [0.16, 1.29],
  [0.02, 1.32],
];

const FLAME_PROFILE: readonly (readonly [number, number])[] = [
  [0.02, 0],
  [0.13, 0.08],
  [0.17, 0.24],
  [0.12, 0.42],
  [0.05, 0.58],
  [0.02, 0.66],
];

/** 煩惱達摩：車削不倒翁身軀＋金色立體八字眉、鬍鬚、圓環眼眶與頭頂三簇火焰。 */
export function createDaruma3D(): Yokai3DModel {
  const group = new THREE.Group();
  const anim = new THREE.Group();
  group.add(anim);

  const body = latheMesh(BODY_PROFILE, standardMat(YOKAI_PALETTE.body, { roughness: 0.42 }), 40);
  body.position.y = 0.02;
  anim.add(body);

  const belly = sphereMesh(0.5, standardMat(YOKAI_PALETTE.paper, { roughness: 0.55 }), [1, 1.12, 0.32]);
  belly.position.set(0, 0.68, 0.48);
  anim.add(belly);

  const gold = standardMat(YOKAI_PALETTE.gold, { roughness: 0.35, metalness: 0.6 });

  const leftEye = createEye(YOKAI_PALETTE.gold, YOKAI_PALETTE.ink, 0.14);
  leftEye.position.set(-0.21, 0.92, 0.6);
  const rightEye = createEye(YOKAI_PALETTE.gold, YOKAI_PALETTE.ink, 0.14);
  rightEye.position.set(0.21, 0.92, 0.6);
  anim.add(leftEye, rightEye);

  const leftBrow = curvedStroke([-0.4, 1.08], [-0.06, 1.16], 0.04, 0.055, gold, 0.09);
  leftBrow.position.z = 0.58;
  const rightBrow = curvedStroke([0.4, 1.08], [0.06, 1.16], -0.04, 0.055, gold, 0.09);
  rightBrow.position.z = 0.58;
  anim.add(leftBrow, rightBrow);

  const mustacheLeft = curvedStroke([-0.05, 0.7], [-0.36, 0.66], 0.1, 0.045, gold, 0.08);
  mustacheLeft.position.z = 0.54;
  const mustacheRight = curvedStroke([0.05, 0.7], [0.36, 0.66], -0.1, 0.045, gold, 0.08);
  mustacheRight.position.z = 0.54;
  const mouth = curvedStroke([-0.08, 0.56], [0.08, 0.56], 0.05, 0.022, standardMat(YOKAI_PALETTE.ink));
  mouth.position.z = 0.55;
  anim.add(mustacheLeft, mustacheRight, mouth);

  const flameMat = standardMat(0xf97316, { emissive: 0xf59e0b, emissiveIntensity: 1.1, roughness: 0.35 });
  const flames: THREE.Mesh[] = [];
  [-0.2, 0, 0.2].forEach((x, index) => {
    const flame = latheMesh(FLAME_PROFILE, flameMat, 20);
    flame.position.set(x, 1.26 - Math.abs(x) * 0.4, 0);
    flame.scale.setScalar(index === 1 ? 1.18 : 0.95);
    flames.push(flame);
    anim.add(flame);
    const core = latheMesh(FLAME_PROFILE, new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 16);
    core.scale.set(0.45, 0.5, 0.45);
    core.position.copy(flame.position);
    core.position.y += 0.04;
    anim.add(core);
  });

  const leftArm = sphereMesh(0.17, standardMat(YOKAI_PALETTE.body), [0.8, 1.25, 0.8]);
  leftArm.position.set(-0.64, 0.62, 0.16);
  leftArm.rotation.z = 0.4;
  const rightArm = leftArm.clone();
  rightArm.position.x = 0.64;
  rightArm.rotation.z = -0.4;
  anim.add(leftArm, rightArm);

  markShadows(group);

  return {
    group,
    focusHeight: 1.05,
    update: (elapsed: number, mood: YokaiMood) => {
      breatheYokai(anim, elapsed, mood, 0);
      const look = Math.sin(elapsed * 0.9) * 0.16;
      leftEye.rotation.y = look;
      rightEye.rotation.y = look;
      flames.forEach((flame, index) => {
        flame.scale.y = (index === 1 ? 1.18 : 0.95) * (1 + Math.sin(elapsed * 7 + index) * 0.12);
        flame.rotation.y = elapsed * 1.6 + index;
      });
    },
  };
}
