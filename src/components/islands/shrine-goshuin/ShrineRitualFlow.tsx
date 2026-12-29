"use client";

import { useEffect, useState } from "react";
import {
  IZUMO_ANCIENT_RITE,
  SHRINE_NPC_NAME_ZH,
  TORII_ETIQUETTE,
  getSanpaiVariant,
  isIzumoAncientRite,
  isSanpaiVariantException,
} from "@/data/culture/shrineRituals";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import { playUiClick } from "@/utils/soundEffects";
import TemizuSequence from "@/components/minigames/shrine/TemizuSequence";
import SanpaiSequence from "@/components/minigames/shrine/SanpaiSequence";
import ShrineSpecialEgg from "./ShrineSpecialEgg";
import { useI18n } from "@/i18n";

export type RitualPhase = "torii" | "temizu" | "sanpai" | "egg" | "done";

export interface ShrineRitualFlowProps {
  shrine: ShrineCultureItem;
  appearance: CharacterAppearance;
  onClose: () => void;
  /** 完成參拜（二拜二拍手一拜／二拜四拍手一拜）時呼叫，用來記錄 visitedShrineIds。 */
  onFinished: () => void;
  /** 完成境內專屬彩蛋時呼叫，寫入 completedShrineEggIds。 */
  onEggComplete?: () => void;
  onOpenGoshuin: () => void;
  /** 從參道節點快捷跳轉時，直接從指定階段開始。 */
  initialPhase?: RitualPhase;
  /** 該社彩蛋是否已完成；已完成時參拜後直接進入完成頁。 */
  eggCompleted?: boolean;
  onOpenOmikuji?: () => void;
  onOpenEma?: () => void;
}

const PHASE_LABELS: Array<{ id: Exclude<RitualPhase, "done">; label: string }> = [
  { id: "torii", label: "鳥居" },
  { id: "temizu", label: "手水" },
  { id: "sanpai", label: "參拜" },
  { id: "egg", label: "彩蛋" },
];


/**
 * 參拜流程：鳥居前一禮 → 手水舍 → 拜殿 → 境內專屬彩蛋 → 社務所。
 *
 * 一般神社為「二拜二拍手一拜」，出雲大社自動切換為「二拜四拍手一拜」並顯示古禮提示。
 * 順序錯誤只提示重試，不扣永久進度；完成後由外層寫入 visitedShrineIds。
 */
export default function ShrineRitualFlow({
  shrine,
  appearance,
  onClose,
  onFinished,
  onEggComplete,
  onOpenGoshuin,
  initialPhase = "torii",
  eggCompleted = false,
  onOpenOmikuji,
  onOpenEma,
}: ShrineRitualFlowProps) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<RitualPhase>(initialPhase);
  const variant = getSanpaiVariant(shrine.id);
  const exception = isSanpaiVariantException(shrine.id);
  const ancient = isIzumoAncientRite(shrine.id);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const phaseIndex = PHASE_LABELS.findIndex((entry) => entry.id === phase);

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal shrine-ritual-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shrine-ritual-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label={t("關閉參拜流程")}>×</button>
      <div className="shrine-ritual-shell">
        <header className="shrine-ritual-modal-head">
          <p className="eyebrow">SHRINE ETIQUETTE · 参拝の作法</p>
          <h2 id="shrine-ritual-title"><span lang="ja" className="font-jp">{shrine.nameJa}</span>・{t("參拜練習")}</h2>

          <div className="shrine-flow-progress" aria-label={t("參拜流程進度")}>
            {PHASE_LABELS.map((entry, index) => <span
              key={entry.id}
              className={`${phase === "done" || index < phaseIndex ? "is-done" : ""} ${entry.id === phase ? "is-current" : ""}`}
            >
              {index + 1}. {t(entry.label)}
            </span>)}
            <span className={phase === "done" ? "is-done is-current" : ""}>5. {t("社務所")}</span>
          </div>

          {ancient && <p className="shrine-ancient-banner" role="note">
            <span lang="ja" className="font-jp">{IZUMO_ANCIENT_RITE.chantJa}</span>
            <small>{IZUMO_ANCIENT_RITE.bodyZh}</small>
          </p>}

          {exception && !ancient && <p className="shrine-exception-note" role="note">
            {t("{applies}例外：{note}", { applies: t(variant.appliesToZh), note: t(variant.noteZh) })}
          </p>}
        </header>

        <div className="shrine-ritual-phase">
          {phase === "torii" && <section className="shrine-ritual-panel is-static" aria-label={t("鳥居禮儀")}>
            <header className="shrine-ritual-head">
              <h3 lang="ja" className="font-jp">{TORII_ETIQUETTE.titleJa}</h3>
              <p className="shrine-ritual-copy">{t(TORII_ETIQUETTE.bodyZh)}</p>
            </header>
            <p className="shrine-npc-hint">💬 {t("{npc}：先輕輕一禮，再從參道側邊走進去。", { npc: t(SHRINE_NPC_NAME_ZH) })}</p>
            <button
              type="button"
              className="shrine-primary-button"
              onClick={() => {
                playUiClick();
                setPhase("temizu");
              }}
            >
              {t("一禮，進入參道 →")}
            </button>
          </section>}

          {phase === "temizu" && <TemizuSequence onComplete={() => setPhase("sanpai")} />}

          {phase === "sanpai" && <SanpaiSequence
            shrineId={shrine.id}
            shrineName={shrine.nameJa}
            onComplete={() => {
              onFinished();
              setPhase(eggCompleted ? "done" : "egg");
            }}
          />}

          {phase === "egg" && <ShrineSpecialEgg
            shrine={shrine}
            appearance={appearance}
            completed={eggCompleted}
            variant="inline"
            onComplete={() => {
              onEggComplete?.();
              setPhase("done");
            }}
            onOpenOmikuji={onOpenOmikuji}
            onOpenEma={onOpenEma}
          />}

          {phase === "done" && <section className="shrine-ritual-panel is-static" aria-label={t("參拜完成")}>
            <div className="shrine-ritual-done" role="status">
              <strong>🎉 <span lang="ja" className="font-jp">{shrine.nameJa}</span>・{t("參拜完成")}</strong>
              <p>{t("{name}與境內彩蛋都已完成，已記錄為造訪過的神社（不會宣稱你真的到訪）。", { name: t(variant.summaryZh) })}</p>
              <p className="shrine-ritual-note">{t("社務所可以蓋章頒發這座神社的遊戲原創御朱印；御朱印不是神社官方授與品。")}</p>
              <div className="shrine-ritual-actions">
                <button type="button" className="shrine-primary-button shrine-cta-button" onClick={onOpenGoshuin}>{t("前往社務所領御朱印")}</button>
                <button type="button" className="shrine-ghost-button" onClick={onClose}>{t("結束參拜")}</button>
              </div>
            </div>
          </section>}
        </div>
      </div>
    </section>
  </div>;
}
