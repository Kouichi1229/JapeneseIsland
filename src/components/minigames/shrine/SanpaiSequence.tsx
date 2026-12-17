"use client";

import { useMemo, useState } from "react";
import {
  SANPAI_ACTION_LABELS,
  SHRINE_NPC_NAME_ZH,
  getSanpaiSteps,
  getSanpaiVariant,
  isSanpaiVariantException,
  type SanpaiAction,
} from "@/data/culture/shrineRituals";
import { playDangoChime, playIslandTap, playKaraokeNote, playKarutaHit, playKarutaVictory, playUiClick } from "@/utils/soundEffects";

export interface SanpaiSequenceProps {
  shrineId: string;
  shrineName: string;
  onComplete: () => void;
}

const ACTION_ORDER: SanpaiAction[] = ["coin", "bell", "bow", "clap", "wish"];

/**
 * 拜殿參拜練習（一般流程：賽錢 → 搖鈴 → 二拜 → 二拍手 → 許願 → 一拜）。
 *
 * 出雲大社等例外神社改用專屬變體（二拜四拍手一拜），並顯示例外提示。
 * 點錯動作只由神職人員 NPC 提示，不扣永久進度。
 */
export default function SanpaiSequence({ shrineId, shrineName, onComplete }: SanpaiSequenceProps) {
  const variant = useMemo(() => getSanpaiVariant(shrineId), [shrineId]);
  const steps = useMemo(() => getSanpaiSteps(variant), [variant]);
  const [stepIndex, setStepIndex] = useState(0);
  const [taps, setTaps] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = steps[stepIndex];

  const reset = () => {
    setStepIndex(0);
    setTaps(0);
    setHint(null);
    setFinished(false);
  };

  const act = (action: SanpaiAction) => {
    if (finished || !current) return;
    if (action !== current.action) {
      setMistakes((value) => value + 1);
      setHint(`${SHRINE_NPC_NAME_ZH}：現在先「${current.titleZh}」——${current.instructionZh}`);
      return;
    }

    switch (action) {
      case "coin":
        playDangoChime();
        break;
      case "bell":
        playIslandTap();
        break;
      case "clap":
        playKarutaHit(taps + 1);
        break;
      case "bow":
        playUiClick();
        break;
      case "wish":
        playKaraokeNote(2);
        break;
      default:
        break;
    }

    const nextTaps = taps + 1;
    setHint(null);
    if (nextTaps >= current.count) {
      const nextIndex = stepIndex + 1;
      setTaps(0);
      if (nextIndex >= steps.length) {
        setStepIndex(steps.length - 1);
        setFinished(true);
        playKarutaVictory();
      } else {
        setStepIndex(nextIndex);
      }
    } else {
      setTaps(nextTaps);
    }
  };

  if (finished) {
    return <section className="shrine-ritual-panel" aria-label="參拜完成">
      <div className="shrine-ritual-done" role="status">
        <strong>🙏 參拜完成</strong>
        <p>{shrineName}・{variant.summaryZh}。{mistakes > 0 ? `過程中修正了 ${mistakes} 次動作，沒有扣任何進度。` : "動作非常順暢。"}</p>
        <p className="shrine-ritual-note">接下來可到社務所收藏這座神社的遊戲原創御朱印。</p>
        <div className="shrine-ritual-actions">
          <button type="button" className="shrine-primary-button" onClick={onComplete}>完成參拜，前往社務所 →</button>
          <button type="button" className="shrine-ghost-button" onClick={reset}>再練習一次</button>
        </div>
      </div>
    </section>;
  }

  return <section className="shrine-ritual-panel" aria-label="拜殿參拜練習">
    <header className="shrine-ritual-head">
      <p className="eyebrow">SANPAI · 参拝</p>
      <h3>{shrineName}・{variant.summaryZh}</h3>
      <p className="shrine-ritual-copy">
        這是一般神社常見流程的練習，不是所有神社都完全相同；實際作法請依現場公告。
      </p>
    </header>

    {isSanpaiVariantException(shrineId) && <p className="shrine-exception-note" role="note">
      ⚠️ {variant.appliesToZh}例外：{variant.noteZh}
    </p>}

    <ol className="shrine-sanpai-progress" aria-label="參拜步驟">
      {steps.map((step, index) => <li
        key={step.key}
        className={`${index < stepIndex ? "is-done" : ""} ${index === stepIndex ? "is-current" : ""}`}
      >
        <span>{index < stepIndex ? "✓" : index + 1}</span>
        <strong>{step.titleZh}</strong>
      </li>)}
    </ol>

    {current && <div className="shrine-current-step">
      <p className="shrine-current-title">{current.titleJa}・{current.titleZh}</p>
      <p>{current.instructionZh}</p>
      {current.count > 1 && <p className="shrine-current-counter">
        節拍 <b>{taps}</b> / {current.count}
      </p>}
      {current.action === "coin" && <div className="shrine-coin-choice">
        <button type="button" className="shrine-coin-button" onClick={() => act("coin")}>🪙 投入五円（ご縁）</button>
        <button type="button" className="shrine-ghost-button" onClick={() => act("coin")}>不投錢，直接繼續</button>
      </div>}
    </div>}

    <div className="shrine-action-palette" role="group" aria-label="參拜動作">
      {ACTION_ORDER.map((action) => <button
        key={action}
        type="button"
        className={`shrine-action-button ${current?.action === action ? "is-next" : ""}`}
        onClick={() => act(action)}
      >
        <strong>{SANPAI_ACTION_LABELS[action].zh}</strong>
        <small>{SANPAI_ACTION_LABELS[action].ja}</small>
      </button>)}
    </div>

    {hint
      ? <p className="shrine-npc-hint" role="status">💬 {hint}</p>
      : <p className="shrine-npc-hint is-quiet">💬 {SHRINE_NPC_NAME_ZH}：依序完成每個動作即可，拍手時聲音清脆就好。</p>}

    <p className="shrine-ritual-note">
      {variant.noteZh}
    </p>
  </section>;
}
