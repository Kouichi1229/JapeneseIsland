/**
 * 心動劇場鏡頭的碰撞避讓（純幾何，不引入 three.js）。
 *
 * 對話鏡頭原本固定落在角色斜前方；靠近涼亭柱子、工坊牆面或舞台背板時，
 * 這個點會陷進建築裡，畫面只剩柱子。這裡以「場景中心」為支點，
 * 由原本的鏡頭方向往外找第一個不被遮擋、且與 NPC 保持最小距離的位置：
 * - 室內場景限制在牆內安全框（bounds）。
 * - 戶外涼亭限制在屋簷外（outside），避免鏡頭卡進柱列。
 * - 最後再檢查鏡頭到 NPC 的視線是否被柱子擋住。
 */

export type LoveCameraObstacle =
  | { kind: 'circle'; x: number; z: number; r: number }
  | { kind: 'box'; x: number; z: number; halfW: number; halfD: number; rot?: number };

export type LoveCameraBounds = { minX: number; maxX: number; minZ: number; maxZ: number };

/** 鏡頭必須留在這個圓外（例如涼亭屋簷）。 */
export type LoveCameraKeepOutCircle = { x: number; z: number; r: number };

export type LoveCameraConstraint = {
  /** 環繞支點，通常是兩人站位的中點。 */
  anchor: { x: number; z: number };
  /** 原本想要的鏡頭位置。 */
  desired: { x: number; z: number };
  /** 對話角色位置；鏡頭不得貼近到看不清人。 */
  npc: { x: number; z: number };
  minNpcDistance?: number;
  minDistance?: number;
  /** 允許再往後退的上限；近身時可自動拉遠。 */
  maxDistance?: number;
  padding?: number;
  bounds?: LoveCameraBounds;
  outside?: LoveCameraKeepOutCircle;
  obstacles?: LoveCameraObstacle[];
};

export type LoveCameraPose = {
  x: number;
  z: number;
  distance: number;
  /** 相對原本鏡頭方向的水準旋轉（弧度）。 */
  yawOffset: number;
  clear: boolean;
};

const DEFAULT_PADDING = 0.35;
const DEFAULT_MIN_NPC_DISTANCE = 2.4;
const DEFAULT_MIN_DISTANCE = 3.2;
const YAW_OFFSETS_DEG = [0, 15, -15, 30, -30, 45, -45, 60, -60, 90, -90, 120, -120, 150, -150, 180];
const DISTANCE_SAMPLES = 10;

function insideObstacle(x: number, z: number, obstacle: LoveCameraObstacle, padding: number): boolean {
  if (obstacle.kind === 'circle') {
    return Math.hypot(x - obstacle.x, z - obstacle.z) < obstacle.r + padding;
  }
  const dx = x - obstacle.x;
  const dz = z - obstacle.z;
  if (!obstacle.rot) {
    return Math.abs(dx) < obstacle.halfW + padding && Math.abs(dz) < obstacle.halfD + padding;
  }
  const cos = Math.cos(obstacle.rot);
  const sin = Math.sin(obstacle.rot);
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;
  return Math.abs(lx) < obstacle.halfW + padding && Math.abs(lz) < obstacle.halfD + padding;
}

function pointHitsObstacle(x: number, z: number, obstacle: LoveCameraObstacle, padding: number): boolean {
  return insideObstacle(x, z, obstacle, padding);
}

/** 點到線段的距離，用於鏡頭→NPC 的視線遮蔽檢查。 */
function pointToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lengthSq = vx * vx + vz * vz;
  if (lengthSq === 0) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lengthSq));
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

function sightBlocked(
  x: number,
  z: number,
  npc: { x: number; z: number },
  obstacle: LoveCameraObstacle,
  padding: number,
): boolean {
  if (obstacle.kind === 'circle') {
    return pointToSegment(obstacle.x, obstacle.z, x, z, npc.x, npc.z) < obstacle.r + padding * 0.5;
  }
  // 方形障礙物用外接圓保守判斷；寧可多轉一點，也不讓柱子擋住人。
  const radius = Math.hypot(obstacle.halfW, obstacle.halfD) + padding * 0.5;
  return pointToSegment(obstacle.x, obstacle.z, x, z, npc.x, npc.z) < radius;
}

function poseClear(x: number, z: number, constraint: LoveCameraConstraint, padding: number): boolean {
  const { bounds, outside, obstacles = [] } = constraint;
  if (bounds && (x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ)) return false;
  if (outside && Math.hypot(x - outside.x, z - outside.z) < outside.r) return false;
  if (obstacles.some((obstacle) => pointHitsObstacle(x, z, obstacle, padding))) return false;
  if (obstacles.some((obstacle) => sightBlocked(x, z, constraint.npc, obstacle, padding))) return false;
  return true;
}

function candidatePose(
  anchor: { x: number; z: number },
  angle: number,
  baseAngle: number,
  distance: number,
): { x: number; z: number; score: number; yawOffset: number } {
  const x = anchor.x + Math.cos(angle) * distance;
  const z = anchor.z + Math.sin(angle) * distance;
  const rawOffset = angle - baseAngle;
  const yawOffset = Math.abs(Math.atan2(Math.sin(rawOffset), Math.cos(rawOffset)));
  return {
    x,
    z,
    yawOffset,
    // 距離越遠越能看清場景；偏離原本鏡頭方向則扣分。
    score: distance - yawOffset * 8,
  };
}

function distanceToNpc(x: number, z: number, npc: { x: number; z: number }): number {
  return Math.hypot(x - npc.x, z - npc.z);
}

/**
 * 依原本鏡頭位置與場景限制，找出最近的無遮擋鏡頭位置。
 * 先只考慮「不超過原距離」的候選（往內收），找不到才允許拉遠到 maxDistance。
 */
export function resolveLoveCameraPose(constraint: LoveCameraConstraint): LoveCameraPose {
  const padding = constraint.padding ?? DEFAULT_PADDING;
  const minNpcDistance = constraint.minNpcDistance ?? DEFAULT_MIN_NPC_DISTANCE;
  const { anchor, desired } = constraint;
  const dx = desired.x - anchor.x;
  const dz = desired.z - anchor.z;
  const desiredDistance = Math.hypot(dx, dz);

  if (!Number.isFinite(desiredDistance) || desiredDistance < 0.001) {
    return { x: desired.x, z: desired.z, distance: desiredDistance, yawOffset: 0, clear: poseClear(desired.x, desired.z, constraint, padding) };
  }

  const minDistance = Math.min(constraint.minDistance ?? DEFAULT_MIN_DISTANCE, desiredDistance);
  const maxDistance = Math.max(constraint.maxDistance ?? desiredDistance, desiredDistance);
  const baseAngle = Math.atan2(dz, dx);

  const check = (x: number, z: number): boolean => distanceToNpc(x, z, constraint.npc) >= minNpcDistance
    && poseClear(x, z, constraint, padding);

  let best: { x: number; z: number; distance: number; yawOffset: number; score: number } | null = null;

  const consider = (angle: number, distance: number) => {
    const pose = candidatePose(anchor, angle, baseAngle, distance);
    if (!check(pose.x, pose.z)) return;
    if (!best || pose.score > best.score) {
      best = { ...pose, distance };
    }
  };

  if (check(desired.x, desired.z)) {
    return { x: desired.x, z: desired.z, distance: desiredDistance, yawOffset: 0, clear: true };
  }

  const outwardDistances: number[] = [];
  for (let index = 1; index <= DISTANCE_SAMPLES; index++) {
    outwardDistances.push(desiredDistance + ((maxDistance - desiredDistance) * index) / DISTANCE_SAMPLES);
  }

  // 先找最近的可行位置（可往內收或稍微旋轉），避免一被柱子擋住就退到最遠處。
  const inwardDistances: number[] = [];
  for (let index = 0; index <= DISTANCE_SAMPLES; index++) {
    inwardDistances.push(desiredDistance - ((desiredDistance - minDistance) * index) / DISTANCE_SAMPLES);
  }
  for (const offsetDeg of YAW_OFFSETS_DEG) {
    const angle = baseAngle + (offsetDeg * Math.PI) / 180;
    for (const distance of inwardDistances) consider(angle, distance);
  }

  if (!best) {
    // 往內收仍沒有空間時，才沿原本方向依序拉遠，找到最近能看清場景的距離。
    for (const offsetDeg of YAW_OFFSETS_DEG) {
      const angle = baseAngle + (offsetDeg * Math.PI) / 180;
      for (const distance of outwardDistances) {
        const pose = candidatePose(anchor, angle, baseAngle, distance);
        if (!check(pose.x, pose.z)) continue;
        best = { ...pose, distance };
        break;
      }
      if (best) break;
    }
  }

  if (!best) {
    return {
      x: desired.x,
      z: desired.z,
      distance: desiredDistance,
      yawOffset: 0,
      clear: false,
    };
  }

  const pose = best as { x: number; z: number; distance: number; yawOffset: number };
  return {
    x: pose.x,
    z: pose.z,
    distance: pose.distance,
    yawOffset: pose.yawOffset,
    clear: true,
  };
}
