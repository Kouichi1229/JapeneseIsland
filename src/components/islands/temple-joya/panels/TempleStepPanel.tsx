"use client";

/**
 * 古寺五步的步驟彈窗：說明禮儀、列出日文祈福語，並提供「演出 3D 禮儀動作」按鈕。
 *
 * 第三步（鐘樓）改開 108 除夜鐘雙模式面板，第五步（納經所）改成領取御朱印；
 * 其餘步驟按「下一步」即完成並把角色帶到下一個地標。
 */
import type { TempleStep, TempleStepId } from "@/data/culture/templePilgrimage";
import { TEMPLE_GASSHO_ETIQUETTE, TEMPLE_GOSHUIN_NOTE } from "@/data/culture/templePilgrimage";
import { templeRitualCopy } from "@/data/culture/templeRitualCopy";
import { useI18n } from "@/i18n";

export default function TempleStepPanel({
  step,
  isLastStep,
  gesturePlaying,
  advanceable = true,
  goshuinOwned,
  templeName,
  onGesture,
  onNext,
  onOpenBell,
  onClaimGoshuin,
  onClose,
}: {
  step: TempleStep;
  isLastStep: boolean;
  /** 3D 動作是否還在演出（只有動作按鈕暫時停用，「下一步 →」永遠可點）。 */
  gesturePlaying: boolean;
  /** 當前步驟是否還能往前推進；五步全部完成才會是 false。 */
  advanceable?: boolean;
  goshuinOwned: boolean;
  /** 目前參拜的古剎名稱（大本堂掛牌與圖鑑切換同步）。 */
  templeName?: string;
  onGesture: () => void;
  onNext: () => void;
  onOpenBell: () => void;
  onClaimGoshuin: () => void;
  onClose: () => void;
}) {
  const { locale } = useI18n();
  const copy = templeRitualCopy(locale);
  const english = locale === "en";
  const stepId: TempleStepId = step.id;

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal temple-step-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="temple-step-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label={copy.stepClose}>×</button>
      <p className="eyebrow">TEMPLE ETIQUETTE · <span lang="ja" className="font-jp">参拝の作法</span></p>
      <h2 id="temple-step-title">
        {step.order}. <span lang="ja" className="font-jp">{step.nameJa}</span>
        <small>{english ? step.nameEn : step.nameZh}</small>
      </h2>

      {templeName ? (
        <p className="temple-step-target">
          {copy.stepTempleLabel}・<span lang="ja" className="font-jp">{templeName}</span>
        </p>
      ) : null}
      <p className="temple-step-title-ja" lang="ja">{step.titleJa}</p>
      <p className="temple-step-body">{english ? step.bodyEn : step.bodyZh}</p>

      <div className="temple-step-phrases">
        <p className="temple-step-phrases-title">{copy.stepPhraseLabel}</p>
        <ul>
          {step.phrases.map((phrase) => <li key={phrase.ja}>
            <strong lang="ja" className="font-jp">{phrase.ja}</strong>
            <span>{english ? phrase.en : phrase.zh}</span>
          </li>)}
        </ul>
      </div>

      {stepId === "hondo" && <p className="temple-no-clap-badge">
        <span aria-hidden="true">🙅</span> {english ? TEMPLE_GASSHO_ETIQUETTE.clapEn : TEMPLE_GASSHO_ETIQUETTE.clapZh}
      </p>}

      <div className="temple-step-actions">
        <button
          type="button"
          className="shrine-primary-button"
          onClick={onGesture}
          disabled={gesturePlaying}
        >
          {gesturePlaying ? copy.stepGestureDone : copy.stepGestureButton}
        </button>

        {stepId === "bellTower" && <button type="button" className="shrine-ghost-button" onClick={onOpenBell}>
          {copy.stepBellButton}
        </button>}

        {stepId === "nokyosho"
          ? <button
            type="button"
            className="shrine-primary-button"
            onClick={onClaimGoshuin}
            disabled={goshuinOwned}
          >
            {goshuinOwned ? copy.stepSealOwned : copy.stepSealButton}
          </button>
          : <button type="button" className="shrine-ghost-button temple-step-next" onClick={onNext}>
            {advanceable && !isLastStep ? copy.stepNext : copy.stepFinish}
          </button>}
      </div>

      {gesturePlaying && <p className="temple-step-note is-gesture" role="status">
        {copy.stepGestureDone} {copy.stepNextHint}
      </p>}

      {stepId === "nokyosho" && <p className="temple-step-note">
        {english ? TEMPLE_GOSHUIN_NOTE.en : TEMPLE_GOSHUIN_NOTE.zh}
      </p>}
    </section>
  </div>;
}
