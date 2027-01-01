"use client";

/**
 * 右區古寺領土的 3D 場景組裝。
 *
 * 由 `ShrineSceneContents` 掛在神社參道場景內（同一顆 Canvas、同一組光源），
 * 內容物：海峽、圓角島台、石板參道、和風連通橋、五大地標（風雷山門／常香爐／
 * 弁天山鐘樓／大本堂／納經所＋僧侶）與植物石燈籠。尺寸與碰撞一律讀
 * `data/culture/templeIsland` 與 `features/culture/temple/engine`。
 */
import type { TempleStepId } from "@/data/culture/templePilgrimage";
import TempleBellTower, { useTempleBellRig } from "./TempleBellTower";
import TempleCenser from "./TempleCenser";
import TempleHondo from "./TempleHondo";
import TempleNokyosho from "./TempleNokyosho";
import TemplePropField from "./TemplePropField";
import TempleSanmon from "./TempleSanmon";
import TempleStepMarkers from "./TempleStepMarkers";
import {
  TempleApproachPaving,
  TempleBridge,
  TempleIslandPlatform,
  TempleSeaChannel,
  TempleStonePath,
} from "./TempleIslandTerrace";

export default function TempleIslandScene({
  strikeToken = 0,
  completedSteps = [],
  onSelectStep,
  templeName,
}: {
  /** 每次敲鐘遞增：撞木與梵鐘擺動、聲波光環都靠它觸發。 */
  strikeToken?: number;
  /** 已完成的參拜步驟（光圈顏色）。 */
  completedSteps?: readonly TempleStepId[];
  /** 點古寺地標的感應節點時，把玩家帶到該地標前。 */
  onSelectStep?: (stepId: TempleStepId) => void;
  /** 目前參拜的古剎名稱：大本堂掛牌會換成這座古剎。 */
  templeName?: string;
}) {
  // 鐘與撞木的擺動介面：108 除夜鐘互動直接沿用這組 ref。
  const rig = useTempleBellRig();
  return <group name="temple-island">
    <TempleSeaChannel />
    <TempleIslandPlatform />
    <TempleStonePath />
    <TempleApproachPaving />
    <TempleBridge />
    <TempleSanmon />
    <TempleCenser />
    <TempleBellTower rig={rig} strikeToken={strikeToken} />
    <TempleHondo templeName={templeName} />
    <TempleNokyosho />
    <TemplePropField />
    {onSelectStep && <TempleStepMarkers completedSteps={completedSteps} onSelectStep={onSelectStep} />}
  </group>;
}
