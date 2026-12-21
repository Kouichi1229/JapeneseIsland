/**
 * 3D 抹茶料理台的純幾何與場景常數。
 *
 * 只依輸入產生座標、粒子種子或茶面尺寸，不建立任何 React 元件，
 * 因此可以在元件外重用、也方便單獨檢查。
 */

import * as THREE from "three";

export const BOWL_BASE_Y = 0.06;
export const TEA_BOTTOM_LOCAL = 0.1;
export const TEA_TOP_LOCAL = 0.44;
export const BOWL_RIM_LOCAL = 0.66;
export const TEA_BOTTOM_Y = BOWL_BASE_Y + TEA_BOTTOM_LOCAL;
export const TEA_TOP_Y = BOWL_BASE_Y + TEA_TOP_LOCAL;

export const BOWL_PROFILE = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(0.28, 0),
  new THREE.Vector2(0.35, 0.04),
  new THREE.Vector2(0.52, 0.12),
  new THREE.Vector2(0.66, 0.28),
  new THREE.Vector2(0.74, 0.46),
  new THREE.Vector2(0.76, 0.6),
  new THREE.Vector2(0.72, BOWL_RIM_LOCAL),
  new THREE.Vector2(0.66, 0.64),
  new THREE.Vector2(0.62, 0.48),
  new THREE.Vector2(0.5, 0.28),
  new THREE.Vector2(0.36, 0.14),
  new THREE.Vector2(0.22, 0.1),
  new THREE.Vector2(0, 0.08),
];

export function makeRandom(initial: number) {
  let seed = initial >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export const FOAM_BUBBLE_COUNT = 64;
export const FOAM_BUBBLE_SEEDS = (() => {
  const random = makeRandom(424242);
  return Array.from({ length: FOAM_BUBBLE_COUNT }, () => {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random());
    return {
      x: Math.cos(angle) * distance,
      z: Math.sin(angle) * distance,
      size: 0.01 + random() * 0.02,
    };
  });
})();

export const POWDER_PARTICLE_COUNT = 84;
export const POWDER_PARTICLES = (() => {
  const random = makeRandom(112233);
  return Array.from({ length: POWDER_PARTICLE_COUNT }, () => ({
    x: (random() - 0.5) * 0.52,
    z: (random() - 0.5) * 0.52,
    speed: 0.8 + random() * 0.9,
    phase: random() * 1.15,
    drift: 0.018 + random() * 0.04,
  }));
})();

export const STEAM_PARTICLE_COUNT = 38;
export const STEAM_PARTICLES = (() => {
  const random = makeRandom(556677);
  return Array.from({ length: STEAM_PARTICLE_COUNT }, () => ({
    x: (random() - 0.5) * 0.7,
    z: (random() - 0.5) * 0.7,
    speed: 0.35 + random() * 0.55,
    phase: random() * 0.8,
    drift: 0.03 + random() * 0.05,
  }));
})();

export function teaMetrics(waterLevel: number, progress: number) {
  const teaY = TEA_BOTTOM_Y + waterLevel * (TEA_TOP_Y - TEA_BOTTOM_Y);
  const teaRadius = 0.22 + waterLevel * 0.4;
  const teaHeight = Math.max(0.01, teaY - TEA_BOTTOM_Y);
  const foamHeight = 0.015 + progress * 0.14;
  const foamRadius = (0.16 + progress * 0.46) * (0.7 + waterLevel * 0.3);
  return { teaY, teaRadius, teaHeight, foamHeight, foamRadius, surfaceY: teaY + foamHeight };
}
