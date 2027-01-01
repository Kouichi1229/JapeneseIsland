"use client";

import type { ShrineCultureItem } from "@/features/culture/types";

export interface ShrineSelectorProps {
  shrines: ShrineCultureItem[];
  selectedId: string;
  collectedIds: ReadonlySet<string>;
  onSelect: (id: string) => void;
  onPreview: (id: string) => void;
}

/** 八座名社圖鑑：可選擇模擬巡禮對象，或直接預覽遊戲原創御朱印。 */
export default function ShrineSelector({ shrines, selectedId, collectedIds, onSelect, onPreview }: ShrineSelectorProps) {
  return <section className="shrine-catalog" aria-label="八座名社圖鑑">
    <div className="shrine-catalog-head">
      <div>
        <p className="eyebrow">SHRINE CATALOG · 神社図鑑</p>
        <h2>八座名社圖鑑</h2>
        <p className="shrine-catalog-copy">
          選擇一座神社作為模擬巡禮對象，完成參拜後可收藏該社的遊戲原創御朱印。本頁不代表玩家真的到訪該神社。
        </p>
      </div>
      <span className="shrine-catalog-count">已收藏 <b>{shrines.filter((shrine) => collectedIds.has(shrine.id)).length}</b> / {shrines.length}</span>
    </div>

    <div className="shrine-catalog-grid">
      {shrines.map((shrine) => {
        const collected = collectedIds.has(shrine.id);
        const selected = shrine.id === selectedId;
        return <article key={shrine.id} className={`shrine-card ${selected ? "is-selected" : ""} ${collected ? "is-collected" : ""}`}>
          <div className="shrine-card-body">
            <div className="shrine-card-mark">
              <span className="shrine-card-seal" aria-hidden="true">{collected ? "朱" : "印"}</span>
              {collected && <span className="shrine-card-badge">✓ 已收藏</span>}
            </div>
            <div className="shrine-card-info">
              <h3 lang="ja" className="font-jp">{shrine.nameJa}</h3>
              <p className="shrine-card-reading" lang="ja">{shrine.reading}</p>
              <p className="shrine-card-zh">{shrine.nameZh}・{shrine.locationZh}</p>
            </div>
          </div>
          <div className="shrine-card-tags">
            {shrine.blessings.map((blessing) => <span key={blessing}>{blessing}</span>)}
          </div>
          <p className="shrine-card-trivia">{shrine.triviaZh}</p>
          <footer>
            <button type="button" className="shrine-ghost-button" onClick={() => onPreview(shrine.id)}>🔍 預覽御朱印</button>
            <button type="button" className="shrine-primary-button" onClick={() => onSelect(shrine.id)}>
              {selected ? "✓ 已選擇" : "選擇參拜"}
            </button>
          </footer>
        </article>;
      })}
    </div>
  </section>;
}
