"use client";

/**
 * 「🏯 古剎・除夜鐘島」的 3D 場景組裝。
 *
 * 島台、參道鋪面、常香爐、納經所與五步感應圈是四座古剎共用的參拜動線；
 * 建築群則依 `templeId` **整組替換**，彼此不共用雷門與仲見世通：
 * ① 浅草・金龍古寺：風雷山門 → 仲見世通 → 寶藏門 → 大本堂 ＋ 弁天山鐘樓 ＋ 五重塔。
 * ② 京都・音羽古寺：仁王門 → 懸空清水舞台 ＋ 音羽三泉 ＋ 楓樹林。
 * ③ 奈良・大佛古寺：南大門 → 八角燈籠 → 盧舍那大佛殿 ＋ 大佛鼻孔木柱。
 * ④ 鎌倉・長谷古寺：山門 → 紫陽花參道 → 露天青銅大佛。
 *
 * 尺寸與碰撞一律讀 `data/culture/templeIsland`、`templeSensojiPlan`、
 * `templeGroups` 與 `features/culture/temple/engine`，元件內不硬寫座標。
 */
import type { TempleStepId } from "@/data/culture/templePilgrimage";
import { templeBuildingGroup, templePaving } from "@/data/culture/templeGroups";
import AsakusaTempleGroup from "./AsakusaTempleGroup";
import KamakuraTempleGroup from "./KamakuraTempleGroup";
import KyotoTempleGroup from "./KyotoTempleGroup";
import NaraTempleGroup from "./NaraTempleGroup";
import TempleCenser from "./TempleCenser";
import TempleNokyosho from "./TempleNokyosho";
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
  /** 目前參拜的古剎 ID：整座建築群隨圖鑑切換。 */
  templeId?: string;
}) {
  const group = templeBuildingGroup(templeId);
  return <group name="temple-island">
    <TempleIslandPlatform />
    <TempleStonePath paving={templePaving(group)} />
    {group === "asakusa-kinryu" && <AsakusaTempleGroup strikeToken={strikeToken} templeName={templeName} />}
    {group === "kyoto-otowa" && <KyotoTempleGroup />}
    {group === "nara-daibutsu" && <NaraTempleGroup />}
    {group === "kamakura-hase" && <KamakuraTempleGroup />}
    {/* 常香爐與納經所是四座古剎共用的參拜設施（第二步與第五步）。 */}
    <TempleCenser />
    <TempleNokyosho />
    {onSelectStep && <TempleStepMarkers completedSteps={completedSteps} onSelectStep={onSelectStep} />}
  </group>;
}
