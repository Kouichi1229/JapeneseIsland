"use client";

/**
 * 「古剎・除夜鐘島」右側的參拜動線面板。
 *
 * 面板只列古寺五步：山門一禮 → 常香爐撥煙 → 敲響 108 除夜鐘 → 大本堂合掌（不拍手）
 * → 納經所領御朱印；下方另有一個 108 除夜鐘互動入口。點任一步會把角色帶到該地標前
 * 並開啟步驟彈窗，五步全部完成才能領御朱印。
 */
import {
  TEMPLE_GOSHUIN_REWARD_COINS,
  TEMPLE_PILGRIMAGE_STEPS,
  type TempleStepId,
} from "@/data/culture/templePilgrimage";
import { templeRitualCopy, templeRitualFill } from "@/data/culture/templeRitualCopy";
import { templeSignatureKind } from "@/data/culture/templeSignature";
import { templeSignatureCopy } from "@/data/culture/templeSignatureCopy";
import { templeCopy } from "@/data/culture/templeIslandCopy";
import { templeStepCount, templeStepState } from "@/features/culture/temple/engine/templeWorshipMode";
import { useI18n } from "@/i18n";
import ShrineRouteIcon, { ShrineRouteStateIcon } from "@/components/islands/shrine-goshuin/ShrineRouteIcons";

export default function TemplePilgrimagePanel({
  currentStep,
  completedSteps,
  goshuinOwned,
  templeId,
  signatureDone,
  onSelectStep,
  onOpenGoshuin,
  onOpenBell,
  onOpenSignature,
}: {
  currentStep: TempleStepId;
  completedSteps: readonly TempleStepId[];
  /** 這座古剎的御朱印是否已收藏。 */
  goshuinOwned: boolean;
  /** 目前參拜的古剎 ID：專屬體驗入口依古剎換名稱。 */
  templeId: string;
  /** 這座古剎的專屬體驗是否已完成（完成後可直接領印）。 */
  signatureDone: boolean;
  onSelectStep: (stepId: TempleStepId) => void;
  onOpenGoshuin: () => void;
  /** 開啟弁天山鐘樓的 108 除夜鐘互動。 */
  onOpenBell: () => void;
  /** 開啟這座古剎的專屬文化體驗（京都三泉／奈良鑽柱／鎌倉大佛）。 */
  onOpenSignature: () => void;
}) {
  const { locale } = useI18n();
  const copy = templeRitualCopy(locale);
  const signature = templeSignatureCopy(locale);
  const signatureKind = templeSignatureKind(templeId);
  const signatureTitle = signatureKind === "otowa-springs"
    ? signature.otowaTitle
    : signatureKind === "daibutsu-pillar"
      ? signature.daibutsuTitle
      : signatureKind === "hase-buddha"
        ? signature.haseTitle
        : signature.kinryuTitle;
  const english = locale === "en";
  const done = templeStepCount(completedSteps);

  return <nav className="shrine-approach is-temple" aria-label={copy.panelTitle}>
    <div className="shrine-approach-head">
      <p className="shrine-approach-title">{copy.panelTitle}</p>
      <span className="shrine-approach-mode is-temple">{copy.panelMode}</span>
    </div>
    <p className="shrine-approach-3d-badge">{copy.panelBadge}</p>
    <p className="shrine-approach-shrine">
      <span lang="ja" className="font-jp">{templeCopy(locale).title}</span>
      <small>{copy.stepTitle}・{done} / {TEMPLE_PILGRIMAGE_STEPS.length}</small>
    </p>

    <ol className="shrine-route-list">
      {TEMPLE_PILGRIMAGE_STEPS.map((step) => {
        const state = templeStepState(step.id, completedSteps);
        const isCurrent = step.id === currentStep && state !== "done";
        const locked = state === "locked";
        const hint = state === "done"
          ? copy.panelDone
          : locked
            ? copy.panelLocked
            : english ? step.cueEn : step.cueZh;
        return <li key={step.id}>
          <button
            type="button"
            className={`shrine-route-step ${state === "done" ? "is-done" : ""} ${isCurrent ? "is-current" : ""} ${locked ? "is-locked" : ""}`}
            aria-current={isCurrent ? "step" : undefined}
            aria-disabled={locked ? true : undefined}
            onClick={() => onSelectStep(step.id)}
          >
            <span className="shrine-route-index" aria-hidden="true">
              <ShrineRouteStateIcon state={state === "done" ? "done" : locked ? "locked" : "todo"} order={step.order} size={14} />
            </span>
            <span className="shrine-route-badge" aria-hidden="true">
              <ShrineRouteIcon name={step.icon} size={20} />
            </span>
            <span className="shrine-route-body">
              <strong>
                <span lang="ja" className="font-jp">{step.nameJa}</span>
                <small>{english ? step.nameEn : step.nameZh}</small>
              </strong>
              <span>{hint}</span>
            </span>
          </button>
        </li>;
      })}
    </ol>

    <div className="shrine-approach-hint is-temple">
      <p className="shrine-approach-hint-title">
        <span lang="ja" className="font-jp">{TEMPLE_PILGRIMAGE_STEPS[3].nameJa}</span>
        <small>{copy.noClapBadge}</small>
      </p>
      <p className="shrine-approach-hint-body" lang="ja">{TEMPLE_PILGRIMAGE_STEPS[3].phrases[0].ja}</p>
      <p className="shrine-approach-hint-body is-zh">
        {english ? TEMPLE_PILGRIMAGE_STEPS[3].bodyEn : TEMPLE_PILGRIMAGE_STEPS[3].bodyZh}
      </p>
    </div>

    <button
      type="button"
      className={`temple-signature-entry ${signatureDone ? "is-done" : ""}`}
      onClick={onOpenSignature}
      data-temple-signature={signatureKind}
    >
      <span aria-hidden="true">🪷</span>
      <strong>{signature.entryTitle}</strong>
      <small>{signatureDone ? signature.stepsFilled : signatureTitle}</small>
    </button>

    <button type="button" className="temple-bell-entry" onClick={onOpenBell}>
      <span aria-hidden="true">🔔</span>
      <strong>{templeCopy(locale).bellEntry}</strong>
      <small>{templeCopy(locale).bellEntryHint}</small>
    </button>

    <button
      type="button"
      className={`temple-goshuin-button ${goshuinOwned ? "is-owned" : ""}`}
      onClick={onOpenGoshuin}
      disabled={goshuinOwned}
    >
      {goshuinOwned
        ? copy.panelGoshuinOwned
        : templeRitualFill(copy.panelGoshuin, { coins: TEMPLE_GOSHUIN_REWARD_COINS })}
    </button>

    <p className="shrine-approach-note">{copy.panelNote}</p>
    <p className="shrine-approach-note is-muted">{copy.panelSwitchHint}</p>
  </nav>;
}
