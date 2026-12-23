import * as THREE from 'three';
import type { YokaiId } from '../Yokai3D';

interface EyeMark {
  x: number;
  y: number;
  z: number;
  radius: number;
}

interface YokaiEmoteSpec {
  eyes: EyeMark[];
  /** 妖怪頭頂高度（模型區域座標），金星在此繞圈。 */
  top: number;
  markColor: number;
}

/** 各妖怪的臉部眼睛座標（沿用各自雕塑的實際眼位）與頭頂高度。 */
const EMOTE_SPEC: Record<YokaiId, YokaiEmoteSpec> = {
  daruma: {
    eyes: [{ x: -0.21, y: 0.92, z: 0.6, radius: 0.14 }, { x: 0.21, y: 0.92, z: 0.6, radius: 0.14 }],
    top: 2.08,
    markColor: 0x2b1b17,
  },
  tanuki: {
    eyes: [{ x: -0.16, y: 1.16, z: 0.35, radius: 0.065 }, { x: 0.16, y: 1.16, z: 0.35, radius: 0.065 }],
    top: 1.74,
    markColor: 0xf2c14e,
  },
  chochin: {
    eyes: [{ x: -0.16, y: 0.82, z: 0.36, radius: 0.09 }, { x: 0.16, y: 0.82, z: 0.36, radius: 0.09 }],
    top: 1.66,
    markColor: 0x2b1b17,
  },
  scroll_boss: {
    eyes: [
      { x: 0, y: 0.12, z: 0.24, radius: 0.4 },
      { x: -0.6, y: 0.52, z: 0.22, radius: 0.11 },
      { x: 0.6, y: 0.52, z: 0.22, radius: 0.11 },
    ],
    top: 1.52,
    markColor: 0x2b1b17,
  },
  kappa: {
    eyes: [{ x: -0.17, y: 1.34, z: 0.34, radius: 0.1 }, { x: 0.17, y: 1.34, z: 0.34, radius: 0.1 }],
    top: 1.92,
    markColor: 0x1b2a1f,
  },
  tengu: {
    eyes: [{ x: -0.2, y: 1.38, z: 0.36, radius: 0.095 }, { x: 0.2, y: 1.38, z: 0.36, radius: 0.095 }],
    top: 1.98,
    markColor: 0xf2c14e,
  },
  tengu_boss: {
    eyes: [{ x: -0.2, y: 1.38, z: 0.36, radius: 0.095 }, { x: 0.2, y: 1.38, z: 0.36, radius: 0.095 }],
    top: 1.98,
    markColor: 0xf2c14e,
  },
  kitsune: {
    eyes: [{ x: -0.13, y: 1.28, z: 0.32, radius: 0.062 }, { x: 0.13, y: 1.28, z: 0.32, radius: 0.062 }],
    top: 1.84,
    markColor: 0xd94e34,
  },
  oni_boss: {
    eyes: [{ x: -0.15, y: 1.3, z: 0.42, radius: 0.075 }, { x: 0.15, y: 1.3, z: 0.42, radius: 0.075 }],
    top: 2.2,
    markColor: 0xf2c14e,
  },
};

function starShape(outer: number, inner: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = Math.PI / 2 + (index / 10) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createDizzyEyes(spec: YokaiEmoteSpec): THREE.Group {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: spec.markColor, roughness: 0.42, metalness: 0.15 });
  spec.eyes.forEach((eye) => {
    const crossing = new THREE.Group();
    const length = eye.radius * 1.9;
    const thickness = eye.radius * 0.26;
    [-1, 1].forEach((direction) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(length, thickness, thickness), material);
      bar.rotation.z = (Math.PI / 4) * direction;
      bar.castShadow = true;
      crossing.add(bar);
    });
    crossing.position.set(eye.x, eye.y, eye.z + eye.radius * 0.85);
    group.add(crossing);
  });
  return group;
}

export interface YokaiEmoteRig {
  group: THREE.Group;
  update: (elapsed: number, stunned: boolean) => void;
}

/** 妖怪受擊暈眩：臉上交叉 × × 眼、頭頂三顆金色五角星繞圈旋轉。 */
export function createYokaiEmote(enemyId: YokaiId): YokaiEmoteRig {
  const spec = EMOTE_SPEC[enemyId];
  const group = new THREE.Group();
  group.name = 'combatEmotes3D';
  group.visible = false;

  const eyes = createDizzyEyes(spec);
  group.add(eyes);

  const orbit = new THREE.Group();
  orbit.position.y = spec.top + 0.16;
  const starGeometry = new THREE.ExtrudeGeometry(starShape(0.11, 0.045), {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 8,
  });
  starGeometry.translate(0, 0, -0.0175);
  starGeometry.computeVertexNormals();
  const starMaterial = new THREE.MeshStandardMaterial({
    color: 0xf8d34a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
    roughness: 0.3,
    metalness: 0.55,
  });
  const stars = Array.from({ length: 3 }, (_, index) => {
    const pivot = new THREE.Group();
    const star = new THREE.Mesh(starGeometry, starMaterial);
    star.castShadow = true;
    star.position.set(0, 0.14, 0);
    pivot.add(star);
    const angle = (index / 3) * Math.PI * 2;
    pivot.position.set(Math.cos(angle) * 0.24, 0, Math.sin(angle) * 0.24);
    orbit.add(pivot);
    return { pivot, star, index };
  });
  group.add(orbit);

  const update = (elapsed: number, stunned: boolean) => {
    group.visible = stunned;
    if (!stunned) return;
    orbit.rotation.y = elapsed * 3.1;
    stars.forEach(({ pivot, star, index }) => {
      // 反向抵銷公轉，讓五角星正面始終朝向鏡頭。
      pivot.rotation.y = -orbit.rotation.y;
      star.rotation.z = elapsed * 4.2 + index;
      star.position.y = 0.14 + Math.sin(elapsed * 6 + index) * 0.03;
    });
  };

  return { group, update };
}

export interface SweatEmoteRig {
  group: THREE.Group;
  trigger: (elapsed: number) => void;
  update: (elapsed: number) => void;
}

/** 玩家答錯受擊：頭頂側邊彈出一滴藍色立體流汗水滴。 */
export function createSweatEmote(): SweatEmoteRig {
  const group = new THREE.Group();
  group.name = 'playerSweatEmote';
  group.visible = false;

  const material = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x2563eb,
    emissiveIntensity: 0.4,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
  });
  const motion = new THREE.Group();
  const drop = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.095, 0.07),
    new THREE.Vector2(0.088, 0.16),
    new THREE.Vector2(0.04, 0.27),
    new THREE.Vector2(0.004, 0.35),
  ], 20), material);
  drop.castShadow = true;
  motion.add(drop);

  const glint = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }),
  );
  glint.position.set(-0.035, 0.13, 0.06);
  motion.add(glint);
  group.add(motion);

  let startedAt = -1;
  const trigger = (elapsed: number) => {
    startedAt = elapsed;
    group.visible = true;
    group.scale.setScalar(0.001);
    motion.position.y = 0;
    material.opacity = 0.92;
  };
  const update = (elapsed: number) => {
    if (startedAt < 0) return;
    const age = elapsed - startedAt;
    if (age > 0.95) {
      group.visible = false;
      startedAt = -1;
      return;
    }
    const pop = age < 0.16 ? age / 0.16 : 1;
    const over = age > 0.16 && age < 0.34 ? Math.sin(((age - 0.16) / 0.18) * Math.PI) * 0.18 : 0;
    group.scale.setScalar(pop + over);
    motion.position.y = -age * 0.09;
    material.opacity = age > 0.55 ? 0.92 * (1 - (age - 0.55) / 0.4) : 0.92;
    glint.rotation.z = elapsed * 3;
  };

  return { group, trigger, update };
}
