import * as THREE from 'three';

export type ChibiHairStyle = 'short' | 'bob' | 'ponytail' | 'buns' | 'parted';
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
  eyesImg: HTMLImageElement | null
) {
  ctx.clearRect(0, 0, size, size);

  // 1. 柔和粉橘漸層腮紅
  const drawBlush = (cx: number, cy: number) => {
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.085);
    grad.addColorStop(0, 'rgba(255, 138, 138, 0.45)');
    grad.addColorStop(1, 'rgba(255, 138, 138, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.085, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(size * 0.27, size * 0.54);
  drawBlush(size * 0.73, size * 0.54);

  // 2. 左右 100% 水平鏡像眼睛與眉毛
  const eyeW = size * 0.17;
  const eyeH = size * 0.16;
  const eyeOffsetX = size * 0.165;
  const eyeY = size * 0.37;

  if (eyesImg && eyesImg.naturalWidth > 0 && eyesImg.naturalHeight > 0) {
    const slotH = eyesImg.naturalHeight / 4;
    const idx = Math.max(0, Math.min(3, eyeIndex));
    const sy = idx * slotH;

    // 左眼（畫面左側）
    ctx.drawImage(
      eyesImg,
      0,
      sy,
      eyesImg.naturalWidth,
      slotH,
      size * 0.5 - eyeOffsetX - eyeW * 0.5,
      eyeY,
      eyeW,
      eyeH
    );

    // 右眼（水平鏡像翻轉）
    ctx.save();
    ctx.translate(size * 0.5 + eyeOffsetX + eyeW * 0.5, eyeY);
    ctx.scale(-1, 1);
    ctx.drawImage(
      eyesImg,
      0,
      sy,
      eyesImg.naturalWidth,
      slotH,
      0,
      0,
      eyeW,
      eyeH
    );
    ctx.restore();
  } else {
    // 圖片載入前的對稱動森大眼備援
    const drawFallbackEye = (cx: number, cy: number) => {
      ctx.fillStyle = '#2c1e1c';
      ctx.beginPath();
      ctx.ellipse(cx, cy, size * 0.042, size * 0.056, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - size * 0.014, cy - size * 0.02, size * 0.015, 0, Math.PI * 2);
      ctx.fill();

      // 細眉毛
      ctx.strokeStyle = '#3b2825';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy - size * 0.075, size * 0.04, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    };
    drawFallbackEye(size * 0.5 - eyeOffsetX, eyeY + eyeH * 0.55);
    drawFallbackEye(size * 0.5 + eyeOffsetX, eyeY + eyeH * 0.55);
  }

  // 3. 4 款簡潔日系線條嘴型（位於鼻丘下方正中央）
  const mx = size * 0.5;
  const my = size * 0.675;
  ctx.strokeStyle = '#4a2e2b';
  ctx.lineWidth = 4.5;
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
  const key = `${eyeIndex}_${mouthStyle}_${eyesSheetUrl}`;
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
 * 建立高分段平滑動森嬰兒肥頭型（自帶微凸粉紅小鼻丘與雙耳）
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

    // 嬰兒肥臉頰與微扁可愛頭型比例
    y *= 0.94;
    if (y < 0) {
      const cheekFactor = 1 + Math.sin((-y / headRadius) * Math.PI) * 0.055;
      x *= cheekFactor;
      z *= cheekFactor;
    }

    // 正前方一體成型微凸粉紅小鼻丘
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

    // 鼻尖粉紅暈染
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

  // 左右圓潤小耳朵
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
 * 建立貼合正臉曲面的五官層（避免任何白邊或穿模）
 */
export function createChibiFaceOverlay(
  headRadius = 0.36,
  options: Pick<ChibiHeadOptions, 'eyeIndex' | 'mouthStyle' | 'eyesSheetUrl'> = {}
): THREE.Mesh {
  const faceGeo = new THREE.SphereGeometry(
    headRadius * 1.006,
    48,
    48,
    Math.PI * 0.24,
    Math.PI * 0.52,
    Math.PI * 0.26,
    Math.PI * 0.52
  );
  // 同步套用與頭型相同的 Y 軸比例與臉頰微擴張，確保貼合零間隙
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
    polygonOffsetFactor: -1,
  });

  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.name = 'ChibiFaceOverlay';
  return faceMesh;
}

/**
 * 建立貼合頭型、露出雙耳的 5 款黏土風 3D 髮型（後腦勺朝向 -Z，絕不遮擋正臉）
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
    roughness: 0.82,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const r = headRadius * 1.035;

  // 1. 基礎露耳後腦勺髮罩（Three.js phi=0 在 +X，phi=PI/2 在 +Z，phi=3PI/2 在 -Z）
  // 這裡讓開口精準留在 +Z（phi 約 0.25PI ~ 0.75PI 為正臉開口），完整包覆後腦勺與頭頂
  const capThetaLen = hairStyle === 'bob' ? Math.PI * 0.68 : Math.PI * 0.58;
  const backCapGeo = new THREE.SphereGeometry(
    r,
    48,
    48,
    Math.PI * 0.78,
    Math.PI * 1.44,
    0,
    capThetaLen
  );
  backCapGeo.scale(1.0, 0.96, 1.02);
  const backCap = new THREE.Mesh(backCapGeo, hairMat);
  backCap.castShadow = true;
  group.add(backCap);

  // 2. 頭頂覆蓋層（銜接前額髮際線）
  const crownGeo = new THREE.SphereGeometry(
    r * 1.002,
    48,
    24,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.28
  );
  crownGeo.scale(1.0, 0.96, 1.02);
  const crown = new THREE.Mesh(crownGeo, hairMat);
  group.add(crown);

  // 輔助函式：建立貼合額頭曲面的香蕉狀立體劉海髮束
  const addBangStrand = (
    angleY: number,
length: number,
width: number,
tiltZ = 0
) => {
const strandGeo = new THREE.ConeGeometry(width, length, 16);
strandGeo.scale(1.0, 1.0, 0.38);
// 讓頂點微微向內彎曲貼合額頭球面
const sPos = strandGeo.attributes.position;
for (let i = 0; i < sPos.count; i++) {
const sy = sPos.getY(i);
const normY = (sy + length * 0.5) / length; // 0(尖端) ~ 1(髮根)
const curveZ = Math.sin(normY * Math.PI) * (r * 0.06);
sPos.setZ(i, sPos.getZ(i) + curveZ);
}
strandGeo.computeVertexNormals();
const mesh = new THREE.Mesh(strandGeo, hairMat);
mesh.rotation.x = Math.PI + 0.22; // 尖端朝下並微貼額頭
mesh.rotation.z = tiltZ;
const pivot = new THREE.Group();
mesh.position.set(0, r * 0.62, r * 0.84);
pivot.add(mesh);
pivot.rotation.y = angleY;
group.add(pivot);
};
// 3. 依 5 款髮型建立專屬立體造型
if (hairStyle === 'short') {
// 日系清爽短髮：交錯短碎瀏海
addBangStrand(-0.34, r * 0.42, r * 0.14, 0.12);
addBangStrand(-0.16, r * 0.48, r * 0.16, 0.05);
addBangStrand(0.02, r * 0.44, r * 0.15, -0.02);
addBangStrand(0.2, r * 0.47, r * 0.16, -0.08);
addBangStrand(0.36, r * 0.4, r * 0.13, -0.14);
} else if (hairStyle === 'bob') {
// 妹妹頭齊劉海：整齊齊眉弧形平瀏海 ＋ 耳前貼臉短齊切鬢角
const angles = [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36];
angles.forEach((ang) => addBangStrand(ang, r * 0.46, r * 0.14, 0));
// 左右耳前齊切鬢角（長度控制在耳垂下方一點點，絕不穿進領口）
[-1, 1].forEach((side) => {
const sideLockGeo = new THREE.CylinderGeometry(
r * 0.11,
r * 0.12,
r * 0.82,
16
);
sideLockGeo.scale(0.45, 1.0, 0.85);
const sideLock = new THREE.Mesh(sideLockGeo, hairMat);
sideLock.position.set(side * r * 0.92, -r * 0.18, r * 0.28);
sideLock.rotation.z = side * -0.06;
group.add(sideLock);
});
} else if (hairStyle === 'ponytail') {
// 元氣高馬尾：清爽微斜瀏海 ＋ 後腦勺偏上方立體馬尾與髮圈
addBangStrand(-0.28, r * 0.42, r * 0.14, 0.1);
addBangStrand(-0.08, r * 0.46, r * 0.15, 0.08);
addBangStrand(0.14, r * 0.44, r * 0.15, -0.06);
addBangStrand(0.32, r * 0.38, r * 0.13, -0.12);
// 髮圈
const tieGeo = new THREE.TorusGeometry(r * 0.14, r * 0.04, 12, 24);
const tieMat = new THREE.MeshStandardMaterial({
color: '#e85d75',
roughness: 0.6,
});
const tie = new THREE.Mesh(tieGeo, tieMat);
tie.position.set(0, r * 0.42, -r * 0.92);
tie.rotation.x = Math.PI * 0.35;
group.add(tie);
// 立體水滴馬尾
const tailGeo = new THREE.ConeGeometry(r * 0.26, r * 0.95, 24);
const tail = new THREE.Mesh(tailGeo, hairMat);
tail.position.set(0, r * 0.08, -r * 1.15);
tail.rotation.x = Math.PI + 0.38;
group.add(tail);
} else if (hairStyle === 'buns') {
// 雙丸子頭：可愛空氣瀏海 ＋ 頭頂左右兩顆飽滿丸子髮髻
addBangStrand(-0.26, r * 0.42, r * 0.13, 0.08);
addBangStrand(0, r * 0.45, r * 0.15, 0);
addBangStrand(0.26, r * 0.42, r * 0.13, -0.08);
const bunGeo = new THREE.SphereGeometry(r * 0.34, 24, 24);
const ringGeo = new THREE.TorusGeometry(r * 0.24, r * 0.035, 12, 24);
const ringMat = new THREE.MeshStandardMaterial({
color: '#f2b84b',
roughness: 0.5,
});
[-1, 1].forEach((side) => {
const bun = new THREE.Mesh(bunGeo, hairMat);
bun.position.set(side * r * 0.76, r * 0.82, -r * 0.15);
bun.castShadow = true;
group.add(bun);
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.position.set(side * r * 0.66, r * 0.68, -r * 0.12);
ring.rotation.set(Math.PI * 0.45, side * 0.45, 0);
group.add(ring);
});
} else if (hairStyle === 'parted') {
// 帥氣中分：中央分線，左右八字弧形逗號瀏海
addBangStrand(-0.18, r * 0.54, r * 0.18, -0.22);
addBangStrand(-0.36, r * 0.48, r * 0.15, -0.12);
addBangStrand(0.18, r * 0.54, r * 0.18, 0.22);
addBangStrand(0.36, r * 0.48, r * 0.15, 0.12);
}
return group;
}
