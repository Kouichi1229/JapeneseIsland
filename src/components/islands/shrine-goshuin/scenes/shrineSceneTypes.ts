import type { MutableRefObject } from "react";
import type { ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import type { TempleStepId } from "@/data/culture/templePilgrimage";
import type { CharacterAppearance } from "@/types";
import type { EmaWish, ShrineCultureItem } from "@/features/culture/types";
import type { TempleGestureCue } from "@/features/culture/temple/hooks/useTempleWorship";
import type { WorshipMode } from "@/features/culture/temple/engine/templeWorshipMode";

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
  /** 神佛雙模式：玩家跨過連通橋、踏上古寺島台時回報 temple。 */
  onWorshipModeChange?: (mode: WorshipMode) => void;
  /** 走進古寺五步的感應圈時回報該步驟。 */
  onReachTempleStep?: (stepId: TempleStepId) => void;
  /** 點右側古寺動線時遞增；場景會把角色帶到該地標前。 */
  templeTeleport?: { step: TempleStepId; key: number } | null;
  /** 已完成的古寺步驟（地面光圈顏色）。 */
  templeCompletedSteps?: readonly TempleStepId[];
  /** 點古寺地標的 3D 感應節點。 */
  onSelectTempleStep?: (stepId: TempleStepId) => void;
  /** 108 除夜鐘：每次敲鐘遞增，撞木與聲波光環靠它觸發。 */
  templeStrikeToken?: number;
  /** 玩家目前的 3D 禮儀動作（山門鞠躬、撥煙、合掌…）。 */
  gesture?: TempleGestureCue | null;
  /** 目前參拜的古剎名稱（大本堂掛牌同步顯示）。 */
  templeName?: string;
}
