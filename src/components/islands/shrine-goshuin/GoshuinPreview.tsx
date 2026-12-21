"use client";

import { useEffect, useMemo } from "react";
import GoshuinSvg from "@/components/culture/GoshuinSvg";
import JapaneseDateLabel from "@/components/culture/JapaneseDateLabel";
import { GOSHUIN_DISCLAIMER_ZH } from "@/features/culture/constants";
import { toReiwaLabel } from "@/features/culture/date/japaneseEra";
import { GOSHUIN_GATE_MESSAGES_ZH, getGoshuinGateState, isShrineRitualCompleted } from "@/features/culture/shrineRitualGate";
import type { GoshuinRecord, ShrineCultureItem } from "@/features/culture/types";
import GoshuinCollectionButton from "./GoshuinCollectionButton";

export interface GoshuinPreviewProps {
  shrine: ShrineCultureItem;
  collectedRecord?: GoshuinRecord;
  /** 已完成參拜禮儀的神社；未完成時社務所不蓋章。 */
  visitedShrineIds: readonly string[];
  onClose: () => void;
  onStartRitual: () => void;
  onCollect: () => Promise<{ ok: boolean; reason?: string }>;
}

/**
 * 御朱印放大檢視：安全 SVG 預覽、令和日期、文化說明與（參拜後的）收藏按鈕。
 *
 * 版面固定拆成「御朱印原圖」與「資訊／收藏」兩欄；手機橫向時左右並排、
 * 左欄整張直式御朱印以高度自適應縮放，免上下滑動就能完整看清整張御朱印。
 */
export default function GoshuinPreview({
  shrine,
  collectedRecord,
  visitedShrineIds,
  onClose,
  onStartRitual,
  onCollect,
}: GoshuinPreviewProps) {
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

  const ritualCompleted = isShrineRitualCompleted(visitedShrineIds, shrine.id);
  const gate = getGoshuinGateState({
    shrineId: shrine.id,
    collected: Boolean(collectedRecord),
    visitedShrineIds,
  });
  const stamped = gate === "ready" || gate === "collected";

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal shrine-goshuin-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shrine-goshuin-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉御朱印預覽">×</button>
      <div className="shrine-goshuin-layout">
        {/* 手機橫向（max-height:100dvh）時左欄固定 h-[78dvh]，整張直式御朱印等比例縮放完整顯示。 */}
        <div className="shrine-goshuin-art-col [@media(orientation:landscape)_and_(max-height:600px)]:h-[78dvh]">
          <div className={`shrine-goshuin-figure ${stamped ? "is-stamped" : "is-blank"}`}>
            <GoshuinSvg
              style={shrine.goshuinStyle}
              eraLabel={previewEraLabel}
              title={shrine.nameJa}
            />
            {!stamped && <span className="shrine-goshuin-blank-note" aria-hidden="true">尚未蓋章</span>}
          </div>
        </div>

        <div className="shrine-goshuin-info-col [@media(orientation:landscape)_and_(max-height:600px)]:h-[78dvh]">
          <p className="eyebrow">GOSHUIN · 御朱印</p>
          <h2 id="shrine-goshuin-title" lang="ja" className="font-jp">{shrine.nameJa}</h2>
          <p className="shrine-goshuin-reading"><span lang="ja" className="font-jp">{shrine.reading}</span>・{shrine.locationZh}</p>

          <p className="shrine-goshuin-date">
            {collectedRecord
              ? <>收藏日期：<JapaneseDateLabel date={collectedRecord.collectedAtISO} /></>
              : <>今日日期：<JapaneseDateLabel date={new Date()} /></>}
          </p>

          <p className={`shrine-goshuin-gate ${gate}`} role="status">
            {gate === "collected" ? "✓ " : gate === "ready" ? "🖋️ " : "🔒 "}
            {GOSHUIN_GATE_MESSAGES_ZH[gate]}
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

          <div className="shrine-goshuin-actions">
            <GoshuinCollectionButton
              shrineId={shrine.id}
              collected={Boolean(collectedRecord)}
              collectedEraLabel={collectedRecord?.eraLabel}
              collectedAtISO={collectedRecord?.collectedAtISO}
              locked={!ritualCompleted && !collectedRecord}
              onStartRitual={onStartRitual}
              onCollect={onCollect}
            />
            <button type="button" className="shrine-ghost-button shrine-goshuin-close" onClick={onClose}>關閉</button>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
