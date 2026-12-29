"use client";

import Link from "next/link";
import type { CraftDefinition, CraftRewardSlot } from "@/features/culture/types";
import type { CraftCompletionResult } from "@/features/culture/crafts/craftCompletion";
import { useI18n } from "@/i18n";

const SLOT_LABEL_KEY: Record<CraftRewardSlot, string> = {
  headwear: "craft.slot.headwear",
  outfit: "craft.slot.outfit",
  pet: "craft.slot.pet",
};

const FAILURE_MESSAGE: Record<string, string> = {
  "missing-avatar-item": "換裝台找不到這個配件，尚未發獎。請回報此問題，或重新整理後再試一次。",
  "grant-rejected": "換裝台拒絕了解鎖（活動限定道具才能免費解鎖），尚未發獎。",
  "unlock-not-applied": "解鎖沒有寫入衣櫃，尚未發獎，請重試。",
  "unknown-craft": "未知的工藝 ID，尚未發獎。",
};

const FALLBACK_FAILURE = "解鎖失敗，請再試一次。";

export interface CraftRewardToastProps {
  craft: CraftDefinition;
  result: CraftCompletionResult;
  onClose: () => void;
  onRetry?: () => void;
}

/**
 * 工藝完成後的獎勵提示。只有 Adapter 回報成功才顯示「已解鎖」；
 * 重複完成（already-completed）不重複發獎，但仍提供換裝台入口。
 */
export default function CraftRewardToast({ craft, result, onClose, onRetry }: CraftRewardToastProps) {
  const { t } = useI18n();
  const alreadyCompleted = result.reason === "already-completed";
  return <div className={`craft-reward-toast ${result.ok ? "is-success" : "is-error"}`} role="status">
    <p className="craft-reward-eyebrow">{result.ok ? (alreadyCompleted ? t("已完成過") : t("工藝完成")) : t("尚未完成")}</p>
    <h3>{result.ok ? t(craft.reward.nameZh) : t("獎勵解鎖失敗")}</h3>
    {result.ok ? <>
      <p className="craft-reward-body">
        <strong lang="ja" className="font-jp">{craft.reward.nameJa}</strong>
        <span>{` (${t(SLOT_LABEL_KEY[craft.reward.slot])}) `}</span>
        <span>{alreadyCompleted ? t("已在衣櫃中，這次不重複發獎。") : t("已免費解鎖到既有換裝台，不需金幣。")}</span>
      </p>
      <div className="craft-reward-actions">
        <Link href="/?customize=1" className="craft-reward-primary" onClick={onClose}>👕 {t("前往換裝台")}</Link>
        <button type="button" className="craft-reward-ghost" onClick={onClose}>{t("留在工坊")}</button>
      </div>
    </> : <>
      <p className="craft-reward-body">{t(FAILURE_MESSAGE[result.reason ?? ""] ?? FALLBACK_FAILURE)}</p>
      <div className="craft-reward-actions">
        {onRetry && <button type="button" className="craft-reward-primary" onClick={onRetry}>{t("重新嘗試")}</button>}
        <button type="button" className="craft-reward-ghost" onClick={onClose}>{t("關閉")}</button>
      </div>
    </>}
  </div>;
}
