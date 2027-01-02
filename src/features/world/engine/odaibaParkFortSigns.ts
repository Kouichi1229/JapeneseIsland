/**
 * 御台場沙盒「分區⑤遺跡解說牌」的座標推算（純數學，禁 three／React）。
 *
 * 高台上的四大史跡（砲台跡・火薬庫跡・陣屋跡・かまど跡）各配一面日英雙語木質解說牌：
 * 牌面沿著遺跡的徑向站在碎石步道內緣（半徑 `BOARD_RADIUS`）、往旁邊讓開一點，
 * 文字面朝外正對步道，玩家繞著環形步道走就會依序讀到四段說明。
 * 舊版只有陣屋跡有一面沒有文字的空白咖啡色木牌，這裡把四面的文字全部補齊。
 */
import { ODAIBA_PARK_FORT, ODAIBA_PARK_RELICS, ODAIBA_PARK_SIGNS } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT_BOARD as BOARD } from '../../../data/world/odaibaParkFortLayout';
import { signFaceOffsets } from './odaibaParkKit';
import { odaibaParkMagazineSignSpot } from './odaibaParkMagazineMound';
import { odaibaParkHexRadius } from './odaibaParkTerrain';

/** 解說牌站在碎石步道內緣的基準半徑（實際落點由淨距解算決定）。 */
export const BOARD_RADIUS = 5.15;
/** 往旁邊讓開的候選角度（弧度）：由小而大左右交替試。 */
const BOARD_ANGLE_STEPS = Array.from({ length: 31 }, (_, index) => (index === 0 ? 0 : (Math.ceil(index / 2) * (index % 2 ? 1 : -1)) * 0.09));
/** 半徑候選（由內往外試）：全部落在碎石步道內緣一帶（4.3～5.75）。 */
const BOARD_RADIUS_STEPS = [0, 0.2, -0.2, 0.4, -0.4, 0.6];

export type RelicId = 'cannon' | 'magazine' | 'jinya' | 'kamado';
export type RelicSignSpec = {
  id: RelicId;
  /** 牌面中心（立柱中點）的世界座標。 */
  x: number;
  z: number;
  yaw: number;
  /** 牌面法線（＝徑向朝外，垂直於環形步道的切線）。 */
  facing: readonly [number, number];
  /** 實際採用的半徑與切向偏移（稽核用）。 */
  radius: number;
  angleOffset: number;
  /** 與自己那座史跡的包圍盒淨距（≥`BOARD.clearance`）。 */
  clearance: number;
  /** 落點策略：沿碎石環形步道（`ring`）或站在建築正面入口旁（`entrance`）。 */
  anchored: 'ring' | 'entrance';
};

type Rect = { minX: number; maxX: number; minZ: number; maxZ: number };

const relicRects = (): Record<RelicId, Rect> => {
  const entries = (Object.keys(ODAIBA_PARK_RELICS) as RelicId[]).map((id) => {
    const relic = ODAIBA_PARK_RELICS[id];
    return [id, {
      minX: relic.x - relic.width / 2,
      maxX: relic.x + relic.width / 2,
      minZ: relic.z - relic.depth / 2,
      maxZ: relic.z + relic.depth / 2,
    }] as [RelicId, Rect];
  });
  return Object.fromEntries(entries) as Record<RelicId, Rect>;
};

/** 兩塊包圍盒的水平最近距離（重疊時為 0）。 */
export function relicRectGap(a: Rect, b: Rect): number {
  return Math.hypot(
    Math.max(0, Math.max(a.minX, b.minX) - Math.min(a.maxX, b.maxX)),
    Math.max(0, Math.max(a.minZ, b.minZ) - Math.min(a.maxZ, b.maxZ)),
  );
}

/** 牌面（含牌框與雙柱）的保守水平包圍盒。 */
export function odaibaParkRelicSignRect(x: number, z: number): Rect {
  const half = Math.max(BOARD.boardWidth, BOARD.postSpan) / 2;
  return { minX: x - half, maxX: x + half, minZ: z - half, maxZ: z + half };
}

/**
 * 四處史跡解說牌的座標與朝向。
 *
 * 牌面沿著遺跡的徑向站在碎石步道內緣、法線垂直於環形步道的切線，
 * **但不得嵌進遺跡牆體**：依序試「原角度 → 左右讓開 → 內外微調」的候選，
 * 只採第一個與自己那座史跡（以及其他史跡）都留出 `BOARD.clearance`（0.8m）
 * 以上淨距的位置。舊版火薬庫跡的木牌就是直接插進灰色石砌牆裡。
 */
export function odaibaParkRelicSignSpecs(): RelicSignSpec[] {
  const [cx, cz] = ODAIBA_PARK_FORT.center;
  const rects = relicRects();
  const ids = Object.keys(ODAIBA_PARK_RELICS) as RelicId[];
  const placed: RelicSignSpec[] = [];
  const magazineSpot = odaibaParkMagazineSignSpot();
  for (const id of ids) {
    // 火薬庫跡的解說牌站在正面入口旁（不受環形步道的徑向限制），
    // 牌面朝立面正前方、完全沒有牆體或覆土斜坡擋住文字。
    if (id === 'magazine' && magazineSpot) {
      placed.push({
        id,
        x: magazineSpot.x,
        z: magazineSpot.z,
        yaw: magazineSpot.yaw,
        facing: magazineSpot.facing,
        radius: magazineSpot.radius,
        angleOffset: 0,
        clearance: magazineSpot.clearance,
        anchored: 'entrance',
      });
      continue;
    }
    const relic = ODAIBA_PARK_RELICS[id];
    const baseAngle = Math.atan2(relic.z - cz, relic.x - cx);
    let best: RelicSignSpec | null = null;
    for (const angleOffset of BOARD_ANGLE_STEPS) {
      for (const radiusOffset of BOARD_RADIUS_STEPS) {
        const radius = BOARD_RADIUS + radiusOffset;
        const angle = baseAngle + angleOffset;
        const x = cx + Math.cos(angle) * radius;
        const z = cz + Math.sin(angle) * radius;
        const rect = odaibaParkRelicSignRect(x, z);
        const gapOwn = relicRectGap(rect, rects[id]);
        if (gapOwn < BOARD.clearance) continue;
        if (ids.some((other) => other !== id && relicRectGap(rect, rects[other]) < BOARD.clearance * 0.6)) continue;
        // 解說牌必須完整落在土壘高台內，而且不得擋住石階入口。
        if (odaibaParkHexRadius(rect.minX, rect.minZ) > ODAIBA_PARK_FORT.plateauRadius - 0.1) continue;
        if (placed.some((other) => Math.hypot(other.x - x, other.z - z) < 1.7)) continue;
        const facing = [Math.cos(angle), Math.sin(angle)] as const;
        best = {
          id,
          x,
          z,
          yaw: Math.atan2(facing[0], facing[1]),
          facing,
          radius,
          angleOffset,
          clearance: gapOwn,
          anchored: 'ring',
        };
        break;
      }
      if (best) break;
    }
    if (best) {
      placed.push(best);
    } else {
      // 真的都塞不下時退回徑向基準位置（`odaibaParkRelicSignAudit()` 會回報問題）。
      const facing = [Math.cos(baseAngle), Math.sin(baseAngle)] as const;
      const x = cx + facing[0] * BOARD_RADIUS;
      const z = cz + facing[1] * BOARD_RADIUS;
      placed.push({
        id,
        x,
        z,
        yaw: Math.atan2(facing[0], facing[1]),
        facing,
        radius: BOARD_RADIUS,
        angleOffset: 0,
        clearance: relicRectGap(odaibaParkRelicSignRect(x, z), rects[id]),
        anchored: 'ring',
      });
    }
  }
  return placed;
}

/** 解說牌淨距稽核（守門測試要求空陣列）。 */
export function odaibaParkRelicSignAudit(): string[] {
  const problems: string[] = [];
  const rects = relicRects();
  const specs = odaibaParkRelicSignSpecs();
  for (const spec of specs) {
    const rect = odaibaParkRelicSignRect(spec.x, spec.z);
    const gap = relicRectGap(rect, rects[spec.id]);
    if (gap < BOARD.clearance) problems.push(`${spec.id} 解說牌離史跡牆體只有 ${gap.toFixed(2)}m（要求 ≥${BOARD.clearance}m）`);
    for (const [id, other] of Object.entries(rects) as Array<[RelicId, Rect]>) {
      if (id !== spec.id && relicRectGap(rect, other) < BOARD.clearance * 0.6) problems.push(`${spec.id} 解說牌貼到 ${id}`);
    }
    const radius = Math.hypot(spec.x - ODAIBA_PARK_FORT.center[0], spec.z - ODAIBA_PARK_FORT.center[1]);
    if (spec.anchored === 'ring') {
      if (radius > 5.8 || radius < 4.1) problems.push(`${spec.id} 解說牌偏離碎石步道內緣（半徑 ${radius.toFixed(2)}）`);
      // 法線必須垂直於環形步道切線（＝徑向朝外），正反兩面才讀得到。
      const radial = [(spec.x - ODAIBA_PARK_FORT.center[0]) / radius, (spec.z - ODAIBA_PARK_FORT.center[1]) / radius] as const;
      const dot = spec.facing[0] * radial[0] + spec.facing[1] * radial[1];
      if (dot < Math.cos((10 * Math.PI) / 180)) problems.push(`${spec.id} 解說牌沒有垂直對準環形步道`);
    } else if (spec.id !== 'magazine') {
      problems.push(`${spec.id} 沒有登記落點策略`);
    }
  }
  for (let a = 0; a < specs.length; a += 1) {
    for (let b = a + 1; b < specs.length; b += 1) {
      if (Math.hypot(specs[a].x - specs[b].x, specs[a].z - specs[b].z) < 1.7) problems.push(`${specs[a].id} 與 ${specs[b].id} 的解說牌擠在一起`);
    }
  }
  return problems;
}

/** 解說牌底座的碰撞圓（兩根木柱）與正反兩面牌面姿態。 */
export function odaibaParkRelicSignPose(id: RelicId) {
  const spec = odaibaParkRelicSignSpecs().find((entry) => entry.id === id);
  if (!spec) throw new Error(`沒有這面解說牌：${id}`);
  const face = signFaceOffsets(BOARD.boardThickness);
  const centerY = ODAIBA_PARK_FORT.plateauY + BOARD.postHeight + BOARD.boardHeight / 2;
  const gap = Math.max(face.textFace, BOARD.faceGap);
  return {
    spec,
    centerY,
    /** 正面（朝碎石步道外側）與背面（朝高台內側）：各外推 `faceGap`。 */
    front: {
      position: [
        spec.x + Math.sin(spec.yaw) * gap,
        centerY,
        spec.z + Math.cos(spec.yaw) * gap,
      ] as [number, number, number],
      rotation: [0, spec.yaw, 0] as [number, number, number],
    },
    back: {
      position: [
        spec.x - Math.sin(spec.yaw) * gap,
        centerY,
        spec.z - Math.cos(spec.yaw) * gap,
      ] as [number, number, number],
      rotation: [0, spec.yaw + Math.PI, 0] as [number, number, number],
    },
    width: BOARD.boardWidth * 0.84,
    height: BOARD.boardHeight * 0.76,
    faceGap: gap,
  };
}

/** 四處史跡的日英雙語牌面文字（3D 牌面零中文，中文只留在 HUD 文案）。 */
export function odaibaParkRelicSignText(): Record<RelicId, { ja: string; en: string }> {
  return {
    cannon: ODAIBA_PARK_SIGNS.cannon,
    magazine: ODAIBA_PARK_SIGNS.magazine,
    jinya: ODAIBA_PARK_SIGNS.jinya,
    kamado: ODAIBA_PARK_SIGNS.kamado,
  };
}
