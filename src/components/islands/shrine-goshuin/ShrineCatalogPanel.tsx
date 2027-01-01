"use client";

/**
 * 神社島的圖鑑區塊：頁面下方的八座名社圖鑑，以及「切換神社」按鈕打開的同一個圖鑑彈窗。
 *
 * 四大古剎圖鑑已隨古寺場景搬到「🏯 古剎・除夜鐘島」，神社島只留名社圖鑑，
 * 右側操作與圖鑑都不再混入寺廟內容。
 */
import type { ShrineCultureItem } from "@/features/culture/types";
import { templeGoshuinCopy } from "@/data/culture/templeGoshuinCopy";
import { useI18n } from "@/i18n";
import ShrineSelector from "./ShrineSelector";

export interface ShrineCatalogPanelProps {
  shrines: ShrineCultureItem[];
  selectedShrineId: string;
  collectedShrineIds: ReadonlySet<string>;
  onSelectShrine: (id: string) => void;
  onPreviewShrine: (id: string) => void;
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
  const selector = <ShrineSelector
    shrines={catalog.shrines}
    selectedId={catalog.selectedShrineId}
    collectedIds={catalog.collectedShrineIds}
    onSelect={catalog.onSelectShrine}
    onPreview={(id) => {
      onCloseCatalog();
      catalog.onPreviewShrine(id);
    }}
  />;

  return <>
    {selector}
    {catalogOpen && <div className="daily-modal-backdrop shrine-catalog-backdrop" role="presentation" onClick={onCloseCatalog}>
      <section
        className="daily-modal shrine-catalog-modal"
        role="dialog"
        aria-modal="true"
        aria-label={copy.catalogModalLabel}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="daily-modal-close" onClick={onCloseCatalog} aria-label={copy.sealClose}>×</button>
        {selector}
      </section>
    </div>}
  </>;
}
