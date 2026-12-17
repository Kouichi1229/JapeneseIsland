"use client";

import { useState } from "react";
import {
  SHRINE_NPC_NAME_ZH,
  TEMIZU_STEPS,
  type TemizuStepId,
} from "@/data/culture/shrineRituals";
import { playBeatHit, playDangoChime, playIslandTap, playUiClick } from "@/utils/soundEffects";

export interface TemizuSequenceProps {
  onComplete: () => void;
}

function playTemizuStep(id: TemizuStepId) {
  switch (id) {
    case "left-hand":
    case "right-hand":
      playUiClick();
      break;
    case "rinse-mouth":
      playBeatHit(2);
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
 * 點錯步驟只由神職人員 NPC 提示正確順序，已完成的步驟保留，可無限重試。
 */
export default function TemizuSequence({ onComplete }: TemizuSequenceProps) {
  const [done, setDone] = useState<TemizuStepId[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const complete = done.length === TEMIZU_STEPS.length;
  const current = TEMIZU_STEPS[Math.min(done.length, TEMIZU_STEPS.length - 1)];

  const act = (id: TemizuStepId) => {
    if (complete) return;
    if (id !== current.id) {
      setMistakes((value) => value + 1);
      setHint(`${SHRINE_NPC_NAME_ZH}：別急，現在先「${current.nameZh}」——${current.instructionZh}`);
      return;
    }
    playTemizuStep(id);
    const next = [...done, id];
    setDone(next);
    setHint(null);
    if (next.length === TEMIZU_STEPS.length) playDangoChime();
  };

  return <section className="shrine-ritual-panel" aria-label="手水舍順序練習">
    <header className="shrine-ritual-head">
      <p className="eyebrow">TEMIZU · 手水舎</p>
      <h3>手水舍：依序潔淨身心</h3>
      <p className="shrine-ritual-copy">用同一把勺子依序完成四個動作。順序不對沒關係，神職人員會親切提醒。</p>
    </header>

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
              <strong>{step.nameJa}</strong>
              <small>{step.nameZh}・{step.instructionZh}</small>
            </span>
          </button>
        </li>;
      })}
    </ol>

    {hint && <p className="shrine-npc-hint" role="status">💬 {hint}</p>}
    {!hint && !complete && <p className="shrine-npc-hint is-quiet">💬 {SHRINE_NPC_NAME_ZH}：現在請「{current.nameZh}」。</p>}
    {complete && <div className="shrine-ritual-done" role="status">
      <strong>✨ 手水完成</strong>
      <p>身心已潔淨，接著沿參道走向拜殿。{mistakes > 0 ? `（途中修正了 ${mistakes} 次順序，沒有扣任何進度。）` : ""}</p>
      <button type="button" className="shrine-primary-button" onClick={onComplete}>前往拜殿 →</button>
    </div>}
  </section>;
}
