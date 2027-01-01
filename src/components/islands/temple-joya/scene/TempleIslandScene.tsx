"use client";

/**
 * 「🏯 古剎・除夜鐘島」的 3D 場景組裝。
 *
 * 一條淺草寺式的中軸線由入口筆直往深處：雷門 → 仲見世通（紅白棚架店鋪＋石燈籠）
 * → 寶藏門 → 常香爐廣場 → 大本堂（雙層黑瓦飛簷）＋納經所；
 * 大本堂右前方立弁天山鐘樓，左後方立朱紅五重塔，四周是圓潤松樹林。
 * 尺寸與碰撞一律讀 `data/culture/templeIsland`／`templeSensojiPlan` 與
 * `features/culture/temple/engine`，元件內不硬寫座標。
 */
import type { TempleStepId } from "@/data/culture/templePilgrimage";
import TempleBellTower, { useTempleBellRig } from "./TempleBellTower";
import TempleCenser from "./TempleCenser";
import TempleHondo from "./TempleHondo";
import TempleHozomon from "./TempleHozomon";
import TempleNakamise from "./TempleNakamise";
import TempleNokyosho from "./TempleNokyosho";
import TemplePagoda from "./TemplePagoda";
import TemplePropField from "./TemplePropField";
import TempleSanmon from "./TempleSanmon";
import TempleSignatureLandmark from "./TempleSignatureLandmark";
import TempleStepMarkers from "./TempleStepMarkers";
import { TempleIslandPlatform, TempleStonePath } from "./TempleIslandTerrace";

export default function TempleIslandScene({
  strikeToken = 0,
  completedSteps = [],
  onSelectStep,
  templeName,
  templeId,
}: {
  /** 每次敲鐘遞增：撞木與梵鐘擺動、聲波光環都靠它觸發。 */
  strikeToken?: number;
  /** 已完成的參拜步驟（光圈顏色）。 */
  completedSteps?: readonly TempleStepId[];
  /** 點五步感應節點時，把玩家帶到該地標前。 */
  onSelectStep?: (stepId: TempleStepId) => void;
  /** 目前參拜的古剎名稱：大本堂掛牌會換成這座古剎。 */
  templeName?: string;
  /** 目前參拜的古剎 ID：大本堂前的專屬地標隨圖鑑切換。 */
  templeId?: string;
}) {
  // 鐘與撞木的擺動介面：108 除夜鐘互動直接沿用這組 ref。
  const rig = useTempleBellRig();
  return <group name="temple-island">
    <TempleIslandPlatform />
    <TempleStonePath />
    <TempleNakamise />
    <TempleSanmon />
    <TempleHozomon />
    <TempleCenser />
    <TempleBellTower rig={rig} strikeToken={strikeToken} />
    <TempleHondo templeName={templeName} />
    <TemplePagoda />
    <TempleNokyosho />
    <TempleSignatureLandmark templeId={templeId} />
    <TemplePropField />
    {onSelectStep && <TempleStepMarkers completedSteps={completedSteps} onSelectStep={onSelectStep} />}
  </group>;
}
