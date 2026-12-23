import * as THREE from 'three';
import { createGradientSky } from './SceneAtmosphere3D';

/** 戰鬥鏡頭：固定可見寬度，讓 3D 小人站在畫面左側、右半留給妖怪立繪與光球。 */
export function frameBattleCamera(camera: THREE.PerspectiveCamera, aspect = 1.4) {
  const fov = 50;
  const visibleWidth = 6.6;
  const halfFov = (fov * Math.PI) / 180 / 2;
  const distance = Math.min(7.4, Math.max(3.8, visibleWidth / 2 / (Math.tan(halfFov) * Math.max(aspect, 0.6))));
  camera.position.set(0, 2.05, distance);
  camera.lookAt(0, 1.05, 0);
  camera.fov = fov;
  camera.updateProjectionMatrix();
}

export interface BattleStageRig {
  sceneGroup: THREE.Group;
  playerAnchor: THREE.Vector3;
  enemyAnchor: THREE.Vector3;
  update: (elapsed: number) => void;
}

export function createBattleStage3D(theme: 'milk-tea' | 'night-sea'): BattleStageRig {
  const sceneGroup = new THREE.Group();
  const isNight = theme === 'night-sea';

  // 0. 漸層天空球（暖陽蜜桃／深邃星空藍）
  sceneGroup.add(createGradientSky(theme));

  // 1. 圓形和風石板戰場地台
  const platformGeo = new THREE.CylinderGeometry(3.6, 3.9, 0.35, 32);
  const platformMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x1e293b : 0xd9cfbd,
    roughness: 0.9,
  });
  const platform = new THREE.Mesh(platformGeo, platformMat);
  platform.position.y = -0.18;
  sceneGroup.add(platform);

  // 地台外圍苔蘚／木質鑲邊環
  const rimGeo = new THREE.TorusGeometry(3.65, 0.08, 12, 48);
  const rimMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x334155 : 0x84a98c,
    roughness: 0.9,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.rotation.x = Math.PI / 2;
  sceneGroup.add(rim);

  // 1b. 和風石板同心圓法陣紋路＋八方放射刻線
  const runeColor = isNight ? 0x64dfdf : 0xd97706;
  const circleMat = new THREE.MeshBasicMaterial({
    color: runeColor,
    transparent: true,
    opacity: isNight ? 0.6 : 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const rings: THREE.Mesh[] = [];
  [0.85, 1.6, 2.35].forEach((radius, index) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius, radius + (index === 0 ? 0.05 : 0.08), 64),
      circleMat,
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.006 + index * 0.001;
    rings.push(ring);
    sceneGroup.add(ring);
  });
  const spokes = new THREE.Group();
  for (let i = 0; i < 8; i += 1) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 0.62), circleMat);
    const angle = (i / 8) * Math.PI * 2;
    spoke.position.set(Math.cos(angle) * 2.0, 0.008, Math.sin(angle) * 2.0);
    spoke.rotation.y = -angle;
    spokes.add(spoke);
  }
  sceneGroup.add(spokes);

  // 1c. 散落櫻花花瓣與小草叢，消除空曠水泥感
  const petalMat = new THREE.MeshBasicMaterial({
    color: isNight ? 0x93c5fd : 0xfda4af,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const petals: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i += 1) {
    const petal = new THREE.Mesh(new THREE.CircleGeometry(0.075, 6), petalMat);
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.7 + Math.random() * 2.6;
    petal.position.set(Math.cos(angle) * radius, 0.012 + Math.random() * 0.02, Math.sin(angle) * radius * 0.75);
    petal.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI);
    petals.push(petal);
    sceneGroup.add(petal);
  }
  const grassMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x166534 : 0x6b8f67, roughness: 0.9 });
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 + 0.3;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 5), grassMat);
    tuft.position.set(Math.cos(angle) * 3.15, 0.17, Math.sin(angle) * 3.15);
    tuft.rotation.z = (Math.random() - 0.5) * 0.3;
    sceneGroup.add(tuft);
  }

  // 2. 遠景朱紅鳥居剪影（置於舞台後方中央偏左）
  const torii = new THREE.Group();
  const toriiMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x991b1b : 0xd94e34,
    roughness: 0.6,
  });
  const pillarGeo = new THREE.CylinderGeometry(0.11, 0.13, 2.4, 16);
  const leftPillar = new THREE.Mesh(pillarGeo, toriiMat);
  leftPillar.position.set(-0.9, 1.2, 0);
  const rightPillar = new THREE.Mesh(pillarGeo, toriiMat);
  rightPillar.position.set(0.9, 1.2, 0);

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 0.24), toriiMat);
  topBeam.position.set(0, 2.35, 0);
  const subBeam = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.18), toriiMat);
  subBeam.position.set(0, 1.9, 0);

  torii.add(leftPillar, rightPillar, topBeam, subBeam);
  torii.position.set(0, 0, -2.3);
  sceneGroup.add(torii);

  // 3. 舞台兩側石燈籠（夜海模式自動點亮暖黃光）
  const lanternLights: THREE.Mesh[] = [];
  [-2.4, 2.4].forEach((xPos) => {
    const stoneMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xa8a29e });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.8, 12), stoneMat);
    base.position.set(xPos, 0.4, -1.5);

    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.28, 0.26),
      new THREE.MeshStandardMaterial({
        color: isNight ? 0xfef08a : 0xfef3c7,
        emissive: isNight ? 0xf59e0b : 0x000000,
        emissiveIntensity: isNight ? 0.85 : 0,
      })
    );
    core.position.set(xPos, 0.92, -1.5);
    lanternLights.push(core);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.25, 4), stoneMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(xPos, 1.18, -1.5);

    sceneGroup.add(base, core, roof);
  });

  // 4. 漂浮言靈光塵（增加戰鬥氛圍）
  const dustGeo = new THREE.SphereGeometry(0.04, 8, 8);
  const dustMat = new THREE.MeshBasicMaterial({
    color: isNight ? 0x64dfdf : 0xfbbf24,
    transparent: true,
    opacity: 0.75,
  });
  const dusts: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const d = new THREE.Mesh(dustGeo, dustMat);
    d.position.set((Math.random() - 0.5) * 4.5, 0.5 + Math.random() * 1.8, (Math.random() - 0.5) * 2);
    sceneGroup.add(d);
    dusts.push(d);
  }

  return {
    sceneGroup,
    // 寬幅舞台：玩家固定左側，右側完整留給 SVG 妖怪與橫越光球。
    playerAnchor: new THREE.Vector3(-2.0, 0, 0.2),
    enemyAnchor: new THREE.Vector3(2.0, 0, 0.2),
    update: (elapsed: number) => {
      dusts.forEach((d, idx) => {
        d.position.y += Math.sin(elapsed * 2 + idx) * 0.002;
      });
      rings.forEach((ring, idx) => {
        ring.rotation.z = elapsed * (idx % 2 === 0 ? 0.12 : -0.09);
      });
      spokes.rotation.y = -elapsed * 0.18;
      petals.forEach((petal, idx) => {
        petal.position.y = 0.014 + Math.sin(elapsed * 1.6 + idx) * 0.012;
        petal.rotation.z += 0.004 + idx * 0.0002;
      });
    },
  };
}


export type BattleEnvType = 'forest' | 'town' | 'shrine';

// 可直接加入 BattleStage3D.ts 的環境背景裝飾生成器
export function attachEnvironmentDecor(
  sceneGroup: THREE.Group,
  env: BattleEnvType,
  isNight: boolean
) {
  // 1. 遠景層次山丘（低多邊形圓錐體，營造景深）
  const hillColor = isNight ? 0x0f172a : env === 'forest' ? 0xa3b18a : 0xd4a373;
  const hillMat = new THREE.MeshStandardMaterial({ color: hillColor, roughness: 0.95 });
  [
    { x: -2.8, z: -4.2, r: 2.2, h: 1.8 },
    { x: 0.2, z: -4.8, r: 2.8, h: 2.4 },
    { x: 3.1, z: -4.0, r: 2.0, h: 1.6 },
  ].forEach((m) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(m.r, m.h, 16), hillMat);
    hill.position.set(m.x, m.h / 2 - 0.3, m.z);
    sceneGroup.add(hill);
  });

  // 2. 低階森林場景：和風櫻花樹與竹林（置於左右後方，絕不遮擋小人與妖怪）
  if (env === 'forest') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
    const leafColor = isNight ? 0x3b82f6 : 0xfda4af; // 白天粉櫻、夜晚藍月花樹
    const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.8 });

    [-2.7, 2.7].forEach((xPos, idx) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.6, 10), trunkMat);
      trunk.position.y = 0.8;
      const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), leafMat);
      crown1.position.set(0, 1.85, 0);
      const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6, 1), leafMat);
      crown2.position.set(idx === 0 ? 0.45 : -0.45, 1.55, 0.2);

      tree.add(trunk, crown1, crown2);
      tree.position.set(xPos, 0, -2.1);
      sceneGroup.add(tree);
    });
  }

  // 3. 中階古都場景：木造和風圍籬與暖光燈柱
  if (env === 'town') {
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
    for (let x = -2.6; x <= 2.6; x += 0.65) {
      if (Math.abs(x) < 1.1) continue; // 中央留空給鳥居
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.08), fenceMat);
      post.position.set(x, 0.35, -2.2);
      sceneGroup.add(post);
    }
  }

  // 4. 高階神社場景：懸浮注連繩石柱陣
  if (env === 'shrine') {
    const pillarMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x334155 : 0x78716c });
    [-2.5, 2.5].forEach((xPos) => {
      const monolith = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 0.35), pillarMat);
      monolith.position.set(xPos, 1.1, -2.0);
      sceneGroup.add(monolith);
    });
  }
}

