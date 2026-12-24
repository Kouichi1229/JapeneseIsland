/**
 * 三款「外掛型」定情信物的程序化模型：紅結姻緣御守、銀羽書籤胸針、夜海星光頸掛耳機。
 *
 * 這三件曾因掛載 Z 軸太內側、尺寸偏小而被上衣外套與高領吞掉，
 * 因此模型本身放大 1.45～1.6 倍，掛載座標也外推到衣料表面之外（見 keepsakeSlotPosition）。
 * 所有幾何與材質都由 KeepsakeAttachment 在卸載時 dispose。
 */
import * as THREE from 'three';
import { keepsakeMaterial, type KeepsakeBuild } from './keepsakeMaterials';

/** 🎀 紅結姻緣御守：錦緞紅金御守袋＋紅白繩結＋金色鈴鐺，走動時整串大幅擺盪。 */
export function buildKotohaOmamori(accent: string, bodyHeight: number): KeepsakeBuild {
  const root = new THREE.Group();
  const fabricMat = keepsakeMaterial(accent, { roughness: 0.7, emissive: '#5a0c14', emissiveIntensity: 0.2 });
  const brocadeMat = keepsakeMaterial('#d8a63f', { roughness: 0.32, metalness: 0.66, emissive: '#6b4508', emissiveIntensity: 0.24 });
  const whiteCordMat = keepsakeMaterial('#fff6e6', { roughness: 0.82 });
  const redCordMat = keepsakeMaterial('#c8303f', { roughness: 0.68, emissive: '#5e0d16', emissiveIntensity: 0.18 });
  const bellMat = keepsakeMaterial('#ffd76b', { roughness: 0.24, metalness: 0.8, emissive: '#c08a14', emissiveIntensity: 0.34 });

  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.042), fabricMat);
  root.add(pouch);
  for (const side of [-1, 1] as const) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.016, 0.048), brocadeMat);
    trim.position.set(0, 0.06 * side, 0);
    root.add(trim);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.118, 0.046), brocadeMat);
    seam.position.set(0.052 * side, 0, 0);
    root.add(seam);
  }
  // 正面金線家紋：菱形徽記讓錦緞紅金御守袋在遠處仍看得出層次。
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), brocadeMat);
  crest.scale.set(1, 1, 0.32);
  crest.position.set(0, 0.004, 0.025);
  root.add(crest);

  const redLoop = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 6, 16, Math.PI), redCordMat);
  redLoop.position.y = 0.078;
  root.add(redLoop);
  const whiteLoop = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0065, 6, 14, Math.PI * 1.1), whiteCordMat);
  whiteLoop.position.set(0, 0.084, 0.008);
  whiteLoop.rotation.z = 0.42;
  root.add(whiteLoop);
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.027, 0.008, 40, 7), redCordMat);
  knot.position.y = 0.096;
  knot.scale.set(1, 1, 0.58);
  root.add(knot);
  const hangingCord = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.07, 5), whiteCordMat);
  hangingCord.position.y = 0.138;
  root.add(hangingCord);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.72), bellMat);
  bell.position.set(0, -0.108, 0.006);
  bell.scale.set(1, 1.12, 1);
  root.add(bell);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 6, 5), bellMat);
  clapper.position.set(0, -0.119, 0.006);
  root.add(clapper);
  for (const side of [-1, 1] as const) {
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.062, 6), side === 1 ? whiteCordMat : redCordMat);
    tassel.position.set(side * 0.024, -0.142, 0.006);
    tassel.rotation.x = Math.PI;
    tassel.rotation.z = side * 0.14;
    root.add(tassel);
  }

  // 1.6 倍：外推到腰際左前方後，正面、側面與背影都看得到完整御守。
  root.scale.setScalar(bodyHeight * 0.66 * 1.6);
  return {
    root,
    update: (time, moving) => {
      const swing = moving ? 0.46 : 0.13;
      root.rotation.z = Math.sin(time * 3.1) * swing;
      root.rotation.x = Math.sin(time * 2.05 + 0.6) * swing * 0.6;
      root.rotation.y = Math.sin(time * 1.4 + 0.3) * 0.12;
    },
  };
}

/** 🪶 銀羽書籤領結胸針：金屬銀羽＋精裝小書徽章＋緞帶領結，完整浮現在左胸外套表面。 */
export function buildShionBrooch(accent: string, bodyHeight: number): KeepsakeBuild {
  const root = new THREE.Group();
  const featherMat = keepsakeMaterial(accent, { roughness: 0.16, metalness: 0.94 });
  const shaftMat = keepsakeMaterial('#f7f9fc', { roughness: 0.24, metalness: 0.84 });
  const bookMat = keepsakeMaterial('#2f3d5c', { roughness: 0.42, metalness: 0.22 });
  const goldMat = keepsakeMaterial('#d8b45c', { roughness: 0.28, metalness: 0.78, emissive: '#6a4f12', emissiveIntensity: 0.28 });
  const ribbonMat = keepsakeMaterial('#8fa8d8', { roughness: 0.34, metalness: 0.52, emissive: '#26385c', emissiveIntensity: 0.22 });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0078, 0.005, 0.24, 6), shaftMat);
  shaft.rotation.z = 0.38;
  root.add(shaft);
  for (let index = 0; index < 7; index += 1) {
    const offset = index - 3;
    const barb = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.115 - Math.abs(offset) * 0.012, 0.005), featherMat);
    barb.position.set(0.026 + offset * 0.017, 0.058 - Math.abs(offset) * 0.026, 0);
    barb.rotation.z = 0.38 - offset * 0.145;
    root.add(barb);
  }

  const book = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.09, 0.02), bookMat);
  book.position.set(-0.066, -0.05, 0.008);
  book.rotation.z = -0.14;
  root.add(book);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.078, 0.008), goldMat);
  pages.position.set(-0.06, -0.05, 0.014);
  pages.rotation.z = -0.14;
  root.add(pages);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.09, 0.024), goldMat);
  spine.position.set(-0.1, -0.05, 0.01);
  spine.rotation.z = -0.14;
  root.add(spine);

  for (const side of [-1, 1] as const) {
    const loop = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.062, 5), ribbonMat);
    loop.position.set(side * 0.052, -0.098, 0.006);
    loop.rotation.set(Math.PI * 0.5, 0, side * 1.05);
    root.add(loop);
  }
  const ribbonKnot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), ribbonMat);
  ribbonKnot.position.set(0, -0.098, 0.012);
  root.add(ribbonKnot);

  // 1.5 倍：胸針不再需要貼齊衣料，Z 軸外推後整枚徽章浮在左胸外套外。
  root.scale.setScalar(bodyHeight * 0.6 * 1.5);
  return {
    root,
    update: (time) => {
      root.rotation.z = Math.sin(time * 1.05) * 0.04;
      featherMat.metalness = 0.86 + Math.sin(time * 1.6) * 0.08;
      goldMat.emissiveIntensity = 0.2 + Math.sin(time * 2.2) * 0.14;
    },
  };
}

/**
 * 🎧 夜海星光頸掛耳機：細金屬頸環繞在立領外緣，兩側滑桿把加大耳罩垂到胸前，
 * 耳罩外圈紫羅蘭星光環自發光。頸環半徑刻意留在下巴（headStartY≈0.812）以下，
 * 避免放大後的耳罩切進 Q 版大頭的臉頰；可見度改由「環徑放大＋耳罩前推到衣料外」爭取。
 */
export function buildReinaHeadphones(accent: string, bodyHeight: number): KeepsakeBuild {
  const root = new THREE.Group();
  const bandMat = keepsakeMaterial('#2b2a3d', { roughness: 0.36, metalness: 0.46 });
  const cupMat = keepsakeMaterial('#3a3350', { roughness: 0.32, metalness: 0.4 });
  const padMat = keepsakeMaterial('#231f33', { roughness: 0.72 });
  const starMat = keepsakeMaterial(accent, {
    roughness: 0.2,
    metalness: 0.28,
    emissive: '#c084fc',
    emissiveIntensity: 1.35,
  });
  const coreMat = keepsakeMaterial('#f3e6ff', {
    roughness: 0.16,
    metalness: 0.1,
    emissive: '#e9d5ff',
    emissiveIntensity: 1.4,
  });

  // 頸環：完整的細金屬環，半徑大於立領外緣（約 0.14），從正面看是清楚的星光頸圈。
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.012, 6, 26), bandMat);
  band.rotation.x = Math.PI * 0.5;
  root.add(band);
  for (const angle of [-0.6, 0, 0.6]) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.016, 0), starMat);
    star.position.set(Math.sin(angle) * 0.126, 0.006, Math.cos(angle) * 0.126);
    star.rotation.z = Math.PI * 0.25;
    root.add(star);
  }

  for (const side of [-1, 1] as const) {
    // 滑桿：從頸環兩側往下、往前接到耳罩，讓耳罩掛在胸前而不是埋進衣領。
    const slider = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.095, 6), bandMat);
    slider.position.set(side * 0.136, -0.042, 0.064);
    slider.rotation.set(0.82, 0, side * 0.16);
    root.add(slider);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.034, 14), cupMat);
    cup.position.set(side * 0.145, -0.08, 0.11);
    cup.rotation.z = Math.PI * 0.5;
    root.add(cup);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.022, 12), padMat);
    pad.position.set(side * 0.122, -0.08, 0.11);
    pad.rotation.z = Math.PI * 0.5;
    root.add(pad);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.0085, 6, 18), starMat);
    halo.position.set(side * 0.168, -0.08, 0.11);
    halo.rotation.y = Math.PI * 0.5;
    root.add(halo);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), coreMat);
    core.position.set(side * 0.172, -0.08, 0.11);
    root.add(core);
  }

  // 1.45 倍：頸環與耳罩同步放大，正面、側面都清楚可見。
  root.scale.setScalar(bodyHeight * 0.7 * 1.45);
  return {
    root,
    update: (time) => {
      root.rotation.z = Math.sin(time * 0.85) * 0.025;
      root.rotation.y = Math.sin(time * 0.62) * 0.025;
      starMat.emissiveIntensity = 0.86 + Math.sin(time * 1.9) * 0.32;
      coreMat.emissiveIntensity = 1.15 + Math.sin(time * 2.6 + 0.8) * 0.35;
    },
  };
}
