/**
 * 首頁世界群島街區（`components/world/districts/`）的純幾何資料層。
 *
 * 這裡只用一般 TypeScript 描述「哪個幾何、什麼材質、擺在哪裡」，
 * 不引入 three／react，讓 `DistrictInstancedBatch` 依同幾何＋同材質分組，
 * 把上千顆小石頭、水面、欄杆壓成少量 `InstancedMesh`。
 *
 * 座標一律沿用原本 JSX 的區域座標（position／rotation／scale 的組合順序與
 * three.js `Object3D` 完全相同），因此合併後外觀與原本 100% 一致。
 */

export type PartVec3 = readonly [number, number, number];
/** 16 個元素、column-major，與 three.js `Matrix4.elements` 相同排序。 */
export type Mat4 = readonly number[];

export type PartMaterial = {
  color: string;
  roughness?: number;
  metalness?: number;
  flatShading?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  doubleSide?: boolean;
  depthWrite?: boolean;
  toneMapped?: boolean;
};

export type PartPose = {
  position?: PartVec3;
  rotation?: PartVec3;
  scale?: number | PartVec3;
  /** 逐實例顏色（等同原本 `setColorAt`）；同組需全部有值才會啟用。 */
  color?: string;
  /** 直接指定區域矩陣；有值時忽略 position／rotation／scale。 */
  matrix?: Mat4;
};

export type PartGroup = {
  geometry: string;
  material: PartMaterial;
  poses: PartPose[];
  castShadow?: boolean;
  receiveShadow?: boolean;
};

/** 幾何鍵：`類型|參數…`。參數與原本 `<xGeometry args={[...]} />` 完全對應。 */
const geometryKey = (type: string, args: readonly number[]) => `${type}|${args.join('|')}`;

export const geo = {
  box: (width: number, height: number, depth: number) => geometryKey('box', [width, height, depth]),
  cylinder: (radiusTop: number, radiusBottom: number, height: number, segments: number) =>
    geometryKey('cylinder', [radiusTop, radiusBottom, height, segments]),
  cone: (radius: number, height: number, segments: number) => geometryKey('cone', [radius, height, segments]),
  coneOpen: (radius: number, height: number, segments: number) => geometryKey('coneOpen', [radius, height, segments]),
  sphere: (radius: number, widthSegments: number, heightSegments: number) =>
    geometryKey('sphere', [radius, widthSegments, heightSegments]),
  dodecahedron: (radius: number, detail = 0) => geometryKey('dodecahedron', [radius, detail]),
  icosahedron: (radius: number, detail = 0) => geometryKey('icosahedron', [radius, detail]),
  circle: (radius: number, segments: number) => geometryKey('circle', [radius, segments]),
  plane: (width: number, height: number) => geometryKey('plane', [width, height]),
  torus: (radius: number, tube: number, radialSegments: number, tubularSegments: number) =>
    geometryKey('torus', [radius, tube, radialSegments, tubularSegments]),
  /** 圓弧（半圓彩虹等）：`arc` 是掃掠弧度，`Math.PI` 為上半圓拱。 */
  torusArc: (radius: number, tube: number, radialSegments: number, tubularSegments: number, arc: number) =>
    geometryKey('torusArc', [radius, tube, radialSegments, tubularSegments, arc]),
};

export const mat = (color: string, options: Omit<PartMaterial, 'color'> = {}): PartMaterial => ({ color, ...options });

export function part(
  geometry: string,
  material: PartMaterial,
  poses: PartPose | PartPose[],
  shadows: { castShadow?: boolean; receiveShadow?: boolean } = {},
): PartGroup {
  return { geometry, material, poses: Array.isArray(poses) ? poses : [poses], ...shadows };
}

/** 單一實例的便利片段（原本 `<mesh>` 一個）。 */
export function singlePart(
  geometry: string,
  material: PartMaterial,
  position: PartVec3,
  extra: Omit<PartPose, 'position'> = {},
  shadows: { castShadow?: boolean; receiveShadow?: boolean } = {},
): PartGroup {
  return { geometry, material, poses: [{ ...extra, position }], ...shadows };
}

/* ---------------------------------------------------------------- 矩陣數學 */

const IDENTITY: number[] = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/** 與 three.js `Matrix4.multiplyMatrices(a, b)` 相同的 column-major 乘法。 */
export function multiplyMat4(a: Mat4, b: Mat4): number[] {
  const out = new Array<number>(16);
  for (let column = 0; column < 4; column += 1) {
    const offset = column * 4;
    for (let row = 0; row < 4; row += 1) {
      out[offset + row] = a[row] * b[offset] + a[4 + row] * b[offset + 1] + a[8 + row] * b[offset + 2] + a[12 + row] * b[offset + 3];
    }
  }
  return out;
}

/** 與 three.js `Matrix4.makeRotationFromEuler`（order XYZ）完全相同的公式。 */
function rotationMatrix(rotation: PartVec3): number[] {
  const [x, y, z] = rotation;
  if (x === 0 && y === 0 && z === 0) return IDENTITY.slice();
  const a = Math.cos(x);
  const b = Math.sin(x);
  const c = Math.cos(y);
  const d = Math.sin(y);
  const e = Math.cos(z);
  const f = Math.sin(z);
  const ae = a * e;
  const af = a * f;
  const be = b * e;
  const bf = b * f;
  return [
    c * e, af + be * d, bf - ae * d, 0,
    -c * f, ae - bf * d, be + af * d, 0,
    d, -b * c, a * c, 0,
    0, 0, 0, 1,
  ];
}

/** 依 position／rotation／scale 組出區域矩陣（等同 `Object3D.updateMatrix()`）。 */
export function poseMatrix(pose: PartPose = {}): number[] {
  if (pose.matrix && pose.matrix.length === 16) return pose.matrix.slice();
  const [px, py, pz] = pose.position ?? [0, 0, 0];
  const scale: PartVec3 = typeof pose.scale === 'number'
    ? [pose.scale, pose.scale, pose.scale]
    : (pose.scale ?? [1, 1, 1]);
  const rotation = rotationMatrix(pose.rotation ?? [0, 0, 0]);
  return [
    rotation[0] * scale[0], rotation[1] * scale[0], rotation[2] * scale[0], 0,
    rotation[4] * scale[1], rotation[5] * scale[1], rotation[6] * scale[1], 0,
    rotation[8] * scale[2], rotation[9] * scale[2], rotation[10] * scale[2], 0,
    px, py, pz, 1,
  ];
}

/* ------------------------------------------------------------ 分組與座標系 */

const groupKey = (group: PartGroup) => [
  group.geometry,
  JSON.stringify(group.material),
  group.castShadow ? 'c' : '',
  group.receiveShadow ? 'r' : '',
  group.poses.some((pose) => pose.color) ? 'v' : '',
].join('~');

/** 可任意巢狀的片段輸入（方便用 map／flatMap 直接展開）。 */
export type PartsInput = PartGroup | PartsInput[] | null | undefined | false;

/** 攤平任意巢狀的片段清單並依「同幾何＋同材質」合併成單一實例組。 */
export function mergeParts(...inputs: PartsInput[]): PartGroup[] {
  const merged = new Map<string, PartGroup>();
  const push = (group: PartGroup) => {
    const key = groupKey(group);
    const existing = merged.get(key);
    if (existing) existing.poses.push(...group.poses);
    else merged.set(key, { ...group, poses: [...group.poses] });
  };
  const walk = (input: PartsInput) => {
    if (!input) return;
    if (Array.isArray(input)) {
      for (const entry of input) walk(entry);
      return;
    }
    push(input);
  };
  for (const input of inputs) walk(input);
  return [...merged.values()];
}

/** 把整組片段搬到另一個座標系（等同多包一層 `<group position rotation scale>`）。 */
export function transformParts(groups: readonly PartGroup[], transform: PartPose = {}): PartGroup[] {
  const parent = poseMatrix(transform);
  const isIdentity = parent.every((value, index) => value === IDENTITY[index]);
  if (isIdentity) return groups.map((group) => ({ ...group, poses: [...group.poses] }));
  return groups.map((group) => ({
    ...group,
    poses: group.poses.map((pose) => {
      const match = pose.matrix
        ? multiplyMat4(parent, pose.matrix)
        : multiplyMat4(parent, poseMatrix(pose));
      return pose.color ? { matrix: match, color: pose.color } : { matrix: match };
    }),
  }));
}

/** 把子片段掛到父片段底下（等同多包一層 `<group>`），回傳可直接使用的矩陣片段。 */
export function nestedPose(parent: PartPose, child: PartPose = {}): PartPose {
  const composed = multiplyMat4(poseMatrix(parent), poseMatrix(child));
  return child.color ? { matrix: composed, color: child.color } : { matrix: composed };
}
