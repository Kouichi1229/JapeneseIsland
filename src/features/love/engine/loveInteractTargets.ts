/**
 * 戀愛心動島的互動熱點搜尋（純計算，不碰 React／three／i18n）。
 *
 * NPC、語錄漂流瓶、公告欄與御神籤共用同一組感應判定：先組出候選清單，
 * 再交給 `findNearest` 取最近且在感應半徑內的目標。在地化字串由呼叫端
 * 以 `labels` 傳入，因此本模組可以完全以純資料測試。
 */
import { LOVE_BENCH_SPOTS } from '../../../data/love/benchSpots';
import { findNearest, type WalkPoint, type WalkTarget } from '../../world/engine/walkSurface';

export const LOVE_INTERACT_RADIUS = {
  npc: 2.9,
  bottle: 2.2,
  bulletin: 3.2,
  omikuji: 3.4,
  bench: 2.5,
  ema: 3.0,
} as const;

/** 戀愛公告欄（心動廣場旁）。 */
export const LOVE_BULLETIN_SPOT = { x: 8.6, z: 29.5 } as const;
/** 結緣神社本殿屋簷下正宗金鈴鐺＋賽錢箱的搖鈴熱點。 */
export const LOVE_OMIKUJI_SPOT = { x: 0, z: -36.9 } as const;
/** 結緣神社境內左側的素雅白木繪馬架。 */
export const LOVE_EMA_SPOT = { x: -13, z: -31 } as const;

export type LoveInteractKind = 'npc' | 'bottle' | 'bulletin' | 'omikuji' | 'bench' | 'ema';

export type LoveInteractCandidate = WalkTarget & {
  kind: LoveInteractKind;
  /** 已在地化的動作按鈕文字。 */
  label: string;
  npcId?: string;
  bottleIndex?: number;
  /** 入座目標的長椅 ID；只有 kind === 'bench' 時有值。 */
  benchId?: string;
};

export type LoveInteractNpc = {
  id: string;
  name: string;
  /** 未即時回報座標時的預設站位 [x, z]。 */
  position: readonly [number, number];
};

export type LoveInteractLabels = {
  npc(name: string): string;
  bottle: string;
  bulletin: string;
  omikuji: string;
  bench: string;
  ema: string;
};

export type LoveInteractInput = {
  npcs: readonly LoveInteractNpc[];
  /** 場景每幀回報的即時 NPC 座標（巡遊中的角色會偏離預設站位）。 */
  npcPositions: Record<string, { x: number; z: number }>;
  bottles: readonly { x: number; z: number }[];
  labels: LoveInteractLabels;
};

export function buildLoveInteractCandidates({
  npcs,
  npcPositions,
  bottles,
  labels,
}: LoveInteractInput): LoveInteractCandidate[] {
  const candidates: LoveInteractCandidate[] = npcs.map((npc) => {
    const live = npcPositions[npc.id];
    return {
      id: `npc:${npc.id}`,
      kind: 'npc',
      npcId: npc.id,
      x: live ? live.x : npc.position[0],
      z: live ? live.z : npc.position[1],
      radius: LOVE_INTERACT_RADIUS.npc,
      label: labels.npc(npc.name),
    };
  });
  bottles.forEach((bottle, index) => {
    candidates.push({
      id: `bottle:${index}`,
      kind: 'bottle',
      bottleIndex: index,
      x: bottle.x,
      z: bottle.z,
      radius: LOVE_INTERACT_RADIUS.bottle,
      label: labels.bottle,
    });
  });
  candidates.push(
    {
      id: 'bulletin',
      kind: 'bulletin',
      x: LOVE_BULLETIN_SPOT.x,
      z: LOVE_BULLETIN_SPOT.z,
      radius: LOVE_INTERACT_RADIUS.bulletin,
      label: labels.bulletin,
    },
    {
      id: 'omikuji',
      kind: 'omikuji',
      x: LOVE_OMIKUJI_SPOT.x,
      z: LOVE_OMIKUJI_SPOT.z,
      radius: LOVE_INTERACT_RADIUS.omikuji,
      label: labels.omikuji,
    },
    {
      id: 'ema',
      kind: 'ema',
      x: LOVE_EMA_SPOT.x,
      z: LOVE_EMA_SPOT.z,
      radius: LOVE_INTERACT_RADIUS.ema,
      label: labels.ema,
    },
  );
  for (const spot of LOVE_BENCH_SPOTS) {
    candidates.push({
      id: `bench:${spot.id}`,
      kind: 'bench',
      benchId: spot.id,
      x: spot.x,
      z: spot.z,
      radius: LOVE_INTERACT_RADIUS.bench,
      label: labels.bench,
    });
  }
  return candidates;
}

/** 最近的感應目標；距離剛好等於半徑不算進入範圍。 */
export function findLoveTarget(
  actor: WalkPoint,
  candidates: readonly LoveInteractCandidate[],
): LoveInteractCandidate | null {
  return findNearest(actor, candidates);
}
