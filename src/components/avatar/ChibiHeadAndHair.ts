import * as THREE from 'three';

export type ChibiHairStyle =
  | 'short'
  | 'parted'
  | 'spiky'
  | 'samurai'
  | 'bob'
  | 'ponytail'
  | 'buns'
  | 'twintails'
  | 'ronin'
  | 'fox_ears'
  | 'hime'
  | 'braids';

export type ChibiMouthStyle = 'smile' | 'cat' | 'open' | 'cool';

export interface ChibiHeadOptions {
  headRadius?: number;
  skinColor?: string;
  hairColor?: string;
  hairStyle?: ChibiHairStyle;
  eyeIndex?: number; // 0 ~ 3 對應 eyes-sheet.svg 由上至下 4 款
  mouthStyle?: ChibiMouthStyle;
  eyesSheetUrl?: string;
}

const faceTextureCache = new Map<string, THREE.CanvasTexture>();
let cachedEyesImage: HTMLImageElement | null = null;
let eyesLoadingPromise: Promise<HTMLImageElement | null> | null = null;

function loadEyesSheet(url: string): Promise<HTMLImageElement | null> {
  if (cachedEyesImage) return Promise.resolve(cachedEyesImage);
  if (eyesLoadingPromise) return eyesLoadingPromise;

  eyesLoadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedEyesImage = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
  return eyesLoadingPromise;
}

function drawFaceOnCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  eyeIndex: number,
  mouthStyle: ChibiMouthStyle,
  _eyesImg?: HTMLImageElement | null
) {
  ctx.clearRect(0, 0, size, size);

  // 1. 柔和粉橘漸層腮紅（位於眼睛斜下方外側）
  const drawBlush = (cx: number, cy: number) => {
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.085);
    grad.addColorStop(0, 'rgba(255, 128, 128, 0.5)');
    grad.addColorStop(1, 'rgba(255, 128, 128, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.085, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(size * 0.21, size * 0.61);
  drawBlush(size * 0.79, size * 0.61);

  // 2. 動森同款「大眼距、無眼白、水汪汪高光萌眼」（4 款不同神韻）
  const drawSingleEye = (isRight: boolean) => {
    ctx.save();
    // 關鍵：拉開眼距（0.215）並下移至臉部中線（0.48），徹底擺脫鬥雞眼感
    const offsetX = size * 0.215;
    const eyeY = size * 0.48;
    ctx.translate(size * 0.5 + (isRight ? offsetX : -offsetX), eyeY);
    if (isRight) ctx.scale(-1, 1);

    const idx = Math.max(0, Math.min(3, eyeIndex));

    if (idx === 0) {
      // 款式0：動森經典「元氣水汪汪大圓眼」（深棕漸層＋雙高光）
      const grad = ctx.createLinearGradient(0, -34, 0, 34);
      grad.addColorStop(0, '#1f1615');
      grad.addColorStop(0.65, '#3d2522');
      grad.addColorStop(1, '#6e423b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 25, 33, 0, 0, Math.PI * 2);
      ctx.fill();

      // 主亮白高光＋小反光點
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, -11, 9.5, 0, Math.PI * 2);
      ctx.arc(9, 10, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // 眼尾俏皮小睫毛
      ctx.strokeStyle = '#1f1615';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22, -10);
      ctx.lineTo(-31, -16);
      ctx.stroke();

      // 圓弧可愛眉毛
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -24, 24, Math.PI * 1.22, Math.PI * 1.78);
      ctx.stroke();
    } else if (idx === 1) {
      // 款式1：動森「溫柔半月笑眼 / 治癒豆豆眼」
      ctx.fillStyle = '#261a18';
      ctx.beginPath();
      ctx.ellipse(0, 2, 23, 27, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-7, -8, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // 溫柔微垂八字眉
      ctx.strokeStyle = '#261a18';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, -36);
      ctx.quadraticCurveTo(0, -40, 16, -32);
      ctx.stroke();
    } else if (idx === 2) {
      // 款式2：帥氣少年「半遮眼平頂萌眼＋劍眉」（就像動森裡戴眼鏡或酷酷小男孩的眼神）
      const grad = ctx.createLinearGradient(0, -26, 0, 30);
      grad.addColorStop(0, '#182232');
      grad.addColorStop(1, '#2563eb');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 2, 25, 0, Math.PI, false); // 下半圓
      ctx.lineTo(-25, -14);
      ctx.lineTo(25, -14);
      ctx.closePath();
      ctx.fill();

      // 粗黑平直上眼線
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-28, -14);
      ctx.lineTo(26, -14);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-7, -3, 7.5, 0, Math.PI * 2);
      ctx.fill();

      // 帥氣斜劍眉
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-22, -32);
      ctx.lineTo(22, -24);
      ctx.stroke();
    } else {
      // 款式3：酷酷狐狸／貓咪「上挑亮眼」
      const grad = ctx.createLinearGradient(0, -24, 0, 28);
      grad.addColorStop(0, '#451a03');
      grad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 26, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // 上挑貓眼眼線
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-30, -14);
      ctx.quadraticCurveTo(0, -26, 24, -10);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-6, -6, 8, 0, Math.PI * 2);
      ctx.fill();

      // 銳利挑眉
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-24, -34);
      ctx.lineTo(20, -24);
      ctx.stroke();
    }

    ctx.restore();
  };

  drawSingleEye(false);
  drawSingleEye(true);

  // 3. 簡潔可愛線條嘴型（緊貼在粉紅鼻頭正下方）
  const mx = size * 0.5;
  const my = size * 0.64;
  ctx.strokeStyle = '#4a2e2b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mouthStyle === 'smile') {
    ctx.beginPath();
    ctx.arc(mx, my - 10, 22, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  } else if (mouthStyle === 'cat') {
    ctx.beginPath();
    ctx.arc(mx - 13, my - 6, 13, Math.PI * 0.1, Math.PI * 0.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx + 13, my - 6, 13, Math.PI * 0.12, Math.PI * 0.9);
    ctx.stroke();
  } else if (mouthStyle === 'open') {
    ctx.fillStyle = '#eb8c8c';
    ctx.beginPath();
    ctx.arc(mx, my - 4, 16, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mouthStyle === 'cool') {
    ctx.beginPath();
    ctx.moveTo(mx - 16, my + 2);
    ctx.quadraticCurveTo(mx, my - 1, mx + 18, my - 4);
    ctx.stroke();
  }
}


  // 3. 嘴型往上提（縮短人中，緊貼粉紅鼻頭正下方）
  const mx = size * 0.5;
  const my = size * 0.65;          // 原本 0.68 -> 往上提至 0.65 緊貼鼻頭
  ctx.strokeStyle = '#4a2e2b';
  ctx.lineWidth = 6;               // 線條加粗一點更像動森卡通線條
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mouthStyle === 'smile') {
    ctx.beginPath();
    ctx.arc(mx, my - 10, 22, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  } else if (mouthStyle === 'cat') {
    ctx.beginPath();
    ctx.arc(mx - 13, my - 6, 13, Math.PI * 0.1, Math.PI * 0.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx + 13, my - 6, 13, Math.PI * 0.12, Math.PI * 0.9);
    ctx.stroke();
  } else if (mouthStyle === 'open') {
    ctx.fillStyle = '#eb8c8c';
    ctx.beginPath();
    ctx.arc(mx, my - 4, 16, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mouthStyle === 'cool') {
    ctx.beginPath();
    ctx.moveTo(mx - 16, my + 2);
    ctx.quadraticCurveTo(mx, my - 1, mx + 18, my - 4);
    ctx.stroke();
  }
}

export function getChibiFaceTexture(
  eyeIndex = 0,
  mouthStyle: ChibiMouthStyle = 'smile',
  eyesSheetUrl = '/images/avatar/face/eyes-sheet.svg'
): THREE.CanvasTexture {
  const key = `v3_${eyeIndex}_${mouthStyle}_${eyesSheetUrl}`;
  const cached = faceTextureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  faceTextureCache.set(key, texture);

  drawFaceOnCanvas(ctx, size, eyeIndex, mouthStyle, cachedEyesImage);
  texture.needsUpdate = true;

  if (!cachedEyesImage) {
    loadEyesSheet(eyesSheetUrl).then((img) => {
      if (img) {
        drawFaceOnCanvas(ctx, size, eyeIndex, mouthStyle, img);
        texture.needsUpdate = true;
      }
    });
  }

  return texture;
}

/**
 * 建立 100% 光滑動森嬰兒肥頭型（一體成型微凸粉紅小鼻丘＋圓潤雙耳）
 */
export function createChibiHeadMesh(
  headRadius = 0.36,
  skinColor = '#ffe6d5'
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ChibiSmoothHead';

  const geo = new THREE.SphereGeometry(headRadius, 64, 64);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const baseCol = new THREE.Color(skinColor);
  const noseCol = new THREE.Color('#f49b9b');
  const tmpCol = new THREE.Color();

  const noseTargetY = -headRadius * 0.08;
  const noseTargetZ = headRadius;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    y *= 0.94;
    if (y < 0) {
      const cheekFactor = 1 + Math.sin((-y / headRadius) * Math.PI) * 0.055;
      x *= cheekFactor;
      z *= cheekFactor;
    }

    const dx = x;
    const dy = y - noseTargetY;
    const dz = z - noseTargetZ;
    const distSq = dx * dx + dy * dy + dz * dz;
    const noseBump = Math.exp(-distSq / (headRadius * headRadius * 0.025));

    if (z > 0 && noseBump > 0.001) {
      z += noseBump * headRadius * 0.085;
      y += noseBump * headRadius * 0.012;
    }

    pos.setXYZ(i, x, y, z);

    tmpCol.copy(baseCol).lerp(noseCol, Math.min(1, noseBump * 0.65));
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const headMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
    metalness: 0.0,
  });

  const headMesh = new THREE.Mesh(geo, headMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  group.add(headMesh);

  const earMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.78,
    metalness: 0.0,
  });
  const earGeo = new THREE.SphereGeometry(headRadius * 0.2, 24, 24);
  earGeo.scale(0.52, 1.0, 0.75);

  const leftEar = new THREE.Mesh(earGeo, earMat);
  leftEar.position.set(-headRadius * 0.97, -headRadius * 0.06, 0);
  group.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, earMat);
  rightEar.position.set(headRadius * 0.97, -headRadius * 0.06, 0);
  group.add(rightEar);

  return group;
}

/**
 * 建立精準貼合正臉 (+Z) 曲面的五官層（外推 1.018 倍半徑，確保眼睛嘴巴 100% 清晰浮現）
 */
export function createChibiFaceOverlay(
  headRadius = 0.36,
  options: Pick<ChibiHeadOptions, 'eyeIndex' | 'mouthStyle' | 'eyesSheetUrl'> = {}
): THREE.Mesh {
  const faceGeo = new THREE.SphereGeometry(
    headRadius * 1.018,
    48,
    48,
    Math.PI * 0.24,
    Math.PI * 0.52,
    Math.PI * 0.24,
    Math.PI * 0.54
  );
  const pos = faceGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i) * 0.94;
    let z = pos.getZ(i);
    if (y < 0) {
      const cheekFactor = 1 + Math.sin((-y / headRadius) * Math.PI) * 0.055;
      x *= cheekFactor;
      z *= cheekFactor;
    }
    pos.setXYZ(i, x, y, z);
  }
  faceGeo.computeVertexNormals();

  const texture = getChibiFaceTexture(
    options.eyeIndex ?? 0,
    options.mouthStyle ?? 'smile',
    options.eyesSheetUrl
  );

  const faceMat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.renderOrder = 3;
  faceMesh.name = 'ChibiFaceOverlay';
  return faceMesh;
}

/**
 * 建立「一體成型光滑曲面」的 12 款動森黏土風髮型（無凸出圓柱、不禿額頭、完整露耳）
 */
export function createChibiHairGroup(
  hairStyle: ChibiHairStyle = 'short',
  hairColor = '#252124',
  headRadius = 0.36
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ChibiHairGroup';

  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColor,
    roughness: 0.75,
    metalness: 0.0,
  });

  const r = headRadius * 1.038;

  // 1. 飽滿頭頂 + 一體成型弧形瀏海曲面殼（根據不同髮型動態雕刻前額下緣波浪曲線，告別生硬三角錐）
  const bangGeo = new THREE.SphereGeometry(r, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.54);
  const bPos = bangGeo.attributes.position;

  for (let i = 0; i < bPos.count; i++) {
    let x = bPos.getX(i);
    let y = bPos.getY(i) * 0.96;
    let z = bPos.getZ(i) * 1.02;

    // 計算水平方位角（正前方 +Z 為 0，左右耳為 +-PI/2，後腦勺為 +-PI）
    const az = Math.atan2(x, z);
    const absAz = Math.abs(az);

    // 判斷是否為「前額瀏海區域」（|az| < 0.72 rad 約左右眉尾之間）
    if (z > 0 && absAz < 0.78 && y < r * 0.65) {
      let edgeY = r * 0.26; // 預設齊眉高度

      if (hairStyle === 'short' || hairStyle === 'fox_ears' || hairStyle === 'twintails') {
        // 自然空氣感碎瀏海波浪
        edgeY = r * 0.25 + Math.sin(az * 14) * (r * 0.045);
      } else if (hairStyle === 'bob' || hairStyle === 'hime') {
        // 整齊圓弧齊劉海
        edgeY = r * 0.21 + Math.cos(az * 2) * (r * 0.015);
      } else if (hairStyle === 'parted' || hairStyle === 'braids' || hairStyle === 'ronin') {
        // 帥氣/溫柔中分 V 字八字分線（中間向上挑高露出額頭三角區）
        const centerGap = Math.exp(-(az * az) / 0.045) * (r * 0.28);
edgeY = r * 0.16 + centerGap;
} else if (hairStyle === 'spiky') {
// 少年銳利鋸齒短瀏海
edgeY = r * 0.3 + Math.abs(Math.sin(az * 11)) * (r * 0.07);
} else if (hairStyle === 'samurai') {
// 俐落露額髮際線
edgeY = r * 0.42 - Math.cos(az * 2.2) * (r * 0.05);
} else if (hairStyle === 'ponytail' || hairStyle === 'buns') {
// 甜美微斜分瀏海
edgeY = r * 0.24 + Math.sin(az * 6 + 0.5) * (r * 0.04);
}
// 將超出瀏海下緣的頂點平滑向上收束至邊界線，形成完美圓潤的劉海輪廓
if (y < edgeY) {
y = edgeY;
}
}
// 2. 耳朵位置（absAz 介於 0.78 ~ 1.95 之間）：精準收窄露耳，或延伸為貼臉薄鬢角
if (absAz >= 0.78 && absAz <= 1.95) {
let sideEdgeY = r * 0.16; // 預設在耳朵上方留出圓弧露耳空間
if (hairStyle === 'bob' && absAz < 1.38) {
// 妹妹頭耳前貼臉曲面鬢角（順著頭型貼合，絕不向外凸出圓柱塊！）
sideEdgeY = -r * 0.36;
} else if (hairStyle === 'hime' && absAz < 1.48) {
// 公主切階梯鬢角
sideEdgeY = absAz < 1.12 ? -r * 0.28 : -r * 0.48;
}
if (y < sideEdgeY) {
y = sideEdgeY;
}
}
// 3. 後腦勺區域（absAz > 1.95）：圓潤包覆至後頸
if (absAz > 1.95) {
const backBottomY = hairStyle === 'bob' || hairStyle === 'hime' ? -r * 0.48 : -r * 0.34;
if (y < backBottomY) {
y = backBottomY;
}
}
bPos.setXYZ(i, x, y, z);
}
bangGeo.computeVertexNormals();
const mainHairCap = new THREE.Mesh(bangGeo, hairMat);
mainHairCap.castShadow = true;
mainHairCap.receiveShadow = true;
group.add(mainHairCap);
// ================= 各款專屬立體髮髻 / 馬尾 / 耳飾配件 =================
if (hairStyle === 'spiky') {
const spikeConfigs = [
{ x: 0, y: r * 1.04, z: 0.05, rx: 0.2, rz: 0, len: r * 0.44 },
{ x: -r * 0.32, y: r * 0.96, z: -0.05, rx: 0.1, rz: 0.38, len: r * 0.4 },
{ x: r * 0.32, y: r * 0.96, z: -0.05, rx: 0.1, rz: -0.38, len: r * 0.4 },
{ x: 0, y: r * 0.9, z: -r * 0.38, rx: -0.35, rz: 0, len: r * 0.42 },
];
spikeConfigs.forEach((sc) => {
const sGeo = new THREE.ConeGeometry(r * 0.16, sc.len, 16);
const spike = new THREE.Mesh(sGeo, hairMat);
spike.position.set(sc.x, sc.y, sc.z);
spike.rotation.set(sc.rx, 0, sc.rz);
group.add(spike);
});
} else if (hairStyle === 'samurai') {
const band = new THREE.Mesh(
new THREE.TorusGeometry(r * 0.15, r * 0.038, 12, 24),
new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.6 })
);
band.position.set(0, r * 0.82, -r * 0.55);
band.rotation.x = Math.PI * 0.25;
group.add(band);
const knot = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.13, r * 0.24, 12, 16), hairMat);
knot.position.set(0, r * 0.96, -r * 0.66);
knot.rotation.x = -0.55;
group.add(knot);
} else if (hairStyle === 'ponytail') {
const tie = new THREE.Mesh(
new THREE.TorusGeometry(r * 0.14, r * 0.04, 12, 24),
new THREE.MeshStandardMaterial({ color: '#e85d75', roughness: 0.6 })
);
tie.position.set(0, r * 0.42, -r * 0.92);
tie.rotation.x = Math.PI * 0.35;
group.add(tie);
const tail = new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 24, 24), hairMat);
tail.scale.set(0.85, 1.85, 0.85);
tail.position.set(0, r * 0.06, -r * 1.12);
tail.rotation.x = 0.35;
group.add(tail);
} else if (hairStyle === 'buns') {
const bunGeo = new THREE.SphereGeometry(r * 0.33, 24, 24);
const ringGeo = new THREE.TorusGeometry(r * 0.23, r * 0.035, 12, 24);
const ringMat = new THREE.MeshStandardMaterial({ color: '#f2b84b', roughness: 0.5 });
[-1, 1].forEach((side) => {
const bun = new THREE.Mesh(bunGeo, hairMat);
bun.position.set(side * r * 0.74, r * 0.8, -r * 0.14);
bun.castShadow = true;
group.add(bun);
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.position.set(side * r * 0.64, r * 0.66, -r * 0.12);
ring.rotation.set(Math.PI * 0.45, side * 0.45, 0);
group.add(ring);
});
} else if (hairStyle === 'twintails') {
const tieGeo = new THREE.TorusGeometry(r * 0.12, r * 0.035, 12, 24);
const tieMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.55 });
const twinGeo = new THREE.SphereGeometry(r * 0.22, 20, 20);
twinGeo.scale(0.85, 1.9, 0.85);
[-1, 1].forEach((side) => {
const tie = new THREE.Mesh(tieGeo, tieMat);
tie.position.set(side * r * 0.86, r * 0.2, -r * 0.42);
tie.rotation.set(0.2, side * 0.6, side * 0.4);
group.add(tie);
const twin = new THREE.Mesh(twinGeo, hairMat);
twin.position.set(side * r * 1.02, -r * 0.18, -r * 0.5);
twin.rotation.set(-0.15, 0, side * 0.24);
twin.castShadow = true;
group.add(twin);
});
} else if (hairStyle === 'ronin') {
const wrap = new THREE.Mesh(
new THREE.TorusGeometry(r * 0.16, r * 0.045, 12, 24),
new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 })
);
wrap.position.set(0, r * 0.62, -r * 0.82);
wrap.rotation.x = Math.PI * 0.32;
group.add(wrap);
const mainTail = new THREE.Mesh(new THREE.SphereGeometry(r * 0.32, 24, 24), hairMat);
mainTail.scale.set(0.9, 2.0, 0.9);
mainTail.position.set(0, r * 0.22, -r * 1.1);
mainTail.rotation.x = 0.4;
group.add(mainTail);
} else if (hairStyle === 'fox_ears') {
const outerEarGeo = new THREE.ConeGeometry(r * 0.23, r * 0.58, 24);
outerEarGeo.scale(1.0, 1.0, 0.55);
const innerEarGeo = new THREE.ConeGeometry(r * 0.13, r * 0.38, 18);
innerEarGeo.scale(1.0, 1.0, 0.45);
const innerEarMat = new THREE.MeshStandardMaterial({ color: '#fbcfe8', roughness: 0.7 });
[-1, 1].forEach((side) => {
const earPivot = new THREE.Group();
earPivot.add(new THREE.Mesh(outerEarGeo, hairMat));
const inner = new THREE.Mesh(innerEarGeo, innerEarMat);
inner.position.set(0, -r * 0.04, r * 0.06);
earPivot.add(inner);
earPivot.position.set(side * r * 0.54, r * 0.96, 0.04);
earPivot.rotation.set(0.12, side * -0.15, side * -0.36);
group.add(earPivot);
});
} else if (hairStyle === 'hime') {
const pinMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.35, metalness: 0.4 });
const pinStick = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.02, r * 0.02, r * 0.55, 10), pinMat);
pinStick.position.set(-r * 0.82, r * 0.56, r * 0.32);
pinStick.rotation.set(0.2, 0, 0.65);
group.add(pinStick);
const pinFlower = new THREE.Mesh(new THREE.SphereGeometry(r * 0.11, 16, 16), pinMat);
pinFlower.position.set(-r * 0.88, r * 0.64, r * 0.36);
group.add(pinFlower);
} else if (hairStyle === 'braids') {
const beadGeo = new THREE.SphereGeometry(r * 0.13, 16, 16);
beadGeo.scale(1.05, 0.85, 0.95);
const ribbonMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.6 });
[-1, 1].forEach((side) => {
for (let b = 0; b < 4; b++) {
const bead = new THREE.Mesh(beadGeo, hairMat);
const offsetZig = (b % 2 === 0 ? 1 : -1) * r * 0.02;
bead.position.set(
side * (r * 0.92 + offsetZig),
r * 0.02 - b * r * 0.19,
-r * 0.12 + b * r * 0.07
);
group.add(bead);
}
const bow = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 12, 12), ribbonMat);
bow.position.set(side * r * 0.92, -r * 0.68, r * 0.14);
group.add(bow);
});
}
return group;
}
