import * as THREE from 'three';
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

const LANTERN_PROFILE: readonly (readonly [number, number])[] = [
  [0.05, 0],
  [0.26, 0.04],
  [0.38, 0.22],
  [0.42, 0.5],
  [0.36, 0.78],
  [0.2, 0.94],
  [0.05, 0.98],
];

function mouthShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-0.16, 0.02);
  shape.quadraticCurveTo(0, -0.16, 0.16, 0.02);
  shape.quadraticCurveTo(0, -0.02, -0.16, 0.02);
  return shape;
}

/** 迷路提燈：車削紙燈籠身軀、立體箍環、凸出鬼臉與內部暖光。 */
export function createChochin3D(): Yokai3DModel {
  const group = new THREE.Group();
  const anim = new THREE.Group();
  group.add(anim);

  const paperMat = standardMat(0xf6d58b, {
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
    roughness: 0.7,
  });
  const body = latheMesh(LANTERN_PROFILE, paperMat, 32);
  body.position.y = 0.2;
  anim.add(body);

  const ribMat = standardMat(0x8b1e1e, { roughness: 0.55 });
  [0.3, 0.46, 0.62, 0.78].forEach((y, index) => {
    const scale = 0.36 + Math.sin((index + 1) * 0.9) * 0.06;
    const rib = ringMesh(scale, 0.02, ribMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = y + 0.16;
    anim.add(rib);
  });

  const capMat = standardMat(0x2b1b17, { roughness: 0.5 });
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 20), capMat);
  topCap.position.y = 1.2;
  topCap.castShadow = true;
  const bottomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.1, 20), capMat);
  bottomCap.position.y = 0.14;
  bottomCap.castShadow = true;
  anim.add(topCap, bottomCap);

  const glow = sphereMesh(0.12, new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  glow.position.y = 0.7;
  anim.add(glow);

  const eyeMat = standardMat(0x2b1b17, { roughness: 0.4 });
  [-0.16, 0.16].forEach((x) => {
    const eye = createEye(0x8b1e1e, 0x2b1b17, 0.09);
    eye.position.set(x, 0.82, 0.36);
    anim.add(eye);
  });
  const mouth = extrudeMesh(mouthShape(), eyeMat, 0.05, 0.01);
  mouth.position.set(0, 0.56, 0.4);
  anim.add(mouth);

  const flame = latheMesh(
    [[0.02, 0], [0.09, 0.06], [0.12, 0.2], [0.06, 0.34], [0.01, 0.4]],
    new THREE.MeshStandardMaterial({ color: 0x60a5fa, emissive: 0x3b82f6, emissiveIntensity: 1.2 }),
    18,
  );
  flame.position.y = 1.24;
  anim.add(flame);

  markShadows(group);

  return {
    group,
    focusHeight: 0.9,
    update: (elapsed: number, mood: YokaiMood) => {
      breatheYokai(anim, elapsed, mood, 0);
      anim.rotation.y = Math.sin(elapsed * 0.9) * 0.22;
      flame.scale.y = 1 + Math.sin(elapsed * 8) * 0.16;
      glow.scale.setScalar(1 + Math.sin(elapsed * 5) * 0.08);
    },
  };
}
