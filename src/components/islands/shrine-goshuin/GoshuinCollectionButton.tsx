"use client";

import { useState } from "react";
import { playSpotCheckIn, playUiClick } from "@/utils/soundEffects";
import JapaneseDateLabel from "@/components/culture/JapaneseDateLabel";

export interface GoshuinCollectionButtonProps {
  shrineId: string;
  collected: boolean;
  collectedEraLabel?: string;
  collectedAtISO?: string;
  /** 未完成參拜禮儀時鎖住收藏，改為導向參拜小遊戲。 */
  locked?: boolean;
  onStartRitual?: () => void;
  onCollect: () => Promise<{ ok: boolean; reason?: string }>;
}

function reasonText(reason?: string): string {
  switch (reason) {
    case "before-reiwa":
      return "系統日期早於 2019-05-01，無法發行令和御朱印。";
    case "write-failed":
      return "寫入護照失敗，請確認瀏覽器儲存空間後再試一次。";
    case "unknown-shrine":
      return "找不到這座神社的資料，請重新選擇。";
    case "invalid-date":
      return "日期格式不正確，請重新整理頁面後再試。";
    case "ritual-required":
      return "還沒完成參拜禮儀，請先完成投賽錢與二拜二拍手一拜。";
    case "egg-required":
      return "參拜已完成，請先到境內完成這座神社的專屬彩蛋，社務所才會蓋章。";
    default:
      return "收藏失敗，請稍後重試；失敗時不會標記為已收藏。";
  }
}

/**
 * 御朱印收藏按鈕：經 Passport Adapter 寫入既有護照，具冪等與失敗重試。
 * 寫入失敗不顯示成功，也不留下已收藏標記（PRD §5.4 第 6–7 點）。
 * 未完成參拜禮儀時不提供收藏，只提供「開始參拜祈願」入口。
 */
export default function GoshuinCollectionButton({
  shrineId,
  collected,
  collectedEraLabel,
  collectedAtISO,
  locked = false,
  onStartRitual,
  onCollect,
}: GoshuinCollectionButtonProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (collected) {
    return <div className="shrine-collected-status" role="status">
      <strong>✓ 已收藏至護照</strong>
      {collectedEraLabel && <p>收藏日期：
        {collectedAtISO
          ? <JapaneseDateLabel date={collectedAtISO} />
          : collectedEraLabel}
      </p>}
      <p className="shrine-collected-note">重複收藏不會新增第二筆紀錄。</p>
    </div>;
  }

  if (locked) {
    return <div className="shrine-collect-locked" role="note">
      <p>🔒 社務所尚未蓋章</p>
      <p>先完成參拜祈願（手水 → 賽錢 → 搖鈴 → 二拜二拍手一拜），社務所才會頒發這座神社的御朱印。</p>
      {onStartRitual && <button type="button" className="shrine-primary-button" onClick={onStartRitual}>
        ⛩️ 開始參拜祈願
      </button>}
    </div>;
  }

  const submit = async () => {
    if (pending) return;
    playUiClick();
    setPending(true);
    setError(null);
    const result = await onCollect();
    setPending(false);
    if (result.ok) {
      playSpotCheckIn();
      return;
    }
    setError(reasonText(result.reason));
  };

  return <div className="shrine-collect-block">
    <button
      type="button"
      className="shrine-primary-button shrine-collect-button"
      onClick={submit}
      disabled={pending}
      aria-busy={pending}
      data-shrine-id={shrineId}
    >
      {pending ? "正在寫入護照…" : "🖋️ 收藏這枚御朱印"}
    </button>
    {error && <div className="shrine-collect-error" role="alert">
      <p>⚠️ {error}</p>
      <button type="button" className="shrine-ghost-button" onClick={submit} disabled={pending}>重試</button>
    </div>}
  </div>;
}
