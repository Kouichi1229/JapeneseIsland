/**
 * 御台場沙盒「咖啡廳座椅」的標準結構（純數學／純幾何，禁 three／React）。
 *
 * 四支椅腳垂直落在甲板頂面 → 椅墊緊貼椅腳頂端 → 兩根垂直椅背支柱從椅墊後緣
 * 向上延伸並接住靠背板；靠背板正面（法線）一律朝著圓桌中心，左右完全對稱。
 *
 * 舊版把靠背板寫成「薄板但斷面方向轉了 90°」（`box(0.4, 0.44, 0.05)` 卻擺在椅子側邊），
 * 圓桌方向看過去只剩一條 5cm 的細邊、板子又沒有支柱連接，看起來就是椅背歪在側邊
 * 懸空貼著椅墊。這裡把座椅的每一根桿件都寫成同一個局部座標系：
 * ・局部 +X＝左右（椅墊寬度方向，左右對稱的鏡射軸是 X＝0）；
 * ・局部 +Z＝從圓桌往椅背後方的方向（`yaw` 讓 +Z 精準背對圓桌）；
 * ・局部 +Y＝世界 +Y（所有椅腳與支柱都垂直）。
 */
import { ODAIBA_PARK_COLORS as C } from '../../../data/world/odaibaParkLayout';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';

/** 標準咖啡廳座椅的尺寸（公尺）：椅面 0.45m、椅腳 0.42m、靠背再高 0.46m。 */
export const CAFE_CHAIR = {
  seatWidth: 0.42,
  seatDepth: 0.42,
  seatThickness: 0.05,
  legHeight: 0.42,
  legSize: 0.035,
  legInset: 0.04,
  backPostSize: 0.035,
  backPostHeight: 0.46,
  backInset: 0.04,
  backPanelHeight: 0.3,
  backPanelThickness: 0.04,
  backPanelTopGap: 0.02,
} as const;

export type CafeChairBox = {
  /** 局部 +X（左右）座標、局部 +Z（靠背後方）座標與世界 Y 座標。 */
  u: number;
  w: number;
  y: number;
  scale: readonly [number, number, number];
};

export type CafeChair = {
  id: string;
  /** 椅墊中心的世界座標。 */
  x: number;
  z: number;
  deckY: number;
  /** 從椅子指向圓桌中心的單位向量（靠背板正面就朝這個方向）。 */
  facing: readonly [number, number];
  /** 局部 +Z（椅背後方）＝`−facing`；牌面法線公式 `(sin yaw, cos yaw)`。 */
  yaw: number;
  seatTopY: number;
  legs: CafeChairBox[];
  backPosts: CafeChairBox[];
  backPanel: CafeChairBox;
};

const UNIT_BOX = geo.box(1, 1, 1);

/**
 * 座椅的 `yaw`：讓局部 +Z（`(sin yaw, cos yaw)`）精準背對圓桌中心，
 * 靠背板正面（局部 −Z）因此正對桌面，左右也不需要額外鏡射。
 */
export function cafeChairYaw(facing: readonly [number, number]): number {
  return Math.atan2(-facing[0], -facing[1]);
}

/**
 * 一張標準咖啡廳座椅的完整骨架（純座標，不含顏色）。
 *
 * `deckY` 是甲板頂面高度：四支椅腳的底面＝`deckY`、椅墊底面＝椅腳頂面、
 * 兩根支柱的底面＝椅墊頂面，全部實體相接，沒有任何懸空或歪斜。
 */
export function odaibaParkCafeChair({
  id,
  x,
  z,
  deckY,
  facing,
}: {
  id: string;
  x: number;
  z: number;
  deckY: number;
  facing: readonly [number, number];
}): CafeChair {
  const chair = CAFE_CHAIR;
  const yaw = cafeChairYaw(facing);
  const seatTopY = deckY + chair.legHeight + chair.seatThickness;
  const halfW = chair.seatWidth / 2 - chair.legInset;
  const halfD = chair.seatDepth / 2 - chair.legInset;
  const legs: CafeChairBox[] = [-1, 1].flatMap((sideU) => [-1, 1].map((sideW) => ({
    u: sideU * halfW,
    w: sideW * halfD,
    y: deckY + chair.legHeight / 2,
    scale: [chair.legSize, chair.legHeight, chair.legSize] as const,
  })));
  const postU = chair.seatWidth / 2 - chair.backInset;
  const postW = chair.seatDepth / 2 - chair.backInset;
  const backPosts: CafeChairBox[] = [-1, 1].map((sideU) => ({
    u: sideU * postU,
    w: postW,
    y: seatTopY + chair.backPostHeight / 2,
    scale: [chair.backPostSize, chair.backPostHeight, chair.backPostSize] as const,
  }));
  const panelTop = seatTopY + chair.backPostHeight - chair.backPanelTopGap;
  const backPanel: CafeChairBox = {
    u: 0,
    // 靠背板貼在兩根支柱的前面（朝圓桌那一側），板厚與支柱實體相接。
    w: postW - chair.backPostSize / 2 - chair.backPanelThickness / 2,
    y: panelTop - chair.backPanelHeight / 2,
    // 靠背板寬度＝兩根支柱的外緣跨距（板子兩端與支柱側面齊平，不多出一截）。
    scale: [postU * 2 + chair.backPostSize, chair.backPanelHeight, chair.backPanelThickness] as const,
  };
  return {
    id,
    x,
    z,
    deckY,
    facing,
    yaw,
    seatTopY,
    legs,
    backPosts,
    backPanel,
  };
}

/** 一組咖啡座（圓桌左右各一張椅子），兩張椅子都正對桌面中心。 */
export function odaibaParkCafeChairs({
  id,
  x,
  z,
  deckY,
  chairOffset,
}: {
  id: string;
  x: number;
  z: number;
  deckY: number;
  chairOffset: number;
}): CafeChair[] {
  return [-1, 1].map((side) => odaibaParkCafeChair({
    id: `${id}-${side < 0 ? 'west' : 'east'}`,
    x: x + side * chairOffset,
    z,
    deckY,
    facing: [-side, 0] as const,
  }));
}

/** 局部座標 `(u, w)` → 世界座標（局部 +X＝左右、局部 +Z＝靠背後方）。 */
export function cafeChairPoint(chair: CafeChair, u: number, w: number): readonly [number, number] {
  const cos = Math.cos(chair.yaw);
  const sin = Math.sin(chair.yaw);
  return [chair.x + u * cos + w * sin, chair.z - u * sin + w * cos] as const;
}

/** 一張座椅的全部幾何片段（椅腳、椅墊、兩根椅背支柱與靠背板）。 */
export function odaibaParkCafeChairParts(chair: CafeChair): PartGroup[] {
  const rotation: PartVec3 = [0, chair.yaw, 0];
  const poses = (boxes: readonly CafeChairBox[]) => boxes.map((box) => {
    const [px, pz] = cafeChairPoint(chair, box.u, box.w);
    return { position: [px, box.y, pz] as PartVec3, rotation, scale: box.scale as PartVec3 };
  });
  const panels = poses([chair.backPanel]);
  return [
    part(UNIT_BOX, mat(C.stoneDark, { roughness: 0.7, metalness: 0.25 }), poses(chair.legs)),
    part(UNIT_BOX, mat(C.woodLight, { roughness: 0.88, flatShading: true }), poses([{
      u: 0,
      w: 0,
      y: chair.seatTopY - CAFE_CHAIR.seatThickness / 2,
      scale: [CAFE_CHAIR.seatWidth, CAFE_CHAIR.seatThickness, CAFE_CHAIR.seatDepth] as const,
    }]), { castShadow: true }),
    part(UNIT_BOX, mat(C.stoneDark, { roughness: 0.7, metalness: 0.25 }), poses(chair.backPosts)),
    part(UNIT_BOX, mat(C.woodLight, { roughness: 0.88, flatShading: true }), panels, { castShadow: true }),
  ];
}

/**
 * 座椅結構稽核（守門測試要求空陣列）：
 * ① 四支椅腳垂直落地（底面＝甲板頂面）且頂住椅墊；
 * ② 兩根椅背支柱從椅墊頂面往上長、左右對稱；
 * ③ 靠背板完整貼在支柱上（沒有懸空縫隙）且左右置中；
 * ④ 靠背板正面朝圓桌中心（不是歪在椅子側邊）；
 * ⑤ 座面高度落在正常家具比例內（0.35～0.5m）。
 */
export function odaibaParkCafeChairAudit(chairs: readonly CafeChair[]): string[] {
  const problems: string[] = [];
  const chair = CAFE_CHAIR;
  for (const seat of chairs) {
    const label = seat.id;
    if (Math.abs(seat.seatTopY - seat.deckY - chair.legHeight - chair.seatThickness) > 1e-9) {
      problems.push(`${label} 的椅墊沒有緊貼椅腳頂端`);
    }
    if (seat.seatTopY - seat.deckY < 0.35 || seat.seatTopY - seat.deckY > 0.5) {
      problems.push(`${label} 的座面高度 ${(seat.seatTopY - seat.deckY).toFixed(2)}m 不符正常比例`);
    }
    if (seat.legs.length !== 4) problems.push(`${label} 的椅腳不是四支`);
    for (const leg of seat.legs) {
      const base = leg.y - leg.scale[1] / 2;
      const top = leg.y + leg.scale[1] / 2;
      if (Math.abs(base - seat.deckY) > 1e-9) problems.push(`${label} 的椅腳沒有落在甲板頂面`);
      if (Math.abs(top - (seat.seatTopY - chair.seatThickness)) > 1e-9) problems.push(`${label} 的椅腳沒有頂住椅墊`);
      if (Math.abs(leg.scale[0] - leg.scale[2]) > 1e-9) problems.push(`${label} 的椅腳斷面不是方形`);
    }
    if (seat.backPosts.length !== 2) problems.push(`${label} 的椅背支柱不是兩根`);
    const [left, right] = seat.backPosts;
    if (!left || !right) continue;
    if (Math.abs(left.u + right.u) > 1e-9 || Math.abs(left.w - right.w) > 1e-9) problems.push(`${label} 的椅背支柱左右不對稱`);
    for (const post of seat.backPosts) {
      const base = post.y - post.scale[1] / 2;
      if (Math.abs(base - seat.seatTopY) > 1e-9) problems.push(`${label} 的椅背支柱沒有從椅墊後緣長出來`);
      if (post.w < 0) problems.push(`${label} 的椅背支柱長在椅墊前緣（會撞到圓桌）`);
    }
    const panel = seat.backPanel;
    const panelTop = panel.y + panel.scale[1] / 2;
    const panelBottom = panel.y - panel.scale[1] / 2;
    const postTop = Math.max(left.y + left.scale[1] / 2, right.y + right.scale[1] / 2);
    if (panelTop > postTop + 1e-9) problems.push(`${label} 的靠背板凸出支柱頂端（懸空）`);
    if (panelBottom < seat.seatTopY) problems.push(`${label} 的靠背板陷進椅墊`);
    if (Math.abs(panel.u) > 1e-9) problems.push(`${label} 的靠背板沒有左右置中`);
    if (panel.scale[0] > Math.abs(left.u) * 2 + left.scale[0] + 1e-9) problems.push(`${label} 的靠背板比兩根支柱還寬`);
    // 靠背板厚度方向必須與支柱相接（板子貼在支柱前面，兩者實體重疊）。
    const postFront = left.w - left.scale[2] / 2;
    const panelBack = panel.w + panel.scale[2] / 2;
    if (panelBack < postFront - 1e-9) problems.push(`${label} 的靠背板與支柱之間有空隙`);
    if (panel.w > left.w) problems.push(`${label} 的靠背板跑到支柱後面（方向寫反）`);
    // 靠背板正面（局部 −Z＝朝圓桌）必須正對圓桌中心。
    const frontNormal: readonly [number, number] = [-Math.sin(seat.yaw), -Math.cos(seat.yaw)];
    const dot = frontNormal[0] * seat.facing[0] + frontNormal[1] * seat.facing[1];
    if (dot < 0.999) problems.push(`${label} 的椅背沒有正對圓桌中心（歪斜 ${(Math.acos(Math.min(1, dot)) * 180 / Math.PI).toFixed(1)}°）`);
  }
  return problems;
}
