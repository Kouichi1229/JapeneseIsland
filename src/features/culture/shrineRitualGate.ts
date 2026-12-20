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

/**
 * 社務所蓋章門檻：3D 參道版本要求「參拜禮儀完成」且「境內專屬彩蛋完成」，
 * 才會頒發御朱印。純函式，供畫面與 verify:culture 共用。
 */
export type ShamushoGateState = "collected" | "ready" | "egg-required" | "ritual-required";

export interface ShamushoGateInput {
  collected: boolean;
  ritualCompleted: boolean;
  eggCompleted: boolean;
}

export const SHAMUSHO_GATE_MESSAGES_ZH = {
  "ritual-required": "請先完成參拜禮儀（鳥居一禮 → 手水舍 → 拜殿），社務所才會受理御朱印。",
  "egg-required": "參拜已完成，再到境內完成這座神社的專屬彩蛋，社務所就會蓋章頒發御朱印。",
  ready: "參拜與境內彩蛋都完成了，社務所可以蓋章頒發這座神社的御朱印。",
  collected: "這枚御朱印已收藏在《御朱印收藏冊》中。",
} as const;

export function isShrineEggCompleted(completedShrineEggIds: readonly string[], shrineId: string): boolean {
  return completedShrineEggIds.includes(shrineId);
}

export function getShamushoGateState({
  collected,
  ritualCompleted,
  eggCompleted,
}: ShamushoGateInput): ShamushoGateState {
  if (collected) return "collected";
  if (!ritualCompleted) return "ritual-required";
  if (!eggCompleted) return "egg-required";
  return "ready";
}
