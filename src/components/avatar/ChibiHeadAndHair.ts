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
  eyeIndex?: number; // 0 ~ 3: 0=元氣水汪汪大眼, 1=溫柔下垂眼, 2=帥氣少年眼, 3=酷酷狐狸眼
  mouthStyle?: ChibiMouthStyle;
  eyesSheetUrl?: string;
}

const faceTextureCache = new Map<string, THREE.CanvasTexture>();

function drawFaceOnCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  eyeIndex: number,
  mouthStyle: ChibiMouthStyle
) {
  ctx.clearRect(0, 0, size, size);

  // 1. 柔和粉橘漸層腮紅
  const drawBlush = (cx: number, cy: number) => {
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.085);
    grad.addColorStop(0, 'rgba(255, 130, 130, 0.48)');
    grad.addColorStop(1, 'rgba(255, 130, 130, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.085, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(size * 0.27, size * 0.56);
  drawBlush(size * 0.73, size * 0.56);

  // 2. 左右 100% 鏡像對稱日系動漫眼睛（4 款不同神韻）
  const drawSingleEye = (isRight: boolean) => {
    ctx.save();
    const offsetX = size * 0.16;
    const eyeY = size * 0.44;
    ctx.translate(size * 0.5 + (isRight ? offsetX : -offsetX), eyeY);
    if (isRight) ctx.scale(-1, 1);

    const idx = Math.max(0, Math.min(3, eyeIndex));

    if (idx === 0) {
      // 款式0：元氣水汪汪大眼
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      const irisGrad = ctx.createLinearGradient(0, -24, 0, 26);
      irisGrad.addColorStop(0, '#1e1b4b');
      irisGrad.addColorStop(0.6, '#3b82f6');
      irisGrad.addColorStop(1, '#93c5fd');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(2, 2, 20, 25, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(2, 2, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-6, -8, 7.5, 0, Math.PI * 2);
      ctx.arc(8, 9, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // 濃密上睫毛
      ctx.strokeStyle = '#1e1615';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 2, 27, Math.PI * 1.12, Math.PI * 1.92);
      ctx.stroke();

      // 溫柔眉毛
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -14, 24, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    } else if (idx === 1) {
      // 款式1：溫柔半月笑眼 / 柔和知性眼
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 2, 25, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      const irisGrad = ctx.createLinearGradient(0, -18, 0, 22);
      irisGrad.addColorStop(0, '#451a03');
      irisGrad.addColorStop(1, '#d97706');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(1, 3, 18, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-6, -5, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#291d1b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 5, 26, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // 微垂八字溫柔眉
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-18, -32);
      ctx.quadraticCurveTo(0, -36, 16, -28);
      ctx.stroke();
    } else if (idx === 2) {
      // 款式2：帥氣少年眼（劍眉星目）
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-26, 2);
      ctx.quadraticCurveTo(0, -22, 25, -4);
      ctx.quadraticCurveTo(22, 20, -22, 16);
      ctx.closePath();
      ctx.fill();

      const irisGrad = ctx.createLinearGradient(0, -14, 0, 18);
      irisGrad.addColorStop(0, '#0f172a');
      irisGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(1, 2, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-5, -4, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-27, 2);
      ctx.quadraticCurveTo(0, -23, 26, -4);
      ctx.stroke();

      // 帥氣斜劍眉
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-22, -30);
      ctx.lineTo(20, -22);
      ctx.stroke();
    } else {
      // 款式3：酷酷狐狸眼 / 貓眼（眼尾上挑）
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-28, -4);
      ctx.quadraticCurveTo(0, -18, 24, 4);
      ctx.quadraticCurveTo(0, 20, -24, 10);
      ctx.closePath();
      ctx.fill();

      const irisGrad = ctx.createLinearGradient(0, -12, 0, 16);
      irisGrad.addColorStop(0, '#7f1d1d');
      irisGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-4, -4, 4.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-30, -6);
      ctx.quadraticCurveTo(0, -19, 25, 4);
      ctx.stroke();

      // 細挑酷眉
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-24, -28);
      ctx.lineTo(18, -20);
      ctx.stroke();
    }

    ctx.restore();
  };

  drawSingleEye(false);
  drawSingleEye(true);

  // 3. 4 款簡潔日系線條嘴型（位於鼻丘下方正中央）
  const mx = size * 0.5;
  const my = size * 0.68;
  ctx.strokeStyle = '#4a2e2b';
  ctx.lineWidth = 5;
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
  mouthStyle: ChibiMouthStyle = 'smile'
): THREE.CanvasTexture {
  const key = `v2_${eyeIndex}_${mouthStyle}`;
  const cached = faceTextureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  drawFaceOnCanvas(ctx, size, eyeIndex, mouthStyle);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  faceTextureCache.set(key, texture);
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
 * 建立貼合正臉曲面的五官層（外推 1.015 倍半徑，確保絕不被頭骨或鼻子遮住）
 */
export function createChibiFaceOverlay(
  headRadius = 0.36,
  options: Pick<ChibiHeadOptions, 'eyeIndex' | 'mouthStyle'> = {}
): THREE.Mesh {
  const faceGeo = new THREE.SphereGeometry(
    headRadius * 1.015,
    48,
    48,
    Math.PI * 0.22,
    Math.PI * 0.56,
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
options.mouthStyle ?? 'smile'
);
const faceMat = new THREE.MeshBasicMaterial({
map: texture,
transparent: true,
depthWrite: false,
polygonOffset: true,
polygonOffsetFactor: -2,
});
const faceMesh = new THREE.Mesh(faceGeo, faceMat);
faceMesh.renderOrder = 2;
faceMesh.name = 'ChibiFaceOverlay';
return faceMesh;
}
/**
• 建立飽滿不禿額頭、完整包覆後腦勺且露出雙耳的 12 款黏土風 3D 髮型
*/
export function createChibiHairGroup(
hairStyle: ChibiHairStyle = 'short',
hairColor = '#252124',
headRadius = 0.36
): THREE.Group {
const group = new THREE.Group();group.name = 'ChibiHairGroup';
const hairMat = new THREE.MeshStandardMaterial({
color: hairColor,
roughness: 0.82,
metalness: 0.0,
side: THREE.DoubleSide,
});
const r = headRadius * 1.045;
// 1. 飽滿頭頂與前額髮際線覆蓋層（覆蓋至額頭上方 theta = 0.42PI，徹底消除清朝禿額頭）
const crownGeo = new THREE.SphereGeometry(
r,
48,
32,
0,
Math.PI * 2,
0,
Math.PI * 0.43
);
crownGeo.scale(1.0, 0.96, 1.02);
const crown = new THREE.Mesh(crownGeo, hairMat);
crown.castShadow = true;
group.add(crown);
// 2. 圓潤後腦勺髮罩（順著耳後包覆至後頸，消除耳後階梯缺口）
const isLongerCap = hairStyle === 'bob' || hairStyle === 'hime';
const capThetaLen = isLongerCap ? Math.PI * 0.72 : Math.PI * 0.64;
const backCapGeo = new THREE.SphereGeometry(
r * 1.002,
48,
48,
Math.PI * 0.72,
Math.PI * 1.56,
Math.PI * 0.25,
capThetaLen - Math.PI * 0.25
);
backCapGeo.scale(1.0, 0.96, 1.02);
const backCap = new THREE.Mesh(backCapGeo, hairMat);
backCap.castShadow = true;
group.add(backCap);
// 輔助函式：從前額髮際線自然垂落的立體劉海髮束
const addBangStrand = (
angleY: number,
length: number,
width: number,
tiltZ = 0
) => {
const strandGeo = new THREE.ConeGeometry(width, length, 16);
strandGeo.scale(1.0, 1.0, 0.42);
const sPos = strandGeo.attributes.position;
for (let i = 0; i < sPos.count; i++) {
const sy = sPos.getY(i);
const normY = (sy + length * 0.5) / length;
const curveZ = Math.sin(normY * Math.PI) * (r * 0.08);
sPos.setZ(i, sPos.getZ(i) + curveZ);
}
strandGeo.computeVertexNormals();
const mesh = new THREE.Mesh(strandGeo, hairMat);
mesh.rotation.x = Math.PI + 0.32;
mesh.rotation.z = tiltZ;
const pivot = new THREE.Group();
mesh.position.set(0, r * 0.42, r * 0.92);
pivot.add(mesh);
pivot.rotation.y = angleY;
group.add(pivot);
};
// ================= 基礎男生 4 款 =================
if (hairStyle === 'short') {
addBangStrand(-0.38, r * 0.38, r * 0.16, 0.12);
addBangStrand(-0.18, r * 0.44, r * 0.18, 0.05);
addBangStrand(0.02, r * 0.4, r * 0.17, -0.02);
addBangStrand(0.22, r * 0.43, r * 0.18, -0.08);
addBangStrand(0.4, r * 0.36, r * 0.15, -0.14);
} else if (hairStyle === 'parted') {
addBangStrand(-0.18, r * 0.5, r * 0.2, -0.24);
addBangStrand(-0.38, r * 0.44, r * 0.17, -0.12);
addBangStrand(0.18, r * 0.5, r * 0.2, 0.24);
addBangStrand(0.38, r * 0.44, r * 0.17, 0.12);
} else if (hairStyle === 'spiky') {
addBangStrand(-0.3, r * 0.32, r * 0.15, 0.15);
addBangStrand(-0.08, r * 0.36, r * 0.16, 0.06);
addBangStrand(0.14, r * 0.34, r * 0.16, -0.08);
addBangStrand(0.32, r * 0.3, r * 0.14, -0.16);
const spikeConfigs = [
{ x: 0, y: r * 1.05, z: 0.05, rx: 0.2, rz: 0, len: r * 0.48 },
{ x: -r * 0.32, y: r * 0.98, z: -0.05, rx: 0.1, rz: 0.38, len: r * 0.44 },
{ x: r * 0.32, y: r * 0.98, z: -0.05, rx: 0.1, rz: -0.38, len: r * 0.44 },
{ x: 0, y: r * 0.92, z: -r * 0.38, rx: -0.35, rz: 0, len: r * 0.46 },
{ x: -r * 0.28, y: r * 0.85, z: -r * 0.32, rx: -0.28, rz: 0.32, len: r * 0.4 },
{ x: r * 0.28, y: r * 0.85, z: -r * 0.32, rx: -0.28, rz: -0.32, len: r * 0.4 },
];
spikeConfigs.forEach((sc) => {
const sGeo = new THREE.ConeGeometry(r * 0.16, sc.len, 14);
const spike = new THREE.Mesh(sGeo, hairMat);
spike.position.set(sc.x, sc.y, sc.z);
spike.rotation.set(sc.rx, 0, sc.rz);
group.add(spike);
});
} else if (hairStyle === 'samurai') {
addBangStrand(-0.36, r * 0.3, r * 0.14, 0.18);
addBangStrand(0.36, r * 0.3, r * 0.14, -0.18);
const bandGeo = new THREE.TorusGeometry(r * 0.15, r * 0.038, 12, 24);
const bandMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.6 });
const band = new THREE.Mesh(bandGeo, bandMat);
band.position.set(0, r * 0.82, -r * 0.55);
band.rotation.x = Math.PI * 0.25;
group.add(band);
const knotGeo = new THREE.CapsuleGeometry(r * 0.13, r * 0.24, 12, 16);
const knot = new THREE.Mesh(knotGeo, hairMat);
knot.position.set(0, r * 0.96, -r * 0.66);
knot.rotation.x = -0.55;
group.add(knot);
}
// ================= 基礎女生 4 款 =================
else if (hairStyle === 'bob') {
const angles = [-0.4, -0.26, -0.13, 0, 0.13, 0.26, 0.4];
angles.forEach((ang) => addBangStrand(ang, r * 0.42, r * 0.16, 0));
[-1, 1].forEach((side) => {
const sideLockGeo = new THREE.CylinderGeometry(r * 0.12, r * 0.13, r * 0.82, 16);
sideLockGeo.scale(0.45, 1.0, 0.85);
const sideLock = new THREE.Mesh(sideLockGeo, hairMat);
sideLock.position.set(side * r * 0.92, -r * 0.16, r * 0.28);
sideLock.rotation.z = side * -0.06;
group.add(sideLock);
});
} else if (hairStyle === 'ponytail') {
addBangStrand(-0.3, r * 0.38, r * 0.16, 0.1);
addBangStrand(-0.08, r * 0.42, r * 0.17, 0.08);
addBangStrand(0.14, r * 0.4, r * 0.17, -0.06);
addBangStrand(0.34, r * 0.35, r * 0.15, -0.12);
const tieGeo = new THREE.TorusGeometry(r * 0.14, r * 0.04, 12, 24);
const tieMat = new THREE.MeshStandardMaterial({ color: '#e85d75', roughness: 0.6 });
const tie = new THREE.Mesh(tieGeo, tieMat);
tie.position.set(0, r * 0.42, -r * 0.92);
tie.rotation.x = Math.PI * 0.35;
group.add(tie);
const tailGeo = new THREE.ConeGeometry(r * 0.26, r * 0.95, 24);
const tail = new THREE.Mesh(tailGeo, hairMat);
tail.position.set(0, r * 0.08, -r * 1.15);
tail.rotation.x = Math.PI + 0.38;
group.add(tail);
} else if (hairStyle === 'buns') {
addBangStrand(-0.28, r * 0.38, r * 0.15, 0.08);
addBangStrand(0, r * 0.42, r * 0.17, 0);
addBangStrand(0.28, r * 0.38, r * 0.15, -0.08);
const bunGeo = new THREE.SphereGeometry(r * 0.34, 24, 24);
const ringGeo = new THREE.TorusGeometry(r * 0.24, r * 0.035, 12, 24);
const ringMat = new THREE.MeshStandardMaterial({ color: '#f2b84b', roughness: 0.5 });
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
} else if (hairStyle === 'twintails') {
addBangStrand(-0.32, r * 0.4, r * 0.16, 0.12);
addBangStrand(-0.1, r * 0.42, r * 0.16, 0.04);
addBangStrand(0.1, r * 0.42, r * 0.16, -0.04);
addBangStrand(0.32, r * 0.4, r * 0.16, -0.12);
const tieGeo = new THREE.TorusGeometry(r * 0.12, r * 0.035, 12, 24);
const tieMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.55 });
const twinGeo = new THREE.ConeGeometry(r * 0.21, r * 0.88, 20);
[-1, 1].forEach((side) => {
const tie = new THREE.Mesh(tieGeo, tieMat);
tie.position.set(side * r * 0.86, r * 0.22, -r * 0.42);
tie.rotation.set(0.2, side * 0.6, side * 0.4);
group.add(tie);
const twin = new THREE.Mesh(twinGeo, hairMat);
twin.position.set(side * r * 1.05, -r * 0.16, -r * 0.52);
twin.rotation.set(Math.PI - 0.15, 0, side * -0.26);
twin.castShadow = true;
group.add(twin);
});
}
// ================= 任務限定 4 款 =================
else if (hairStyle === 'ronin') {
addBangStrand(-0.4, r * 0.52, r * 0.17, -0.18);
addBangStrand(-0.14, r * 0.38, r * 0.16, 0.12);
addBangStrand(0.16, r * 0.4, r * 0.16, -0.1);
addBangStrand(0.4, r * 0.52, r * 0.17, 0.18);
const wrapGeo = new THREE.TorusGeometry(r * 0.16, r * 0.045, 12, 24);
const wrapMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 });
const wrap = new THREE.Mesh(wrapGeo, wrapMat);
wrap.position.set(0, r * 0.62, -r * 0.82);
wrap.rotation.x = Math.PI * 0.32;
group.add(wrap);
const mainTailGeo = new THREE.ConeGeometry(r * 0.32, r * 1.15, 24);
const mainTail = new THREE.Mesh(mainTailGeo, hairMat);
mainTail.position.set(0, r * 0.24, -r * 1.12);
mainTail.rotation.x = Math.PI + 0.42;
group.add(mainTail);
} else if (hairStyle === 'fox_ears') {
addBangStrand(-0.32, r * 0.4, r * 0.16, 0.1);
addBangStrand(-0.1, r * 0.44, r * 0.17, 0.04);
addBangStrand(0.1, r * 0.42, r * 0.17, -0.04);
addBangStrand(0.32, r * 0.38, r * 0.16, -0.1);
const outerEarGeo = new THREE.ConeGeometry(r * 0.24, r * 0.62, 20);
outerEarGeo.scale(1.0, 1.0, 0.55);
const innerEarGeo = new THREE.ConeGeometry(r * 0.14, r * 0.42, 16);
innerEarGeo.scale(1.0, 1.0, 0.45);
const innerEarMat = new THREE.MeshStandardMaterial({ color: '#fbcfe8', roughness: 0.7 });
[-1, 1].forEach((side) => {
const earPivot = new THREE.Group();
const outer = new THREE.Mesh(outerEarGeo, hairMat);
outer.castShadow = true;
earPivot.add(outer);
const inner = new THREE.Mesh(innerEarGeo, innerEarMat);
inner.position.set(0, -r * 0.04, r * 0.06);
earPivot.add(inner);
earPivot.position.set(side * r * 0.56, r * 0.98, 0.04);
earPivot.rotation.set(0.12, side * -0.15, side * -0.38);
group.add(earPivot);
});
} else if (hairStyle === 'hime') {
const angles = [-0.4, -0.26, -0.13, 0, 0.13, 0.26, 0.4];
angles.forEach((ang) => addBangStrand(ang, r * 0.42, r * 0.16, 0));
[-1, 1].forEach((side) => {
const upperGeo = new THREE.BoxGeometry(r * 0.14, r * 0.56, r * 0.22);
const upper = new THREE.Mesh(upperGeo, hairMat);
upper.position.set(side * r * 0.94, -r * 0.06, r * 0.34);
group.add(upper);
const lowerGeo = new THREE.BoxGeometry(r * 0.12, r * 0.85, r * 0.24);
const lower = new THREE.Mesh(lowerGeo, hairMat);
lower.position.set(side * r * 0.98, -r * 0.22, r * 0.14);
group.add(lower);
});
const pinMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.35, metalness: 0.4 });
const pinStick = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.02, r * 0.02, r * 0.55, 10), pinMat);
pinStick.position.set(-r * 0.82, r * 0.56, r * 0.32);
pinStick.rotation.set(0.2, 0, 0.65);
group.add(pinStick);
const pinFlower = new THREE.Mesh(new THREE.SphereGeometry(r * 0.11, 16, 16), pinMat);
pinFlower.position.set(-r * 0.88, r * 0.64, r * 0.36);
group.add(pinFlower);
} else if (hairStyle === 'braids') {
addBangStrand(-0.26, r * 0.42, r * 0.17, -0.16);
addBangStrand(-0.4, r * 0.4, r * 0.16, -0.08);
addBangStrand(0.26, r * 0.42, r * 0.17, 0.16);
addBangStrand(0.4, r * 0.4, r * 0.16, 0.08);
const beadGeo = new THREE.SphereGeometry(r * 0.13, 16, 16);
beadGeo.scale(1.05, 0.85, 0.95);
const ribbonMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.6 });
[-1, 1].forEach((side) => {
for (let b = 0; b < 4; b++) {
const bead = new THREE.Mesh(beadGeo, hairMat);
const offsetZig = (b % 2 === 0 ? 1 : -1) * r * 0.025;
bead.position.set(
side * (r * 0.94 + offsetZig),
r * 0.05 - b * r * 0.19,
-r * 0.15 + b * r * 0.08
);
group.add(bead);
}
const bow = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 12, 12), ribbonMat);
bow.position.set(side * r * 0.94, -r * 0.68, r * 0.16);
group.add(bow);
});
}
return group;
}
