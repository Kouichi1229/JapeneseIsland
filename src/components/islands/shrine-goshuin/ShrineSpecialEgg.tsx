"use client";

import { useEffect, useRef, useState } from "react";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import { primeShrineRecordings } from "@/utils/soundEffects";
import ShrineEggScene from "./ShrineEggScene";
import { useI18n } from "@/i18n";

export interface ShrineSpecialEggProps {
  shrine: ShrineCultureItem;
  appearance: CharacterAppearance;
  completed: boolean;
  onComplete: () => void;
  onClose?: () => void;
  onOpenOmikuji?: () => void;
  onOpenEma?: () => void;
  onOpenShamusho?: () => void;
  /** inline 模式嵌在參拜流程中，不佔滿整個視口。 */
  variant?: "modal" | "inline";
}

/**
 * 八社專屬文化彩蛋。
 *
 * 互動進行時完全不渲染全螢幕 2D Modal 遮罩：3D 畫布直接鋪滿視口，
 * 玩家可以直接點中場景裡的寶珠、和紙、籤筒、欄杆、石階、拍手區與玉砂利。
 * UI 只有上方標題與底部一條 pointer-events-none 的浮動操作提示條，
 * 完成後才在右下角彈出日語文化小知識卡，並提供前往社務所領御朱印的按鈕。
 */
export default function ShrineSpecialEgg({
  shrine,
  appearance,
  completed,
  onComplete,
  onClose,
  onOpenOmikuji,
  onOpenEma,
  onOpenShamusho,
  variant = "modal",
}: ShrineSpecialEggProps) {
  const { t } = useI18n();
  const egg = shrine.scene.specialEgg;
  // 出雲古禮每次開啟都要從第一拍重新體驗，不沿用已完成存檔的完成狀態。
  const replayFromStart = egg.kind === "four-clap";
  const [finished, setFinished] = useState(replayFromStart ? false : completed);
  const [triviaOpen, setTriviaOpen] = useState(false);
  const triviaTimer = useRef<number | null>(null);

  useEffect(() => {
    primeShrineRecordings();
  }, []);

  useEffect(() => () => {
    if (triviaTimer.current) window.clearTimeout(triviaTimer.current);
  }, []);

  // 完成後外層會把 completed 設為 true；此時不能順手關掉剛彈出的知識卡。
  useEffect(() => {
    if (replayFromStart) return;
    setFinished(completed);
  }, [completed, replayFromStart]);

  useEffect(() => {
    if (variant !== "modal" || !onClose) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, variant]);

  const finish = () => {
    if (finished) return;
    setFinished(true);
    // 籤筒掉籤後先讓玩家看清楚 3D 籤詩，小知識改由右上角膠囊自行開啟。
    if (egg.kind === "shake-omikuji") return;
    // 四拍手、掛繪馬等收尾動畫需要時間；延後彈出小知識卡，讓最後一拜／蝴蝶結被看見。
    triviaTimer.current = window.setTimeout(() => setTriviaOpen(true), 1500);
    onComplete();
  };

  const restart = () => {
    if (triviaTimer.current) window.clearTimeout(triviaTimer.current);
    setTriviaOpen(false);
    setFinished(false);
  };

  return <section
    className={`shrine-egg-stage ${variant === "inline" ? "is-inline" : ""}`}
    aria-label={`${shrine.nameJa}・${t(egg.nameZh)}`}
    data-egg-variant={variant}
  >
    <header className="shrine-egg-stage-top">
      <div className="shrine-egg-stage-head">
        <p className="eyebrow">SPECIAL EGG · 境内の彩り</p>
        <h2 id="shrine-egg-title">
          <span lang="ja" className="font-jp">{egg.nameJa}</span>
          <small>{t(egg.nameZh)}</small>
        </h2>
        <p className="shrine-egg-shrine"><span lang="ja" className="font-jp">{shrine.nameJa}</span>・{t(shrine.locationZh)}</p>
      </div>
      {onClose && <button type="button" className="shrine-egg-stage-close" onClick={onClose} aria-label={t("關閉彩蛋")}>×</button>}
    </header>

    <ShrineEggScene
      shrine={shrine}
      appearance={appearance}
      finished={finished}
      onFinish={finish}
      onReset={restart}
      onOpenOmikuji={onOpenOmikuji}
      onOpenEma={onOpenEma}
    />

    {finished && triviaOpen && <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="presentation"
      onClick={() => setTriviaOpen(false)}
    >
      <aside
        className="shrine-egg-trivia-card shrine-egg-trivia-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shrine-egg-trivia-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="shrine-egg-trivia-close" onClick={() => setTriviaOpen(false)} aria-label={t("收起小知識卡")}>×</button>
        <p className="shrine-egg-trivia-label" id="shrine-egg-trivia-title">{t("日語文化小知識")}</p>
        <p className="shrine-egg-trivia-ja" lang="ja">{egg.triviaJa}</p>
        <p className="shrine-egg-trivia-zh">{t(egg.triviaZh)}</p>
        <button type="button" className="shrine-primary-button shrine-egg-trivia-done" onClick={() => setTriviaOpen(false)}>
          {t("看完了")}
        </button>
      </aside>
    </div>}

    {finished && !triviaOpen && <button type="button" className="shrine-egg-trivia-pill" onClick={() => setTriviaOpen(true)}>
      {t("再看一次日語小知識")}
    </button>}

    <div className="shrine-egg-stage-bar">
      <p className="shrine-egg-stage-hint">{finished ? t("彩蛋完成！可以前往社務所領取這座神社的御朱印。") : t(egg.actionLabelZh)}</p>
      <div className="shrine-egg-actions">
        {finished && onOpenShamusho && <button type="button" className="shrine-primary-button" onClick={onOpenShamusho}>
          {t("前往社務所領御朱印")}
        </button>}
        {finished && !onOpenShamusho && onClose && <button type="button" className="shrine-primary-button" onClick={onClose}>
          {t("完成，回到參道")}
        </button>}
        {onClose && <button type="button" className="shrine-ghost-button" onClick={onClose}>{t("關閉")}</button>}
      </div>
    </div>
  </section>;
}
