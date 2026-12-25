/**
 * 🎐 レン（玻璃工坊職人）Lv.5 定情信物「小太陽玻璃風鈴」程序化模型。
 *
 * 依 `ren_heart5.jpg` 重製：半透明琥珀金玻璃球體＋內層暖光核心、
 * 球體外圈 8 道立體三角光芒、頂部金屬吊環與麻繩、下方金色風舌與
 * 淡金和紙短冊（邊緣綴金色光點）。所有幾何與材質皆由
 * `KeepsakeAttachment` 卸載時逐一 dispose。
 */
import * as THREE from 'three';
import { keepsakeMaterial, type KeepsakeBuild } from './keepsakeMaterials';

const RAY_COUNT = 8;
const SPHERES = [0.075, 18, 14] as const;

export function buildRenSunChime(accent: string, bodyHeight: number): KeepsakeBuild {
  const root = new THREE.Group();
  const glassMat = keepsakeMaterial('#f6a93b', {
    roughness: 0.06,
    metalness: 0.28,
    transparent: true,
    opacity: 0.62,
    emissive: '#ff8a1f',
    emissiveIntensity: 0.34,
  });
  const coreMat = keepsakeMaterial('#ffe4a3', {
    roughness: 0.3,
    metalness: 0.05,
    transparent: true,
    opacity: 0.44,
    emissive: '#ffb347',
    emissiveIntensity: 1.15,
  });
  const rayMat = keepsakeMaterial('#f9ab2c', {
    roughness: 0.18,
    metalness: 0.24,
    transparent: true,
    opacity: 0.88,
    emissive: '#ff9a1f',
    emissiveIntensity: 0.48,
  });
  const goldMat = keepsakeMaterial(accent, {
    roughness: 0.2,
    metalness: 0.84,
    emissive: '#d08a12',
    emissiveIntensity: 0.3,
  });
  const cordMat = keepsakeMaterial('#e8c98c', { roughness: 0.72 });
  const washiMat = keepsakeMaterial('#fdf4d6', {
    roughness: 0.86,
    emissive: '#e8c676',
    emissiveIntensity: 0.16,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(...SPHERES), glassMat);
  body.scale.set(1, 1.05, 1);
  root.add(body);
  // 內層暖光核心：讓玻璃球中心透出「陽光被收進球裡」的琥珀金亮度。
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 10), coreMat);
  core.position.y = -0.004;
  root.add(core);

  for (let index = 0; index < RAY_COUNT; index += 1) {
    const angle = (index / RAY_COUNT) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.088 + (index % 2) * 0.018, 4), rayMat);
    ray.position.set(Math.cos(angle) * 0.088, Math.sin(angle) * 0.088, 0);
    ray.rotation.z = angle - Math.PI * 0.5;
    // 交替前後傾斜＋壓薄 Z 軸，8 道光芒才有立體波浪感而非平面貼紙。
    ray.rotation.x = Math.sin(index * 1.7) * 0.26;
    ray.scale.set(1, 1, 0.55);
    root.add(ray);
  }

  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.005, 6, 14), goldMat);
  loop.position.y = 0.098;
  root.add(loop);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 4), cordMat);
  cord.position.y = 0.128;
  root.add(cord);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.005, 6, 16), goldMat);
  rim.position.y = -0.064;
  rim.rotation.x = Math.PI * 0.5;
  root.add(rim);

  const pivot = new THREE.Group();
  pivot.position.y = -0.066;
  root.add(pivot);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), goldMat);
  clapper.position.y = -0.008;
  pivot.add(clapper);
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.04, 4), cordMat);
  thread.position.y = -0.032;
  pivot.add(thread);

  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.15, 0.003), washiMat);
  strip.position.y = -0.126;
  pivot.add(strip);
  // 金色描邊紙緣：比短冊略大的薄金片墊在後方，正面只露出 3mm 金邊。
  const stripEdge = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.156, 0.0022), goldMat);
  stripEdge.position.set(0, -0.126, -0.0024);
  pivot.add(stripEdge);
  for (const [x, y] of [[-0.026, -0.07], [0.026, -0.116], [-0.026, -0.166]] as const) {
    const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.0055, 0), coreMat);
    spark.position.set(x, y, 0.003);
    spark.rotation.z = Math.PI * 0.25;
    pivot.add(spark);
  }

  // 1.6 倍：腰際吊飾從「小配件」升級成背影也看得出的主要視覺焦點。
  root.scale.setScalar(bodyHeight * 0.62 * 1.6);
  root.rotation.y = -0.18;
  return {
    root,
    update: (time, moving) => {
      const swing = moving ? 0.42 : 0.11;
      pivot.rotation.z = Math.sin(time * 3.7) * swing;
      pivot.rotation.x = Math.sin(time * 2.3 + 1.1) * swing * 0.55;
      root.rotation.z = Math.sin(time * 1.6) * 0.03;
      coreMat.emissiveIntensity = 1.02 + Math.sin(time * 2.4) * 0.2;
    },
  };
}
