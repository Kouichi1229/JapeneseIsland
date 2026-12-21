/**
 * 3D 染坊的純幾何與場景常數。
 *
 * 只依輸入產生 BufferGeometry 或座標，不建立任何 React 元件，
 * 因此可以在元件外重用、也方便單獨檢查。
 */

import * as THREE from "three";
import type { IndigoBand, IndigoFoldType } from "@/features/culture/crafts/indigoDye";
import { clamp, type CraftPoint as Point } from "../../craftMath";
import { CLOTH_VIEW, TIE_MIN_DISTANCE } from "../indigoGameData";

export const VAT_LIQUID_Y = 0.78;
export const CLOTH_REST_Y = 1.42;
export const CLOTH_DIP_Y = 0.42;
export const RACK_Z = -1.62;
export const RACK_BAR_Y = 2.28;
export const HANGING_CLOTH_W = 1.42;
export const HANGING_CLOTH_H = 1.5;
export const HANGING_CLOTH_CENTER_Y = RACK_BAR_Y - HANGING_CLOTH_H / 2 - 0.02;
export const CLOTH_LENGTH = 1.34;
export const CLOTH_BAND_SPREAD_Y = 0.58;
/** 預覽綁線與橡皮筋環的取樣密度。 */
export const BAND_LOOP_SAMPLES = 22;
export const GUIDE_SAMPLES = 18;

export const VAT_STAVES = Array.from({ length: 12 }, (_, index) => (index / 12) * Math.PI * 2);
export const DROPLET_COUNT = 26;

export const WORK_VIEW = {
  position: new THREE.Vector3(3.0, 2.45, 4.3),
  target: new THREE.Vector3(0, 1.0, 0),
};
export const REVEAL_VIEW = {
  position: new THREE.Vector3(2.5, 2.0, 2.9),
  target: new THREE.Vector3(0, 1.45, RACK_Z),
};

function makeRandom(initial: number) {
  let seed = initial >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export const DROPLET_SEEDS = (() => {
  const random = makeRandom(20261219);
  return Array.from({ length: DROPLET_COUNT }, () => ({
    x: (random() - 0.5) * 0.9,
    z: (random() - 0.5) * 0.36,
    speed: 0.7 + random() * 0.7,
    phase: random(),
  }));
})();

export function buildFoldGeometry(foldType: IndigoFoldType): THREE.BufferGeometry {
  if (foldType === "triangle") {
    const geometry = new THREE.CylinderGeometry(0.34, 0.34, CLOTH_LENGTH, 3, 22, false);
    geometry.rotateZ(Math.PI / 2);
    geometry.computeVertexNormals();
    return geometry;
  }
  const geometry = new THREE.BoxGeometry(CLOTH_LENGTH, 0.62, 0.34, 28, 6, 2);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index);
    const y = position.getY(index);
    const z = position.getZ(index);
    const pleat = Math.sin((x / CLOTH_LENGTH) * Math.PI * 9) * 0.06;
    position.setZ(index, z + pleat * (0.62 + 0.38 * Math.cos((y / 0.62) * Math.PI)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

export interface BandFrame {
  cx: number;
  cy: number;
  ux: number;
  uy: number;
  nx: number;
  ny: number;
}

/** 把 2D 綁帶（位置＋角度）換算成布塊的局部座標框架。 */
export function bandFrame(band: IndigoBand): BandFrame {
  const radians = (band.angle * Math.PI) / 180;
  return {
    cx: (band.x - 0.5) * CLOTH_LENGTH,
    cy: (0.5 - band.y) * CLOTH_BAND_SPREAD_Y,
    ux: Math.cos(radians),
    uy: Math.sin(radians),
    nx: -Math.sin(radians),
    ny: Math.cos(radians),
  };
}

/**
 * 布面被勒進去的深度（0–1）。離綁線越近、緊度越高，凹痕越深；
 * 凹痕沿 angle 的方向延伸，所以斜綁與交叉綁都會留下各自的勒痕。
 */
export function bandPinch(frame: BandFrame, x: number, y: number, tension: number): number {
  const across = (x - frame.cx) * frame.nx + (y - frame.cy) * frame.ny;
  const width = 0.052 + (1 - tension) * 0.036;
  const falloff = Math.max(0, 1 - Math.abs(across) / width);
  const smooth = falloff * falloff * (3 - 2 * falloff);
  return smooth * (0.46 + tension * 0.54);
}

/** 沿 Z 軸往布面打一條射線，取得該點的布料表面高度。 */
export function surfaceZ(probe: THREE.Mesh, raycaster: THREE.Raycaster, x: number, y: number, from: 1 | -1): number | null {
  raycaster.set(new THREE.Vector3(x, y, from * 1.6), new THREE.Vector3(0, 0, -from));
  const hit = raycaster.intersectObject(probe, false)[0];
  return hit ? hit.point.z : null;
}

/**
 * 用射線量出布塊在綁線方向的弦長，再沿上／下表面取樣，
 * 組出一圈真正貼著布面的橡皮筋（不再是懸空的呼拉圈）。
 * 環的半徑會依緊度縮小，並沉入頂點 pinch 造成的凹痕。
 */
export function buildBandLoop(probe: THREE.Mesh, band: IndigoBand): THREE.BufferGeometry | null {
  const frame = bandFrame(band);
  const raycaster = new THREE.Raycaster();
  raycaster.far = 3.4;

  const origin = new THREE.Vector3(frame.cx, frame.cy, 0);
  raycaster.set(origin, new THREE.Vector3(frame.ux, frame.uy, 0));
  const forward = raycaster.intersectObject(probe, false)[0];
  raycaster.set(origin, new THREE.Vector3(-frame.ux, -frame.uy, 0));
  const backward = raycaster.intersectObject(probe, false)[0];
  // 綁線不一定穿過布塊正中，前後弦長要分開量，環才會貼滿整個斷面。
  const headDistance = forward?.distance ?? 0.2;
  const tailDistance = backward?.distance ?? 0.2;
  if (!Number.isFinite(headDistance) || !Number.isFinite(tailDistance)) return null;
  if (headDistance < 0.02 || tailDistance < 0.02) return null;

  const radius = 0.021 + band.tension * 0.008;
  const sink = 1 - (0.46 + band.tension * 0.54) * 0.5;
  const top: THREE.Vector3[] = [];
  const bottom: THREE.Vector3[] = [];
  for (let index = 0; index <= BAND_LOOP_SAMPLES; index += 1) {
    const ratio = index / BAND_LOOP_SAMPLES;
    const along = (-tailDistance + (tailDistance + headDistance) * ratio) * 0.97;
    const x = frame.cx + frame.ux * along;
    const y = frame.cy + frame.uy * along;
    const up = surfaceZ(probe, raycaster, x, y, 1) ?? 0.02;
    const down = surfaceZ(probe, raycaster, x, y, -1) ?? -0.02;
    top.push(new THREE.Vector3(x, y, up * sink + radius * 0.55));
    bottom.push(new THREE.Vector3(x, y, down * sink - radius * 0.55));
  }

  // 兩端各補一個中點，讓環繞過布邊時圓滑收口而不是硬折。
  const capOut = radius * 1.1;
  const head = top[top.length - 1];
  const tail = bottom[bottom.length - 1];
  const startTop = top[0];
  const startBottom = bottom[0];
  const endCap = new THREE.Vector3(
    head.x + frame.ux * capOut,
    head.y + frame.uy * capOut,
    (head.z + tail.z) / 2,
  );
  const startCap = new THREE.Vector3(
    startTop.x - frame.ux * capOut,
    startTop.y - frame.uy * capOut,
    (startTop.z + startBottom.z) / 2,
  );

  const center = new THREE.Vector3(frame.cx, frame.cy, 0);
  const points = [...top, endCap, ...bottom.slice().reverse(), startCap]
    .map((point) => point.clone().sub(center));
  const curve = new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.32);
  return new THREE.TubeGeometry(curve, 96, radius, 6, true);
}

export interface GuideShape {
  tension: number;
  tube: THREE.BufferGeometry;
  halo: THREE.BufferGeometry;
  ends: THREE.Vector3[];
}

/** 拖曳中的即時預覽：沿布面投影出一條發光綁線，拉得越長越細越亮。 */
export function buildGuide(probe: THREE.Mesh, start: Point, current: Point): GuideShape | null {
  const toLocal = (point: Point) => ({
    x: (point.x / CLOTH_VIEW.w - 0.5) * CLOTH_LENGTH,
    y: (0.5 - point.y / CLOTH_VIEW.h) * CLOTH_BAND_SPREAD_Y,
  });
  const from = toLocal(start);
  const to = toLocal(current);
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length < 0.004) return null;

  const raycaster = new THREE.Raycaster();
  raycaster.far = 3.4;
  const heights: Array<number | null> = [];
  for (let index = 0; index <= GUIDE_SAMPLES; index += 1) {
    const ratio = index / GUIDE_SAMPLES;
    const x = from.x + (to.x - from.x) * ratio;
    const y = from.y + (to.y - from.y) * ratio;
    heights.push(surfaceZ(probe, raycaster, x, y, 1));
  }
  // 起點落在布外時，沿用最近的命中高度，避免預覽線穿進布裡。
  const firstHit = heights.findIndex((height) => height !== null);
  if (firstHit < 0) return null;
  const filled = heights.map((height, index) => {
    if (height !== null) return height;
    const fallback = index < firstHit
      ? heights[firstHit]
      : heights.slice(0, index).reverse().find((entry) => entry !== null);
    return fallback ?? 0.02;
  });
  const points = filled.map((height, index) => {
    const ratio = index / GUIDE_SAMPLES;
    return new THREE.Vector3(
      from.x + (to.x - from.x) * ratio,
      from.y + (to.y - from.y) * ratio,
      height + 0.026,
    );
  });

  const tension = clamp(
    (length - (TIE_MIN_DISTANCE / CLOTH_VIEW.w) * CLOTH_LENGTH) / ((110 / CLOTH_VIEW.w) * CLOTH_LENGTH),
    0.12,
    1,
  );
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.28);
  const radius = 0.032 - tension * 0.015;
  return {
    tension,
    tube: new THREE.TubeGeometry(curve, 40, radius, 6, false),
    halo: new THREE.TubeGeometry(curve, 40, radius * 2.3, 6, false),
    ends: [points[0], points[points.length - 1]],
  };
}
