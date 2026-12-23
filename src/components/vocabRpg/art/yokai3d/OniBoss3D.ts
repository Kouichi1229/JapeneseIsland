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

const ONI_SKIN = 0x8b2f2f;
const ONI_DEEP = 0x4c1515;
const ONI_HAIR = 0x1b2138;
const GOLD = 0xf2c14e;
const GOLD_DEEP = 0xb45309;
const FANG = 0xf8f5ef;

/** 雙角鬼面：金色漸層的兩支粗角，向外後方彎曲。 */
function createHorns(): { group: THREE.Group; horns: THREE.Group[] } {
  const group = new THREE.Group();
  const horns: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const horn = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.13, 0.34, capSegments(14)),
      standardMat(GOLD_DEEP, { roughness: 0.4, metalness: 0.4 }),
    );
    base.position.y = 0.17;
    base.castShadow = true;

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.38, capSegments(14)),
      standardMat(GOLD, { roughness: 0.28, metalness: 0.65 }),
    );
    tip.position.y = 0.52;
    tip.castShadow = true;

    horn.add(base, tip);
    horn.position.set(side * 0.26, 1.62, -0.02);
    horn.rotation.z = side * 0.42;
    horn.rotation.x = -0.22;
    horns.push(horn);
    group.add(horn);
  });
  return { group, horns };
}

/** 鬼面：赤鬼臉、怒眉、金色雙目與兩顆獠牙。 */
function createOniFace(): { group: THREE.Group; eyes: THREE.Group[] } {
  const group = new THREE.Group();
  const face = sphereMesh(0.4, standardMat(ONI_SKIN, { roughness: 0.62 }), [1, 1.05, 0.82]);
  face.position.set(0, 1.28, 0.08);
  group.add(face);

  const brow = extrudeMesh((() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.3, 0);
    shape.lineTo(0.3, 0);
    shape.lineTo(0.24, 0.09);
    shape.lineTo(-0.24, 0.09);
    shape.closePath();
    return shape;
  })(), standardMat(ONI_HAIR, { roughness: 0.6 }), 0.05, 0.02);
  brow.position.set(0, 1.43, 0.3);
  group.add(brow);

  const eyes: THREE.Group[] = [];
  [-0.15, 0.15].forEach((x) => {
    const eye = createEye(GOLD, 0x1f1208, 0.075);
    eye.position.set(x, 1.3, 0.35);
    eyes.push(eye);
    group.add(eye);
  });

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.06), standardMat(ONI_DEEP));
  mouth.position.set(0, 1.08, 0.36);
  group.add(mouth);

  [-0.11, 0.11].forEach((x) => {
    const fang = new THREE.Mesh(
      new THREE.ConeGeometry(0.035, 0.11, capSegments(10)),
      standardMat(FANG, { roughness: 0.4 }),
    );
    fang.position.set(x, 1.05, 0.38);
    fang.rotation.x = Math.PI;
    group.add(fang);
  });

  const mane = new THREE.Group();
  for (let i = 0; i < 7; i += 1) {
    const puff = sphereMesh(0.13, standardMat(ONI_HAIR, { roughness: 0.8 }), [1, 1.2, 0.8]);
    const angle = (i / 7) * Math.PI * 2;
    puff.position.set(Math.sin(angle) * 0.38, 1.28 + Math.abs(Math.cos(angle)) * 0.34, -0.16);
    mane.add(puff);
  }
  group.add(mane);
  return { group, eyes };
}

/** 鬼身：深赤車削軀幹、金環腰帶與粗壯雙臂。 */
function createOniBody(): { group: THREE.Group; arms: THREE.Group[] } {
  const group = new THREE.Group();
  const body = latheMesh(
    [
      [0.02, 0],
      [0.46, 0.06],
      [0.58, 0.34],
      [0.52, 0.74],
      [0.38, 1.02],
      [0.2, 1.14],
      [0.02, 1.16],
    ],
    standardMat(ONI_SKIN, { roughness: 0.64 }),
    36,
  );
  group.add(body);

  const belt = ringMesh(0.5, 0.07, standardMat(GOLD, { roughness: 0.3, metalness: 0.7 }));
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.52;
  group.add(belt);

  const arms: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const arm = new THREE.Group();
    const upper = sphereMesh(0.16, standardMat(ONI_SKIN, { roughness: 0.6 }), [0.85, 1.9, 0.85]);
    upper.position.set(side * 0.62, 0.8, 0.06);
    upper.rotation.z = side * -0.5;
    const fist = sphereMesh(0.17, standardMat(ONI_DEEP, { roughness: 0.55 }));
    fist.position.set(side * 0.86, 0.5, 0.18);
    arm.add(upper, fist);
    arms.push(arm);
    group.add(arm);
  });
  return { group, arms };
}

/** 背負的金色雷鼓圓環：大金環上均勻嵌著六面雷鼓。 */
function createThunderRing(): { group: THREE.Group; drums: THREE.Group[] } {
  const group = new THREE.Group();
  const drums: THREE.Group[] = [];

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.06, capSegments(12), capSegments(48)),
    standardMat(GOLD, { roughness: 0.28, metalness: 0.72 }),
  );
  group.add(ring);

  for (let i = 0; i < 6; i += 1) {
    const drum = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.12, capSegments(16)),
      standardMat(ONI_DEEP, { roughness: 0.6 }),
    );
    shell.rotation.x = Math.PI / 2;
    const skin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.105, 0.13, capSegments(16)),
      standardMat(0xfde68a, {
        roughness: 0.45,
        emissive: GOLD,
        emissiveIntensity: 0.45,
      }),
    );
    skin.rotation.x = Math.PI / 2;
    drum.add(shell, skin);

    const angle = (i / 6) * Math.PI * 2;
    drum.position.set(Math.cos(angle) * 0.95, Math.sin(angle) * 0.95, 0);
    drum.rotation.z = angle;
    drums.push(drum);
    group.add(drum);
  }
  group.position.set(0, 1.2, -0.55);
  return { group, drums };
}

/** 三層環繞護盾：金邊赤鬼木牌，逆時針繞軸公轉。 */
function createShieldLayers(): THREE.Group {
  const shields = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const plaque = new THREE.Group();
    const board = extrudeMesh((() => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, 0.24, 0, Math.PI * 2, false);
      return shape;
    })(), standardMat(ONI_DEEP, { roughness: 0.5 }), 0.09, 0.02);
    const emblem = ringMesh(0.15, 0.028, standardMat(GOLD, { roughness: 0.3, metalness: 0.72 }));
    emblem.position.z = 0.08;
    plaque.add(board, emblem);

    const angle = (i / 3) * Math.PI * 2;
    plaque.position.set(Math.cos(angle) * 1.35, 1.22 + Math.sin(angle) * 0.28, Math.sin(angle) * 0.92);
    plaque.rotation.y = -angle;
    shields.add(plaque);
  }
  return shields;
}

/**
 * 高階守關首領「雷鳴大鬼神」：雙角鬼面、背負金色雷鼓圓環與三層環繞護盾。
 * 對應 400 HP、7 秒極限作答與神域盲測的高壓決戰。
 */
export function createOniBoss3D(): Yokai3DModel {
  const group = new THREE.Group();
  const anim = new THREE.Group();
  group.add(anim);

  const body = createOniBody();
  anim.add(body.group);

  const face = createOniFace();
  anim.add(face.group);

  const horns = createHorns();
  anim.add(horns.group);

  const thunder = createThunderRing();
  anim.add(thunder.group);

  const shields = createShieldLayers();
  anim.add(shields);

  markShadows(group);

  return {
    group,
    focusHeight: 1.32,
    update: (elapsed: number, mood: YokaiMood) => {
      breatheYokai(anim, elapsed, mood, 0);
      thunder.group.rotation.z = elapsed * 0.35;
      thunder.drums.forEach((drum, index) => {
        const beat = 1 + Math.max(0, Math.sin(elapsed * 4 + index)) * 0.08;
        drum.scale.setScalar(beat);
      });
      shields.rotation.y = elapsed * 0.85;
      body.arms.forEach((arm, index) => {
        arm.rotation.x = Math.sin(elapsed * 1.5 + index * Math.PI) * 0.08;
      });
      horns.horns.forEach((horn, index) => {
        horn.rotation.z = (index === 0 ? -1 : 1) * (0.42 + Math.sin(elapsed * 2 + index) * 0.04);
      });
    },
  };
}
