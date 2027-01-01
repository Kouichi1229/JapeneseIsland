"use client";

/**
 * 古剎御朱印彈窗：納經所領印後的祝賀畫面，也是圖鑑「預覽御朱印」的詳情頁。
 *
 * 左欄整張直式和紙御朱印（與 `specs/temple-goshuin-design.md` 完全一致的 SVG），
 * 右欄是古剎資料、收藏日期、免責聲明與前往納經所的入口。
 */
import { useEffect } from "react";
import TempleGoshuinSvg from "@/components/culture/templeGoshuin/TempleGoshuinSvg";
import JapaneseDateLabel from "@/components/culture/JapaneseDateLabel";
import {
  TEMPLE_GOSHUIN_DISCLAIMER,
  type TempleGoshuinItem,
} from "@/data/culture/templeGoshuin";
import { templeGoshuinCopy } from "@/data/culture/templeGoshuinCopy";
import { useI18n } from "@/i18n";

export default function TempleGoshuinModal({
  temple,
  collected,
  collectedAtISO,
  justClaimed = false,
  onClose,
  onGoToNokyosho,
}: {
  temple: TempleGoshuinItem;
  /** 這款御朱印是否已收進冒險者護照。 */
  collected: boolean;
  collectedAtISO?: string;
  /** 剛從納經所領印（顯示祝賀訊息）。 */
  justClaimed?: boolean;
  onClose: () => void;
  /** 尚未領印時，帶玩家前往納經所。 */
  onGoToNokyosho?: () => void;
}) {
  const { locale } = useI18n();
  const copy = templeGoshuinCopy(locale);
  const english = locale === "en";

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal shrine-goshuin-modal temple-goshuin-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="temple-goshuin-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label={copy.sealClose}>×</button>
      <div className="shrine-goshuin-layout">
        <div className="shrine-goshuin-art-col">
          <div className={`shrine-goshuin-figure temple-goshuin-figure ${collected ? "is-stamped" : "is-blank"}`}>
            <TempleGoshuinSvg id={temple.id} title={temple.nameJa} />
            {!collected && <span className="shrine-goshuin-blank-note" aria-hidden="true">{copy.cardLocked}</span>}
          </div>
        </div>

        <div className="shrine-goshuin-info-col">
          <p className="eyebrow">{copy.sealEyebrow}</p>
          <h2 id="temple-goshuin-title" lang="ja" className="font-jp">{temple.nameJa}</h2>
          <p className="shrine-goshuin-reading">
            <span lang="ja" className="font-jp">{temple.reading}</span>・{english ? temple.locationEn : temple.locationZh}
          </p>

          <p className="shrine-goshuin-date">
            {collected && collectedAtISO
              ? <>{copy.sealCollectedAt}<JapaneseDateLabel date={collectedAtISO} /></>
              : <>{copy.sealToday}<JapaneseDateLabel date={new Date()} /></>}
          </p>

          <p className={`shrine-goshuin-gate ${collected ? "collected" : "locked"}`} role="status">
            {collected ? copy.sealOwnedBadge : copy.sealLockedBadge}
          </p>

          {justClaimed && <p className="temple-goshuin-claimed" role="status">🎉 {copy.sealJustClaimed}</p>}
          {!collected && <p className="temple-goshuin-locked-hint">{copy.sealLockedHint}</p>}

          <p className="shrine-goshuin-disclaimer" role="note">
            ⚠️ {english ? TEMPLE_GOSHUIN_DISCLAIMER.en : TEMPLE_GOSHUIN_DISCLAIMER.zh}
          </p>

          <dl className="shrine-goshuin-facts">
            <div>
              <dt>{copy.factHighlights}</dt>
              <dd>{english ? temple.landmarkEn : temple.landmarkZh}</dd>
            </div>
            <div>
              <dt>{copy.factSealName}</dt>
              <dd lang="ja" className="font-jp">{temple.sealZh}</dd>
            </div>
            <div>
              <dt>{copy.factCultureNote}</dt>
              <dd>{english ? temple.triviaEn : temple.triviaZh}</dd>
            </div>
          </dl>

          <p className="temple-step-note">{copy.sealNote}</p>

          <div className="shrine-goshuin-actions">
            {!collected && onGoToNokyosho && <button type="button" className="shrine-primary-button" onClick={onGoToNokyosho}>
              {copy.sealGoNokyosho}
            </button>}
            <button type="button" className="shrine-ghost-button shrine-goshuin-close" onClick={onClose}>
              {copy.sealClose}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
