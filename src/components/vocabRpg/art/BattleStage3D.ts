import * as THREE from 'three';

export interface BattleStageRig {
  sceneGroup: THREE.Group;
  playerAnchor: THREE.Vector3;
  enemyAnchor: THREE.Vector3;
  update: (elapsed: number) => void;
}

export function createBattleStage3D(theme: 'milk-tea' | 'night-sea'): BattleStageRig {
  const sceneGroup = new THREE.Group();
  const isNight = theme === 'night-sea';

  // 1. 圓形和風石板戰場地台
  const platformGeo = new THREE.CylinderGeometry(3.6, 3.9, 0.35, 32);
  const platformMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x1e293b : 0xe7e5e4,
    roughness: 0.85,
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
    // 針對手機直向 375px 校準的安全左右對峙站位座標
    playerAnchor: new THREE.Vector3(-1.35, 0, 0.2),
    enemyAnchor: new THREE.Vector3(1.35, 0, 0.2),
    update: (elapsed: number) => {
      dusts.forEach((d, idx) => {
        d.position.y += Math.sin(elapsed * 2 + idx) * 0.002;
      });
    },
  };
}
