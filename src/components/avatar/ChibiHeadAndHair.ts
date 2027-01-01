import * as THREE from 'three';
import { registerSharedResources } from '../../utils/sharedResourceRegistry';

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
  eyeIndex?: number;
  mouthStyle?: ChibiMouthStyle;
  eyesSheetUrl?: string;
}

const faceTextureCache = new Map<string, THREE.CanvasTexture>();

function drawFaceOnCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  eyeIndex: number,
  mouthStyle: ChibiMouthStyle,
  blush = true
) {
  ctx.clearRect(0, 0, size, size);

  // 1. 柔和粉橘漸層腮紅（中性少年 NPC 可關閉，玩家預設保留）
  const drawBlush = (cx: number, cy: number) => {
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.085);
    grad.addColorStop(0, 'rgba(255, 128, 128, 0.5)');
    grad.addColorStop(1, 'rgba(255, 128, 128, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.085, 0, Math.PI * 2);
    ctx.fill();
  };
  if (blush) {
    drawBlush(size * 0.19, size * 0.64);
    drawBlush(size * 0.81, size * 0.64);
  }

  // 2. 動森同款「大眼距、無眼白、超大水汪汪萌眼」（4 款不同神韻）
  const drawSingleEye = (isRight: boolean) => {
    ctx.save();
    const offsetX = size * 0.22;
    const eyeY = size * 0.47;
    ctx.translate(size * 0.5 + (isRight ? offsetX : -offsetX), eyeY);
    if (isRight) ctx.scale(-1, 1);

    const idx = Math.max(0, Math.min(3, eyeIndex));

    if (idx === 0) {
      // 款式0：溫柔知性眼（治癒半月眼／豆豆眼），對應 EYE_STYLE_OPTIONS 的「溫柔知性眼」。
      ctx.fillStyle = '#261a18';
      ctx.beginPath();
      ctx.ellipse(0, 2, 34, 39, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-10, -11, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#261a18';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-24, -48);
      ctx.quadraticCurveTo(0, -54, 22, -42);
      ctx.stroke();
    } else if (idx === 1) {
      // 款式1：元氣水汪汪大圓眼，對應 EYE_STYLE_OPTIONS 的「元氣水汪汪眼」。
      const grad = ctx.createLinearGradient(0, -46, 0, 46);
      grad.addColorStop(0, '#1f1615');
      grad.addColorStop(0.65, '#3d2522');
      grad.addColorStop(1, '#6e423b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 46, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-11, -15, 14, 0, Math.PI * 2);
      ctx.arc(12, 14, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1f1615';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-30, -14);
      ctx.lineTo(-42, -22);
      ctx.stroke();

      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, -32, 32, Math.PI * 1.22, Math.PI * 1.78);
      ctx.stroke();
    } else if (idx === 2) {
      // 款式2：帥氣少年「半遮眼平頂萌眼＋劍眉」
      const grad = ctx.createLinearGradient(0, -35, 0, 40);
      grad.addColorStop(0, '#182232');
      grad.addColorStop(1, '#2563eb');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 2, 35, 0, Math.PI, false);
      ctx.lineTo(-35, -18);
      ctx.lineTo(35, -18);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-38, -18);
      ctx.lineTo(36, -18);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-10, -4, 10.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-30, -42);
      ctx.lineTo(30, -32);
      ctx.stroke();
    } else {
      // 款式3：酷酷狐狸／貓咪「上挑亮眼」
      const grad = ctx.createLinearGradient(0, -34, 0, 38);
      grad.addColorStop(0, '#451a03');
      grad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 2, 34, 37, -0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-40, -18);
      ctx.quadraticCurveTo(0, -34, 32, -14);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-9, -8, 11.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-32, -44);
      ctx.lineTo(26, -32);
      ctx.stroke();
    }

    ctx.restore();
  };

  drawSingleEye(false);
  drawSingleEye(true);

  // 3. 簡潔可愛線條嘴型
  const mx = size * 0.5;
  const my = size * 0.67;
  ctx.strokeStyle = '#4a2e2b';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mouthStyle === 'smile') {
    ctx.beginPath();
    ctx.arc(mx, my - 10, 24, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  } else if (mouthStyle === 'cat') {
    ctx.beginPath();
    ctx.arc(mx - 14, my - 6, 14, Math.PI * 0.1, Math.PI * 0.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx + 14, my - 6, 14, Math.PI * 0.12, Math.PI * 0.9);
    ctx.stroke();
  } else if (mouthStyle === 'open') {
    ctx.fillStyle = '#eb8c8c';
    ctx.beginPath();
    ctx.arc(mx, my - 4, 18, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mouthStyle === 'cool') {
    ctx.beginPath();
    ctx.moveTo(mx - 18, my + 2);
    ctx.quadraticCurveTo(mx, my - 1, mx + 20, my - 4);
    ctx.stroke();
  }
}

export function getChibiFaceTexture(
  eyeIndex = 0,
  mouthStyle: ChibiMouthStyle = 'smile',
  _eyesSheetUrl?: string,
  blush = true
): THREE.CanvasTexture {
  const key = `v7_ac_eyes_${eyeIndex}_${mouthStyle}_${blush ? 'blush' : 'plain'}`;
  const cached = faceTextureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  drawFaceOnCanvas(ctx, size, eyeIndex, mouthStyle, blush);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  faceTextureCache.set(key, texture);
  registerSharedResources([texture]);
  return texture;
}


/**
 * 頭型變形：y 軸壓扁 0.94、下半臉頰外擴最多 5.5%、鼻樑隆起最多 8.5%。
 *
 * 頭殼與五官貼圖層必須共用同一份變形。五官層若改用「正球體＋只把 z 拉長」的近似，
 * 下半臉與臉頰外側會陷進頭殼裡被皮膚吃掉，兩層近乎共面處還會 z-fighting，
 * 側臉因此出現缺眼、缺嘴與深色塊狀瑕疵。
 *
 * @returns 鼻樑隆起量（0～1），供頭殼頂點顏色疊上鼻頭紅暈。
 */
export function deformChibiHeadPoint(
  x: number,
  y: number,
  z: number,
  headRadius: number,
  out: THREE.Vector3,
): number {
  const flatY = y * 0.94;
  let nextX = x;
  let nextZ = z;
  if (flatY < 0) {
    const cheekFactor = 1 + Math.sin((-flatY / headRadius) * Math.PI) * 0.055;
    nextX *= cheekFactor;
    nextZ *= cheekFactor;
  }

  const dx = nextX;
  const dy = flatY + headRadius * 0.08;
  const dz = nextZ - headRadius;
  const noseBump = Math.exp(-(dx * dx + dy * dy + dz * dz) / (headRadius * headRadius * 0.025));

  if (nextZ > 0 && noseBump > 0.001) {
    out.set(nextX, flatY + noseBump * headRadius * 0.012, nextZ + noseBump * headRadius * 0.085);
  } else {
    out.set(nextX, flatY, nextZ);
  }
  return noseBump;
}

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
  const point = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    const noseBump = deformChibiHeadPoint(pos.getX(i), pos.getY(i), pos.getZ(i), headRadius, point);
    pos.setXYZ(i, point.x, point.y, point.z);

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

/** 五官貼圖層的幾何：頭殼變形＋固定法線間距，純幾何、可單獨測試。 */
export function createChibiFaceGeometry(headRadius = 0.36): THREE.BufferGeometry {
  const faceGeo = new THREE.SphereGeometry(
    headRadius,
    48,
    48,
    Math.PI * 0.24,
    Math.PI * 0.52,
    Math.PI * 0.24,
    Math.PI * 0.54
  );
  const pos = faceGeo.attributes.position;
  const point = new THREE.Vector3();
  const normal = new THREE.Vector3();
  // 五官層沿法線推開固定 1.2% 半徑：頭殼的分面一定落在解析曲面之內，
  // 這個間距足以讓整片五官（含下巴與兩頰）穩定浮在皮膚外，不會被吃掉或閃爍。
  const lift = headRadius * 0.012;
  for (let i = 0; i < pos.count; i++) {
    deformChibiHeadPoint(pos.getX(i), pos.getY(i), pos.getZ(i), headRadius, point);
    normal.copy(point).normalize();
    pos.setXYZ(
      i,
      point.x + normal.x * lift,
      point.y + normal.y * lift,
      point.z + normal.z * lift
    );
  }
  faceGeo.computeVertexNormals();
  return faceGeo;
}

export function createChibiFaceOverlay(
  headRadius = 0.36,
  options: Pick<ChibiHeadOptions, 'eyeIndex' | 'mouthStyle' | 'eyesSheetUrl'> = {}
): THREE.Mesh {
  const faceGeo = createChibiFaceGeometry(headRadius);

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
  faceMesh.renderOrder = 3;
  faceMesh.name = 'ChibiFaceOverlay';
  return faceMesh;
}

export function createChibiHairGroup(
  hairStyle: ChibiHairStyle = 'short',
  hairColor = '#252124',
  headRadius = 0.36
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ChibiHairGroup';

  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColor,
    roughness: 0.76,
    metalness: 0.0,
  });

  const r = headRadius * 1.038;

  const bangGeo = new THREE.SphereGeometry(r, 96, 64, 0, Math.PI * 2, 0, Math.PI * 0.54);
  const bPos = bangGeo.attributes.position;

  for (let i = 0; i < bPos.count; i++) {
let x = bPos.getX(i);
let y = bPos.getY(i) * 0.96;
let z = bPos.getZ(i) * 1.02;
const az = Math.atan2(x, z);
const absAz = Math.abs(az);
if (z > 0 && absAz < 0.78 && y < r * 0.65) {
let edgeY = r * 0.26;
if (hairStyle === 'short' || hairStyle === 'fox_ears' || hairStyle === 'twintails') {
edgeY = r * 0.25 + Math.sin(az * 14) * (r * 0.045);
} else if (hairStyle === 'bob' || hairStyle === 'hime') {
edgeY = r * 0.21 + Math.cos(az * 2) * (r * 0.015);
} else if (hairStyle === 'parted' || hairStyle === 'braids' || hairStyle === 'ronin') {
const centerGap = Math.exp(-(az * az) / 0.045) * (r * 0.28);
edgeY = r * 0.16 + centerGap;
} else if (hairStyle === 'spiky') {
edgeY = r * 0.3 + Math.abs(Math.sin(az * 11)) * (r * 0.07);
} else if (hairStyle === 'samurai') {
edgeY = r * 0.42 - Math.cos(az * 2.2) * (r * 0.05);
} else if (hairStyle === 'ponytail' || hairStyle === 'buns') {
edgeY = r * 0.24 + Math.sin(az * 6 + 0.5) * (r * 0.04);
}
if (y < edgeY) {
y = edgeY;
}
}
if (absAz >= 0.78 && absAz <= 1.95) {
let sideEdgeY = r * 0.16;
if (hairStyle === 'bob' && absAz < 1.38) {
sideEdgeY = -r * 0.36;
} else if (hairStyle === 'hime' && absAz < 1.48) {
sideEdgeY = absAz < 1.12 ? -r * 0.28 : -r * 0.48;
}
if (y < sideEdgeY) {
y = sideEdgeY;
}
}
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
