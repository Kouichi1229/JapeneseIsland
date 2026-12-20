"use client";

import { useEffect, useState } from "react";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import ShrineEggScene from "./ShrineEggScene";

export interface ShrineSpecialEggProps {
  shrine: ShrineCultureItem;
  appearance: CharacterAppearance;
  completed: boolean;
  onComplete: () => void;
  onClose?: () => void;
  onOpenOmikuji?: () => void;
  onOpenEma?: () => void;
  onOpenShamusho?: () => void;
  /** inline 模式嵌在參拜流程中，不顯示 Modal 外框與關閉鈕。 */
  variant?: "modal" | "inline";
}

/**
 * 八社專屬文化彩蛋。
 *
 * 以 ShrineEggScene 的 3D 鏡頭運鏡與可互動 3D 物件呈現：
 * 輕重石、水占卜、六角籤筒、結緣花帶、大石段俯瞰、四拍手古禮、
 * 玉砂利音景、海上大鳥居同框。完成後顯示日語文化小知識，
 * 並由外層寫入 CultureProgress.completedShrineEggIds。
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
  const egg = shrine.scene.specialEgg;
  const [finished, setFinished] = useState(completed);

  useEffect(() => {
    setFinished(completed);
  }, [completed, shrine.id]);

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
    onComplete();
  };

  const content = <div className="shrine-egg-shell">
    <header className="shrine-egg-head">
      <p className="eyebrow">SPECIAL EGG · 境内の彩り</p>
      <h2 id="shrine-egg-title">
        <span lang="ja" className="font-jp">{egg.nameJa}</span>
        <small>{egg.nameZh}</small>
      </h2>
      <p className="shrine-egg-lead">{egg.actionLabelZh}</p>
      <p className="shrine-egg-shrine"><span lang="ja" className="font-jp">{shrine.nameJa}</span>・{shrine.locationZh}</p>
    </header>

    <ShrineEggScene
      shrine={shrine}
      appearance={appearance}
      finished={finished}
      onFinish={finish}
      onOpenOmikuji={onOpenOmikuji}
      onOpenEma={onOpenEma}
    />

    <div className={`shrine-egg-trivia ${finished ? "is-revealed" : ""}`} role="status">
      <p className="shrine-egg-trivia-label">日語文化小知識</p>
      <p className="shrine-egg-trivia-ja" lang="ja">{egg.triviaJa}</p>
      <p className="shrine-egg-trivia-zh">{egg.triviaZh}</p>
    </div>

    <div className="shrine-egg-actions">
      {finished && onOpenShamusho && <button type="button" className="shrine-primary-button" onClick={onOpenShamusho}>
        前往社務所領御朱印
      </button>}
      {finished && !onOpenShamusho && variant === "modal" && onClose && <button type="button" className="shrine-primary-button" onClick={onClose}>
        完成，回到參道
      </button>}
      {variant === "modal" && onClose && <button type="button" className="shrine-ghost-button" onClick={onClose}>關閉</button>}
    </div>
    <p className="shrine-egg-note">彩蛋為遊戲原創互動示意，文化說明僅供學習參考。</p>
  </div>;

  if (variant === "inline") return <section className="shrine-egg-inline" aria-label="專屬文化彩蛋">{content}</section>;

  return <div className="daily-modal-backdrop shrine-egg-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal shrine-egg-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shrine-egg-title"
      onClick={(event) => event.stopPropagation()}
    >
      {onClose && <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉彩蛋">×</button>}
      {content}
    </section>
  </div>;
}
