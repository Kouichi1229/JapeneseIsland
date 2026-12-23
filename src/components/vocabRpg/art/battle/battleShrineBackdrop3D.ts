import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export interface BattleShrineBackdropRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

const STONE_LIGHT = 0xd8cfe0;
const STONE_NIGHT = 0x3b3358;
const ROPE_LIGHT = 0xd9b978;
const ROPE_NIGHT = 0xb08a3e;
const GOLD = 0xf2c14e;
const VIOLET = 0x7c3aed;

function stoneMaterial(isNight: boolean, color?: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: color ?? (isNight ? STONE_NIGHT : STONE_LIGHT),
    roughness: 0.92,
    flatShading: true,
  });
}

/** 注連繩石柱：方形基座＋八角石柱＋纏繞的注連繩與金色紙垂束。 */
function createShrinePillar(isNight: boolean, height: number): THREE.Group {
  const pillar = new THREE.Group();
  const stone = stoneMaterial(isNight);
  const rope = new THREE.MeshStandardMaterial({
    color: isNight ? ROPE_NIGHT : ROPE_LIGHT,
    roughness: 0.85,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.24, 8), stone);
  base.position.y = 0.12;
  pillar.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, height, 8), stone);
  shaft.position.y = height / 2 + 0.2;
  pillar.add(shaft);

  // 注連繩：兩圈略帶傾角的粗繩，綁在石柱中段。
  [0.42, 0.72].forEach((ratio, index) => {
    const ropeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.05, capSegments(10), capSegments(24)),
      rope,
    );
    ropeRing.rotation.x = Math.PI / 2;
    ropeRing.rotation.z = index === 0 ? 0.06 : -0.06;
    ropeRing.position.y = height * ratio + 0.2;
    pillar.add(ropeRing);
  });

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, capSegments(14), capSegments(10)), rope);
  knot.position.set(0, height * 0.55 + 0.2, 0.26);
  pillar.add(knot);

  const capstone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.28, 8), stone);
  capstone.position.y = height + 0.34;
  capstone.rotation.y = Math.PI / 8;
  pillar.add(capstone);
  return pillar;
}

/** 紙垂（Shide）：鋸齒狀白紙，從注連繩垂掛並隨風擺動。 */
function shideShape(width: number, height: number): THREE.Shape {
  const half = width / 2;
  const step = height / 4;
  const shape = new THREE.Shape();
  shape.moveTo(-half, 0);
  shape.lineTo(half, 0);
  shape.lineTo(half * 0.7, step);
  shape.lineTo(-half * 0.7, step);
  shape.lineTo(-half * 0.7, step * 2);
  shape.lineTo(half * 0.7, step * 2);
  shape.lineTo(half * 0.7, step * 3);
  shape.lineTo(-half * 0.7, step * 3);
  shape.lineTo(-half * 0.7, height);
  shape.lineTo(half * 0.7, height);
  shape.lineTo(half, height * 0.82);
  shape.lineTo(half, 0);
  return shape;
}

function createShide(isNight: boolean): THREE.Mesh {
  const geometry = new THREE.ExtrudeGeometry(shideShape(0.22, 0.66), {
    depth: 0.02,
    bevelEnabled: false,
    curveSegments: 2,
  });
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.55,
      emissive: isNight ? 0xc4b5fd : 0x000000,
      emissiveIntensity: isNight ? 0.25 : 0,
    }),
  );
  mesh.castShadow = true;
  return mesh;
}

/** 注連繩橫樑：橫跨兩根石柱的粗繩與垂掛紙垂。 */
function createShimenawaSpan(isNight: boolean, length: number): { group: THREE.Group; shide: THREE.Mesh[] } {
  const group = new THREE.Group();
  const ropeMat = new THREE.MeshStandardMaterial({
    color: isNight ? ROPE_NIGHT : ROPE_LIGHT,
    roughness: 0.88,
  });
  const rope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, length, capSegments(12)),
    ropeMat,
  );
  rope.rotation.z = Math.PI / 2;
  group.add(rope);

  const shide: THREE.Mesh[] = [];
  [-0.36, -0.12, 0.12, 0.36].forEach((offset) => {
    const paper = createShide(isNight);
    paper.position.set(offset * length, -0.06, 0.02);
    shide.push(paper);
    group.add(paper);
  });
  return { group, shide };
}

/** 紫金神域光塵：紫光與金光塵粒緩慢盤旋上升，夜海主題更亮。 */
function createDivineDust(isNight: boolean): { group: THREE.Group; motes: THREE.Mesh[] } {
  const group = new THREE.Group();
  const motes: THREE.Mesh[] = [];
  const palette = [VIOLET, GOLD, 0xc4b5fd, 0xfde68a];
  for (let i = 0; i < 26; i += 1) {
    const color = palette[i % palette.length];
    const mote = new THREE.Mesh(
      new THREE.SphereGeometry(0.022 + (i % 3) * 0.012, 8, 8),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: isNight ? 0.85 : 0.55,
      }),
    );
    mote.position.set(
      Math.cos(i * 1.7) * (1.4 + (i % 6) * 0.55),
      0.4 + (i % 9) * 0.34,
      -1.6 - (i % 7) * 0.6,
    );
    motes.push(mote);
    group.add(mote);
  }
  return { group, motes };
}

/** 紫金神域光環：守護結界的兩道斜傾金環。 */
function createSacredRings(isNight: boolean): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0xfde68a : GOLD,
    roughness: 0.3,
    metalness: 0.65,
    transparent: true,
    opacity: isNight ? 0.75 : 0.5,
  });
  [1.9, 2.6].forEach((radius, index) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.035, capSegments(10), capSegments(48)),
      goldMat,
    );
    ring.position.set(1.7, 2.1, -3.4);
    ring.rotation.x = 0.55 + index * 0.3;
    ring.rotation.y = index * 0.5;
    group.add(ring);
  });
  return group;
}

/**
 * 高階神域結界舞台：注連繩石柱陣、漂浮紙垂、紫金神域光塵與守護金環，
 * 依奶茶米／夜海主題切換石色與發光強度（全立體幾何，無平面貼片）。
 */
export function createBattleShrineBackdrop(theme: 'milk-tea' | 'night-sea'): BattleShrineBackdropRig {
  const group = new THREE.Group();
  const isNight = theme === 'night-sea';

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(16, capSegments(48)),
    new THREE.MeshStandardMaterial({
      color: isNight ? 0x241c3d : 0xe6dcf0,
      roughness: 0.94,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.43;
  ground.receiveShadow = true;
  group.add(ground);

  // 石柱陣：左右各三根，前後錯落拉出縱深。
  [
    [-3.6, -2.4, 2.2],
    [-2.5, -5.2, 2.7],
    [-4.9, -6.8, 1.9],
    [3.7, -2.6, 2.2],
    [2.6, -5.4, 2.7],
    [5.1, -7.0, 1.9],
  ].forEach(([x, z, height]) => {
    const pillar = createShrinePillar(isNight, height);
    pillar.position.set(x, 0, z);
    group.add(pillar);
  });

  // 前後兩道注連繩橫樑，紙垂在空中輕輕擺盪。
  const spans: { group: THREE.Group; shide: THREE.Mesh[] }[] = [];
  [
    { x: 0.05, z: -2.5, length: 7.2, y: 2.05 },
    { x: 0.15, z: -5.3, length: 5.4, y: 2.4 },
  ].forEach((spec) => {
    const span = createShimenawaSpan(isNight, spec.length);
    span.group.position.set(spec.x, spec.y, spec.z);
    spans.push(span);
    group.add(span.group);
  });

  const dust = createDivineDust(isNight);
  group.add(dust.group);

  const rings = createSacredRings(isNight);
  group.add(rings);

  return {
    group,
    update: (elapsed: number) => {
      spans.forEach((span, spanIndex) => {
        span.shide.forEach((paper, index) => {
          paper.rotation.z = Math.sin(elapsed * 1.3 + index * 0.8 + spanIndex) * 0.12;
          paper.rotation.x = Math.cos(elapsed * 0.9 + index) * 0.06;
        });
      });
      dust.motes.forEach((mote, index) => {
        mote.position.y += Math.sin(elapsed * 1.1 + index) * 0.0022;
        mote.position.x += Math.cos(elapsed * 0.7 + index * 1.3) * 0.0016;
        mote.rotation.y += 0.004;
      });
      rings.rotation.y = elapsed * 0.12;
      rings.rotation.z = Math.sin(elapsed * 0.4) * 0.06;
    },
  };
}
