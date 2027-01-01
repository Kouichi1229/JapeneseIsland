"use client";

/**
 * 四大古剎圖鑑：四座原創致敬古剎卡片＋「除夜百八鐘・心願成就」特別紀念印。
 *
 * 點卡片可切換目前參拜的寺院目標（大本堂掛牌同步換名），或直接預覽該古剎的
 * 和紙毛筆御朱印。四座古剎皆為日語文化學習原創示意，不是寺院官方授權商品。
 */
import {
  TEMPLE_GOSHUIN_DISCLAIMER,
  TEMPLE_JOYA_GOSHUIN,
  TEMPLE_SHRINE_GOSHUIN,
  type TempleGoshuinId,
  type TempleGoshuinItem,
} from "@/data/culture/templeGoshuin";
import { templeGoshuinCopy, templeGoshuinFill } from "@/data/culture/templeGoshuinCopy";
import { templeShrineGoshuinCount } from "@/features/culture/temple/engine/templeGoshuinCollection";
import { useI18n } from "@/i18n";
import TempleGoshuinSvg from "@/components/culture/templeGoshuin/TempleGoshuinSvg";

export default function TempleSelector({
  selectedId,
  collectedIds,
  onSelect,
  onPreview,
}: {
  selectedId: TempleGoshuinId;
  collectedIds: Iterable<string>;
  onSelect: (id: TempleGoshuinId) => void;
  onPreview: (id: TempleGoshuinId) => void;
}) {
  const { locale } = useI18n();
  const copy = templeGoshuinCopy(locale);
  const english = locale === "en";
  const collected = new Set(collectedIds);
  const done = templeShrineGoshuinCount(collected);
  const joyaOwned = collected.has(TEMPLE_JOYA_GOSHUIN.id);

  const card = (temple: TempleGoshuinItem) => {
    const owned = collected.has(temple.id);
    const selected = temple.id === selectedId && !temple.special;
    return <article
      key={temple.id}
      className={`shrine-card temple-card ${selected ? "is-selected" : ""} ${owned ? "is-collected" : ""}`}
      data-temple={temple.id}
    >
      <div className="shrine-card-body">
        <div className="temple-card-art" aria-hidden="true">
          <TempleGoshuinSvg id={temple.id} title={temple.nameJa} />
        </div>
        <div className="shrine-card-info">
          <h3 lang="ja" className="font-jp">{temple.nameJa}</h3>
          <p className="shrine-card-reading" lang="ja">{temple.reading}</p>
          <p className="shrine-card-zh">{english ? temple.nameEn : temple.nameZh}・{english ? temple.locationEn : temple.locationZh}</p>
        </div>
      </div>
      <div className="shrine-card-tags">
        <span>{english ? temple.landmarkEn : temple.landmarkZh}</span>
      </div>
      <p className="shrine-card-trivia">{english ? temple.triviaEn : temple.triviaZh}</p>
      <footer>
        <button type="button" className="shrine-ghost-button" onClick={() => onPreview(temple.id)}>
          {copy.cardPreview}
        </button>
        <button
          type="button"
          className="shrine-primary-button"
          onClick={() => onSelect(temple.id)}
          aria-pressed={selected}
        >
          {owned ? copy.cardCollected : selected ? copy.cardSelected : copy.cardSelect}
        </button>
      </footer>
    </article>;
  };

  return <section className="shrine-catalog temple-catalog" aria-label={copy.catalogTitle}>
    <div className="shrine-catalog-head">
      <div>
        <p className="eyebrow">{copy.catalogEyebrow}</p>
        <h2>{copy.catalogTitle}</h2>
        <p className="shrine-catalog-copy">{copy.catalogCopy}</p>
      </div>
      <span className="shrine-catalog-count">
        {templeGoshuinFill(copy.catalogCount, { done, total: TEMPLE_SHRINE_GOSHUIN.length })}
      </span>
    </div>

    <div className="shrine-catalog-grid temple-catalog-grid">
      {TEMPLE_SHRINE_GOSHUIN.map(card)}
    </div>

    <div className="temple-special-seal">
      <div className="temple-special-art" aria-hidden="true">
        <TempleGoshuinSvg id={TEMPLE_JOYA_GOSHUIN.id} title={TEMPLE_JOYA_GOSHUIN.nameJa} />
      </div>
      <div className="temple-special-body">
        <h3>{copy.catalogSpecialTitle}</h3>
        <p lang="ja" className="font-jp">{TEMPLE_JOYA_GOSHUIN.nameJa}</p>
        <p>{copy.catalogSpecialCopy}</p>
        <div className="temple-special-actions">
          <button type="button" className="shrine-ghost-button" onClick={() => onPreview(TEMPLE_JOYA_GOSHUIN.id)}>
            {copy.cardPreview}
          </button>
          <span className={`shrine-catalog-count ${joyaOwned ? "is-owned" : ""}`}>
            {joyaOwned ? copy.cardCollected : copy.cardLocked}
          </span>
        </div>
      </div>
    </div>

    <p className="goshuin-wall-disclaimer">
      ⚠️ {english ? TEMPLE_GOSHUIN_DISCLAIMER.en : TEMPLE_GOSHUIN_DISCLAIMER.zh}
    </p>
  </section>;
}
