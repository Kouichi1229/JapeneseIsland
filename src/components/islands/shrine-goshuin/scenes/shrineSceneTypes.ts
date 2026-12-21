import type { MutableRefObject } from "react";
import type { ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import type { CharacterAppearance } from "@/types";
import type { EmaWish, ShrineCultureItem } from "@/features/culture/types";

export interface ShrineTeleportRequest {
  node: ShrineRouteNodeId;
  key: number;
}

export interface ShrineIslandSceneProps {
  mobile: boolean;
  /** 任一 2D Modal 開啟時停用 render loop，避免背景持續耗電。 */
  active: boolean;
  shrine: ShrineCultureItem;
  appearance: CharacterAppearance;
  currentNode: ShrineRouteNodeId;
  completedNodeIds: ShrineRouteNodeId[];
  /** 點擊右側動線時遞增；場景會把 Q 版角色移動到該節點。 */
  teleport: ShrineTeleportRequest | null;
  onReachNode: (node: ShrineRouteNodeId) => void;
  onNearNodeChange?: (node: ShrineRouteNodeId | null) => void;
  /** 虛擬搖桿推力（-1～1）；由頁面的 VirtualJoystick 寫入。 */
  virtualMoveRef?: MutableRefObject<{ x: number; y: number }>;
  emaWishes: EmaWish[];
  onOpenEmaRack: () => void;
  onOpenEmaWish: (wishId: string) => void;
}
