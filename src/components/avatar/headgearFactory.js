import * as THREE from 'three';

/**
 * 動森風 Q 版角色頭飾工廠模組 (19 款全收錄)
 * 基準設定：預設貼合半徑 R = 0.46 的標準動森圓頭（可透過 options.headRadius 動態縮放）
 * 所有薄片與帽簷皆強制開啟 THREE.DoubleSide 並採用實體厚度幾何體，防止俯視中空與穿模。
 */

// 中文名稱與標準 ID 對照表（方便主畫面直接用中文或英文呼叫）
export const HEADGEAR_NAME_TO_ID = {
  '不戴頭飾': 'none',
  '草帽': 'straw_hat',
  '和風頭帶': 'japanese_headband',
  '能面': 'fox_mask',
  // 舊名稱保留給既有存檔與呼叫端，指向同一個能面模組。
  '狐狸面具': 'fox_mask',
  '能面面具': 'fox_mask',
  '櫻花髮飾': 'sakura_pin',
  '武士髮髻': 'samurai_topknot',
  '忍者面罩': 'ninja_mask',
  '黃金武士兜': 'gold_samurai_helmet',
  '富士山皇冠': 'fuji_crown',
  '伏見白狐面具': 'fushimi_white_fox_mask',
  '紅葉饅頭髮飾': 'momiji_manju_pin',
  '白鷺城武士兜': 'white_heron_helmet',
  '薰衣草花環': 'lavender_wreath',
  '奈良小鹿角頭箍': 'nara_deer_antlers',
  '小江戶町人頭巾': 'koedo_headband',
  '未來感銀色護目鏡': 'futuristic_goggles',
  '雪山探險護目鏡毛帽': 'snow_beanie_goggles',
  '溫泉小桶頭飾': 'onsen_bucket',
  '竹帽': 'bamboo_hat',
  '加賀金箔折烏帽子': 'kaga_eboshi',
  '富士山御來光皇冠': 'fuji_goraiko_crown',
  '櫻花練切髮飾': 'sakura_nerikiri_pin',
  '祭典亮晶晶蘋果糖髮飾': 'candy_apple_pin',
};

// 共用雙面材質產生器
function createMat(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.65,
    metalness: options.metalness ?? 0.05,
    side: THREE.DoubleSide,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1.0,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
  });
}

// 輔助：將小型側邊髮飾貼齊球面法線（原點位於背面底部，絕不陷入頭皮）
function attachToHeadSurface(itemGroup, headRadius, thetaDeg, phiDeg, offset = 0.01) {
  const theta = THREE.MathUtils.degToRad(thetaDeg); // 仰角（由頭頂往下算）
  const phi = THREE.MathUtils.degToRad(phiDeg);     // 方位角（正面為 0，右側為正）
  const r = headRadius + offset;

  const x = r * Math.sin(theta) * Math.sin(phi);
  const y = r * Math.cos(theta);
  const z = r * Math.sin(theta) * Math.cos(phi);

  itemGroup.position.set(x, y, z);
  // 讓局部 +Z 軸朝向球心外側法線方向
  const normal = new THREE.Vector3(x, y, z).normalize();
  itemGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
}

// 輔助：製作通用武士兜基底（黃金武士兜 & 白鷺城武士兜共用）
function buildSamuraiHelmet(mainColor, accentColor, isWhiteHeron = false) {
  const group = new THREE.Group();
  const mainMat = createMat(mainColor, { metalness: isWhiteHeron ? 0.15 : 0.65, roughness: isWhiteHeron ? 0.4 : 0.28 });
  const goldMat = createMat(accentColor, { metalness: 0.7, roughness: 0.25 });
  const cordMat = createMat(0x5c3a21, { roughness: 0.8 });

  // 半球頭盔主體：只包覆額頭以上，切口停在眉毛上緣，避免遮住雙眼。
  const domeGeo = new THREE.SphereGeometry(0.495, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42);
  const dome = new THREE.Mesh(domeGeo, mainMat);
  dome.position.y = 0.02;
  group.add(dome);

  // 頭盔下緣金邊壓條（貼齊半球切口）
  const rimGeo = new THREE.TorusGeometry(0.492, 0.022, 12, 36);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, goldMat);
  rim.position.y = 0.14;
  group.add(rim);

  // 後方護頸（吹返/錣）
  const neckGuardGeo = new THREE.CylinderGeometry(0.48, 0.56, 0.16, 28, 1, true, Math.PI * 0.65, Math.PI * 0.7);
  const neckGuard = new THREE.Mesh(neckGuardGeo, mainMat);
  neckGuard.position.set(0, 0.06, 0);
  group.add(neckGuard);

  // 額前彎月前立（鍬形）
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0, 0.24, 0.47);
  crestGroup.rotation.x = -0.22;

  const centerBoss = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), goldMat);
  crestGroup.add(centerBoss);

  const hornGeo = new THREE.TorusGeometry(0.16, 0.024, 10, 24, Math.PI * 0.75);
  const leftHorn = new THREE.Mesh(hornGeo, goldMat);
  leftHorn.position.set(-0.08, 0.08, 0);
  leftHorn.rotation.z = Math.PI * 0.62;
  crestGroup.add(leftHorn);

  const rightHorn = new THREE.Mesh(hornGeo, goldMat);
  rightHorn.position.set(0.08, 0.08, 0);
  rightHorn.rotation.z = -Math.PI * 0.37;
  crestGroup.add(rightHorn);

  group.add(crestGroup);

  // 下巴繫帶：沿下顎繞到下巴下方，避免橫過雙眼
  const strapGeo = new THREE.TorusGeometry(0.47, 0.012, 8, 24, Math.PI);
  strapGeo.rotateZ(Math.PI);
  const strap = new THREE.Mesh(strapGeo, cordMat);
  strap.position.set(0, -0.13, 0.045);
  group.add(strap);

  // 只包覆額頭上方：整組上移並微微後仰，讓雙眼與眉毛完整露出。
  group.position.y = 0.09;
  group.rotation.x = -0.14;

  return group;
}

// 輔助：製作斜戴狐狸面具（伏見白狐款專用）
function buildFoxMask(earInnerColor, cheekColor, isFushimi = false) {
  const mask = new THREE.Group();
  const whiteMat = createMat(0xfffdf9, { roughness: 0.45 });
  const redMat = createMat(earInnerColor, { roughness: 0.5 });
  const cheekMat = createMat(cheekColor, { roughness: 0.5 });
  const darkMat = createMat(0x2b2320, { roughness: 0.6 });

  // 微凸圓臉面具本體
  const faceGeo = new THREE.SphereGeometry(0.22, 24, 20);
  faceGeo.scale(1.0, 0.92, 0.32);
  const face = new THREE.Mesh(faceGeo, whiteMat);
  mask.add(face);

  // 尖尖狐狸雙耳
  const earGeo = new THREE.ConeGeometry(0.068, 0.16, 4);
  const innerEarGeo = new THREE.ConeGeometry(0.042, 0.11, 4);

  [-1, 1].forEach((dir) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(dir * 0.11, 0.19, 0.01);
    earGroup.rotation.z = -dir * 0.22;

    const outerEar = new THREE.Mesh(earGeo, whiteMat);
    const innerEar = new THREE.Mesh(innerEarGeo, redMat);
    innerEar.position.set(0, -0.01, 0.022);

    earGroup.add(outerEar, innerEar);
    mask.add(earGroup);

    // 彎彎笑眼
    const eyeGeo = new THREE.TorusGeometry(0.028, 0.007, 8, 16, Math.PI);
    const eye = new THREE.Mesh(eyeGeo, darkMat);
    eye.position.set(dir * 0.075, 0.02, 0.068);
    mask.add(eye);

    // 腮紅紋路
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.016, 0.015), cheekMat);
    cheek.position.set(dir * 0.11, -0.035, 0.065);
    cheek.rotation.z = dir * 0.25;
    mask.add(cheek);
  });

  // 額頭菱形/火焰印記
  const mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), redMat);
  mark.scale.set(0.8, 1.3, 0.4);
  mark.position.set(0, 0.11, 0.07);
  mask.add(mark);

  // 鼻尖
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), isFushimi ? redMat : darkMat);
  nose.position.set(0, -0.035, 0.075);
  mask.add(nose);

  return mask;
}

// 輔助：製作和風頭帶（紅色和風頭帶 & 小江戶町人頭巾共用）
function buildHeadband(bandColor, emblemColor, hasStripes = false) {
  const group = new THREE.Group();
  const bandMat = createMat(bandColor, { roughness: 0.75 });
  const emblemMat = createMat(emblemColor, { roughness: 0.5 });

  // 貼齊額頭的布條環（略大於半徑 0.46 避免吃進頭髮）
  const bandGeo = new THREE.CylinderGeometry(0.476, 0.476, 0.085, 36, 1, true);
  const band = new THREE.Mesh(bandGeo, bandMat);
  band.position.y = 0.14;
  group.add(band);

  if (!hasStripes) {
    // 正前方白圓徽
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.032, 20), emblemMat);
    badge.position.set(0, 0.14, 0.478);
    group.add(badge);
  } else {
    // 小江戶藍白直條紋裝飾
    for (let i = -3; i <= 3; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.086, 0.012), emblemMat);
      const angle = i * 0.22;
      stripe.position.set(Math.sin(angle) * 0.476, 0.14, Math.cos(angle) * 0.476);
      stripe.rotation.y = angle;
      group.add(stripe);
    }
  }

  // 右側後方飄逸頭巾結尾
  const knotGroup = new THREE.Group();
  knotGroup.position.set(0.46, 0.14, -0.14);
  knotGroup.rotation.y = 0.35;

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), bandMat);
  knotGroup.add(knot);

  const tailGeo = new THREE.ConeGeometry(0.045, 0.18, 4);
  tailGeo.scale(1, 1, 0.25);

  const tail1 = new THREE.Mesh(tailGeo, bandMat);
  tail1.position.set(0.07, 0.03, -0.05);
  tail1.rotation.set(0.2, 0.4, -1.15);

  const tail2 = new THREE.Mesh(tailGeo, bandMat);
  tail2.position.set(0.06, -0.04, -0.06);
  tail2.rotation.set(-0.2, 0.4, -1.75);

  knotGroup.add(tail1, tail2);
  group.add(knotGroup);

  return group;
}

// 輔助：製作富士山皇冠（一般款 & 御來光太陽款共用）
function buildFujiCrown(hasGoraikoSun = false) {
  const group = new THREE.Group();
  const goldMat = createMat(0xf4c44e, { metalness: 0.45, roughness: 0.35 });
  const blueMat = createMat(0x4a89c8, { roughness: 0.55 });
  const snowMat = createMat(0xffffff, { roughness: 0.4 });

  // 金色厚底環
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 14, 32), goldMat);
  baseRing.rotation.x = Math.PI / 2;
  group.add(baseRing);

  // 富士山藍色錐體皇冠
  const mountainGeo = new THREE.CylinderGeometry(0.16, 0.32, 0.24, 24);
  const mountain = new THREE.Mesh(mountainGeo, blueMat);
  mountain.position.y = 0.12;
  group.add(mountain);

  // 山頂積雪鋸齒層
  const snowGeo = new THREE.CylinderGeometry(0.162, 0.235, 0.11, 24);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.position.y = 0.188;
  group.add(snow);

  if (hasGoraikoSun) {
    // 御來光小太陽金球
    const sunMat = createMat(0xff9d2e, { emissive: 0xff7700, emissiveIntensity: 0.45, roughness: 0.2 });
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), sunMat);
    sun.position.y = 0.29;
    group.add(sun);
  }

  group.position.set(0, 0.43, -0.02);
  group.rotation.x = -0.1;
  return group;
}

/**
 * 主工廠函式：根據頭飾 ID 或中文名稱建立 3D 頭飾 Group
 * @param {string} idOrName - 英文 ID（如 'straw_hat'）或中文名稱（如 '草帽'）
 * @param {object} options - { headRadius: 預設 0.46 }
 * @returns {THREE.Group}
 */
export function createHeadgearMesh(idOrName, options = {}) {
  const headRadius = options.headRadius ?? 0.46;
  const scaleFactor = headRadius / 0.46;
  const id = HEADGEAR_NAME_TO_ID[idOrName] || idOrName || 'none';

  const root = new THREE.Group();
  root.name = `headgear_${id}`;

  switch (id) {
    case 'none':
      break;

    // 1. 草帽（實體雙面微傾寬帽簷 + 圓弧帽冠 + 紅緞帶）
    case 'straw_hat': {
      const hat = new THREE.Group();
      const strawMat = createMat(0xe2b164, { roughness: 0.85 });
      const ribbonMat = createMat(0xc83e37, { roughness: 0.65 });

      // 實體厚帽簷（上下兩面皆實體，俯視絕不中空）
      const brimGeo = new THREE.CylinderGeometry(0.45, 0.78, 0.036, 40);
      const brim = new THREE.Mesh(brimGeo, strawMat);
      hat.add(brim);

      // 帽冠圓柱 + 圓弧頂蓋
      const crownCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.45, 0.2, 36), strawMat);
      crownCyl.position.y = 0.1;
      hat.add(crownCyl);

      const crownTop = new THREE.Mesh(new THREE.SphereGeometry(0.37, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), strawMat);
      crownTop.scale.y = 0.55;
crownTop.position.y = 0.19;
hat.add(crownTop);
// 紅色緞帶與蝴蝶結
const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.452, 0.055, 36), ribbonMat);
ribbon.position.y = 0.042;
hat.add(ribbon);
hat.position.set(0, 0.26, -0.04);
hat.rotation.x = -0.16; // 微後傾露出一點瀏海最可愛
root.add(hat);
break;
}
// 2. 和風頭帶
case 'japanese_headband': {
root.add(buildHeadband(0xc83e37, 0xffffff, false));
break;
}
    // 3. 能面（小面）：傳統象牙白能劇面具，斜戴於右額上方；fox_mask／noh_mask 共用同一模組。
    case 'fox_mask':
    case 'noh_mask': {
      const nohMask = new THREE.Group();
      const ivoryMat = createMat(0xf4ead5, { roughness: 0.38, metalness: 0.05 }); // 溫潤檜木胡粉象牙白
      const hairMat = createMat(0x1f1e24, { roughness: 0.75 });
      const lipRedMat = createMat(0xc93b3b, { roughness: 0.35 });
      const darkInkMat = createMat(0x2a2421, { roughness: 0.6 });

      // 1. 鵝蛋臉面具主體（微凸古典面具輪廓）
      const faceGeo = new THREE.SphereGeometry(0.21, 28, 24);
      faceGeo.scale(0.84, 1.08, 0.34);
      const face = new THREE.Mesh(faceGeo, ivoryMat);
      nohMask.add(face);

      // 2. 額頭兩側烏黑中分髮絲（能面標誌性黑髮線）
      [-1, 1].forEach((dir) => {
        const hairStrand = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 20, Math.PI * 0.42), hairMat);
        hairStrand.position.set(dir * 0.015, 0.05, 0.058);
        hairStrand.rotation.z = dir === -1 ? Math.PI * 0.52 : Math.PI * 0.06;
        nohMask.add(hairStrand);

        // 3. 額頭上方高挑「殿上眉（引眉）」
        const brow = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), darkInkMat);
        brow.scale.set(1.3, 0.65, 0.3);
        brow.position.set(dir * 0.062, 0.095, 0.066);
        brow.rotation.z = -dir * 0.18;
        nohMask.add(brow);

        // 4. 細長丹鳳眼眶與眼眸
        const eyeSlit = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, 0.015), darkInkMat);
        eyeSlit.position.set(dir * 0.065, 0.025, 0.072);
        eyeSlit.rotation.z = dir * 0.08;
        nohMask.add(eyeSlit);

        // 5. 臉頰微紅暈染
        const blush = new THREE.Mesh(new THREE.CircleGeometry(0.026, 16), createMat(0xe5989b, { transparent: true, opacity: 0.45 }));
        blush.position.set(dir * 0.088, -0.025, 0.066);
        blush.rotation.y = dir * 0.35;
        nohMask.add(blush);
      });

      // 6. 立體鼻樑
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.065, 10), ivoryMat);
      nose.rotation.x = 0.25;
      nose.position.set(0, -0.015, 0.08);
      nohMask.add(nose);

      // 7. 朱紅櫻桃小口（上下唇微張能劇神韻）
      const upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), lipRedMat);
      upperLip.scale.set(1.25, 0.48, 0.45);
      upperLip.position.set(0, -0.082, 0.068);
      nohMask.add(upperLip);

      const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), lipRedMat);
      lowerLip.scale.set(1.05, 0.45, 0.45);
      lowerLip.position.set(0, -0.102, 0.064);
      nohMask.add(lowerLip);

      const mouthHole = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.01, 0.01), darkInkMat);
      mouthHole.position.set(0, -0.092, 0.066);
      nohMask.add(mouthHole);

      attachToHeadSurface(nohMask, 0.46, 38, 38, 0.036);
      nohMask.rotateZ(-0.22);
      root.add(nohMask);
      break;
    }

// 4. 櫻花髮飾
case 'sakura_pin': {
const pin = new THREE.Group();
const petalMat = createMat(0xffb7c5, { roughness: 0.5 });
const centerMat = createMat(0xf5c84c, { roughness: 0.4 });
const goldMat = createMat(0xd4a843, { metalness: 0.6, roughness: 0.3 });
for (let i = 0; i < 5; i++) {
const angle = (i * Math.PI * 2) / 5;
const petal = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), petalMat);
petal.scale.set(1, 1.35, 0.35);
petal.position.set(Math.cos(angle) * 0.048, Math.sin(angle) * 0.048, 0.015);
petal.rotation.z = angle - Math.PI / 2;
pin.add(petal);
}
const center = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), centerMat);
center.position.z = 0.025;
pin.add(center);
// 小金珠流蘇
const drop = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), goldMat);
drop.position.set(0.03, -0.08, 0.02);
pin.add(drop);
attachToHeadSurface(pin, 0.46, 48, 45, 0.008);
root.add(pin);
break;
}
// 5. 武士髮髻
case 'samurai_topknot': {
const knotGroup = new THREE.Group();
const hairMat = createMat(0x222226, { roughness: 0.75 });
const tieMat = createMat(0xd99b38, { roughness: 0.5 });
const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.08, 16), hairMat);
base.position.y = 0.04;
knotGroup.add(base);
const tie = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 10, 20), tieMat);
tie.rotation.x = Math.PI / 2;
tie.position.y = 0.06;
knotGroup.add(tie);
const bun = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 20), hairMat);
bun.scale.set(1, 1.12, 1);
bun.position.y = 0.15;
knotGroup.add(bun);
knotGroup.position.set(0, 0.44, -0.02);
root.add(knotGroup);
break;
}
// 6. 忍者面罩（乾淨頭套 + 只露出雙眼，完整包覆頭髮與耳朵）
case 'ninja_mask': {
const hoodMat = createMat(0x252830, { roughness: 0.8 });
// 半徑需大於髮層（1.038R）與耳朵外緣（約 1.17R），避免頭髮與耳朵穿出。
const hoodRadius = 0.548;
// 正面露眼視窗：方位角以 +Z 為中心，仰角避開瀏海下緣、只露出雙眼。
const eyeWindowHalfAngle = Math.PI * 0.18;
const eyeWindowTop = Math.PI * 0.468;
const eyeWindowBottom = Math.PI * 0.58;

// 後腦與兩側頭套：正面留出雙眼視窗，其餘完整包覆。
const shell = new THREE.Mesh(
  new THREE.SphereGeometry(
    hoodRadius, 48, 32,
    Math.PI / 2 + eyeWindowHalfAngle,
    Math.PI * 2 - eyeWindowHalfAngle * 2,
  ),
  hoodMat,
);
root.add(shell);

// 頭頂：蓋住髮頂與瀏海，確保視窗上方不會露出頭髮。
const crown = new THREE.Mesh(
  new THREE.SphereGeometry(hoodRadius, 48, 20, 0, Math.PI * 2, 0, eyeWindowTop),
  hoodMat,
);
root.add(crown);

// 下半臉：遮住鼻、嘴與下巴，只留下乾淨的雙眼視窗。
const lowerFace = new THREE.Mesh(
  new THREE.SphereGeometry(
    hoodRadius, 40, 24,
    Math.PI / 2 - eyeWindowHalfAngle,
    eyeWindowHalfAngle * 2,
    eyeWindowBottom,
    Math.PI - eyeWindowBottom,
  ),
  hoodMat,
);
root.add(lowerFace);
break;
}
// 7. 黃金武士兜
case 'gold_samurai_helmet': {
root.add(buildSamuraiHelmet(0xe8b938, 0xffdf73, false));
break;
}
// 8. 富士山皇冠
case 'fuji_crown': {
root.add(buildFujiCrown(false));
break;
}
// 9. 伏見白狐面具
case 'fushimi_white_fox_mask': {
const mask = buildFoxMask(0xe63946, 0xe63946, true);
attachToHeadSurface(mask, 0.46, 38, 38, 0.035);
mask.rotateZ(-0.22);
root.add(mask);
break;
}
// 10. 紅葉饅頭髮飾
case 'momiji_manju_pin': {
const pin = new THREE.Group();
const mapleMat = createMat(0xd65a31, { roughness: 0.6 });
const cakeMat = createMat(0xe89b5a, { roughness: 0.7 });
// 五角紅葉立體星形
for (let i = 0; i < 5; i++) {
const angle = (i * Math.PI * 2) / 5 + Math.PI / 2;
const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 4), mapleMat);
lobe.scale.z = 0.35;
lobe.position.set(Math.cos(angle) * 0.045, Math.sin(angle) * 0.045, 0.018);
lobe.rotation.z = angle - Math.PI / 2;
pin.add(lobe);
}
const centerBun = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 14), cakeMat);
centerBun.scale.z = 0.45;
centerBun.position.z = 0.016;
pin.add(centerBun);
attachToHeadSurface(pin, 0.46, 48, 45, 0.008);
root.add(pin);
break;
}
// 11. 白鷺城武士兜
case 'white_heron_helmet': {
root.add(buildSamuraiHelmet(0xf7f8fa, 0xf2c94c, true));
break;
}
// 12. 薰衣草花環
case 'lavender_wreath': {
const wreath = new THREE.Group();
const vineMat = createMat(0x689f38, { roughness: 0.75 });
const flowerMat = createMat(0x9c7ae8, { roughness: 0.5 });
const vine = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.026, 12, 36), vineMat);
vine.rotation.x = Math.PI / 2;
wreath.add(vine);
for (let i = 0; i < 14; i++) {
const a = (i * Math.PI * 2) / 14;
const bud = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), flowerMat);
bud.position.set(Math.cos(a) * 0.39, 0.025, Math.sin(a) * 0.39);
wreath.add(bud);
}
wreath.position.set(0, 0.31, -0.02);
wreath.rotation.x = -0.12;
root.add(wreath);
break;
}
// 13. 奈良小鹿角頭箍
case 'nara_deer_antlers': {
const group = new THREE.Group();
const bandMat = createMat(0x6d4c3d, { roughness: 0.7 });
const antlerMat = createMat(0xc89d6c, { roughness: 0.65 });
// 貼合頭頂的頭箍半環
const band = new THREE.Mesh(new THREE.TorusGeometry(0.472, 0.018, 10, 32, Math.PI), bandMat);
group.add(band);
[-1, 1].forEach((dir) => {
// 小鹿耳朵
const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), antlerMat);
ear.scale.set(1.2, 0.65, 0.4);
ear.position.set(dir * 0.38, 0.32, 0);
ear.rotation.z = dir * 0.55;
group.add(ear);
// 主鹿角 + 分叉
const mainHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.24, 10), antlerMat);
mainHorn.position.set(dir * 0.18, 0.54, 0);
mainHorn.rotation.z = -dir * 0.22;
group.add(mainHorn);
const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.11, 8), antlerMat);
branch.position.set(dir * 0.23, 0.56, 0.02);
branch.rotation.z = -dir * 0.75;
group.add(branch);
});
root.add(group);
break;
}
// 14. 小江戶町人頭巾
case 'koedo_headband': {
root.add(buildHeadband(0x2b5b84, 0xf4f7fa, true));
break;
}
// 15. 未來感銀色護目鏡
case 'futuristic_goggles': {
const goggles = new THREE.Group();
const silverMat = createMat(0xd8dee9, { metalness: 0.75, roughness: 0.25 });
const lensMat = createMat(0x88d4f7, { transparent: true, opacity: 0.65, roughness: 0.15 });
// 眼鏡繫帶環
const strap = new THREE.Mesh(new THREE.TorusGeometry(0.472, 0.016, 10, 32), createMat(0x4c566a));
strap.rotation.x = Math.PI / 2;
strap.position.y = 0.03;
goggles.add(strap);
[-1, 1].forEach((dir) => {
const frame = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.016, 12, 24), silverMat);
frame.position.set(dir * 0.115, 0.03, 0.47);
goggles.add(frame);
const lens = new THREE.Mesh(new THREE.CircleGeometry(0.08, 24), lensMat);
lens.position.set(dir * 0.115, 0.03, 0.472);
goggles.add(lens);
});
// 鼻樑架
const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.02), silverMat);
bridge.position.set(0, 0.035, 0.475);
goggles.add(bridge);
root.add(goggles);
break;
}
// 16. 雪山探險護目鏡毛帽
case 'snow_beanie_goggles': {
const group = new THREE.Group();
const woolMat = createMat(0xedf2f7, { roughness: 0.9 });
const cuffMat = createMat(0xdbe4ee, { roughness: 0.9 });
const goggleFrameMat = createMat(0x4a5568, { roughness: 0.5 });
const lensMat = createMat(0x90cdf4, { transparent: true, opacity: 0.75, roughness: 0.2 });
// 毛帽本體（包覆上半頭）
const cap = new THREE.Mesh(new THREE.SphereGeometry(0.488, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), woolMat);
cap.position.y = 0.03;
group.add(cap);
// 毛線翻邊
const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.485, 0.042, 14, 36), cuffMat);
cuff.rotation.x = Math.PI / 2;
cuff.position.y = 0.11;
group.add(cuff);
// 頂部毛球
const pom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), woolMat);
pom.position.set(0, 0.55, -0.02);
group.add(pom);
// 雙片雪鏡
[-1, 1].forEach((dir) => {
const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.03, 20), goggleFrameMat);
frame.rotation.x = Math.PI / 2;
frame.position.set(dir * 0.11, 0.02, 0.475);
group.add(frame);
const lens = new THREE.Mesh(new THREE.CircleGeometry(0.068, 20), lensMat);
lens.position.set(dir * 0.11, 0.02, 0.492);
group.add(lens);
});
root.add(group);
break;
}
// 17. 溫泉小桶頭飾
case 'onsen_bucket': {
const bucketGroup = new THREE.Group();
const woodMat = createMat(0xd4a36a, { roughness: 0.75 });
const hoopMat = createMat(0x7c5332, { roughness: 0.65 });
const steamMat = createMat(0xffffff, { transparent: true, opacity: 0.55, roughness: 0.3 });
const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.21, 28), woodMat);
tub.position.y = 0.105;
bucketGroup.add(tub);
// 兩道木桶箍
[0.055, 0.155].forEach((yPos) => {
const hoop = new THREE.Mesh(new THREE.TorusGeometry(yPos === 0.055 ? 0.225 : 0.248, 0.012, 10, 28), hoopMat);
hoop.rotation.x = Math.PI / 2;
hoop.position.y = yPos;
bucketGroup.add(hoop);
});
// 桶口上方三縷溫泉熱氣
[-0.08, 0, 0.08].forEach((xOffset, idx) => {
const puff = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), steamMat);
puff.scale.set(0.7, 1.8, 0.7);
puff.position.set(xOffset, 0.28 + (idx % 2) * 0.03, 0);
bucketGroup.add(puff);
});
bucketGroup.position.set(0, 0.43, -0.02);
bucketGroup.rotation.x = -0.08;
root.add(bucketGroup);
break;
}
// 18. 竹帽（島嶼商店既有配件：綠色斗笠 + 竹編帽沿）
case 'bamboo_hat': {
const hat = new THREE.Group();
const bambooMat = createMat(0x6f9a4e, { roughness: 0.86 });
const rimMat = createMat(0x527a39, { roughness: 0.9 });
// 實體錐形斗笠
const cone = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.24, 18), bambooMat);
hat.add(cone);
// 帽沿竹編壓條
const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 10, 24), rimMat);
rim.rotation.x = Math.PI / 2;
rim.position.y = -0.03;
hat.add(rim);
// 頂端竹節小鈕
const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.08, 10), rimMat);
knob.position.y = 0.1;
hat.add(knob);
hat.position.set(0, 0.29, 0);
root.add(hat);
break;
}
// 19. 加賀金箔折烏帽子
case 'kaga_eboshi': {
const eboshi = new THREE.Group();
const blackLacquerMat = createMat(0x1f2024, { metalness: 0.35, roughness: 0.25 });
const goldLeafMat = createMat(0xf2c94c, { metalness: 0.75, roughness: 0.22 });
// 下緣帽沿
const base = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 12, 28), blackLacquerMat);
base.rotation.x = Math.PI / 2;
eboshi.add(base);
// 高聳烏帽子本體（微壓扁橢圓柱 + 圓頂）
const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.27, 0.36, 24), blackLacquerMat);
body.scale.set(0.85, 1, 1.05);
body.position.y = 0.18;
eboshi.add(body);
const top = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), blackLacquerMat);
top.scale.set(0.85, 1.1, 1.05);
top.position.y = 0.36;
eboshi.add(top);
// 加賀金箔紋飾
const crest = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), goldLeafMat);
crest.position.set(0, 0.26, 0.22);
eboshi.add(crest);
const dot1 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), goldLeafMat);
dot1.position.set(-0.08, 0.14, 0.24);
const dot2 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), goldLeafMat);
dot2.position.set(0.08, 0.14, 0.24);
eboshi.add(dot1, dot2);
eboshi.position.set(0, 0.42, -0.02);
eboshi.rotation.x = -0.1;
root.add(eboshi);
break;
}
// 19. 富士山御來光皇冠
case 'fuji_goraiko_crown': {
root.add(buildFujiCrown(true));
break;
}
// 20. 櫻花練切髮飾
case 'sakura_nerikiri_pin': {
const pin = new THREE.Group();
const pinkWagashiMat = createMat(0xf7a8b8, { roughness: 0.45 });
const leafMat = createMat(0x6ab04c, { roughness: 0.6 });
// 圓潤練切和菓子花瓣層
const cake = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 18), pinkWagashiMat);
cake.scale.set(1, 1, 0.55);
cake.position.z = 0.025;
pin.add(cake);
// 底部綠葉托片
const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 4), leafMat);
leaf.scale.z = 0.25;
leaf.position.set(-0.03, -0.055, 0.015);
leaf.rotation.z = 2.4;
pin.add(leaf);
attachToHeadSurface(pin, 0.46, 46, 44, 0.008);
root.add(pin);
break;
}
// 21. 祭典亮晶晶蘋果糖髮飾
case 'candy_apple_pin': {
const pin = new THREE.Group();
const candyMat = createMat(0xd92626, { metalness: 0.15, roughness: 0.15 }); // 糖衣亮面光澤
const highlightMat = createMat(0xffccd5, { roughness: 0.2 });
const stickMat = createMat(0xd4a373, { roughness: 0.8 });
const leafMat = createMat(0x52b788, { roughness: 0.5 });
const apple = new THREE.Mesh(new THREE.SphereGeometry(0.078, 20, 20), candyMat);
apple.position.set(0, 0.02, 0.045);
pin.add(apple);
// 糖衣愛心高光
const shine = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), highlightMat);
shine.scale.set(1.2, 0.8, 0.3);
shine.position.set(-0.022, 0.045, 0.115);
pin.add(shine);
// 小綠葉
const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), leafMat);
leaf.scale.set(1.5, 0.6, 0.3);
leaf.position.set(0.02, 0.1, 0.05);
leaf.rotation.z = 0.5;
pin.add(leaf);
// 斜插竹籤
const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 8), stickMat);
stick.position.set(0.035, -0.06, 0.04);
stick.rotation.z = 0.45;
pin.add(stick);
attachToHeadSurface(pin, 0.46, 46, 44, 0.006);
root.add(pin);
break;
}
default:
break;
}
if (scaleFactor !== 1) {
root.scale.setScalar(scaleFactor);
}
return root;
}
