"use client";

/**
 * 圖鑑區塊：頁面下方的分頁圖鑑，以及「切換神社」按鈕打開的同一個圖鑑彈窗。
 *
 * 兩處都掛 `ShrineCatalogTabs`，因此名社／古剎分頁在頁面上與彈窗裡都切得到；
 * 彈窗開關由頁面控制器持有，這裡只負責畫面。
 */
import type { ShrineCultureItem } from "@/features/culture/types";
import type { TempleGoshuinId } from "@/data/culture/templeGoshuin";
import { templeGoshuinCopy } from "@/data/culture/templeGoshuinCopy";
import { useI18n } from "@/i18n";
import ShrineCatalogTabs from "./ShrineCatalogTabs";

export interface ShrineCatalogPanelProps {
  shrines: ShrineCultureItem[];
  selectedShrineId: string;
  collectedShrineIds: ReadonlySet<string>;
  onSelectShrine: (id: string) => void;
  onPreviewShrine: (id: string) => void;
  selectedTempleId: TempleGoshuinId;
  collectedGoshuinIds: Iterable<string>;
  onSelectTemple: (id: TempleGoshuinId) => void;
  onPreviewTemple: (id: TempleGoshuinId) => void;
  catalogOpen: boolean;
  onCloseCatalog: () => void;
}

export default function ShrineCatalogPanel({
  catalogOpen,
  onCloseCatalog,
  ...catalog
}: ShrineCatalogPanelProps) {
  const { locale } = useI18n();
  const copy = templeGoshuinCopy(locale);
  // 從圖鑑彈窗點「預覽御朱印」時先關掉圖鑑，避免兩層彈窗疊在一起。
  const tabs = <ShrineCatalogTabs
    {...catalog}
    onPreviewShrine={(id) => { onCloseCatalog(); catalog.onPreviewShrine(id); }}
    onPreviewTemple={(id) => { onCloseCatalog(); catalog.onPreviewTemple(id); }}
  />;

  return <>
    {tabs}
    {catalogOpen && <div className="daily-modal-backdrop shrine-catalog-backdrop" role="presentation" onClick={onCloseCatalog}>
      <section
        className="daily-modal shrine-catalog-modal"
        role="dialog"
        aria-modal="true"
        aria-label={copy.catalogModalLabel}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="daily-modal-close" onClick={onCloseCatalog} aria-label={copy.sealClose}>×</button>
        {tabs}
      </section>
    </div>}
  </>;
}
