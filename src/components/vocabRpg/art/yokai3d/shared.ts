/**
 * 3D 妖怪共用雕塑工具：車削曲面（LatheGeometry）、立體擠出（ExtrudeGeometry）、
 * 圓環眼眶與統一投影設定。所有零件都開啟 castShadow，讓立體妖怪在地面投出真實陰影。
 */
import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export type YokaiMood = 'idle' | 'hit' | 'stunned';

export interface Yokai3DModel {
  group: THREE.Group;
  /** 妖怪眼睛高度，供鏡頭與命中特效對焦。 */
  focusHeight: number;
  /** 對齊地面時施加在 group 上的 Y 位移（由 `groundYokai` 量測回填）。 */
  groundOffset?: number;
  update: (elapsed: number, mood: YokaiMood) => void;
}

export interface Palette {
  body: number;
  accent: number;
  ink: number;
  gold: number;
  paper: number;
  glow: number;
}

export const YOKAI_PALETTE: Palette = {
  body: 0xd94e34,
  accent: 0xf59e0b,
  ink: 0x2b1b17,
  gold: 0xf2c14e,
  paper: 0xf6ecd5,
  glow: 0x93c5fd,
};

export function standardMat(
  color: number,
  options: Partial<THREE.MeshStandardMaterialParameters> = {},
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05, ...options });
}

/** 將 2D 輪廓繞 Y 軸車削成飽滿的 3D 旋轉體。 */
export function latheMesh(
  profile: readonly (readonly [number, number])[],
  material: THREE.Material,
  segments = 32,
): THREE.Mesh {
  const points = profile.map(([x, y]) => new THREE.Vector2(x, y));
  const geometry = new THREE.LatheGeometry(points, capSegments(segments));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  return mesh;
}

/** 立體擠出：厚度、斜角、曲線分段數皆可調，中心對齊 z=0。 */
export function extrudeMesh(
  shape: THREE.Shape,
  material: THREE.Material,
  depth = 0.12,
  bevel = 0.03,
): THREE.Mesh {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  return mesh;
}

export function sphereMesh(radius: number, material: THREE.Material, scale?: [number, number, number]): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, capSegments(24), capSegments(18)), material);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = true;
  return mesh;
}

export function ringMesh(radius: number, tube: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, capSegments(14), capSegments(32)), material);
  mesh.castShadow = true;
  return mesh;
}

/** 立體圓環眼眶＋立體眼珠＋高光，回傳可直接左右轉動的眼睛群組。 */
export function createEye(ringColor: number, pupilColor: number, radius = 0.17): THREE.Group {
  const eye = new THREE.Group();
  const ring = ringMesh(radius, radius * 0.22, standardMat(ringColor, { roughness: 0.4, metalness: 0.55 }));
  const white = sphereMesh(radius * 0.78, standardMat(0xffffff, { roughness: 0.3 }), [1, 1, 0.55]);
  const pupil = sphereMesh(radius * 0.46, standardMat(pupilColor, { roughness: 0.25 }), [1, 1, 0.7]);
  pupil.position.z = radius * 0.42;
  const glint = sphereMesh(radius * 0.15, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  glint.position.set(radius * 0.2, radius * 0.24, radius * 0.7);
  eye.add(ring, white, pupil, glint);
  return eye;
}

/** 粗濃的金色八字眉／鬍鬚等立體筆畫。 */
export function curvedStroke(
  from: [number, number],
  to: [number, number],
  bend: number,
  width: number,
  material: THREE.Material,
  depth = 0.1,
): THREE.Mesh {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const nx = -(y2 - y1);
  const ny = x2 - x1;
  const length = Math.hypot(nx, ny) || 1;
  const ox = (nx / length) * width;
  const oy = (ny / length) * width;
  const shape = new THREE.Shape();
  shape.moveTo(x1 + ox, y1 + oy);
  shape.quadraticCurveTo((x1 + x2) / 2 + bend, (y1 + y2) / 2 + bend * 0.6, x2 + ox, y2 + oy);
  shape.lineTo(x2 - ox, y2 - oy);
  shape.quadraticCurveTo((x1 + x2) / 2 - bend, (y1 + y2) / 2 - bend * 0.6, x1 - ox, y1 - oy);
  shape.closePath();
  return extrudeMesh(shape, material, depth, 0.025);
}

export function markShadows(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
}

/**
 * 把妖怪模型的最低點對齊到 y = 0 的石舞台台面。
 * 各零件的原點高低不一（例如卷軸本體以腰身為中心、河童的腳尖略低於 0），
 * 不校正就會有一半陷進地板、接觸陰影也跟腳底分離。回傳實際施加的 Y 位移。
 */
export function groundYokai(root: THREE.Object3D): number {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (!Number.isFinite(box.min.y)) return 0;
  const shift = -box.min.y;
  if (Math.abs(shift) > 1e-4) {
    root.position.y += shift;
    root.updateMatrixWorld(true);
  }
  return shift;
}

/**
 * 妖怪整體呼吸、命中彈跳與暈眩搖晃。
 * 呼吸與彈跳只往上起伏（0～0.07），模型最低點永遠貼著地面，接觸陰影不會被地板切掉。
 */
export function breatheYokai(root: THREE.Object3D, elapsed: number, mood: YokaiMood, baseY: number) {
  const breathe = (Math.sin(elapsed * 1.9) + 1) * 0.035;
  const hop = mood === 'hit' ? Math.abs(Math.sin(elapsed * 30)) * 0.05 : 0;
  root.position.y = baseY + breathe + hop;
  root.rotation.z = mood === 'stunned' ? Math.sin(elapsed * 6) * 0.06 : 0;
}
