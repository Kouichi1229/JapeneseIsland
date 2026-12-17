"use client";

import { useEffect, useMemo } from "react";
import GoshuinSvg from "@/components/culture/GoshuinSvg";
import JapaneseDateLabel from "@/components/culture/JapaneseDateLabel";
import { GOSHUIN_DISCLAIMER_ZH } from "@/features/culture/constants";
import { toReiwaLabel } from "@/features/culture/date/japaneseEra";
import type { GoshuinRecord, ShrineCultureItem } from "@/features/culture/types";
import GoshuinCollectionButton from "./GoshuinCollectionButton";

export interface GoshuinPreviewProps {
  shrine: ShrineCultureItem;
  collectedRecord?: GoshuinRecord;
  onClose: () => void;
  onCollect: () => Promise<{ ok: boolean; reason?: string }>;
}

/** 御朱印放大檢視：安全 SVG 預覽、令和日期、文化說明與收藏按鈕。 */
export default function GoshuinPreview({ shrine, collectedRecord, onClose, onCollect }: GoshuinPreviewProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const previewEraLabel = useMemo(() => {
    if (collectedRecord) return collectedRecord.eraLabel;
    try {
      return toReiwaLabel(new Date());
    } catch {
      return "令和以前";
    }
  }, [collectedRecord]);

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal shrine-goshuin-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shrine-goshuin-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉御朱印預覽">×</button>
      <p className="eyebrow">GOSHUIN · 御朱印</p>
      <h2 id="shrine-goshuin-title">{shrine.nameJa}</h2>
      <p className="shrine-goshuin-reading">{shrine.reading}・{shrine.locationZh}</p>

      <div className="shrine-goshuin-figure">
        <GoshuinSvg
          style={shrine.goshuinStyle}
          eraLabel={previewEraLabel}
          title={shrine.nameJa}
        />
      </div>

      <p className="shrine-goshuin-date">
        {collectedRecord
          ? <>收藏日期：<JapaneseDateLabel date={collectedRecord.collectedAtISO} /></>
          : <>今日日期：<JapaneseDateLabel date={new Date()} /></>}
      </p>

      <p className="shrine-goshuin-disclaimer" role="note">⚠️ {GOSHUIN_DISCLAIMER_ZH}</p>

      <dl className="shrine-goshuin-facts">
        <div>
          <dt>御利益關鍵字</dt>
          <dd>{shrine.blessings.join("・")}</dd>
        </div>
        <div>
          <dt>文化小知識</dt>
          <dd>{shrine.triviaZh}</dd>
        </div>
        <div>
          <dt>參拜提醒</dt>
          <dd>{shrine.etiquetteNoteZh}</dd>
        </div>
        <div>
          <dt>印面元素</dt>
          <dd>{shrine.goshuinStyle.motif}（本站原創向量）</dd>
        </div>
      </dl>

      <GoshuinCollectionButton
        shrineId={shrine.id}
        collected={Boolean(collectedRecord)}
        collectedEraLabel={collectedRecord?.eraLabel}
        collectedAtISO={collectedRecord?.collectedAtISO}
        onCollect={onCollect}
      />
    </section>
  </div>;
}
