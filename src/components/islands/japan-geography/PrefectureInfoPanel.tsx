"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { findIslandShop } from "@/data/islandShops";
import { getRegion, getSpecialtyShopIslandIds } from "@/features/culture/selectors";
import type { PrefectureCultureItem } from "@/features/culture/types";
import { REGION_COLORS } from "./regionPalette";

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

/**
 * 縣市探索資訊卡。
 *
 * 資訊改以 Tab 分頁呈現（基本情報／美食與名勝／祭典與文化），避免卡片縱向過長；
 * 切換縣市時自動回到「基本情報」，讓玩家先看到道廳、面積與人口。
 *
 * 「前往特產店」只在兩個條件同時成立時出現（PRD §7.1）：
 * 1. `hasSpecialtyShop` 為 true
 * 2. `specialtyShopId` 能通過既有 `findIslandShop()` 驗證
 * 京都府有 4 間店，因此以 PREFECTURE_SHOP_ISLAND_IDS 列出所有已驗證分店。
 */
export default function PrefectureInfoPanel({ prefecture, explored, onClose }: PrefectureInfoPanelProps) {
  const [tab, setTab] = useState<InfoTabId>("basic");

  useEffect(() => {
    setTab("basic");
  }, [prefecture?.id]);

  if (!prefecture) {
    return <aside className="geo-info-panel geo-info-empty" aria-live="polite">
      <h2>縣市探索資訊卡</h2>
      <p>點擊 3D 地圖上的縣市 marker，或使用上方縣市清單，即可查看讀音、地方、美食與名勝。</p>
      <p className="geo-info-note">地圖為學習用示意圖，縣界與位置僅供辨識，不可作為行政或測量依據。</p>
    </aside>;
  }

  const region = getRegion(prefecture.regionId);
  const primaryShop = prefecture.hasSpecialtyShop && prefecture.specialtyShopId
    ? findIslandShop(prefecture.specialtyShopId)
    : undefined;
  const shopIslandIds = primaryShop ? getSpecialtyShopIslandIds(prefecture.id) : [];
  const regionColor = REGION_COLORS[prefecture.regionId];

  return <aside className="geo-info-panel" aria-live="polite">
    <button type="button" className="geo-info-close" onClick={onClose} aria-label="關閉縣市資訊卡">×</button>
    <p className="geo-info-region" style={{ borderColor: regionColor }}>
      <i style={{ background: regionColor }} aria-hidden="true" />
      <span lang="ja" className="font-jp">{region?.nameJa ?? prefecture.regionId}</span>
      <small>{region?.nameZh}</small>
    </p>
    <h2 lang="ja" className="font-jp">{prefecture.nameJa}</h2>
    <p className="geo-info-reading font-jp" lang="ja">{prefecture.reading}</p>
    <p className="geo-info-zh">{prefecture.nameZh}</p>
    <p className="geo-info-explored">{explored ? "✓ 已探索，已記錄到地理護照" : "尚未探索：本次點擊會記錄至地理護照"}</p>

    <div className="geo-info-tabs grid grid-cols-3" role="tablist" aria-label="縣市資訊分類">
      {INFO_TABS.map((item) => <button
        key={item.id}
        type="button"
        role="tab"
        id={`geo-info-tab-${item.id}`}
        aria-selected={tab === item.id}
        aria-controls={`geo-info-panel-${item.id}`}
        className={`geo-info-tab min-w-0 px-1.5 text-xs whitespace-nowrap ${tab === item.id ? "active" : ""}`}
        onClick={() => setTab(item.id)}
      >
        <span aria-hidden="true">{item.icon}</span>{item.label}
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
          <dd><span lang="ja" className="font-jp">{prefecture.capitalJa}</span><span>{prefecture.capitalZh}</span></dd>
        </div>
        <div className="geo-info-fact-pair">
          <div>
            <dt>面積</dt>
            <dd>約 {prefecture.areaKm2.toLocaleString("en-US")} km²</dd>
          </div>
          <div>
            <dt>人口</dt>
            <dd>{prefecture.populationApprox}</dd>
          </div>
        </div>
        <div>
          <dt>關鍵字</dt>
          <dd className="geo-info-tags">{prefecture.tags.map((tag) => <span key={tag}>{tag}</span>)}</dd>
        </div>
      </dl>}

      {tab === "food" && <dl className="geo-info-facts">
        <div>
          <dt>代表美食</dt>
          <dd>
            {prefecture.specialtyFood
              ? <><span lang="ja" className="font-jp">{prefecture.specialtyFood.nameJa}（{prefecture.specialtyFood.reading}）</span><span>{prefecture.specialtyFood.nameZh}</span><em>{prefecture.specialtyFood.descriptionZh}</em></>
              : <span className="geo-info-muted">資料整理中</span>}
          </dd>
        </div>
        <div>
          <dt>名勝</dt>
          <dd>
            <ul>
              {prefecture.famousSpots.slice(0, 3).map((spot) => <li key={spot.nameJa}>
                <strong lang="ja" className="font-jp">{spot.nameJa}</strong>（<span lang="ja" className="font-jp">{spot.reading}</span>）
                <span>{spot.nameZh}・{spot.descriptionZh}</span>
              </li>)}
            </ul>
          </dd>
        </div>
      </dl>}

      {tab === "culture" && <dl className="geo-info-facts">
        <div>
          <dt>代表祭典／活動</dt>
          <dd>
            <ul className="geo-info-festivals">
              {prefecture.festivals.map((festival) => <li key={festival.nameJa}>
                <strong lang="ja" className="font-jp">{festival.nameJa}</strong>（<span lang="ja" className="font-jp">{festival.reading}</span>）
                <span>{festival.nameZh}・{festival.descriptionZh}</span>
              </li>)}
            </ul>
          </dd>
        </div>
        {prefecture.silhouetteHintZh && <div>
          <dt>輪廓小知識</dt>
          <dd>{prefecture.silhouetteHintZh}<em lang="ja" className="font-jp">{prefecture.silhouetteHintJa}</em></dd>
        </div>}
        <div>
          <dt>地方</dt>
          <dd><span lang="ja" className="font-jp">{region?.nameJa}</span>・{region?.nameZh}</dd>
        </div>
      </dl>}
    </div>

    {primaryShop && shopIslandIds.length > 0 && <div className="geo-info-shop">
      <p>🏪 這座縣市有 {shopIslandIds.length} 間既有特產店</p>
      <div className="geo-info-shop-links">
        {shopIslandIds.map((islandId) => {
          const shop = findIslandShop(islandId);
          if (!shop) return null;
          return <Link key={islandId} href={`/?shop=${encodeURIComponent(islandId)}`} className="geo-shop-link">
            前往特產店・{shop.shopName}
            <small>{shop.prefecture}</small>
          </Link>;
        })}
      </div>
    </div>}
  </aside>;
}
