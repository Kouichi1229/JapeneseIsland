"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import type { CraftCompletionResult } from "@/features/culture/crafts/craftCompletion";
import CraftRewardToast from "@/components/culture/CraftRewardToast";

export interface CraftWorkshopModalProps {
  craft: CraftDefinition;
  onClose: () => void;
  children: ReactNode;
}

/** 工坊 2D Modal 外殼：開啟時 3D 場景停用 render loop，Esc 與背景點擊皆可關閉。 */
export default function CraftWorkshopModal({ craft, onClose, children }: CraftWorkshopModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return <div className="daily-modal-backdrop craft-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal craft-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="craft-modal-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉工坊">×</button>
      <p className="eyebrow">{craft.workshopNameZh} · <span lang="ja" className="font-jp">{craft.nameJa}</span></p>
      <h2 id="craft-modal-title">{craft.nameZh}</h2>
      <ul className="craft-vocab-row" aria-label="本次工藝的日語詞彙">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong lang="ja" className="font-jp">{word.ja}</strong>
          <small lang="ja" className="font-jp">{word.reading}</small>
          <span>{word.zh}</span>
        </li>)}
      </ul>
      {children}
    </section>
  </div>;
}

export interface CraftWorkshopProps {
  craft: CraftDefinition;
  /** 文化進度顯示此工藝已完成（重玩仍可練習，但不會重複發獎）。 */
  completed: boolean;
  onClose: () => void;
  onComplete: () => Promise<CraftCompletionResult>;
}

export interface CraftWorkshopSessionProps extends CraftWorkshopProps {
  renderGame: (onFinished: () => void) => ReactNode;
}

/**
 * 工坊共用流程：小遊戲完成 → `completeCraft()` → 只有 Adapter 回報成功才顯示獎勵提示。
 * 失敗時可重試（重新掛載小遊戲），不會誤顯示「領獎成功」。
 */
export function CraftWorkshopSession({ craft, completed, onClose, onComplete, renderGame }: CraftWorkshopSessionProps) {
  const [result, setResult] = useState<CraftCompletionResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const finish = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      setResult(await onComplete());
    } finally {
      setBusy(false);
    }
  }, [busy, onComplete]);

  return <CraftWorkshopModal craft={craft} onClose={onClose}>
    {completed && <p className="craft-note">這項工藝已完成過，配件已在衣櫃；重玩只會練習，不會重複發獎。</p>}
    <div key={attempt}>{renderGame(finish)}</div>
    {busy && <p className="craft-note" role="status">正在免費解鎖配件…</p>}
    {result && <CraftRewardToast
      craft={craft}
      result={result}
      onClose={onClose}
      onRetry={() => {
        setResult(null);
        setAttempt((value) => value + 1);
      }}
    />}
  </CraftWorkshopModal>;
}
