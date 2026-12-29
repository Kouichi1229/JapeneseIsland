"use client";

import { GameIcon } from "@/components/ui/GameIcons";

import { useEffect, useRef, useState } from "react";
import type { OmikujiFortuneId, OmikujiTie } from "@/features/culture/types";
import {
  OMIKUJI_BY_ID,
  OMIKUJI_COST,
  OMIKUJI_DISCLAIMER_ZH,
  OMIKUJI_UNLUCKY_IDS,
  drawOmikuji,
  type OmikujiFortune,
} from "@/data/culture/omikuji";
import { playDangoChime, playOmikujiRattle, playUiClick, playWaterPour } from "@/utils/soundEffects";
import { useI18n } from "@/i18n";

export interface OmikujiModalProps {
  coins: number;
  /** 今天是否還能免費抽一次。 */
  canFreeDraw: boolean;
  ties: OmikujiTie[];
  onClose: () => void;
  /** 付費或使用每日免費抽籤；金幣不足時回傳 false。 */
  onDraw: () => boolean;
  /** 綁上白色紙籤並寫入存檔。 */
  onTie: (tie: OmikujiTie) => boolean;
}

type Phase = "idle" | "shaking" | "revealed" | "tying" | "tied";

function newTieId() {
  return `omikuji-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * 籤詩亭互動 Modal：搖六角籤筒抽神籤，並可把籤詩綁到外部 3D 綁籤架。
 *
 * 抽籤費用由外層依每日免費額度決定；籤詩與運勢小語為原創示意，
 * 綁上的白色紙籤寫入既有 `jli-progress`，重新整理後仍會留在 3D 綁籤架上。
 */
export default function OmikujiModal({
  coins,
  canFreeDraw,
  ties,
  onClose,
  onDraw,
  onTie,
}: OmikujiModalProps) {
  const { locale, t } = useI18n();
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<OmikujiFortune | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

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

  const draw = () => {
    if (phase === "shaking" || phase === "tying") return;
    if (!onDraw()) {
      setNotice(t("金幣不足，還差 {missing} 枚。今天再抽一次需要 {cost} 金幣。", {
        missing: Math.max(0, OMIKUJI_COST - coins),
        cost: OMIKUJI_COST,
      }));
      playUiClick();
      return;
    }
    playUiClick();
    playOmikujiRattle();
    setNotice(null);
    setResult(null);
    setPhase("shaking");
    timerRef.current = window.setTimeout(() => {
      setResult(drawOmikuji());
      setPhase("revealed");
      playDangoChime();
    }, 720);
  };

  const tie = () => {
    if (!result || phase === "tying") return;
    const record: OmikujiTie = {
      id: newTieId(),
      fortune: result.id,
      createdAtISO: new Date().toISOString(),
    };
    if (!onTie(record)) {
      setNotice(t("綁籤失敗，請確認瀏覽器儲存空間後再試一次。"));
      return;
    }
    playWaterPour();
    setPhase("tying");
    timerRef.current = window.setTimeout(() => {
      setPhase("tied");
      playDangoChime();
    }, 950);
  };

  const unlucky = result ? OMIKUJI_UNLUCKY_IDS.includes(result.id) : false;
  const drawLabel = canFreeDraw
    ? t("搖籤筒抽籤（今日免費）")
    : t("搖籤筒抽籤（{cost} 金幣）", { cost: OMIKUJI_COST });

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal omikuji-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="omikuji-modal-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label={t("關閉籤詩亭")}>×</button>
      <p className="eyebrow">OMIKUJI · おみくじ</p>
      <h2 id="omikuji-modal-title" className="inline-flex items-center gap-2"><GameIcon name="sprout" size={19} />{t("籤詩亭・抽一支神籤")}</h2>
      <p className="omikuji-copy">{t("搖動六角木製籤筒，抽一支日本神籤。抽到「末吉」或「凶」時，可以把籤詩綁到旁邊的白色綁籤架，祈求接下來的學習與好運。")}</p>

      <div className="omikuji-meta">
        <span className="inline-flex items-center gap-1"><GameIcon name="coin" size={13} />{t("持有金幣")} <b>{coins}</b></span>
        <span className={canFreeDraw ? "is-free" : ""}>{canFreeDraw
          ? <><GameIcon name="gift" size={12} /> {t("今日免費抽籤可用")}</>
          : <><GameIcon name="sprout" size={12} /> {t("今日再抽需 {cost} 金幣", { cost: OMIKUJI_COST })}</>}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="heart" size={12} />{t("已綁籤 {count} 張", { count: ties.length })}</span>
      </div>

      <div className="omikuji-draw-row">
        <div className={`omikuji-cup ${phase === "shaking" ? "is-shaking" : ""}`} aria-hidden="true">
          <span className="omikuji-cup-body"><GameIcon name="sprout" size={26} /></span>
          <span className="omikuji-cup-stick" />
          <span className="omikuji-cup-stick" />
          <span className="omikuji-cup-stick" />
        </div>
        <button type="button" className="shrine-primary-button omikuji-draw-button" onClick={draw} disabled={phase === "shaking" || phase === "tying"}>
          {phase === "shaking" ? <><GameIcon name="sprout" size={14} /> {t("籤筒搖動中…")}</> : drawLabel}
        </button>
      </div>

      {phase === "shaking" && <p className="omikuji-shaking-note" role="status"><span lang="ja">カラカラ…</span>{t("籤筒正在搖動，請稍候。")}</p>}

      {result && <section className={`omikuji-result ${unlucky ? "is-unlucky" : ""}`} aria-label={t("抽籤結果")}>
        <p className="omikuji-result-label" lang="ja" style={{ color: result.color }}>{result.labelJa}</p>
        <p className="omikuji-result-label-zh">{t("{label}・神籤運勢", { label: t(result.labelZh) })}</p>
        <p className="omikuji-poem-ja" lang="ja">「{result.poemJa}」</p>
        <p className="omikuji-poem-zh">{result.poemZh}</p>
        <div className="omikuji-study">
          <p className="omikuji-study-title inline-flex items-center gap-1"><GameIcon name="book" size={13} />{locale === "en" ? t("學習運勢") : <span lang="ja">学習運勢</span>}</p>
          <p className="omikuji-study-ja" lang="ja">{result.studyJa}</p>
          <p className="omikuji-study-zh">{result.studyZh}</p>
        </div>
        {unlucky && <p className="omikuji-unlucky-tip"><GameIcon name="leaf" size={12} /> {locale === "en"
          ? t("抽到{label}也別擔心，把籤詩綁在神社，象徵把不順留在這裡，帶著好運繼續學習。", { label: t(result.labelZh) })
          : <>抽到<span lang="ja">{result.labelJa}</span>也別擔心，把籤詩綁在神社，象徵把不順留在這裡，帶著好運繼續學習。</>}</p>}

        {(phase === "tying" || phase === "tied") && <div className={`omikuji-tie-anim ${phase}`} aria-hidden="true">
          <span className="omikuji-tie-strip" />
          <span className="omikuji-tie-knot" />
        </div>}

        <div className="omikuji-result-actions">
          <button type="button" className="shrine-primary-button" onClick={tie} disabled={phase === "tying" || phase === "tied"}>
            {phase === "tied"
              ? <><GameIcon name="check" size={13} /> {t("已綁在神社綁籤架")}</>
              : phase === "tying"
                ? <><GameIcon name="heart" size={13} /> {t("綁籤中…")}</>
                : <><GameIcon name="heart" size={13} /> {t("將籤詩綁在神社")}（<span lang="ja">おみくじを結ぶ</span>）</>}
          </button>
          <button type="button" className="shrine-ghost-button" onClick={draw} disabled={phase === "shaking" || phase === "tying"}>
            <GameIcon name="sprout" size={13} /> {t("再抽一支")}
          </button>
        </div>
        {phase === "tied" && <p className="omikuji-tied-note" role="status"><GameIcon name="sparkle" size={13} /> {t("白色紙籤已綁上外部 3D 綁籤架，關閉視窗就能看到。")}</p>}
      </section>}

      {notice && <p className="omikuji-notice" role="status">{notice}</p>}

      {ties.length > 0 && <section className="omikuji-tie-list" aria-label={t("已綁上的籤詩")}>
        <h3 className="inline-flex items-center gap-1.5"><GameIcon name="heart" size={15} />{t("已綁上的籤詩（{count}）", { count: ties.length })}</h3>
        <ul>
          {[...ties].reverse().slice(0, 8).map((tie) => {
            const fortune = tie.fortune as OmikujiFortuneId;
            return <li key={tie.id}>
              <span className={`omikuji-tie-chip is-${fortune}`} lang="ja">{OMIKUJI_BY_ID[fortune]?.labelJa ?? fortune}</span>
              <small>{new Date(tie.createdAtISO).toLocaleDateString(locale === "en" ? "en-US" : "zh-TW")}</small>
            </li>;
          })}
        </ul>
      </section>}

      <p className="omikuji-disclaimer" role="note"><GameIcon name="warning" size={13} /> {t(OMIKUJI_DISCLAIMER_ZH)}</p>
    </section>
  </div>;
}
