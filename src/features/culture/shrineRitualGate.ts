/**
 * 御朱印領取門檻：必須先在該神社完成參拜禮儀（手水 → 賽錢 → 搖鈴 → 二拜二拍手一拜）。
 *
 * 這是純函式，供 UI 與驗證腳本共用，確保「未參拜就收藏」在畫面與資料層都會被擋下。
 */

export type GoshuinGateState = "collected" | "ready" | "ritual-required";

export interface GoshuinGateInput {
  shrineId: string;
  collected: boolean;
  visitedShrineIds: readonly string[];
}

export const GOSHUIN_GATE_MESSAGES_ZH = {
  "ritual-required": "請先完成參拜祈願（手水 → 賽錢 → 搖鈴 → 二拜二拍手一拜），社務所才會蓋章頒發御朱印。",
  ready: "參拜已完成，社務所可以蓋章頒發這座神社的御朱印。",
  collected: "這枚御朱印已收藏在護照中。",
} as const;

export function isShrineRitualCompleted(visitedShrineIds: readonly string[], shrineId: string): boolean {
  return visitedShrineIds.includes(shrineId);
}

export function getGoshuinGateState({ shrineId, collected, visitedShrineIds }: GoshuinGateInput): GoshuinGateState {
  if (collected) return "collected";
  if (isShrineRitualCompleted(visitedShrineIds, shrineId)) return "ready";
  return "ritual-required";
}
