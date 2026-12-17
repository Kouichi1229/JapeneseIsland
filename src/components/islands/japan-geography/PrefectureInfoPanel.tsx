"use client";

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

/**
 * 縣市探索資訊卡。
 *
 * 「前往特產店」只在兩個條件同時成立時出現（PRD §7.1）：
 * 1. `hasSpecialtyShop` 為 true
 * 2. `specialtyShopId` 能通過既有 `findIslandShop()` 驗證
 * 京都府有 4 間店，因此以 PREFECTURE_SHOP_ISLAND_IDS 列出所有已驗證分店。
 */
export default function PrefectureInfoPanel({ prefecture, explored, onClose }: PrefectureInfoPanelProps) {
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
      {region?.nameJa ?? prefecture.regionId}
      <small>{region?.nameZh}</small>
    </p>
    <h2>{prefecture.nameJa}</h2>
    <p className="geo-info-reading">{prefecture.reading}</p>
    <p className="geo-info-zh">{prefecture.nameZh}</p>
    <p className="geo-info-explored">{explored ? "✓ 已探索，已記錄到地理護照" : "尚未探索：本次點擊會記錄至地理護照"}</p>

    <dl className="geo-info-facts">
      <div>
        <dt>代表美食</dt>
        <dd>
          {prefecture.specialtyFood
            ? <>{prefecture.specialtyFood.nameJa}（{prefecture.specialtyFood.reading}）<span>{prefecture.specialtyFood.nameZh}</span><em>{prefecture.specialtyFood.descriptionZh}</em></>
            : <span className="geo-info-muted">資料整理中</span>}
        </dd>
      </div>
      <div>
        <dt>名勝</dt>
        <dd>
          <ul>
            {prefecture.famousSpots.slice(0, 3).map((spot) => <li key={spot.nameJa}>
              <strong>{spot.nameJa}</strong>（{spot.reading}）
              <span>{spot.nameZh}・{spot.descriptionZh}</span>
            </li>)}
          </ul>
        </dd>
      </div>
      <div>
        <dt>關鍵字</dt>
        <dd className="geo-info-tags">{prefecture.tags.map((tag) => <span key={tag}>{tag}</span>)}</dd>
      </div>
    </dl>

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
