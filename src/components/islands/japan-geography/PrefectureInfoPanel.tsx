"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPrefectureIslands, getRegion } from "@/features/culture/selectors";
import { PREFECTURE_SHAPES } from "@/data/culture/prefectureShapes";
import type { LocalizedName, PrefectureCultureItem } from "@/features/culture/types";
import { REGION_COLORS } from "./regionPalette";
import { useLocalizedDataText } from "@/i18n/useLocalizedDataText";
import { useI18n } from "@/i18n";

export interface PrefectureInfoPanelProps {
  prefecture: PrefectureCultureItem | null;
  explored: boolean;
  onClose: () => void;
}

type InfoTabId = "basic" | "food" | "culture";

/** 新增 Tab 只需在陣列插入一項並在下方面板加一個分支。 */
const INFO_TABS: Array<{ id: InfoTabId; icon: string; label: string }> = [
  { id: "basic", icon: "🏛️", label: "基本情報" },
  { id: "food", icon: "🍱", label: "美食與名勝" },
  { id: "culture", icon: "🎎", label: "祭典與文化" },
];

/** 日文名稱＋振假名膠囊；中文譯名與日文相同時只顯示一次。 */
function NameWithReading({
  ja,
  reading,
  zh,
  heading = false,
}: {
  ja: string;
  reading?: string;
  zh?: string;
  heading?: boolean;
}) {
  const L = useLocalizedDataText();
  const zhText = L(zh);
  const showZh = Boolean(zhText) && zhText !== ja;
  return <span className="geo-name-inline">
    <ruby lang="ja" className={`font-jp ${heading ? "geo-name-ja" : "geo-name-item"}`}>
      {ja}
      {reading ? <rt className="geo-name-reading">{reading}</rt> : null}
    </ruby>
    {showZh && <span className="geo-name-zh">{zhText}</span>}
  </span>;
}

function ItemCard({ item, description }: { item: LocalizedName; description: string }) {
  const L = useLocalizedDataText();
  return <li className="geo-info-item-card">
    <NameWithReading ja={item.nameJa} reading={item.reading} zh={item.nameZh} />
    <p>{L(description)}</p>
  </li>;
}

/** 基本情報分頁的輪廓剪影小卡：左圖右文，沿用該縣市獨立的 viewBox，不與其他縣市共用座標。 */
function SilhouettePreview({
  prefecture,
  accent,
  regionName,
}: {
  prefecture: PrefectureCultureItem;
  accent: string;
  regionName?: string;
}) {
  const { t } = useI18n();
  const L = useLocalizedDataText();
  const shape = PREFECTURE_SHAPES.find((entry) => entry.prefectureId === prefecture.id);
  if (!shape) return null;

  const hintZh = prefecture.silhouetteHintZh?.trim()
    || prefecture.locationHintZh?.trim()
    || `所屬${regionName ?? "日本"}，觀察海岸線與邊界形狀以便在剪影猜謎中快速辨識`;

  return <div className="flex items-center gap-3.5 bg-white/45 rounded-2xl p-3 border border-stone-200/70">
    <div
      className="w-24 h-24 shrink-0 rounded-2xl p-2.5 overflow-hidden flex items-center justify-center"
      style={{
        background: "linear-gradient(160deg, #fdfaf1, #f4ecdc)",
        border: "3px solid #ffffff",
        boxShadow: "0 6px 16px rgba(80, 64, 42, 0.14), inset 0 0 0 1px rgba(176, 152, 112, 0.28)",
      }}
    >
      <svg
        viewBox={shape.viewBox}
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={t("{name} 輪廓剪影", { name: L(prefecture.nameZh) || prefecture.nameJa })}
        style={{ display: "block" }}
      >
        {shape.svgPaths.map((path, index) => <path
          key={index}
          d={path}
          fill={accent}
          fillOpacity={0.52}
          stroke="#ffffff"
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />)}
      </svg>
    </div>
    <div className="min-w-0 flex-1">
      <p className="m-0 text-[.72rem] font-extrabold tracking-[.06em]" style={{ color: "var(--geo-accent)" }}>
        {t("縣市輪廓特徵")}
      </p>
      <p className="m-0 mt-1 text-[.78rem] leading-relaxed" style={{ color: "var(--geo-muted)" }}>
        {L(hintZh)}
      </p>
    </div>
  </div>;
}

/**
 * 縣市探索資訊卡。
 *
 * 資訊以 Tab 分頁呈現（基本情報／美食與名勝／祭典與文化），避免卡片縱向過長。
 * 日文名稱與平假名讀音一律使用 <ruby> 排版，括號不會被拆成獨立換行區塊；
 * 日文與中文相同時只渲染一次（規格 §14.5）。
 *
 * 主題學習島傳送按鈕依 PREFECTURE_SHOP_ISLAND_IDS 列出（規格 §14.6），
 * 文案為「前往〔島嶼名稱〕（〔景點名稱〕）」，不再使用「特產店」字樣。
 */
export default function PrefectureInfoPanel({ prefecture, explored, onClose }: PrefectureInfoPanelProps) {
  const { t } = useI18n();
  const L = useLocalizedDataText();
  const [tab, setTab] = useState<InfoTabId>("basic");

  useEffect(() => {
    setTab("basic");
  }, [prefecture?.id]);

  if (!prefecture) {
    return <aside className="geo-info-panel geo-info-empty" aria-live="polite">
      <h2>{t("縣市探索資訊卡")}</h2>
      <p>{t("點擊 3D 地圖上的縣市 marker，或使用上方縣市清單，即可查看讀音、地方、美食與名勝。")}</p>
      <p className="geo-info-note">{t("地圖為學習用示意圖，縣界與位置僅供辨識，不可作為行政或測量依據。")}</p>
    </aside>;
  }

  const region = getRegion(prefecture.regionId);
  const themeIslands = getPrefectureIslands(prefecture.id);
  const regionColor = REGION_COLORS[prefecture.regionId];

  return <aside className="geo-info-panel" aria-live="polite">
    <span className="geo-info-sheet-handle" aria-hidden="true" />
    <button type="button" className="geo-info-close" onClick={onClose} aria-label={t("關閉縣市資訊卡")}>×</button>
    <p className="geo-info-region" style={{ borderColor: regionColor }}>
      <i style={{ background: regionColor }} aria-hidden="true" />
      <span lang="ja" className="font-jp">{region?.nameJa ?? prefecture.regionId}</span>
      {region?.nameZh && region.nameZh !== region.nameJa && <small>{region.nameZh}</small>}
    </p>
    <h2 className="text-2xl font-bold tracking-wide">
      <NameWithReading ja={prefecture.nameJa} reading={prefecture.reading} zh={prefecture.nameZh} heading />
    </h2>
    <p className="geo-info-explored">{explored ? t("✓ 已探索，已記錄到地理護照") : t("尚未探索：本次點擊會記錄至地理護照")}</p>

    <div className="geo-info-tabs" role="tablist" aria-label={t("縣市資訊分類")}>
      {INFO_TABS.map((item) => <button
        key={item.id}
        type="button"
        role="tab"
        id={`geo-info-tab-${item.id}`}
        aria-selected={tab === item.id}
        aria-controls={`geo-info-panel-${item.id}`}
        className={`geo-info-tab px-1.5 text-xs ${tab === item.id ? "active" : ""}`}
        onClick={() => setTab(item.id)}
      >
        <span aria-hidden="true">{item.icon}</span>{t(item.label)}
      </button>)}
    </div>

    <div
      className="geo-info-tab-body"
      role="tabpanel"
      id={`geo-info-panel-${tab}`}
      aria-labelledby={`geo-info-tab-${tab}`}
    >
      {tab === "basic" && <dl className="geo-info-facts">
        <div>
          <dt>道廳／縣廳所在地</dt>
          <dd className="text-sm leading-relaxed">
            <span className="geo-name-inline">
              <span lang="ja" className="font-jp geo-name-item">{prefecture.capitalJa}</span>
              {prefecture.capitalZh !== prefecture.capitalJa && <span className="geo-name-zh">{L(prefecture.capitalZh)}</span>}
            </span>
          </dd>
        </div>
        <div className="geo-info-fact-pair">
          <div>
            <dt>面積</dt>
            <dd>{t("約 {area} km²", { area: prefecture.areaKm2.toLocaleString("en-US") })}</dd>
          </div>
          <div>
            <dt>人口</dt>
            <dd>{L(prefecture.populationApprox)}</dd>
          </div>
        </div>
        <div>
          <dt>關鍵字</dt>
          <dd className="geo-info-tags">{prefecture.tags.map((tag) => <span key={tag}>{L(tag)}</span>)}</dd>
        </div>
        <div>
          <dt>縣市輪廓剪影</dt>
          <dd>
            <SilhouettePreview prefecture={prefecture} accent={regionColor} regionName={L(region?.nameZh) || region?.nameJa} />
          </dd>
        </div>
      </dl>}

      {tab === "food" && <dl className="geo-info-facts">
        <div>
          <dt>代表美食</dt>
          <dd>
            <ul className="geo-info-item-list">
              {prefecture.specialtyFood
                ? <ItemCard item={prefecture.specialtyFood} description={L(prefecture.specialtyFood.descriptionZh)} />
                : <li className="geo-info-item-card"><p>當地代表美食資料建置中。</p></li>}
            </ul>
          </dd>
        </div>
        <div>
          <dt>名勝</dt>
          <dd>
            <ul className="geo-info-item-list">
              {prefecture.famousSpots.slice(0, 3).map((spot) => <ItemCard key={spot.nameJa} item={spot} description={`${L(spot.descriptionZh)}｜${spot.quizHintJa}`} />)}
            </ul>
          </dd>
        </div>
      </dl>}

      {tab === "culture" && <dl className="geo-info-facts">
        <div>
          <dt>代表祭典／活動</dt>
          <dd>
            <ul className="geo-info-item-list">
              {prefecture.festivals.map((festival) => <ItemCard key={festival.nameJa} item={festival} description={L(festival.descriptionZh)} />)}
            </ul>
          </dd>
        </div>
        {prefecture.silhouetteHintZh && <div>
          <dt>輪廓小知識</dt>
          <dd className="geo-info-hint-card">
            <p>{L(prefecture.silhouetteHintZh)}</p>
            {prefecture.silhouetteHintJa && <p lang="ja" className="font-jp">{prefecture.silhouetteHintJa}</p>}
          </dd>
        </div>}
        {prefecture.locationHintZh && <div>
          <dt>方位線索</dt>
          <dd className="geo-info-hint-card">
            <p>{L(prefecture.locationHintZh)}</p>
            {prefecture.locationHintJa && <p lang="ja" className="font-jp">{prefecture.locationHintJa}</p>}
          </dd>
        </div>}
      </dl>}
    </div>

    {themeIslands.length > 0 && <div className="geo-info-islands">
      <p>🏝️ 此縣市設有主題學習島</p>
      <div className="geo-info-island-links">
        {themeIslands.map((island) => <Link
          key={island.id}
          href={`/?island=${encodeURIComponent(island.id)}`}
          className="geo-island-link"
        >
          <span>前往{island.name}（{island.landmarkName}）→</span>
          <small>{island.subtitle}</small>
        </Link>)}
      </div>
    </div>}
  </aside>;
}
