/**
 * 金城町石疊道兩側夾道景觀的座標推算（純計算）。
 *
 * 左側（+1 側）是琉球石灰岩矮牆＋白色灰泥牆＋沖繩紅瓦屋簷的傳統石垣，
 * 入口牆角立一塊「石敢當」；右側（-1 側）是覆滿垂藤的石牆與一段原木柵欄。
 * 牆面線段、藤蔓葉簇、柵欄、石敢當與入口地標立牌都由步道中心線推算，
 * 3D 元件只負責把同一份資料畫出來。本檔禁止引入 three／React／瀏覽器 API。
 */
import { KINJO_STONE_PATH, KINJO_STONE_PATH_LANE } from '../../../data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_RUN_FRAMES,
  kinjoStonePathPointAtS,
} from './kinjoStonePathProfile';

export interface KinjoLaneWallSegment {
  id: string;
  /** +1 = 步道左側（紅瓦白漆石垣）、-1 = 右側（垂藤石牆）。 */
  side: 1 | -1;
  kind: 'plaster' | 'ivy';
  x: number;
  z: number;
  yaw: number;
  length: number;
  startS: number;
  endS: number;
}

export interface KinjoIvyCluster {
  id: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  tone: number;
}

export interface KinjoFencePart {
  id: string;
  x: number;
  z: number;
  yaw: number;
  width: number;
  height: number;
  depth: number;
  y: number;
  kind: 'post' | 'plank';
}

export interface KinjoIshiganto {
  x: number;
  z: number;
  yaw: number;
  width: number;
  height: number;
  depth: number;
}

export interface KinjoEntranceSign {
  x: number;
  z: number;
  /** 牌面正對步道入口。 */
  yaw: number;
  lines: readonly string[];
}

function hash(a: number, b: number): number {
  let value = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) >>> 0;
  value = Math.imul(value ^ (value >>> 13), 1274126177) >>> 0;
  return value >>> 0;
}

function unit(a: number, b: number): number {
  return (hash(a, b) % 10000) / 10000;
}

/** 把步道中心線上的點往側向推 `offset`（與石板排列共用同一組方向）。 */
function across(point: { x: number; z: number; yaw: number }, offset: number) {
  return {
    x: point.x + Math.cos(point.yaw) * offset,
    z: point.z - Math.sin(point.yaw) * offset,
  };
}

const LANE = KINJO_STONE_PATH_LANE;
const LAST_RUN = KINJO_STONE_PATH_RUN_FRAMES.length - 1;

function segmentGaps(runIndex: number): { start: number; end: number } {
  return {
    start: runIndex === 0 ? LANE.entranceGap : LANE.cornerGap,
    end: runIndex === LAST_RUN ? LANE.entranceGap : LANE.cornerGap,
  };
}

function buildWallSegments(): KinjoLaneWallSegment[] {
  const segments: KinjoLaneWallSegment[] = [];
  KINJO_STONE_PATH_RUN_FRAMES.forEach((frame, runIndex) => {
    const gaps = segmentGaps(runIndex);
    const startS = frame.startS + gaps.start;
    const endS = frame.startS + frame.length - gaps.end;
    const length = Math.max(0.5, endS - startS);
    const middle = kinjoStonePathPointAtS((startS + endS) / 2);
    for (const side of [1, -1] as const) {
      const position = across(middle, side * LANE.offset);
      segments.push({
        id: `kinjo-wall-${runIndex}-${side > 0 ? 'left' : 'right'}`,
        side,
        kind: side > 0 ? 'plaster' : 'ivy',
        x: position.x,
        z: position.z,
        yaw: middle.yaw,
        length,
        startS,
        endS,
      });
    }
  });
  return segments;
}

export const KINJO_STONE_PATH_WALL_SEGMENTS: readonly KinjoLaneWallSegment[] = buildWallSegments();

/**
 * 垂藤葉簇：沿右側石牆的牆面（靠步道這一面）分成三排錯落生長，
 * 深淺三種綠色交錯，3D 以一個 InstancedMesh 畫完。
 */
function buildIvyClusters(): KinjoIvyCluster[] {
  const clusters: KinjoIvyCluster[] = [];
  const faceOffset = LANE.offset - LANE.thickness / 2 - LANE.ivy.bulge;
  for (const segment of KINJO_STONE_PATH_WALL_SEGMENTS) {
    if (segment.kind !== 'ivy') continue;
    const span = segment.endS - segment.startS;
    const count = Math.max(1, Math.round(span / LANE.ivy.spacing));
    for (let index = 0; index < count; index += 1) {
      const seed = hash(Math.round(segment.startS * 100), index + 1);
      const s = segment.startS + ((index + 0.5) / count) * span
        + (unit(seed, 3) - 0.5) * LANE.ivy.spacing * 0.5;
      const point = kinjoStonePathPointAtS(s);
      const row = hash(seed, 11) % LANE.ivy.rows;
      const position = across(point, -1 * (faceOffset + unit(seed, 5) * LANE.ivy.bulge));
      clusters.push({
        id: `kinjo-ivy-${segment.id}-${index}`,
        x: position.x,
        y: 0.24 + row * 0.34 + (unit(seed, 7) - 0.5) * 0.08,
        z: position.z,
        yaw: point.yaw + (unit(seed, 9) - 0.5) * 1.2,
        scale: LANE.ivy.minScale + unit(seed, 13) * (LANE.ivy.maxScale - LANE.ivy.minScale),
        tone: seed % 3,
      });
    }
  }
  return clusters;
}

export const KINJO_STONE_PATH_IVY_CLUSTERS: readonly KinjoIvyCluster[] = buildIvyClusters();

/** 原木柵欄：搭在第二段步道右側石牆前，立柱＋直立木板。 */
function buildFence(): KinjoFencePart[] {
  const frame = KINJO_STONE_PATH_RUN_FRAMES[LANE.fence.runIndex];
  if (!frame) return [];
  const parts: KinjoFencePart[] = [];
  const startS = frame.startS + frame.length * LANE.fence.startRatio;
  const faceOffset = LANE.offset - LANE.thickness / 2 - LANE.fence.offset;
  const pitch = LANE.fence.plankWidth + LANE.fence.plankGap;
  const plankCount = Math.max(2, Math.round(LANE.fence.length / pitch));
  for (let index = 0; index < plankCount; index += 1) {
    const s = startS + ((index + 0.5) / plankCount) * LANE.fence.length;
    const point = kinjoStonePathPointAtS(s);
    const position = across(point, -faceOffset);
    parts.push({
      id: `kinjo-fence-plank-${index}`,
      x: position.x,
      z: position.z,
      yaw: point.yaw,
      width: LANE.fence.plankWidth,
      depth: 0.035,
      height: LANE.fence.height - 0.12,
      y: (LANE.fence.height - 0.12) / 2,
      kind: 'plank',
    });
  }
  const postCount = Math.max(2, Math.round(LANE.fence.length / LANE.fence.postSpacing) + 1);
  for (let index = 0; index < postCount; index += 1) {
    const s = startS + (index / (postCount - 1)) * LANE.fence.length;
    const point = kinjoStonePathPointAtS(s);
    const position = across(point, -faceOffset);
    parts.push({
      id: `kinjo-fence-post-${index}`,
      x: position.x,
      z: position.z,
      yaw: point.yaw,
      width: 0.09,
      depth: 0.09,
      height: LANE.fence.height,
      y: LANE.fence.height / 2,
      kind: 'post',
    });
  }
  return parts;
}

export const KINJO_STONE_PATH_FENCE_PARTS: readonly KinjoFencePart[] = buildFence();

/** 石敢當：立在左側石垣靠入口的牆角，正面朝向步道。 */
function buildIshiganto(): KinjoIshiganto {
  const frame = KINJO_STONE_PATH_RUN_FRAMES[0];
  const gaps = segmentGaps(0);
  const point = kinjoStonePathPointAtS(frame.startS + gaps.start + LANE.ishiganto.alongInset);
  const position = across(point, LANE.offset + LANE.thickness / 2 + LANE.ishiganto.outward);
  return {
    x: position.x,
    z: position.z,
    yaw: point.yaw + Math.PI,
    width: LANE.ishiganto.width,
    height: LANE.ishiganto.height,
    depth: LANE.ishiganto.depth,
  };
}

export const KINJO_STONE_PATH_ISHIGANTO: KinjoIshiganto = buildIshiganto();

/** 入口地標立牌：牌面正對步道起點。 */
export const KINJO_STONE_PATH_ENTRANCE_SIGN: KinjoEntranceSign = (() => {
  const { x, z, lines } = LANE.entranceSign;
  const start = KINJO_STONE_PATH.runs[0][0];
  return { x, z, yaw: Math.atan2(start.x - x, start.z - z), lines };
})();
