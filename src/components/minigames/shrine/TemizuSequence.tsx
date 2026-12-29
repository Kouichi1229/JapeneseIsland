"use client";

import { useCallback, useRef, useState } from "react";
import {
  SHRINE_NPC_NAME_ZH,
  TEMIZU_STEPS,
  type TemizuStepId,
} from "@/data/culture/shrineRituals";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import {
  playBeatHit,
  playDangoChime,
  playIslandTap,
  playUiClick,
  playWaterPour,
} from "@/utils/soundEffects";
import Temizu3DStage, { type TemizuPourEvent } from "./Temizu3DStage";
import { useI18n } from "@/i18n";

export interface TemizuSequenceProps {
  onComplete: () => void;
}

function playTemizuStep(id: TemizuStepId) {
  switch (id) {
    case "left-hand":
    case "right-hand":
      playBeatHit(2);
      break;
    case "rinse-mouth":
      playBeatHit(3);
      break;
    case "stand-ladle":
      playIslandTap();
      break;
    default:
      break;
  }
}

/**
 * 手水舍順序練習：左手 → 右手 → 漱口 → 立起勺子。
 *
 * 3D 竹勺可拖曳到發光的藍色水波光環，也可以直接點擊水勺或下方步驟；
 * 點錯步驟只由神職人員 NPC 提示正確順序，已完成的步驟保留，可無限重試。
 */
export default function TemizuSequence({ onComplete }: TemizuSequenceProps) {
  const { t } = useI18n();
  const mobile = useMobileViewport();
  const [done, setDone] = useState<TemizuStepId[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [pourEvent, setPourEvent] = useState<TemizuPourEvent | null>(null);
  const pourKeyRef = useRef(0);

  const complete = done.length === TEMIZU_STEPS.length;
  const current = TEMIZU_STEPS[Math.min(done.length, TEMIZU_STEPS.length - 1)];

  const act = useCallback((id: TemizuStepId) => {
    if (complete) return;
    if (id !== current.id) {
      setMistakes((value) => value + 1);
      setHint(t("{npc}：別急，現在先「{step}」——{instruction}", {
        npc: t(SHRINE_NPC_NAME_ZH),
        step: t(current.nameZh),
        instruction: t(current.instructionZh),
      }));
      playUiClick();
      pourKeyRef.current += 1;
      setPourEvent({ key: pourKeyRef.current, stepId: id, result: "wrong" });
      return;
    }
    playWaterPour();
    playTemizuStep(id);
    pourKeyRef.current += 1;
    setPourEvent({ key: pourKeyRef.current, stepId: id, result: "success" });
    const next = [...done, id];
    setDone(next);
    setHint(null);
    if (next.length === TEMIZU_STEPS.length) playDangoChime();
  }, [complete, current.id, current.instructionZh, current.nameZh, done, t]);

  return <section className="shrine-ritual-panel temizu-panel" aria-label={t("手水舍順序練習")}>
    <div className="shrine-ritual-visual">
      <header className="shrine-ritual-head">
        <p className="eyebrow">TEMIZU · 手水舎</p>
        <h3>{t("手水舍：用 3D 竹勺依序潔淨身心")}</h3>
        <p className="shrine-ritual-copy">{t("拖曳水盤上方的竹製柄杓，依序淋左手、淋右手、漱口，最後立起勺柄。水面上的藍色水波光環與步驟標示牌會引導落水位置，也可以直接點擊下方步驟。")}</p>
      </header>

      <div className="temizu-stage-wrap">
        <Temizu3DStage
          mobile={mobile}
          currentStepId={complete ? null : current.id}
          pourEvent={pourEvent}
          onAct={act}
        />
        <div className="temizu-hud" aria-live="polite">
          <p className="temizu-hud-step">{complete
            ? t("✓ 手水完成")
            : <>{t("步驟 {order}／4・", { order: current.order })}<span className="font-jp" lang="ja">{current.nameJa}</span></>}</p>
          <p className="temizu-hud-instruction">{complete ? t("身心已潔淨，前往拜殿。") : t(current.instructionZh)}</p>
          <p className="temizu-hud-tip">{t("🖱️ 拖曳或點擊竹勺；手機可直接觸控拖曳。")}</p>
        </div>
        <span className={`temizu-drag-badge ${complete ? "is-hidden" : ""}`} aria-hidden="true">
          {mobile ? t("👆 拖曳竹勺") : t("🖱️ 拖曳竹勺")}
        </span>
      </div>
    </div>

    <div className="shrine-ritual-controls">
      <ol className="shrine-temizu-steps">
        {TEMIZU_STEPS.map((step) => {
          const isDone = done.includes(step.id);
          const isCurrent = !complete && step.id === current.id;
          return <li key={step.id}>
            <button
              type="button"
              className={`shrine-temizu-step ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""}`}
              aria-pressed={isDone}
              onClick={() => act(step.id)}
            >
              <span className="shrine-step-index">{isDone ? "✓" : step.order}</span>
              <span className="shrine-step-body">
                <strong lang="ja" className="font-jp">{step.nameJa}</strong>
                <small>{t(step.nameZh)}・{t(step.instructionZh)}</small>
              </span>
            </button>
          </li>;
        })}
      </ol>

      {hint && <p className="shrine-npc-hint" role="status">💬 {hint}</p>}
      {!hint && !complete && <p className="shrine-npc-hint is-quiet">💬 {t("{npc}：現在請「{step}」，水勺會引導你。", {
        npc: t(SHRINE_NPC_NAME_ZH),
        step: t(current.nameZh),
      })}</p>}
      {complete && <div className="shrine-ritual-done" role="status">
        <strong>{t("✨ 手水完成")}</strong>
        <p>{t("身心已潔淨，接著沿參道走向拜殿。")}{mistakes > 0 ? t("（途中修正了 {count} 次順序，沒有扣任何進度。）", { count: mistakes }) : ""}</p>
      </div>}

      <div className="shrine-ritual-cta">
        <button
          type="button"
          className="shrine-primary-button shrine-cta-button"
          onClick={onComplete}
          disabled={!complete}
        >
          {complete ? t("前往拜殿 ➡️") : t("完成 4 步驟後前往拜殿")}
        </button>
      </div>
    </div>
  </section>;
}
