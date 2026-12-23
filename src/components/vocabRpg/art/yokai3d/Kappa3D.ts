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

const KAPPA_GREEN = 0x3f9c5a;
const KAPPA_DARK = 0x1f6b3a;
const DISH_GOLD = 0xf2c14e;
const BEAK_YELLOW = 0xf5b642;
const SHELL_BROWN = 0x6b4226;
const SCROLL_PAPER = 0xf6ecd5;

/** 頭頂水盤：外圈金邊＋內圈水面，夜間微微發光。 */
function createWaterDish(): THREE.Group {
  const dish = new THREE.Group();
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.3, 0.1, capSegments(28)),
    standardMat(0x2f7d4a, { roughness: 0.5 }),
  );
  basin.castShadow = true;
  const goldRim = ringMesh(0.33, 0.035, standardMat(DISH_GOLD, { roughness: 0.3, metalness: 0.7 }));
  goldRim.rotation.x = Math.PI / 2;
  goldRim.position.y = 0.05;
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.03, capSegments(28)),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.88,
      roughness: 0.15,
    }),
  );
  water.position.y = 0.055;
  dish.add(basin, goldRim, water);
  return dish;
}

/** 背上龜殼：半球殼體＋六角甲片浮雕。 */
function createShell(): THREE.Group {
  const shell = new THREE.Group();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, capSegments(24), capSegments(16), 0, Math.PI * 2, 0, Math.PI / 2),
    standardMat(SHELL_BROWN, { roughness: 0.7 }),
  );
  dome.scale.set(1, 0.62, 1);
  dome.castShadow = true;
  shell.add(dome);
  const plateMat = standardMat(0x8a5a37, { roughness: 0.6 });
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const plate = ringMesh(0.1, 0.022, plateMat);
    plate.rotation.x = Math.PI / 2;
    plate.position.set(Math.cos(angle) * 0.26, 0.24, Math.sin(angle) * 0.26);
    shell.add(plate);
  }
  return shell;
}

/** 和風書卷：木軸＋紙卷，握在河童書生手中。 */
function createScroll(): THREE.Group {
  const scroll = new THREE.Group();
  const paper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.5, capSegments(18)),
    standardMat(SCROLL_PAPER, { roughness: 0.9 }),
  );
  paper.rotation.z = Math.PI / 2;
  paper.castShadow = true;
  const wood = standardMat(0x7c3f1d, { roughness: 0.55 });
  [-0.27, 0.27].forEach((x) => {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, capSegments(14)), wood);
    roller.rotation.z = Math.PI / 2;
    roller.position.x = x;
    roller.castShadow = true;
    scroll.add(roller);
  });
  const sealShape = new THREE.Shape();
  sealShape.absarc(0, 0, 0.05, 0, Math.PI * 2, false);
  const seal = extrudeMesh(sealShape, standardMat(0xb91c1c, { roughness: 0.5 }), 0.02, 0.006);
  seal.position.set(0.12, 0, 0.1);
  scroll.add(paper, seal);
  return scroll;
}

/** 河童書生：翠綠圓潤身軀、頭頂金邊水盤、黃色鳥喙、龜殼與和風書卷。 */
export function createKappa3D(): Yokai3DModel {
  const group = new THREE.Group();
  const anim = new THREE.Group();
  group.add(anim);

  const body = latheMesh(
    [
      [0.02, 0],
      [0.36, 0.04],
      [0.5, 0.2],
      [0.54, 0.52],
      [0.48, 0.86],
      [0.34, 1.06],
      [0.16, 1.14],
      [0.02, 1.16],
    ],
    standardMat(KAPPA_GREEN, { roughness: 0.45 }),
    36,
  );
  anim.add(body);

  const belly = sphereMesh(0.36, standardMat(0xd9f99d, { roughness: 0.55 }), [1, 1.15, 0.34]);
  belly.position.set(0, 0.56, 0.4);
  anim.add(belly);

  const head = sphereMesh(0.42, standardMat(KAPPA_GREEN, { roughness: 0.44 }), [1, 0.92, 0.96]);
  head.position.y = 1.28;
  anim.add(head);

  const dish = createWaterDish();
  dish.position.y = 1.66;
  anim.add(dish);

  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.26, capSegments(16)),
    standardMat(BEAK_YELLOW, { roughness: 0.35 }),
  );
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 1.24, 0.4);
  beak.castShadow = true;
  anim.add(beak);

  const leftEye = createEye(0xfef3c7, 0x1b2a1f, 0.1);
  leftEye.position.set(-0.17, 1.34, 0.34);
  const rightEye = createEye(0xfef3c7, 0x1b2a1f, 0.1);
  rightEye.position.set(0.17, 1.34, 0.34);
  anim.add(leftEye, rightEye);

  const shell = createShell();
  shell.position.set(0, 0.56, -0.36);
  shell.rotation.x = -0.32;
  anim.add(shell);

  const armMat = standardMat(KAPPA_DARK, { roughness: 0.5 });
  const leftArm = sphereMesh(0.14, armMat, [0.75, 1.3, 0.75]);
  leftArm.position.set(-0.52, 0.62, 0.16);
  leftArm.rotation.z = 0.5;
  const rightArm = sphereMesh(0.14, armMat, [0.75, 1.3, 0.75]);
  rightArm.position.set(0.52, 0.72, 0.2);
  rightArm.rotation.z = -0.9;
  rightArm.rotation.x = -0.35;
  anim.add(leftArm, rightArm);

  const scroll = createScroll();
  scroll.position.set(0.66, 0.78, 0.28);
  scroll.rotation.z = -0.35;
  anim.add(scroll);

  const footMat = standardMat(KAPPA_DARK, { roughness: 0.6 });
  [-0.24, 0.24].forEach((x) => {
    const foot = sphereMesh(0.14, footMat, [1.2, 0.6, 1.4]);
    foot.position.set(x, 0.06, 0.14);
    anim.add(foot);
  });

  markShadows(group);

  return {
    group,
    focusHeight: 1.28,
    update: (elapsed: number, mood: YokaiMood) => {
      breatheYokai(anim, elapsed, mood, 0);
      const look = Math.sin(elapsed * 0.85) * 0.18;
      leftEye.rotation.y = look;
      rightEye.rotation.y = look;
      scroll.rotation.y = Math.sin(elapsed * 1.4) * 0.16;
      dish.position.y = 1.66 + Math.sin(elapsed * 2.6) * 0.012;
      dish.rotation.y = elapsed * 0.4;
    },
  };
}
