import * as THREE from 'three';

export type YokaiId = 'daruma' | 'tanuki' | 'chochin' | 'scroll_boss';

export interface YokaiRig {
  root: THREE.Group;
  body: THREE.Group;
  shields?: THREE.Mesh[]; // Boss 專屬環繞護盾
  halo?: THREE.Mesh; // Boss 破防前的 3D 旋轉護盾光環
}

const toonMat = (color: number, emissive = 0x000000, intensity = 0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.65,
    metalness: 0.05,
    emissive,
    emissiveIntensity: intensity,
  });

/** 達摩胸前立體金色「福」字胸紋（以細金條拼出筆畫）。 */
function addFukuCrest(body: THREE.Group, baseY: number, z: number) {
  const gold = toonMat(0xf59e0b, 0xf59e0b, 0.2);
  const stroke = (w: number, h: number, x: number, y: number) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), gold);
    bar.position.set(x, baseY + y, z);
    body.add(bar);
  };
  // 礻部
  stroke(0.025, 0.2, -0.14, 0.02);
  stroke(0.08, 0.022, -0.18, 0.12);
  stroke(0.06, 0.022, -0.19, 0.01);
  // 一
  stroke(0.2, 0.025, 0.05, 0.13);
  // 口
  stroke(0.16, 0.02, 0.05, 0.08);
  stroke(0.16, 0.02, 0.05, 0.0);
  stroke(0.02, 0.1, -0.03, 0.04);
  stroke(0.02, 0.1, 0.13, 0.04);
  // 田
  stroke(0.16, 0.02, 0.05, -0.06);
  stroke(0.02, 0.09, -0.03, -0.105);
  stroke(0.02, 0.09, 0.13, -0.105);
  stroke(0.02, 0.09, 0.05, -0.105);
}

/** 達摩立體金色眉毛：兩道略帶角度的金色短眉。 */
function addGoldBrows(body: THREE.Group, left: [number, number, number], right: [number, number, number]) {
  const gold = toonMat(0xfbbf24, 0xfbbf24, 0.25);
  const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.05), gold);
  leftBrow.position.set(...left);
  leftBrow.rotation.z = 0.22;
  const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.05), gold);
  rightBrow.position.set(...right);
  rightBrow.rotation.z = -0.22;
  body.add(leftBrow, rightBrow);
}

export function createYokaiMesh(id: YokaiId): YokaiRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // 1. 迷糊達摩 (3D 不倒翁造型)
  if (id === 'daruma') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 24), toonMat(0xd94e34));
    shell.scale.set(1, 1.15, 0.95);
    shell.position.y = 0.85;
    body.add(shell);

    const face = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 20), toonMat(0xfef3c7));
    face.position.set(-0.22, 1.0, 0.42);
    body.add(face);

    const eyeGeo = new THREE.SphereGeometry(0.09, 12, 12);
    const eyeMat = toonMat(0x1e293b);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.42, 1.06, 0.86);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(-0.12, 1.06, 0.9);
    body.add(leftEye, rightEye);

    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 10, 24), toonMat(0xf59e0b));
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = 0.45;
    body.add(goldRing);

    addGoldBrows(body, [-0.42, 1.21, 0.84], [-0.12, 1.21, 0.88]);
    addFukuCrest(body, 0.6, 0.74);
  }

  // 2. 忘詞狸貓 (3D 頭頂綠葉造型)
  if (id === 'tanuki') {
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.1, 20), toonMat(0x92400e));
    torso.position.y = 0.65;
    body.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 20), toonMat(0xb45309));
    head.position.y = 1.4;
    body.add(head);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), toonMat(0xfde68a));
    belly.position.set(-0.18, 0.62, 0.34);
    body.add(belly);

    // 頭頂小綠葉
    const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16), toonMat(0x22c55e));
    leaf.scale.set(1.4, 1, 0.8);
    leaf.rotation.z = 0.25;
    leaf.position.set(0.05, 1.92, 0);
    body.add(leaf);
  }

  // 3. 漢字小提燈 (3D 發光燈籠怪)
  if (id === 'chochin') {
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.52, 1.15, 20),
      toonMat(0xffedd5, 0xfb923c, 0.35)
    );
    lantern.position.y = 1.1;
    body.add(lantern);

    const capMat = toonMat(0x292524);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.54, 0.16, 20), capMat);
    topCap.position.y = 1.72;
    const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.42, 0.16, 20), capMat);
    botCap.position.y = 0.48;
    body.add(topCap, botCap);

    // 俏皮紅舌頭
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.45), toonMat(0xef4444));
    tongue.rotation.x = 0.35;
    tongue.position.set(-0.15, 0.85, 0.55);
    body.add(tongue);
  }

  // 4. 第一章 Boss：百目卷軸大妖 (3D 巨型卷軸 + 3 塊環繞言靈護盾)
  if (id === 'scroll_boss') {
    const scrollBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.35, 0.28),
      toonMat(0xfef3c7, 0xd97706, 0.15)
    );
    scrollBody.position.y = 1.35;
    body.add(scrollBody);

    // 左右木軸
    const rollerGeo = new THREE.CylinderGeometry(0.14, 0.14, 1.65, 16);
    const rollerMat = toonMat(0x78350f);
    const leftRoller = new THREE.Mesh(rollerGeo, rollerMat);
    leftRoller.position.set(-0.85, 1.35, 0);
    const rightRoller = new THREE.Mesh(rollerGeo, rollerMat);
    rightRoller.position.set(0.85, 1.35, 0);
    body.add(leftRoller, rightRoller);

    // 中央金色巨眼
    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 20), toonMat(0xfbbf24, 0xf59e0b, 0.4));
    eyeBall.position.set(0, 1.35, 0.22);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), toonMat(0x1e1b4b));
    pupil.position.set(-0.04, 1.35, 0.52);
    body.add(eyeBall, pupil);

    // 發光符文捲軸紋理：兩側經文直條與中央言靈印記
    const runeMat = toonMat(0xbae6fd, 0x38bdf8, 0.75);
    [-0.6, 0.6].forEach((x) => {
      for (let i = 0; i < 4; i += 1) {
        const glyph = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.02), runeMat);
        glyph.position.set(x, 0.95 + i * 0.22, 0.155);
        body.add(glyph);
      }
    });
    [-0.42, 0.42].forEach((x) => {
      const seal = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.15, 16), runeMat);
      seal.position.set(x, 1.72, 0.155);
      body.add(seal);
    });

    // 3D 旋轉護盾光環（繞著卷軸本體水平旋轉）
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.05, 10, 64),
      toonMat(0x7dd3fc, 0x0ea5e9, 0.65),
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.35;
    root.add(halo);

    // 3 塊環繞護盾木牌
    const shields: THREE.Mesh[] = [];
    const shieldGeo = new THREE.BoxGeometry(0.18, 0.48, 0.32);
    const shieldMat = toonMat(0x38bdf8, 0x0284c7, 0.3);
    for (let i = 0; i < 3; i++) {
      const shield = new THREE.Mesh(shieldGeo, shieldMat);
      const angle = (i * Math.PI * 2) / 3;
      shield.position.set(Math.cos(angle) * 1.25, 1.35, Math.sin(angle) * 1.25);
      root.add(shield);
      shields.push(shield);
    }

    return { root, body, shields, halo };
  }

  return { root, body };
}
