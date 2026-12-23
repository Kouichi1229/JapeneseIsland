import * as THREE from 'three';

export type YokaiId = 'daruma' | 'tanuki' | 'chochin' | 'scroll_boss';

export interface YokaiRig {
  root: THREE.Group;
  body: THREE.Group;
  shields?: THREE.Mesh[]; // Boss 專屬環繞護盾
}

const toonMat = (color: number, emissive = 0x000000, intensity = 0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.65,
    metalness: 0.05,
    emissive,
    emissiveIntensity: intensity,
  });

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

    return { root, body, shields };
  }

  return { root, body };
}
