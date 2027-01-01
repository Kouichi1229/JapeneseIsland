/**
 * 古寺五站「禮儀動作特寫」的專屬機位與角色站位（純計算／純資料）。
 *
 * 舊版特寫鏡頭從角色面向推算相對偏移（正面斜角 0.42 弧度、距離 4.6m），
 * 第 2～4 站的鏡頭因此會躲進常香爐爐體、鐘樓木柱與大本堂紅柱後面。
 * 這裡改成每一站各自寫死一組「開闊無遮擋」的相機座標與角色站位：
 *
 * - 相機座標是絕對世界座標，不再由角色面向推導，構圖固定可預期。
 * - `actorPos` 是演出時的角色站位（與感應圈落點重合，走路抵達即就位）。
 * - `actorFacing` 讓角色轉向鏡頭或轉向該地標；面向香爐、僧侶的站別用側面，
 *   其餘站別轉向鏡頭，雙手合十、撥煙與撞鐘的動作才不會被自己的身體擋住。
 *
 * `templeShotSightBlockers`／`templeShotCameraBlockers` 以島上的碰撞量體與道具
 * （含各自高度）做 3D 視線取樣，守門測試用同一份函式確認鏡頭到角色之間
 * 沒有任何建築、木柱、爐體或木牌卡在中間。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  TEMPLE_BLOCKS,
  TEMPLE_PROPS,
  type TempleBlockKind,
  type TemplePropKind,
} from '../../../../data/culture/templeIsland';
import { TEMPLE_STEP_ANCHORS, type TempleStepId } from '../../../../data/culture/templePilgrimage';
import { insideTempleIsland, templeIslandHeightAt, templeIslandWalkable } from './templeIslandWalk';

export interface TempleShotPoint {
  x: number;
  z: number;
}

export interface TempleGestureShot {
  step: TempleStepId;
  /** 演出時角色站的位置（與該站感應圈落點重合）。 */
  actorPos: TempleShotPoint;
  /** 角色面向（弧度，與步行控制器 `atan2(dx, dz)` 同一組約定）。 */
  actorFacing: number;
  /** 相機的絕對世界座標；Y 依各站需求寫死（1.55／1.55／1.8／1.75）。 */
  cameraPos: { x: number; y: number; z: number };
  /** 鏡頭對準角色腳底往上多少公尺（胸口高度）。 */
  lookHeight: number;
  /** 頭頂高度：視線取樣會同時檢查胸口與頭部兩個目標。 */
  headHeight: number;
}

/** 角色胸口與頭部高度（公尺）：Q 版三頭身，胸口約 1.05m、頭頂約 1.5m。 */
const CHEST_HEIGHT = 1.05;
const HEAD_HEIGHT = 1.5;

const FACING_WEST = -Math.PI / 2;
/** 面向常香爐（由站位斜看向爐心）。 */
const FACING_CENSER = Math.atan2(29.0 - 28.2, 5.0 - 3.4);
/** 面向納經所僧侶（僧侶站在櫃檯後方的 z = -0.62）。 */
const FACING_MONK = Math.PI;

/**
 * 第 1～5 站的專屬特寫機位。
 *
 * 1. 山門：角色站在雷門前的參道開闊處，鏡頭退到山門外側的參道正中央
 *    （Y = 1.55m），角色轉向鏡頭一禮，巨型燈籠山門成為背景。
 * 2. 常香爐：角色站在爐體斜前方的參道空地，面向香爐；鏡頭前移到
 *    **風雷山門內側、寶藏門與常香爐之間的開闊參道**（X = 27.48，Y = 1.55m），
 *    以正面斜角（與角色面向夾 40°）拍角色，山門屋頂、巨型燈籠與爐體都
 *    不會卡在鏡頭與角色之間。
 * 3. 鐘樓：鏡頭站在鐘樓木柱包圍圈之外的開闊空地（Y = 1.8m），由正面開口
 *    望進高台，角色在石階上轉向鏡頭推撞木，大鐘與聲波光環都在畫面裡。
 * 4. 大本堂：角色站在基壇上前方的賽錢箱外側平台，鏡頭退到階梯下方的廣場
 *    中央偏側（Y = 1.75m）拍角色合掌全身，屋簷與紅柱都不擋視線。
 * 5. 納經所：鏡頭站在櫃檯前走道的側邊，玩家與僧侶一左一右正面互動。
 */
export const TEMPLE_GESTURE_SHOTS: Record<TempleStepId, TempleGestureShot> = {
  sanmon: {
    step: 'sanmon',
    actorPos: { ...TEMPLE_STEP_ANCHORS.sanmon },
    actorFacing: FACING_WEST,
    cameraPos: { x: 15.85, y: 1.55, z: 5.0 },
    lookHeight: CHEST_HEIGHT,
    headHeight: HEAD_HEIGHT,
  },
  censer: {
    step: 'censer',
    actorPos: { ...TEMPLE_STEP_ANCHORS.censer },
    actorFacing: FACING_CENSER,
    cameraPos: { x: 27.48, y: 1.55, z: 6.42 },
    lookHeight: CHEST_HEIGHT,
    headHeight: HEAD_HEIGHT,
  },
  bellTower: {
    step: 'bellTower',
    actorPos: { ...TEMPLE_STEP_ANCHORS.bellTower },
    actorFacing: Math.atan2(28.0 - 29.0, 6.2 - 8.0),
    cameraPos: { x: 28.0, y: 1.8, z: 6.2 },
    lookHeight: CHEST_HEIGHT,
    headHeight: HEAD_HEIGHT,
  },
  hondo: {
    step: 'hondo',
    actorPos: { ...TEMPLE_STEP_ANCHORS.hondo },
    actorFacing: Math.atan2(28.4 - 31.5, 2.2 - 5.0),
    cameraPos: { x: 28.4, y: 1.75, z: 2.2 },
    lookHeight: CHEST_HEIGHT,
    headHeight: HEAD_HEIGHT,
  },
  nokyosho: {
    step: 'nokyosho',
    actorPos: { ...TEMPLE_STEP_ANCHORS.nokyosho },
    actorFacing: FACING_MONK,
    cameraPos: { x: 35.3, y: 1.55, z: 1.55 },
    lookHeight: CHEST_HEIGHT,
    headHeight: HEAD_HEIGHT,
  },
};

/** 取某一站的專屬特寫機位。 */
export function templeGestureShot(stepId: TempleStepId): TempleGestureShot {
  return TEMPLE_GESTURE_SHOTS[stepId];
}

/** 鏡頭對準的世界座標（角色腳底往上 `lookHeight`）。 */
export function templeShotLookAt(shot: TempleGestureShot, height = shot.lookHeight) {
  const feet = templeIslandHeightAt(shot.actorPos.x, shot.actorPos.z);
  return { x: shot.actorPos.x, y: feet + height, z: shot.actorPos.z };
}

/** 相機與角色之間的水平距離（公尺）。 */
export function templeShotDistance(shot: TempleGestureShot): number {
  return Math.hypot(shot.cameraPos.x - shot.actorPos.x, shot.cameraPos.z - shot.actorPos.z);
}

export interface TempleShotBox {
  id: string;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y0: number;
  y1: number;
}

/** 各種碰撞量體的實際高度（公尺）：屋身、木柱、石階護欄、櫃檯與香爐本體。 */
const BLOCK_HEIGHTS: Record<TempleBlockKind, number> = {
  building: 3.2,
  pillar: 4.2,
  railing: 0.95,
  counter: 1.15,
  censer: 1.4,
};

/** 各種道具的高度（公尺）：松樹冠、灌木、石燈籠與木牌。 */
const PROP_HEIGHTS: Record<TemplePropKind, number> = {
  tree: 3.4,
  shrub: 0.8,
  lantern: 1.7,
  sign: 2.3,
};

/** 島上所有會擋住鏡頭的立體量體（含底座高度與頂端高度）。 */
export function templeShotOccluders(): TempleShotBox[] {
  const blocks = TEMPLE_BLOCKS.map((block) => {
    const base = templeIslandHeightAt((block.rect.x0 + block.rect.x1) / 2, (block.rect.z0 + block.rect.z1) / 2);
    return {
      id: block.id,
      ...block.rect,
      y0: base,
      y1: base + BLOCK_HEIGHTS[block.kind],
    };
  });
  const props = TEMPLE_PROPS.map((prop) => {
    const top = prop.height ?? PROP_HEIGHTS[prop.kind];
    const base = templeIslandHeightAt(prop.x, prop.z);
    return {
      id: prop.id,
      x0: prop.x - prop.radius,
      x1: prop.x + prop.radius,
      z0: prop.z - prop.radius,
      z1: prop.z + prop.radius,
      y0: base,
      y1: base + top,
    };
  });
  return [...blocks, ...props];
}

function insideBox(point: { x: number; y: number; z: number }, box: TempleShotBox, pad = 0): boolean {
  return point.x > box.x0 - pad && point.x < box.x1 + pad
    && point.z > box.z0 - pad && point.z < box.z1 + pad
    && point.y > box.y0 - pad && point.y < box.y1 + pad;
}

/** 視線取樣間距（公尺）：比任何量體的最薄斷面（0.14m 護欄）還細。 */
const SIGHT_STEP = 0.04;

/** 從相機到某個瞄準點之間擋在中線上的量體 ID。 */
export function templeShotSightBlockers(
  shot: TempleGestureShot,
  height = shot.lookHeight,
): string[] {
  const target = templeShotLookAt(shot, height);
  const from = shot.cameraPos;
  const distance = Math.hypot(target.x - from.x, target.y - from.y, target.z - from.z);
  const samples = Math.max(1, Math.ceil(distance / SIGHT_STEP));
  const boxes = templeShotOccluders();
  const hits = new Set<string>();
  for (let index = 1; index <= samples; index += 1) {
    const t = index / samples;
    const point = {
      x: from.x + (target.x - from.x) * t,
      y: from.y + (target.y - from.y) * t,
      z: from.z + (target.z - from.z) * t,
    };
    for (const box of boxes) {
      if (insideBox(point, box)) hits.add(box.id);
    }
  }
  return [...hits];
}

/** 相機本身是否陷在量體裡（含 0.05m 淨距）。 */
export function templeShotCameraBlockers(shot: TempleGestureShot): string[] {
  const boxes = templeShotOccluders();
  return boxes.filter((box) => insideBox(shot.cameraPos, box, 0.05)).map((box) => box.id);
}

/** 相機是否立在古剎島台內（鏡頭不會掉到海上）。 */
export function templeShotCameraOnIsland(shot: TempleGestureShot): boolean {
  return insideTempleIsland(shot.cameraPos.x, shot.cameraPos.z, 0.2);
}

/** 角色站位是否踩得到（走路抵達的落點必須是可站立地面）。 */
export function templeShotActorStandable(shot: TempleGestureShot): boolean {
  return templeIslandWalkable(shot.actorPos.x, shot.actorPos.z);
}

/** 一站的機位稽核結果：空陣列代表「開闊無遮擋」。 */
export function templeShotProblems(shot: TempleGestureShot): string[] {
  const problems: string[] = [];
  if (!templeShotActorStandable(shot)) problems.push(`${shot.step}: 角色站位站不住`);
  if (!templeShotCameraOnIsland(shot)) problems.push(`${shot.step}: 相機跑到島外`);
  for (const id of templeShotCameraBlockers(shot)) problems.push(`${shot.step}: 相機陷在 ${id} 裡`);
  for (const id of templeShotSightBlockers(shot, shot.lookHeight)) problems.push(`${shot.step}: 胸口視線被 ${id} 擋住`);
  for (const id of templeShotSightBlockers(shot, shot.headHeight)) problems.push(`${shot.step}: 頭部視線被 ${id} 擋住`);
  return problems;
}
