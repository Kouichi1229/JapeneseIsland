"use client";

import { useEffect, useState } from "react";
import {
  SHRINE_NPC_NAME_ZH,
  TORII_ETIQUETTE,
  getSanpaiVariant,
  isSanpaiVariantException,
} from "@/data/culture/shrineRituals";
import type { ShrineCultureItem } from "@/features/culture/types";
import { playUiClick } from "@/utils/soundEffects";
import TemizuSequence from "@/components/minigames/shrine/TemizuSequence";
import SanpaiSequence from "@/components/minigames/shrine/SanpaiSequence";

type RitualPhase = "torii" | "temizu" | "sanpai" | "done";

export interface ShrineRitualFlowProps {
  shrine: ShrineCultureItem;
  onClose: () => void;
  /** 完成參拜（二拜二拍手一拜）時呼叫，用來記錄 visitedShrineIds。 */
  onFinished: () => void;
  onOpenGoshuin: () => void;
}

const PHASE_LABELS: Array<{ id: RitualPhase; label: string }> = [
  { id: "torii", label: "鳥居" },
  { id: "temizu", label: "手水" },
  { id: "sanpai", label: "參拜" },
];

/**
 * 參拜禮儀流程：鳥居前一禮 → 手水舍 → 拜殿（二拜二拍手一拜）→ 社務所。
 *
 * 流程是一般神社常見版本的學習示範；例外神社（例如出雲大社四拍手）會顯示專屬提示，
 * 順序錯誤只提示重試，不扣永久進度。
 */
export default function ShrineRitualFlow({ shrine, onClose, onFinished, onOpenGoshuin }: ShrineRitualFlowProps) {
  const [phase, setPhase] = useState<RitualPhase>("torii");
  const variant = getSanpaiVariant(shrine.id);
  const exception = isSanpaiVariantException(shrine.id);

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
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉參拜流程">×</button>
      <div className="shrine-ritual-shell">
        <header className="shrine-ritual-modal-head">
          <p className="eyebrow">SHRINE ETIQUETTE · 参拝の作法</p>
          <h2 id="shrine-ritual-title"><span lang="ja" className="font-jp">{shrine.nameJa}</span>・參拜練習</h2>

          <div className="shrine-flow-progress" aria-label="參拜流程進度">
            {PHASE_LABELS.map((entry, index) => <span
              key={entry.id}
              className={`${phase === "done" || index < phaseIndex ? "is-done" : ""} ${entry.id === phase ? "is-current" : ""}`}
            >
              {index + 1}. {entry.label}
            </span>)}
            <span className={phase === "done" ? "is-done is-current" : ""}>4. 社務所</span>
          </div>

          {exception && <p className="shrine-exception-note" role="note">⚠️ {variant.appliesToZh}例外：{variant.noteZh}</p>}
        </header>

        <div className="shrine-ritual-phase">
      {phase === "torii" && <section className="shrine-ritual-panel is-static" aria-label="鳥居禮儀">
        <header className="shrine-ritual-head">
          <h3 lang="ja" className="font-jp">{TORII_ETIQUETTE.titleJa}</h3>
          <p className="shrine-ritual-copy">{TORII_ETIQUETTE.bodyZh}</p>
        </header>
        <p className="shrine-npc-hint">💬 {SHRINE_NPC_NAME_ZH}：先輕輕一禮，再從參道側邊走進去。</p>
        <button
          type="button"
          className="shrine-primary-button"
          onClick={() => {
            playUiClick();
            setPhase("temizu");
          }}
        >
          一禮，進入參道 →
        </button>
      </section>}

      {phase === "temizu" && <TemizuSequence onComplete={() => setPhase("sanpai")} />}

      {phase === "sanpai" && <SanpaiSequence
        shrineId={shrine.id}
        shrineName={shrine.nameJa}
        onComplete={() => {
          onFinished();
          setPhase("done");
        }}
      />}

      {phase === "done" && <section className="shrine-ritual-panel is-static" aria-label="參拜完成">
        <div className="shrine-ritual-done" role="status">
          <strong>🎉 <span lang="ja" className="font-jp">{shrine.nameJa}</span>・參拜完成</strong>
          <p>{variant.summaryZh}已完成，已記錄為造訪過的神社（不會宣稱你真的到訪）。</p>
          <p className="shrine-ritual-note">社務所可以收藏這座神社的遊戲原創御朱印；御朱印不是神社官方授與品。</p>
          <div className="shrine-ritual-actions">
            <button type="button" className="shrine-primary-button shrine-cta-button" onClick={onOpenGoshuin}>🖋️ 前往社務所看御朱印</button>
            <button type="button" className="shrine-ghost-button" onClick={onClose}>結束參拜</button>
          </div>
        </div>
      </section>}
        </div>
      </div>
    </section>
  </div>;
}
