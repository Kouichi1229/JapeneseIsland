"use client";

import { JAPAN_REGIONS, getPrefecturesByRegion } from "@/features/culture/selectors";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
import { REGION_PASTEL_COLORS } from "./regionPalette";
import { useI18n } from "@/i18n";

export interface RegionSelectorProps {
  focusRegion: JapanRegionId | null;
  onFocus: (region: JapanRegionId | null) => void;
  selectedId: PrefectureId | null;
  onSelect: (id: PrefectureId) => void;
  exploredIds: PrefectureId[];
}

/**
 * 八大地方圖例與 2D 縣市清單。
 *
 * 3D marker 在關東等密集區域只有 0.4 個世界單位間距，手機點擊難以精準命中；
 * 這裡提供 44px 以上的按鈕作為觸控與鍵盤的替代入口（PRD §6.2「不可只依賴 hover」）。
 */
export default function RegionSelector({ focusRegion, onFocus, selectedId, onSelect, exploredIds }: RegionSelectorProps) {
  const { t } = useI18n();
  const exploredSet = new Set(exploredIds);
  const prefectures = focusRegion
    ? getPrefecturesByRegion(focusRegion)
    : JAPAN_REGIONS.flatMap((region) => getPrefecturesByRegion(region.id));

  return <section className="geo-region-selector" aria-label={t("八大地方與縣市選單")}>
    <div className="geo-region-buttons" role="group" aria-label={t("八大地方篩選")}>
      <button
        type="button"
        className={`geo-region-button ${focusRegion === null ? "active" : ""}`}
        aria-pressed={focusRegion === null}
        onClick={() => onFocus(null)}
      >
        {t("全部 47")}
      </button>
      {JAPAN_REGIONS.map((region) => <button
        key={region.id}
        type="button"
        className={`geo-region-button ${focusRegion === region.id ? "active" : ""}`}
        aria-pressed={focusRegion === region.id}
        onClick={() => onFocus(focusRegion === region.id ? null : region.id)}
      >
        <i style={{ background: REGION_PASTEL_COLORS[region.id] }} aria-hidden="true" />
        <span lang="ja" className="font-jp">{region.nameJa}</span>
        <small>{region.prefectureIds.length}</small>
      </button>)}
    </div>

    <div className="geo-prefecture-chips" role="group" aria-label={t("縣市清單")}>
      {prefectures.map((prefecture) => <button
        key={prefecture.id}
        type="button"
        className={`geo-prefecture-chip ${selectedId === prefecture.id ? "active" : ""}`}
        aria-pressed={selectedId === prefecture.id}
        onClick={() => onSelect(prefecture.id)}
      >
        <i style={{ background: REGION_PASTEL_COLORS[prefecture.regionId] }} aria-hidden="true" />
        <span lang="ja" className="font-jp">{prefecture.nameJa}</span>
        {exploredSet.has(prefecture.id) && <span aria-label={t("已探索")}>✓</span>}
      </button>)}
    </div>
  </section>;
}
