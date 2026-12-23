import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';
import {
  breatheYokai,
  createEye,
  extrudeMesh,
  latheMesh,
  markShadows,
  sphereMesh,
  standardMat,
  type Yokai3DModel,
  type YokaiMood,
} from './shared';

const FUR_WHITE = 0xf8f5ef;
const FUR_SHADE = 0xe2e5f0;
const VERMILION = 0xd94e34;
const GOLD = 0xf2c14e;
const FOX_FIRE = 0x60a5fa;
const FOX_FIRE_CORE = 0xdbeafe;

/** 立體狐耳：雪白三角耳廓＋朱紅耳尖，微微外張。 */
function createEars(): { group: THREE.Group; ears: THREE.Group[] } {
  const group = new THREE.Group();
  const ears: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.34, capSegments(16)),
      standardMat(FUR_WHITE, { roughness: 0.72 }),
    );
    cone.castShadow = true;
    ear.add(cone);

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.14, capSegments(14)),
      standardMat(VERMILION, { roughness: 0.55 }),
    );
    tip.position.y = 0.18;
    tip.castShadow = true;
    ear.add(tip);

    const inner = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.19, capSegments(12)),
      standardMat(0xfbcfe8, { roughness: 0.7 }),
    );
    inner.position.set(0, -0.02, 0.05);
    ear.add(inner);

    ear.position.set(side * 0.19, 1.44, -0.02);
    ear.rotation.z = side * -0.28;
    ears.push(ear);
    group.add(ear);
  });
  return { group, ears };
}

/** 額紋：朱紅菱形神紋，貼在狐狸額心。 */
function createForeheadMark(): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.09);
  shape.lineTo(0.06, 0);
  shape.lineTo(0, -0.09);
  shape.lineTo(-0.06, 0);
  shape.closePath();
  const mark = extrudeMesh(shape, standardMat(VERMILION, {
    roughness: 0.35,
    emissive: VERMILION,
    emissiveIntensity: 0.25,
  }), 0.03, 0.008);
  mark.position.set(0, 1.42, 0.32);
  return mark;
}

/** 雪白狐首：飽滿額頭、尖長口鼻與金色瞳孔。 */
function createHead(): { group: THREE.Group; eyes: THREE.Group[] } {
  const group = new THREE.Group();
  const head = sphereMesh(0.3, standardMat(FUR_WHITE, { roughness: 0.66 }), [1, 0.92, 1.06]);
  head.position.set(0, 1.24, 0.06);
  group.add(head);

  const muzzle = sphereMesh(0.15, standardMat(FUR_WHITE, { roughness: 0.7 }), [0.9, 0.7, 1.25]);
  muzzle.position.set(0, 1.14, 0.32);
  group.add(muzzle);

  const nose = sphereMesh(0.05, standardMat(0x2b1b17, { roughness: 0.4 }));
  nose.position.set(0, 1.13, 0.48);
  group.add(nose);

  const eyes: THREE.Group[] = [];
  [-0.13, 0.13].forEach((x) => {
    const eye = createEye(GOLD, 0x1f2937, 0.062);
    eye.position.set(x, 1.28, 0.26);
    eyes.push(eye);
    group.add(eye);
  });

  group.add(createForeheadMark());
  return { group, eyes };
}

/** 白色狐身：車削曲面塑出坐姿下身，胸前綴金色神紋。 */
function createBody(): THREE.Group {
  const group = new THREE.Group();
  const body = latheMesh(
    [
      [0.02, 0],
      [0.36, 0.04],
      [0.44, 0.28],
      [0.38, 0.62],
      [0.27, 0.86],
      [0.14, 0.96],
      [0.02, 0.98],
    ],
    standardMat(FUR_WHITE, { roughness: 0.7 }),
    36,
  );
  group.add(body);

  const chest = sphereMesh(0.19, standardMat(FUR_SHADE, { roughness: 0.68 }), [1, 1.2, 0.5]);
  chest.position.set(0, 0.62, 0.28);
  group.add(chest);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.035, capSegments(10), capSegments(28)),
    standardMat(GOLD, { roughness: 0.3, metalness: 0.7 }),
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.86;
  group.add(collar);
  return group;
}

/** 扇形展開的多條金白蓬鬆狐尾。 */
function createTails(): { group: THREE.Group; tails: THREE.Group[] } {
  const group = new THREE.Group();
  const tails: THREE.Group[] = [];
  const TAIL_COUNT = 9;

  for (let i = 0; i < TAIL_COUNT; i += 1) {
    const tail = new THREE.Group();
    const furMat = standardMat(i % 2 === 0 ? FUR_WHITE : 0xfdf3d6, { roughness: 0.78 });
    const tipMat = standardMat(i % 2 === 0 ? GOLD : FUR_SHADE, {
      roughness: 0.5,
      metalness: i % 2 === 0 ? 0.35 : 0,
    });

    const root = latheMesh(
      [
        [0.02, 0],
        [0.1, 0.16],
        [0.16, 0.5],
        [0.14, 0.86],
        [0.07, 1.02],
        [0.02, 1.06],
      ],
      furMat,
      20,
    );
    tail.add(root);

    // 蓬鬆尾梢：三層球體堆疊，營造毛絨量感。
    [
      { y: 0.78, r: 0.13 },
      { y: 0.96, r: 0.16 },
      { y: 1.14, r: 0.11 },
    ].forEach((puff) => {
      const ball = sphereMesh(puff.r, tipMat, [1, 1.15, 1]);
      ball.position.set(0, puff.y, 0.02);
      tail.add(ball);
    });

    const spread = (i - (TAIL_COUNT - 1) / 2) * 0.17;
    tail.position.set(0, 0.42, -0.24);
    tail.rotation.z = spread;
    tail.rotation.x = -0.42 - Math.abs(spread) * 0.12;
    tails.push(tail);
    group.add(tail);
  }
  return { group, tails };
}

/** 環繞狐身的三團藍色狐火，帶冷光核心。 */
function createFoxFire(): { group: THREE.Group; flames: THREE.Mesh[]; orbit: THREE.Group } {
  const group = new THREE.Group();
  const orbit = new THREE.Group();
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i += 1) {
    const flame = new THREE.Group();
    const outer = sphereMesh(
      0.11,
      new THREE.MeshBasicMaterial({ color: FOX_FIRE, transparent: true, opacity: 0.7 }),
      [1, 1.5, 1],
    );
    const core = sphereMesh(0.055, new THREE.MeshBasicMaterial({ color: FOX_FIRE_CORE }), [1, 1.4, 1]);
    core.position.y = 0.03;
    flame.add(outer, core);

    const angle = (i / 3) * Math.PI * 2;
    flame.position.set(Math.cos(angle) * 0.72, 0.72 + i * 0.12, Math.sin(angle) * 0.72);
    flames.push(outer);
    orbit.add(flame);
  }
  group.add(orbit);
  return { group, flames, orbit };
}

/**
 * 九尾靈狐：雪白狐狸身軀、朱紅耳尖與額紋、扇形展開的九條金白狐尾，
 * 身旁環繞三團藍色狐火（全立體幾何，無黑描邊與平面貼紙）。
 */
export function createKitsune3D(): Yokai3DModel {
  const group = new THREE.Group();
  const anim = new THREE.Group();
  group.add(anim);

  anim.add(createBody());
  anim.add(createHead().group);

  const ears = createEars();
  anim.add(ears.group);

  const tails = createTails();
  anim.add(tails.group);

  const fire = createFoxFire();
  anim.add(fire.group);

  markShadows(group);

  return {
    group,
    focusHeight: 1.28,
    update: (elapsed: number, mood: YokaiMood) => {
      breatheYokai(anim, elapsed, mood, 0);
      tails.tails.forEach((tail, index) => {
        const spread = (index - (tails.tails.length - 1) / 2) * 0.17;
        tail.rotation.z = spread + Math.sin(elapsed * 1.4 + index * 0.6) * 0.09;
        tail.rotation.x = -0.42 - Math.abs(spread) * 0.12 + Math.cos(elapsed * 1.1 + index) * 0.05;
      });
      ears.ears.forEach((ear, index) => {
        ear.rotation.z = (index === 0 ? -1 : 1) * (0.28 + Math.sin(elapsed * 2.6 + index) * 0.05);
      });
      fire.orbit.rotation.y = elapsed * 0.9;
      fire.flames.forEach((flame, index) => {
        flame.position.y = 0.72 + index * 0.12 + Math.sin(elapsed * 3.1 + index) * 0.06;
      });
    },
  };
}
