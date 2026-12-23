import * as THREE from 'three';

/** 命中瞬間的頓幀秒數，動畫與妖怪受擊共用同一個常數。 */
export const HITSTOP_SECONDS = 0.08;
export const GOLD_COLOR = 0xfbbf24;
export const SAKURA_COLOR = 0xfda4af;
export const RUNE_COLOR = 0x7dd3fc;

const PROJECTILE_TIME = 0.42;
const BURST_TIME = 0.65;
const ULTIMATE_TIME = 1.7;
const EMOTE_TIME = 1.25;

/** 所有特效共用的更新介面；active 供持續型特效（暈眩、連擊光芒）使用。 */
export interface VfxRig { group: THREE.Group; update: (elapsed: number, active?: boolean) => void }
export interface ProjectileVfx { group: THREE.Group; update: (elapsed: number, crit?: boolean) => void }

function glow(color: number, opacity = 1): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  material.userData.baseOpacity = opacity;
  return material;
}

function arcPosition(target: THREE.Vector3, from: THREE.Vector3, to: THREE.Vector3, p: number) {
  target.lerpVectors(from, to, p);
  target.y += Math.sin(p * Math.PI) * 0.55;
  return target;
}

/** a) 言靈彈道光球：拖尾發光球高速飛向妖怪，暴擊時整顆轉為金色流星。 */
export function createProjectileVfx(from: THREE.Vector3, to: THREE.Vector3): ProjectileVfx {
  const group = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), glow(GOLD_COLOR));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 12), glow(GOLD_COLOR, 0.35));
  const trail: THREE.Mesh[] = [];
  for (let i = 1; i <= 5; i += 1) {
    trail.push(new THREE.Mesh(
      new THREE.SphereGeometry(Math.max(0.03, 0.13 - i * 0.016), 10, 10),
      glow(SAKURA_COLOR, 0.55 - i * 0.08),
    ));
  }
  group.add(core, halo, ...trail);
  group.visible = false;
  const mats = [core.material, halo.material, ...trail.map((dot) => dot.material)] as THREE.MeshBasicMaterial[];

  return {
    group,
    update: (elapsed, crit = false) => {
      group.visible = elapsed >= 0 && elapsed <= PROJECTILE_TIME;
      if (!group.visible) return;
      const color = crit ? GOLD_COLOR : SAKURA_COLOR;
      mats.forEach((material) => material.color.setHex(color));
      const p = elapsed / PROJECTILE_TIME;
      arcPosition(core.position, from, to, p);
      halo.position.copy(core.position);
      trail.forEach((dot, index) => {
        arcPosition(dot.position, from, to, Math.max(0, p - (index + 1) * 0.055));
        dot.position.y -= (index + 1) * 0.02;
      });
    },
  };
}

/** 命中爆裂：12 顆金色／櫻花光點四散。 */
export function createBurstVfx(origin: THREE.Vector3): VfxRig {
  const group = new THREE.Group();
  const pieces: { mesh: THREE.Mesh; velocity: THREE.Vector3 }[] = [];
  const mats: THREE.MeshBasicMaterial[] = [];
  for (let i = 0; i < 12; i += 1) {
    const material = glow(i % 2 === 0 ? GOLD_COLOR : SAKURA_COLOR, 0.95);
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), material);
    mesh.position.copy(origin);
    const angle = (i / 12) * Math.PI * 2;
    const speed = 1.4 + (i % 3) * 0.3;
    pieces.push({
      mesh,
      velocity: new THREE.Vector3(Math.cos(angle) * speed, 1.2 + Math.sin(i * 1.9) * 0.55, Math.sin(angle) * speed * 0.55),
    });
    mats.push(material);
    group.add(mesh);
  }
  group.visible = false;
  return {
    group,
    update: (elapsed) => {
      group.visible = elapsed >= 0 && elapsed <= BURST_TIME;
      if (!group.visible) return;
      const fade = 1 - elapsed / BURST_TIME;
      pieces.forEach(({ mesh, velocity }) => {
        mesh.position.set(origin.x + velocity.x * elapsed, origin.y + velocity.y * elapsed - 1.7 * elapsed * elapsed, origin.z + velocity.z * elapsed);
        mesh.rotation.x += 0.22;
        mesh.rotation.y += 0.16;
        mesh.scale.setScalar(Math.max(0.1, fade));
      });
      mats.forEach((material) => { material.opacity = 0.95 * fade; });
    },
  };
}

/** b) 奧義大招：言靈封印光柱、旋轉法陣、四道光刃斬擊。 */
export function createUltimateVfx(origin: THREE.Vector3): VfxRig {
  const group = new THREE.Group();
  group.position.copy(origin);
  const pillarMat = glow(GOLD_COLOR, 0.3);
  const coreMat = glow(0xffffff, 0.7);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.82, 3.4, 20, 1, true), pillarMat);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 3.4, 12, 1, true), coreMat);
  pillar.position.y = 1.7;
  core.position.y = 1.7;
  group.add(pillar, core);

  const circle = new THREE.Group();
  circle.position.y = 0.03;
  const circleMats = [glow(RUNE_COLOR, 0.85), glow(GOLD_COLOR, 0.55)];
  const innerRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.24, 48), circleMats[0]);
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(1.62, 1.72, 48), circleMats[1]);
  innerRing.rotation.x = -Math.PI / 2;
  outerRing.rotation.x = -Math.PI / 2;
  circle.add(innerRing, outerRing);
  for (let i = 0; i < 8; i += 1) {
    const rune = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.34), circleMats[0]);
    const angle = (i / 8) * Math.PI * 2;
    rune.position.set(Math.cos(angle) * 1.42, 0, Math.sin(angle) * 1.42);
    rune.rotation.y = -angle;
    circle.add(rune);
  }
  group.add(circle);

  const blades: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.05, 0.14), glow(0xdbeafe, 0.85));
    blade.position.y = 0.85 + i * 0.34;
    blade.rotation.y = (i / 4) * Math.PI;
    blades.push(blade);
    group.add(blade);
  }
  group.visible = false;
  const allMats = [pillarMat, coreMat, ...circleMats, ...blades.map((blade) => blade.material as THREE.MeshBasicMaterial)];

  return {
    group,
    update: (elapsed) => {
      group.visible = elapsed >= 0 && elapsed <= ULTIMATE_TIME;
      if (!group.visible) return;
      const fade = elapsed > 1.25 ? Math.max(0, (ULTIMATE_TIME - elapsed) / (ULTIMATE_TIME - 1.25)) : 1;
      allMats.forEach((material) => { material.opacity = (material.userData.baseOpacity as number) * fade; });
      circle.rotation.y = elapsed * 3.2;
      pillar.scale.set(1 + Math.sin(elapsed * 14) * 0.05, 1, 1 + Math.sin(elapsed * 14) * 0.05);
      blades.forEach((blade, index) => {
        const slash = Math.sin(elapsed * 10 + index * 1.4);
        blade.rotation.z = slash * 0.85;
        blade.position.x = slash * 0.45;
      });
    },
  };
}

/** c) 妖怪暈眩：臉部 × × ＋ 頭頂 3 顆旋轉金色星星。 */
export function createDizzyVfx(origin: THREE.Vector3): VfxRig {
  const group = new THREE.Group();
  group.position.copy(origin);
  const stars: THREE.Mesh[] = [];
  const starMat = glow(GOLD_COLOR, 0.95);
  for (let i = 0; i < 3; i += 1) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), starMat);
    stars.push(star);
    group.add(star);
  }
  const barMat = glow(0xffffff, 0.95);
  [-0.17, 0.17].forEach((x) => {
    const cross = new THREE.Group();
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.02), barMat);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.02), barMat);
    a.rotation.z = Math.PI / 4;
    b.rotation.z = -Math.PI / 4;
    cross.add(a, b);
    cross.position.set(x, -0.28, 0.42);
    group.add(cross);
  });
  group.visible = false;
  return {
    group,
    update: (elapsed, active = false) => {
      group.visible = active || (elapsed >= 0 && elapsed < EMOTE_TIME);
      if (!group.visible) return;
      const t = Math.max(elapsed, 0);
      stars.forEach((star, index) => {
        const angle = t * 4 + (index / 3) * Math.PI * 2;
        star.position.set(Math.cos(angle) * 0.36, 0.12 + Math.sin(t * 5 + index) * 0.06, Math.sin(angle) * 0.18);
        star.rotation.y = t * 6;
      });
    },
  };
}

/** c) 玩家答錯：頭頂彈出藍色流汗水滴。 */
export function createSweatDropVfx(origin: THREE.Vector3): VfxRig {
  const group = new THREE.Group();
  group.position.copy(origin);
  const dropMat = glow(0x60a5fa, 0.95);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), dropMat);
  drop.scale.set(0.85, 1.35, 0.85);
  const shine = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), glow(0xe0f2fe, 0.9));
  shine.position.set(-0.03, 0.04, 0.06);
  group.add(drop, shine);
  group.visible = false;
  return {
    group,
    update: (elapsed) => {
      group.visible = elapsed >= 0 && elapsed < EMOTE_TIME;
      if (!group.visible) return;
      const p = elapsed / EMOTE_TIME;
      group.position.y = origin.y + p * 0.45;
      dropMat.opacity = 0.95 * (1 - p);
      drop.rotation.z = Math.sin(p * Math.PI * 2) * 0.3;
    },
  };
}

/** c) 連擊 ≥ 3：玩家周圍飄起金色光芒。 */
export function createComboAuraVfx(origin: THREE.Vector3): VfxRig {
  const group = new THREE.Group();
  group.position.copy(origin);
  const motes: THREE.Mesh[] = [];
  const mat = glow(GOLD_COLOR, 0.8);
  for (let i = 0; i < 8; i += 1) {
    const mote = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), mat);
    motes.push(mote);
    group.add(mote);
  }
  group.visible = false;
  return {
    group,
    update: (elapsed, active = false) => {
      group.visible = active;
      if (!active) return;
      motes.forEach((mote, index) => {
        const angle = elapsed * 1.6 + (index / 8) * Math.PI * 2;
        const rise = (elapsed * 0.35 + index * 0.17) % 1;
        mote.position.set(Math.cos(angle) * 0.58, rise * 1.7, Math.sin(angle) * 0.4);
        mote.scale.setScalar(0.7 + Math.sin(elapsed * 4 + index) * 0.25);
        mote.rotation.y = elapsed * 3;
      });
      mat.opacity = 0.55 + Math.sin(elapsed * 5) * 0.25;
    },
  };
}
