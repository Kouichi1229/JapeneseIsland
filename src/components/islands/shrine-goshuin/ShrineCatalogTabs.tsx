"use client";

/**
 * 神社・寺院文化島下方的圖鑑分頁：`⛩️ 八座名社（X/8）`｜`🏯 四大古剎（Y/4）`。
 *
 * 兩個分頁共用同一個切換列，切到古剎分頁時顯示四座原創致敬古剎與
 * 「除夜百八鐘・心願成就」特別紀念印；切回名社分頁就回到原本的八座神社圖鑑。
 * 分頁狀態留在這裡，頁面只負責把資料與動作傳進來。
 */
import { useState } from "react";
import type { ShrineCultureItem } from "@/features/culture/types";
import { TEMPLE_SHRINE_GOSHUIN, type TempleGoshuinId } from "@/data/culture/templeGoshuin";
import { templeGoshuinCopy, templeGoshuinFill } from "@/data/culture/templeGoshuinCopy";
import { templeShrineGoshuinCount } from "@/features/culture/temple/engine/templeGoshuinCollection";
import { useI18n } from "@/i18n";
import ShrineSelector from "./ShrineSelector";
import TempleSelector from "./TempleSelector";

export type ShrineCatalogTab = "shrines" | "temples";

export default function ShrineCatalogTabs({
  shrines,
  selectedShrineId,
  collectedShrineIds,
  onSelectShrine,
  onPreviewShrine,
  selectedTempleId,
  collectedGoshuinIds,
  onSelectTemple,
  onPreviewTemple,
}: {
  shrines: ShrineCultureItem[];
  selectedShrineId: string;
  collectedShrineIds: ReadonlySet<string>;
  onSelectShrine: (id: string) => void;
  onPreviewShrine: (id: string) => void;
  selectedTempleId: TempleGoshuinId;
  /** 冒險者護照裡既有的御朱印 ID（古剎收藏狀態來源）。 */
  collectedGoshuinIds: Iterable<string>;
  onSelectTemple: (id: TempleGoshuinId) => void;
  onPreviewTemple: (id: TempleGoshuinId) => void;
}) {
  const { locale } = useI18n();
  const copy = templeGoshuinCopy(locale);
  const [tab, setTab] = useState<ShrineCatalogTab>("shrines");
  const shrineDone = shrines.filter((shrine) => collectedShrineIds.has(shrine.id)).length;
  const templeDone = templeShrineGoshuinCount(collectedGoshuinIds);

  return <div className="shrine-catalog-tabs-wrap">
    <div className="shrine-catalog-tabs" role="tablist" aria-label={copy.catalogTitle}>
      <button
        type="button"
        role="tab"
        aria-selected={tab === "shrines"}
        className={`shrine-catalog-tab ${tab === "shrines" ? "is-active" : ""}`}
        onClick={() => setTab("shrines")}
      >
        {templeGoshuinFill(copy.tabShrinesCount, { done: shrineDone, total: shrines.length })}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={tab === "temples"}
        className={`shrine-catalog-tab ${tab === "temples" ? "is-active" : ""}`}
        onClick={() => setTab("temples")}
      >
        {templeGoshuinFill(copy.tabTemplesCount, { done: templeDone, total: TEMPLE_SHRINE_GOSHUIN.length })}
      </button>
    </div>

    {tab === "shrines"
      ? <ShrineSelector
        shrines={shrines}
        selectedId={selectedShrineId}
        collectedIds={collectedShrineIds}
        onSelect={onSelectShrine}
        onPreview={onPreviewShrine}
      />
      : <TempleSelector
        selectedId={selectedTempleId}
        collectedIds={collectedGoshuinIds}
        onSelect={onSelectTemple}
        onPreview={onPreviewTemple}
      />}
  </div>;
}
