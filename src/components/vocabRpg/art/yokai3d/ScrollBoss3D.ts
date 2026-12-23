import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';
import {
  YOKAI_PALETTE,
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

const WOOD = 0x7c3f1d;
const PARCHMENT = 0xefdcb4;
const ONI = 0x3b1d3f;
const DRIFTWOOD_COLOR = 0xb08d57;

function roundedRect(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const w = width / 2;
  const h = height / 2;
  shape.moveTo(-w + radius, -h);
  shape.lineTo(w - radius, -h);
  shape.quadraticCurveTo(w, -h, w, -h + radius);
  shape.lineTo(w, h - radius);
  shape.quadraticCurveTo(w, h, w - radius, h);
  shape.lineTo(-w + radius, h);
  shape.quadraticCurveTo(-w, h, -w, h - radius);
  shape.lineTo(-w, -h + radius);
  shape.quadraticCurveTo(-w, -h, -w + radius, -h);
  return shape;
}

function hornProfile(): readonly (readonly [number, number])[] {
  return [[0.02, 0], [0.1, 0.08], [0.13, 0.26], [0.09, 0.44], [0.03, 0.56], [0.005, 0.62]];
}

function flameProfile(): readonly (readonly [number, number])[] {
  return [[0.02, 0], [0.16, 0.1], [0.2, 0.3], [0.12, 0.5], [0.04, 0.66], [0.01, 0.72]];
}

/** 首領「百目卷軸大妖」：有厚度的 3D 古卷軸、追蹤玩家的立體巨眼、鬼角皇冠、鬼火爪與三面公轉護盾。 */
export function createScrollBoss3D(): Yokai3DModel {
  const group = new THREE.Group();
  const anim = new THREE.Group();
  group.add(anim);

  const wood = standardMat(WOOD, { roughness: 0.55 });
  const gold = standardMat(YOKAI_PALETTE.gold, { roughness: 0.28, metalness: 0.75 });

  const parchment = extrudeMesh(roundedRect(2.0, 1.42, 0.16), standardMat(PARCHMENT, { roughness: 0.86 }), 0.18, 0.05);
  parchment.position.y = 0.02;
  anim.add(parchment);

  const inkFrame = extrudeMesh(roundedRect(1.78, 1.22, 0.12), standardMat(0x6b4423, { roughness: 0.8 }), 0.04, 0.01);
  inkFrame.position.set(0, 0.02, 0.12);
  anim.add(inkFrame);

  [-1.14, 1.14].forEach((x) => {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.78, 18), wood);
    roller.position.set(x, 0.02, 0.04);
    roller.castShadow = true;
    const capTop = sphereMesh(0.13, gold);
    capTop.position.set(x, 0.93, 0.04);
    const capBottom = capTop.clone();
    capBottom.position.y = -0.89;
    [-0.6, 0, 0.6].forEach((y) => {
      const carve = ringMesh(0.12, 0.022, gold);
      carve.rotation.x = Math.PI / 2;
      carve.position.set(x, y, 0.04);
      anim.add(carve);
    });
    anim.add(roller, capTop, capBottom);
  });

  const eyeGroup = createEye(YOKAI_PALETTE.gold, YOKAI_PALETTE.ink, 0.4);
  eyeGroup.position.set(0, 0.12, 0.24);
  anim.add(eyeGroup);
  const eyeLid = ringMesh(0.47, 0.05, standardMat(0x8b1e1e, { roughness: 0.5 }));
  eyeLid.position.set(0, 0.12, 0.18);
  anim.add(eyeLid);

  [-0.6, 0.6].forEach((x) => {
    const smallEye = createEye(YOKAI_PALETTE.gold, YOKAI_PALETTE.ink, 0.11);
    smallEye.position.set(x, 0.52, 0.22);
    anim.add(smallEye);
  });

  const crown = new THREE.Group();
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.18, capSegments(24)), gold);
  band.position.y = 0.78;
  band.castShadow = true;
  crown.add(band);
  [-1, 1].forEach((side) => {
    const hornMat = standardMat(ONI, { roughness: 0.5 });
    const horn = latheMesh(hornProfile(), hornMat, 18);
    horn.position.set(side * 0.34, 0.82, 0);
    horn.rotation.z = side * -0.55;
    horn.scale.set(1, 1.1, 1);
    crown.add(horn);
  });
  const crownGem = sphereMesh(0.09, new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x7f1d1d, emissiveIntensity: 0.7 }));
  crownGem.position.set(0, 0.9, 0.32);
  crown.add(crownGem);
  anim.add(crown);

  const claws: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const claw = new THREE.Group();
    const flame = latheMesh(flameProfile(), new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.3,
      transparent: true,
      opacity: 0.9,
    }), 18);
    flame.scale.set(1, 1, 1);
    claw.add(flame);
    [0, 1, 2].forEach((finger) => {
      const talon = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 8), standardMat(0xe2e8f0, { roughness: 0.3, metalness: 0.4 }));
      talon.position.set((finger - 1) * 0.14, 0.32, 0.08);
      talon.rotation.z = (finger - 1) * 0.35;
      talon.rotation.x = -0.5;
      talon.castShadow = true;
      claw.add(talon);
    });
    claw.position.set(side * 1.62, 0.1, 0.02);
    claws.push(claw);
    anim.add(claw);
  });

  const shields = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const plaque = new THREE.Group();
    const board = extrudeMesh(roundedRect(0.44, 0.58, 0.08), standardMat(DRIFTWOOD_COLOR, { roughness: 0.8 }), 0.08, 0.02);
    const emblem = ringMesh(0.12, 0.03, gold);
    emblem.position.z = 0.08;
    const seal = sphereMesh(0.05, gold);
    seal.position.z = 0.14;
    plaque.add(board, emblem, seal);
    const angle = (i / 3) * Math.PI * 2;
    plaque.position.set(Math.cos(angle) * 1.5, 0.1 + Math.sin(angle) * 0.18, Math.sin(angle) * 0.9);
    plaque.rotation.y = -angle;
    shields.add(plaque);
  }
  anim.add(shields);

  markShadows(group);

  return {
    group,
    focusHeight: 1.3,
    update: (elapsed: number, mood: YokaiMood) => {
      breatheYokai(anim, elapsed, mood, 0);
      eyeGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.42;
      eyeGroup.rotation.x = Math.sin(elapsed * 0.55) * 0.14;
      shields.rotation.y = elapsed * 0.55;
      claws.forEach((claw, index) => {
        claw.position.y = 0.1 + Math.sin(elapsed * 1.8 + index * Math.PI) * 0.12;
        claw.rotation.z = Math.sin(elapsed * 2.2 + index) * 0.12;
      });
      crown.rotation.y = Math.sin(elapsed * 0.5) * 0.1;
    },
  };
}

