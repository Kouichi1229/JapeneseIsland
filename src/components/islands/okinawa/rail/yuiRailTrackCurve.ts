'use client';

/**
 * ゆいレール 高架軌道的 3D 曲線與擠出斷面（3D 幾何層）。
 *
 * 軌道不再是「一段段水平方塊階梯」，而是同一條 `THREE.CatmullRomCurve3`：
 * 控制點直接取自 `features/okinawa/engine/okinawaYuiRailPath.ts` 的等弧長取樣點，
 * 高度取自 `railBeamHeightAt`，因此爬坡、轉彎與進站降樑都是連續曲面。
 * 橋墩位置與列車姿態（含俯仰）也查同一條曲線，不會與樑體走位。
 */
import * as THREE from 'three';
import {
  OKINAWA_RAIL_BEAM_THICKNESS,
  OKINAWA_RAIL_BEAM_WIDTH,
  OKINAWA_RAIL_BUFFER_STOP_DEPTH,
  OKINAWA_RAIL_TRAIN_LIFT,
} from '../../../../features/okinawa/engine/okinawaYuiRailLayout';
import { OKINAWA_RAIL_STATIONS } from '../../../../data/okinawa/railStations';
import {
  OKINAWA_RAIL_LENGTH,
  OKINAWA_RAIL_PATH,
  railBeamHeightAt,
} from '../../../../features/okinawa/engine/okinawaYuiRailPath';
import {
  isPointInOkinawaSceneMap,
  sceneMapForStation,
  type OkinawaSceneMapId,
} from '../../../../features/okinawa/engine/okinawaSceneMaps';

/** 沿曲線擠出的分段數：越高越平滑，150 段約每 0.1m 一個斷面。 */
export const YUI_RAIL_GUIDEWAY_STEPS = 150;
/**
 * 終點站尾軌長度（公尺）：路線兩端都是終點站，樑體要多鋪一小段，
 * 停穩的列車（半長 2.33m）車頭車尾才不會懸空出軌。只影響 3D 樑體，
 * 列車姿態仍查 `FULL_CURVE`，兩端站點座標與進站曲線完全不變。
 */
export const YUI_RAIL_TERMINAL_TAIL_M = 2.6;
/** 高架橋墩間距（公尺）。 */
export const YUI_RAIL_PILLAR_SPACING = 4.6;
/** 樑底朱紅飾帶高度與寬度比例。 */
export const YUI_RAIL_ACCENT_HEIGHT = 0.1;
export const YUI_RAIL_ACCENT_WIDTH_RATIO = 0.82;
/** 橋墩頂端往樑底飾帶內多吃的量，避免斜樑與垂直墩柱之間出現縫隙。 */
export const YUI_RAIL_PILLAR_TOP_OVERLAP = 0.01;
/** 樑頂兩條走行軌的寬度、高度與左右偏移。 */
export const YUI_RAIL_RUNNING_TRACK_WIDTH = 0.09;
export const YUI_RAIL_RUNNING_TRACK_HEIGHT = 0.06;
export const YUI_RAIL_RUNNING_TRACK_OFFSET = 0.2;
/** 列車底盤離曲線中心（樑中心）的高度：樑頂再加上車身離地高度。 */
export const YUI_RAIL_TRAIN_RIDE_OFFSET = OKINAWA_RAIL_BEAM_THICKNESS / 2 + OKINAWA_RAIL_TRAIN_LIFT;

const HALF_WIDTH = OKINAWA_RAIL_BEAM_WIDTH / 2;
const HALF_THICKNESS = OKINAWA_RAIL_BEAM_THICKNESS / 2;
/** 相鄰量體互相嵌入 2mm，避免底面共面閃爍。 */
const OVERLAP = 0.002;

/** 依世界 +Y 為上方的 Frenet 框架重新定向，讓樑體永遠水平擺放而不會翻轉。 */
class YuiRailCurve extends THREE.CatmullRomCurve3 {
  computeFrenetFrames(segments: number) {
    const tangents: THREE.Vector3[] = [];
    const normals: THREE.Vector3[] = [];
    const binormals: THREE.Vector3[] = [];
    for (let index = 0; index <= segments; index += 1) {
      const tangent = this.getTangentAt(index / segments, new THREE.Vector3()).normalize();
      const horizontal = Math.hypot(tangent.x, tangent.z);
      const normal = horizontal < 1e-6
        ? new THREE.Vector3(1, 0, 0)
        : new THREE.Vector3(tangent.z / horizontal, 0, -tangent.x / horizontal);
      tangents.push(tangent);
      normals.push(normal);
      binormals.push(new THREE.Vector3().crossVectors(tangent, normal).normalize());
    }
    return { tangents, normals, binormals };
  }
}

/** 全部軌道控制點：XZ 來自等弧長取樣，Y 來自樑高函式。 */
const TRACK_POINTS = OKINAWA_RAIL_PATH.map((sample) => new THREE.Vector3(
  sample.x,
  railBeamHeightAt(sample.s / OKINAWA_RAIL_LENGTH),
  sample.z,
));

/** 取樣點的 3D 累積弧長：把 2D 里程換算成曲線參數，列車與樑體才停在同一點。 */
const CUMULATIVE_3D = TRACK_POINTS.reduce<number[]>((acc, point, index) => {
  acc.push(index === 0 ? 0 : acc[index - 1] + point.distanceTo(TRACK_POINTS[index - 1]));
  return acc;
}, []);
const TRACK_LENGTH_3D = CUMULATIVE_3D[CUMULATIVE_3D.length - 1] || 1;

const FULL_CURVE = new YuiRailCurve(TRACK_POINTS, false, 'centripetal');

export interface YuiRailCurveRun {
  key: string;
  curve: YuiRailCurve;
  /** 這一段的兩端是否要放緩衝止衝擋（乘車演出時列車停在終點，不另放擋塊）。 */
  bufferStopEnds: { head: boolean; tail: boolean };
}

const HEAD_TERMINAL_MAP = sceneMapForStation(OKINAWA_RAIL_STATIONS[0].id);
const TAIL_TERMINAL_MAP = sceneMapForStation(OKINAWA_RAIL_STATIONS[OKINAWA_RAIL_STATIONS.length - 1].id);

function pointsInsideMap(mapId: OkinawaSceneMapId, index: number): boolean {
  const point = TRACK_POINTS[index];
  return isPointInOkinawaSceneMap(mapId, point.x, point.z);
}

/**
 * 端點尾軌：在路線真正的兩端各補一個控制點，讓樑體多鋪
 * `YUI_RAIL_TERMINAL_TAIL_M` 公尺，終點站停穩的列車不會掉出軌道。
 * 站與站之間（或其他地圖交界處）不補點，樑體長度維持與乘車曲線一致。
 */
function extendTerminalTail(points: readonly THREE.Vector3[], atHead: boolean, atTail: boolean): THREE.Vector3[] {
  const list = points.map((point) => point.clone());
  if (list.length < 2) return list;
  const headDir = list[0].clone().sub(list[1]).setY(0).normalize();
  const tailDir = list[list.length - 1].clone().sub(list[list.length - 2]).setY(0).normalize();
  if (atHead) list.unshift(list[0].clone().addScaledVector(headDir, YUI_RAIL_TERMINAL_TAIL_M));
  if (atTail) list.push(list[list.length - 1].clone().addScaledVector(tailDir, YUI_RAIL_TERMINAL_TAIL_M));
  return list;
}

function runCurve(points: readonly THREE.Vector3[], atHead: boolean, atTail: boolean): YuiRailCurve {
  return new YuiRailCurve(extendTerminalTail(points, atHead, atTail), false, 'centripetal');
}

/**
 * 只鋪當前地圖這一段（可多段）；`null` 代表全線，乘車演出時使用。
 *
 * 尾軌只在「終點站所屬的那張地圖」鋪設：別張分區沒有那座月台，
 * 多鋪的尾軌會浮在草地上；首里分區更會讓機場端尾軌斜插進
 * 「美ら島の宿」的屋簷。乘車演出時列車姿態查 `FULL_CURVE`，
 * 機場端不需要尾軌，因此全線只保留首里端尾軌。
 */
export function yuiRailCurveRuns(mapId: OkinawaSceneMapId | null): YuiRailCurveRun[] {
  if (!mapId) {
    return [{
      key: 'full',
      curve: runCurve(TRACK_POINTS, false, true),
      bufferStopEnds: { head: false, tail: false },
    }];
  }
  const runs: YuiRailCurveRun[] = [];
  let index = 0;
  while (index < TRACK_POINTS.length) {
    if (!pointsInsideMap(mapId, index)) {
      index += 1;
      continue;
    }
    let end = index;
    while (end + 1 < TRACK_POINTS.length && pointsInsideMap(mapId, end + 1)) end += 1;
    // 兩端各多取一個取樣點，高架軌道會稍微延伸出地圖邊界，不會硬生生斷在草地上。
    const from = Math.max(0, index - 1);
    const to = Math.min(TRACK_POINTS.length - 1, end + 1);
    const headTerminal = from === 0;
    const tailTerminal = to === TRACK_POINTS.length - 1;
    runs.push({
      key: `run-${from}-${to}`,
      curve: runCurve(
        TRACK_POINTS.slice(from, to + 1),
        headTerminal && mapId === HEAD_TERMINAL_MAP,
        tailTerminal && mapId === TAIL_TERMINAL_MAP,
      ),
      bufferStopEnds: { head: headTerminal, tail: tailTerminal },
    });
    index = end + 1;
  }
  return runs;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}

/** 2D 弧長比例 → 3D 曲線參數（`getPointAt` 用的參數）。 */
export function yuiRailCurveFractionAt(progress: number): number {
  const target = clamp01(progress) * OKINAWA_RAIL_LENGTH;
  let low = 0;
  let high = OKINAWA_RAIL_PATH.length - 1;
  while (low < high - 1) {
    const mid = (low + high) >> 1;
    if (OKINAWA_RAIL_PATH[mid].s <= target) low = mid;
    else high = mid;
  }
  const from = OKINAWA_RAIL_PATH[low];
  const to = OKINAWA_RAIL_PATH[high];
  const span = to.s - from.s;
  const weight = span <= 1e-9 ? 0 : (target - from.s) / span;
  const length3d = CUMULATIVE_3D[low] + (CUMULATIVE_3D[high] - CUMULATIVE_3D[low]) * weight;
  return clamp01(length3d / TRACK_LENGTH_3D);
}

export interface YuiRailTrackPose {
  x: number;
  y: number;
  z: number;
  /** 車頭 yaw；反向搭乘時已加 π。 */
  heading: number;
  /** 爬坡／降坡俯仰角（繞 X 軸，正值代表車頭朝下）。 */
  pitch: number;
}

/** 弧長比例 → 軌道樑中心的世界座標、切線朝向與俯仰角。 */
export function yuiRailTrackPoseAt(progress: number, reverse = false): YuiRailTrackPose {
  const fraction = yuiRailCurveFractionAt(progress);
  const point = FULL_CURVE.getPointAt(fraction);
  const tangent = FULL_CURVE.getTangentAt(fraction);
  const horizontal = Math.hypot(tangent.x, tangent.z) || 1;
  const direction = reverse ? -1 : 1;
  return {
    x: point.x,
    y: point.y,
    z: point.z,
    heading: Math.atan2(tangent.x, tangent.z) + (reverse ? Math.PI : 0),
    pitch: -Math.atan2(tangent.y * direction, horizontal),
  };
}

export interface YuiRailBufferStopPose {
  key: string;
  x: number;
  y: number;
  z: number;
  heading: number;
}

/**
 * 終點站緩衝止衝擋的世界座標：橫跨樑頂，往路線內側退縮
 * `OKINAWA_RAIL_BUFFER_STOP_DEPTH / 2`，不會再往站外多伸出一截。
 */
export function yuiRailBufferStops(run: YuiRailCurveRun): YuiRailBufferStopPose[] {
  const length = run.curve.getLength();
  if (length < 1e-6) return [];
  const inset = Math.min(0.4, (OKINAWA_RAIL_BUFFER_STOP_DEPTH / 2 + 0.02) / length);
  const stops: YuiRailBufferStopPose[] = [];
  const push = (fraction: number, end: 'head' | 'tail') => {
    const point = run.curve.getPointAt(fraction);
    const tangent = run.curve.getTangentAt(fraction);
    stops.push({
      key: `${run.key}-buffer-${end}`,
      x: point.x,
      y: point.y + OKINAWA_RAIL_BEAM_THICKNESS / 2,
      z: point.z,
      heading: Math.atan2(tangent.x, tangent.z),
    });
  };
  if (run.bufferStopEnds.head) push(inset, 'head');
  if (run.bufferStopEnds.tail) push(1 - inset, 'tail');
  return stops;
}

export interface YuiRailPillar {
  key: string;
  x: number;
  z: number;
  /** 橋墩頂端（樑底）。 */
  top: number;
  /** 橋墩從地面撐起的高度。 */
  height: number;
}

/**
 * 樑體（含樑底朱紅飾帶）在該斷面的實際最低點高度。
 *
 * 擠出斷面垂直於切線，樑底高度要乘上俯仰角的餘弦；橋墩多抓
 * `YUI_RAIL_PILLAR_TOP_OVERLAP` 伸進飾帶裡，任何坡度都不會出現縫隙。
 */
export function yuiRailBeamUnderYAt(y: number, tangent: THREE.Vector3): number {
  const length = tangent.length() || 1;
  const pitchFactor = Math.hypot(tangent.x, tangent.z) / length;
  return y - (HALF_THICKNESS + YUI_RAIL_ACCENT_HEIGHT) * pitchFactor;
}

/**
 * 沿線橋墩：每隔約 4.6m 一根，頂端直接查曲線與切線，
 * 因此永遠頂住樑底飾帶的實際下緣（不懸空、也不會穿出樑頂）。
 */
export function yuiRailPillars(mapId: OkinawaSceneMapId | null): YuiRailPillar[] {
  const count = Math.max(2, Math.floor(TRACK_LENGTH_3D / YUI_RAIL_PILLAR_SPACING));
  const pillars: YuiRailPillar[] = [];
  for (let index = 0; index <= count; index += 1) {
    const fraction = (index * YUI_RAIL_PILLAR_SPACING + 1.2) / TRACK_LENGTH_3D;
    if (fraction >= 1) break;
    const point = FULL_CURVE.getPointAt(fraction);
    if (mapId && !isPointInOkinawaSceneMap(mapId, point.x, point.z)) continue;
    const tangent = FULL_CURVE.getTangentAt(fraction);
    const top = yuiRailBeamUnderYAt(point.y, tangent) + YUI_RAIL_PILLAR_TOP_OVERLAP;
    if (top < 0.35) continue;
    pillars.push({ key: `pillar-${fraction.toFixed(4)}`, x: point.x, z: point.z, top, height: top });
  }
  return pillars;
}

function rectShape(minX: number, minY: number, maxX: number, maxY: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(minX, minY);
  shape.lineTo(maxX, minY);
  shape.lineTo(maxX, maxY);
  shape.lineTo(minX, maxY);
  shape.closePath();
  return shape;
}

function extrudeAlong(shape: THREE.Shape, curve: THREE.CatmullRomCurve3): THREE.ExtrudeGeometry {
  return new THREE.ExtrudeGeometry(shape, {
    steps: YUI_RAIL_GUIDEWAY_STEPS,
    curveSegments: 1,
    bevelEnabled: false,
    extrudePath: curve,
  });
}

export interface YuiRailGuidewayGeometries {
  beam: THREE.ExtrudeGeometry;
  accent: THREE.ExtrudeGeometry;
  tracks: THREE.ExtrudeGeometry[];
}

/** 混凝土樑、樑底朱紅飾帶與樑頂兩條走行軌：全部沿同一條曲線連續擠出。 */
export function buildYuiRailGuidewayGeometries(curve: THREE.CatmullRomCurve3): YuiRailGuidewayGeometries {
  const beam = rectShape(-HALF_WIDTH, -HALF_THICKNESS, HALF_WIDTH, HALF_THICKNESS);
  const accent = rectShape(
    -HALF_WIDTH * YUI_RAIL_ACCENT_WIDTH_RATIO,
    -HALF_THICKNESS - YUI_RAIL_ACCENT_HEIGHT,
    HALF_WIDTH * YUI_RAIL_ACCENT_WIDTH_RATIO,
    -HALF_THICKNESS + OVERLAP,
  );
  const trackHalf = YUI_RAIL_RUNNING_TRACK_WIDTH / 2;
  const tracks = [-1, 1].map((side) => rectShape(
    side * YUI_RAIL_RUNNING_TRACK_OFFSET - trackHalf,
    HALF_THICKNESS - OVERLAP,
    side * YUI_RAIL_RUNNING_TRACK_OFFSET + trackHalf,
    HALF_THICKNESS + YUI_RAIL_RUNNING_TRACK_HEIGHT,
  ));
  return {
    beam: extrudeAlong(beam, curve),
    accent: extrudeAlong(accent, curve),
    tracks: tracks.map((shape) => extrudeAlong(shape, curve)),
  };
}
