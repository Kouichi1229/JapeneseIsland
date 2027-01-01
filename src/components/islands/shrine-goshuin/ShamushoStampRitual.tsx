"use client";

import { useI18n } from '../../../i18n';
import { useEffect, useMemo, useRef, useState } from "react";
import GoshuinSvg from "@/components/culture/GoshuinSvg";
import JapaneseDateLabel from "@/components/culture/JapaneseDateLabel";
import { GOSHUIN_DISCLAIMER_ZH } from "@/features/culture/constants";
import { toReiwaLabel } from "@/features/culture/date/japaneseEra";
import {
  SHAMUSHO_GATE_MESSAGES_ZH,
  type ShamushoGateState,
} from "@/features/culture/shrineRitualGate";
import { shamushoAutoCollect } from "@/features/culture/shrine/shamushoGoshuin";
import type { GoshuinRecord, ShrineCultureItem } from "@/features/culture/types";
import { playDangoChime, playStampSound, playUiClick } from "@/utils/soundEffects";

export interface ShamushoStampRitualProps {
  shrine: ShrineCultureItem;
  gateState: ShamushoGateState;
  collectedRecord?: GoshuinRecord;
  onClose: () => void;
  /** 蓋章並寫入文化進度與護照。 */
  onStamp: () => Promise<{ ok: boolean; reason?: string }>;
  onStartRitual: () => void;
  onOpenEgg: () => void;
}

type StampPhase = "idle" | "stamping" | "stamped" | "error";

function reasonText(reason: string | undefined, t: (key: string) => string): string {
  switch (reason) {
    case "ritual-required":
      return t('尚未完成參拜禮儀，請先回到拜殿完成二拜、拍手與一拜。');
    case "before-reiwa":
      return t('系統日期早於 2019-05-01，無法發行令和御朱印。');
    case "write-failed":
      return t('寫入存檔失敗，請確認瀏覽器儲存空間後再試一次。');
    default:
      return t('蓋章失敗，這次不會留下收藏紀錄，請再試一次。');
  }
}

/**
 * 社務所御朱印蓋章頒發儀式（PRD §4.3）。
 *
 * 必須先完成參拜禮儀與境內專屬彩蛋才會解鎖。**彈窗一開啟就自動入冊**：
 * 只要條件成立（`gateState === "ready"`），掛載當下立刻把御朱印寫進收藏冊，
 * 玩家之後按綠色「收入御朱印收藏冊」、灰色「關閉」或右上角「✕」都不會遺失紀錄。
 * 手動按「蓋章頒發御朱印」仍保留落印動畫，只是不再是唯一入冊路徑。
 */
export default function ShamushoStampRitual({
  shrine,
  gateState,
  collectedRecord,
  onClose,
  onStamp,
  onStartRitual,
  onOpenEgg,
}: ShamushoStampRitualProps) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<StampPhase>(collectedRecord ? "stamped" : "idle");
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  /** 自動入冊只做一次，關閉視窗重開也不會重複寫入。 */
  const autoCollected = useRef(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  // 開啟彈窗即自動入冊（雙重防呆）：滿足條件就立刻寫入，玩家不必先按蓋章。
  useEffect(() => {
    if (autoCollected.current) return;
    if (!shamushoAutoCollect(gateState)) return;
    autoCollected.current = true;
    playStampSound();
    playDangoChime();
    void onStamp();
  }, [gateState, onStamp]);

  const eraLabel = useMemo(() => {
    if (collectedRecord) return collectedRecord.eraLabel;
    try {
      return toReiwaLabel(new Date());
    } catch {
      return "令和以前";
    }
  }, [collectedRecord]);

  const stamp = () => {
    if (phase !== "idle" || gateState !== "ready") return;
    playUiClick();
    setError(null);
    setPhase("stamping");
    timerRef.current = window.setTimeout(async () => {
      playStampSound();
      const result = await onStamp();
      if (result.ok) {
        setPhase("stamped");
        playDangoChime();
      } else {
        setPhase("error");
        setError(reasonText(result.reason, t));
      }
    }, 1150);
  };

  const stamped = phase === "stamped" || Boolean(collectedRecord);

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal shrine-stamp-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shrine-stamp-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉社務所">×</button>
      <div className="shrine-stamp-layout">
        <div className="shrine-stamp-art-col">
          <div className={`shrine-stamp-figure ${phase === "stamping" ? "is-stamping" : ""} ${stamped ? "is-stamped" : "is-blank"}`}>
            <GoshuinSvg style={shrine.goshuinStyle} eraLabel={eraLabel} title={shrine.nameJa} />
            <span className="shrine-stamp-seal" aria-hidden="true">朱</span>
            {!stamped && phase !== "stamping" && <span className="shrine-stamp-blank-note">尚未蓋章</span>}
          </div>
        </div>

        <div className="shrine-stamp-info-col">
          <p className="eyebrow">SHAMUSHO · 御朱印授與</p>
          <h2 id="shrine-stamp-title">
            <span lang="ja" className="font-jp">{shrine.nameJa}</span>・社務所
          </h2>
          <p className="shrine-stamp-lead">
            {stamped
              ? "御朱印已收入《御朱印收藏冊》，參拜日期以令和紀年記錄。"
              : "完成參拜與境內彩蛋後，神職人員會在這裡為你蓋上原創御朱印。"}
          </p>

          <p className={`shrine-goshuin-gate ${gateState}`} role="status">
            {SHAMUSHO_GATE_MESSAGES_ZH[gateState]}
          </p>

          {stamped && <p className="shrine-stamp-date">
            參拜日期：<JapaneseDateLabel date={collectedRecord?.collectedAtISO ?? new Date()} />
          </p>}

          {phase === "error" && error && <div className="shrine-collect-error" role="alert">
            <p>{error}</p>
            <button type="button" className="shrine-ghost-button" onClick={stamp}>重試蓋章</button>
          </div>}

          <div className="shrine-stamp-actions">
            {gateState === "ritual-required" && <button type="button" className="shrine-primary-button" onClick={onStartRitual}>
              前往拜殿參拜
            </button>}
            {gateState === "egg-required" && <button type="button" className="shrine-primary-button" onClick={onOpenEgg}>
              前往境內彩蛋
            </button>}
            {gateState === "ready" && phase !== "stamped" && <button
              type="button"
              className="shrine-primary-button shrine-stamp-button"
              onClick={stamp}
              disabled={phase === "stamping"}
            >
              {phase === "stamping" ? "朱印落下中…" : "蓋章頒發御朱印"}
            </button>}
            {stamped && <button type="button" className="shrine-primary-button" onClick={onClose}>
              收入御朱印收藏冊
            </button>}
            <button type="button" className="shrine-ghost-button" onClick={onClose}>關閉</button>
          </div>

          <p className="shrine-egg-note">{t('御朱印為本站原創 SVG 示意，非神社官方授與品。')}</p>
        </div>
      </div>
    </section>
  </div>;
}
