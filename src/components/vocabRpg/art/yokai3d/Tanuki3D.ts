import * as THREE from 'three';
import {
  breatheYokai,
  extrudeMesh,
  latheMesh,
  markShadows,
  ringMesh,
  sphereMesh,
  standardMat,
  type Yokai3DModel,
  type YokaiMood,
} from './shared';

const BODY_PROFILE: readonly (readonly [number, number])[] = [
  [0.02, 0],
  [0.42, 0.03],
  [0.52, 0.24],
  [0.54, 0.5],
  [0.46, 0.76],
  [0.3, 0.94],
  [0.02, 0.99],
];

const FUR = 0x9a6b3f;
const FUR_DARK = 0x6b4423;
const FUR_LIGHT = 0xe6c99a;

/** 軀幹離地高度：狸貓靠兩條短腿站起來，身體不可整顆坐在石舞台上。 */
const LEG_HEIGHT = 0.16;
const FOOT_RADIUS = 0.17;
/** 腳掌壓扁後的半高，讓腳底剛好落在 y = 0。 */
const FOOT_Y = FOOT_RADIUS * 0.62;

function leafShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.26, 0.22, 0, 0.62);
  shape.quadraticCurveTo(-0.26, 0.22, 0, 0);
  return shape;
}

/** 搗蛋狸貓：兩條短腿站立的立體雙耳、凸起口鼻與鬍鬚、頭頂彎曲樹葉、金鈴鐺項圈與多節球體大尾巴。 */
export function createTanuki3D(): Yokai3DModel {
  const group = new THREE.Group();
  const anim = new THREE.Group();
  group.add(anim);
  // 軀幹整體抬高 LEG_HEIGHT，由下方兩條腿撐住，腳掌留在 y = 0 的舞台上。
  const torso = new THREE.Group();
  torso.position.y = LEG_HEIGHT;
  anim.add(torso);

  const fur = standardMat(FUR, { roughness: 0.85 });
  const darkFur = standardMat(FUR_DARK, { roughness: 0.9 });
  const lightFur = standardMat(FUR_LIGHT, { roughness: 0.8 });
  const gold = standardMat(0xd4a017, { roughness: 0.3, metalness: 0.7 });
  const ink = standardMat(0x2b1b17, { roughness: 0.4 });

  const body = latheMesh(BODY_PROFILE, fur, 32);
  body.position.y = 0.02;
  torso.add(body);

  const belly = sphereMesh(0.34, lightFur, [1, 1.15, 0.55]);
  belly.position.set(0, 0.42, 0.3);
  torso.add(belly);

  const head = sphereMesh(0.4, fur, [1, 0.94, 0.94]);
  head.position.y = 1.08;
  torso.add(head);

  const ears: THREE.Mesh[] = [];
  [-0.22, 0.22].forEach((x) => {
    const ear = sphereMesh(0.15, darkFur, [1, 1.25, 0.6]);
    ear.position.set(x, 1.4, -0.02);
    ear.rotation.z = x > 0 ? -0.3 : 0.3;
    const inner = sphereMesh(0.09, standardMat(0xf5b7a5), [1, 1.15, 0.5]);
    inner.position.set(x, 1.4, 0.06);
    ears.push(ear);
    torso.add(ear, inner);
  });

  const snout = sphereMesh(0.2, lightFur, [1.25, 0.85, 1.05]);
  snout.position.set(0, 0.98, 0.36);
  const nose = sphereMesh(0.07, ink, [1.2, 0.85, 1]);
  nose.position.set(0, 1.03, 0.54);
  torso.add(snout, nose);

  [-1, 1].forEach((side) => {
    [-0.04, 0.04].forEach((yOff) => {
      const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), darkFur);
      whisker.position.set(side * 0.28, 0.99 + yOff, 0.4);
      whisker.rotation.z = Math.PI / 2;
      whisker.rotation.y = side * (0.5 + yOff * 4);
      whisker.castShadow = true;
      torso.add(whisker);
    });
  });

  [-0.16, 0.16].forEach((x) => {
    const eye = sphereMesh(0.065, ink, [1, 1.15, 0.7]);
    eye.position.set(x, 1.16, 0.35);
    const glint = sphereMesh(0.022, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(x + 0.02, 1.19, 0.4);
    torso.add(eye, glint);
  });

  const collar = ringMesh(0.31, 0.035, gold);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.87;
  torso.add(collar);
  const bell = sphereMesh(0.11, gold);
  bell.position.set(0, 0.8, 0.29);
  const bellSlit = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.02), ink);
  bellSlit.position.set(0, 0.77, 0.39);
  torso.add(bell, bellSlit);

  const leafGroup = new THREE.Group();
  const leaf = extrudeMesh(leafShape(), standardMat(0x4d7c0f, { roughness: 0.7 }), 0.05, 0.02);
  leaf.rotation.x = -0.9;
  leaf.position.y = 0.34;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), standardMat(0x365314));
  stem.position.set(0, 0.2, -0.02);
  stem.rotation.x = -0.7;
  stem.castShadow = true;
  leafGroup.add(leaf, stem);
  leafGroup.position.set(0, 1.32, -0.04);
  torso.add(leafGroup);

  const tail = new THREE.Group();
  tail.position.set(0, 0.46, -0.4);
  const tailBalls: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i += 1) {
    const ball = sphereMesh(0.16 - i * 0.012, i % 2 === 0 ? darkFur : lightFur);
    ball.position.set(0, 0.08 * i + 0.05 * i * i, -0.13 * i);
    tailBalls.push(ball);
    tail.add(ball);
  }
  torso.add(tail);

  const paws = [-0.36, 0.36].map((x) => {
    const paw = sphereMesh(0.13, darkFur, [1, 0.8, 1.1]);
    paw.position.set(x, 0.12, 0.24);
    torso.add(paw);
    return paw;
  });

  // 兩條短腿與腳掌：腳底精準落在 y = 0，狸貓才是站在舞台上而不是陷進地板。
  [-0.2, 0.2].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, LEG_HEIGHT + 0.04, 12), darkFur);
    leg.position.set(x, (LEG_HEIGHT + 0.04) / 2, 0.02);
    leg.castShadow = true;
    const foot = sphereMesh(FOOT_RADIUS, darkFur, [1, 0.62, 1.25]);
    foot.position.set(x, FOOT_Y, 0.12);
    anim.add(leg, foot);
  });

  markShadows(group);

  return {
    group,
    focusHeight: 1.24,
    update: (elapsed: number, mood: YokaiMood) => {
      breatheYokai(anim, elapsed, mood, 0);
      tail.rotation.y = Math.sin(elapsed * 1.7) * 0.35;
      tail.rotation.x = Math.sin(elapsed * 1.1) * 0.08;
      tailBalls.forEach((ball, index) => {
        ball.position.y += Math.sin(elapsed * 3 + index) * 0.0008;
      });
      leafGroup.rotation.z = Math.sin(elapsed * 2.3) * 0.18;
      ears.forEach((ear, index) => {
        ear.rotation.x = Math.sin(elapsed * 2.6 + index * 1.4) * 0.12;
      });
      paws.forEach((paw) => { paw.scale.y = 0.8 + Math.sin(elapsed * 2) * 0.04; });
    },
  };
}
