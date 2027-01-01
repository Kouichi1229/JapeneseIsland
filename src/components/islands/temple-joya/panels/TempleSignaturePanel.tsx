"use client";

/**
 * 四大古剎的專屬體驗面板。
 *
 * 面板依目前參拜的古剎換內容：
 * 京都・音羽古寺 → 音羽三泉（健康／學業／良緣選一瓢）；
 * 奈良・大佛古寺 → 鑽過大佛鼻孔木柱；
 * 鎌倉・長谷古寺 → 在紫陽花前合掌參拜露天大佛；
 * 浅草・金龍古寺 → 走基礎五步（山門 → 常香爐 → 108 除夜鐘 → 大本堂 → 納經所）。
 *
 * 招牌互動做完之後，面板直接給「一鍵領取御朱印」：五步參拜自動補滿，
 * 玩家不必在第二座古剎重跑同一套流程。
 */
import { TEMPLE_SPRINGS, templeSignatureKind, type TempleSpringId } from "@/data/culture/templeSignature";
import { templeSignatureCopy } from "@/data/culture/templeSignatureCopy";
import type { TempleSignatureState } from "@/features/culture/temple/engine/templeSignatureRitual";
import { useI18n } from "@/i18n";

export default function TempleSignaturePanel({
  templeId,
  templeName,
  state,
  goshuinOwned,
  onPickSpring,
  onCrawlPillar,
  onPrayBuddha,
  onClaimGoshuin,
  onGoSteps,
  onClose,
}: {
  templeId: string;
  templeName: string;
  state: TempleSignatureState;
  goshuinOwned: boolean;
  onPickSpring: (spring: TempleSpringId) => void;
  onCrawlPillar: () => void;
  onPrayBuddha: () => void;
  onClaimGoshuin: () => void;
  onGoSteps: () => void;
  onClose: () => void;
}) {
  const { locale } = useI18n();
  const copy = templeSignatureCopy(locale);
  const kind = templeSignatureKind(templeId);
  const springLabel: Record<TempleSpringId, string> = {
    health: copy.springHealth,
    study: copy.springStudy,
    match: copy.springMatch,
  };

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal temple-signature-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="temple-signature-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label={copy.panelClose}>×</button>
      <p className="eyebrow">{copy.panelTitle} · <span className="temple-signature-badge">{copy.panelBadge}</span></p>
      <h2 id="temple-signature-title">
        <span lang="ja" className="font-jp">{templeName}</span>
        <small>{kind === "otowa-springs" ? copy.otowaTitle : kind === "daibutsu-pillar" ? copy.daibutsuTitle : kind === "hase-buddha" ? copy.haseTitle : copy.kinryuTitle}</small>
      </h2>

      {kind === "none" && <>
        <p className="temple-step-body">{copy.kinryuBody}</p>
        <div className="temple-signature-actions">
          <button type="button" className="shrine-primary-button" onClick={onGoSteps}>{copy.kinryuButton}</button>
        </div>
      </>}

      {kind === "otowa-springs" && <>
        <p className="temple-step-body">{copy.otowaBody}</p>
        <p className="temple-signature-hint">{copy.otowaPickHint}</p>
        <ul className="temple-spring-list">
          {TEMPLE_SPRINGS.map((spring) => {
            const chosen = state.spring === spring.id;
            return <li key={spring.id}>
              <button
                type="button"
                className={`temple-spring-button ${chosen ? "is-chosen" : ""}`}
                onClick={() => onPickSpring(spring.id)}
                disabled={state.spring !== null}
                aria-pressed={chosen}
              >
                <span className="temple-spring-dot" style={{ background: spring.color }} aria-hidden="true" />
                <strong lang="ja" className="font-jp">{spring.nameJa}</strong>
                <small>{springLabel[spring.id]}</small>
                {chosen && <em>{copy.springChosen}</em>}
              </button>
            </li>;
          })}
        </ul>
        {state.done && <p className="temple-signature-done" role="status">{copy.otowaDone}</p>}
      </>}

      {kind === "daibutsu-pillar" && <>
        <p className="temple-step-body">{copy.daibutsuBody}</p>
        <div className="temple-signature-actions">
          <button
            type="button"
            className="shrine-primary-button"
            onClick={onCrawlPillar}
            disabled={state.done}
          >
            {state.done ? copy.daibutsuDone : copy.daibutsuButton}
          </button>
        </div>
        {state.done && <p className="temple-signature-done" role="status">{copy.daibutsuDone}</p>}
      </>}

      {kind === "hase-buddha" && <>
        <p className="temple-step-body">{copy.haseBody}</p>
        <div className="temple-signature-actions">
          <button
            type="button"
            className="shrine-primary-button"
            onClick={onPrayBuddha}
            disabled={state.done}
          >
            {state.done ? copy.haseDone : copy.haseButton}
          </button>
        </div>
        {state.done && <p className="temple-signature-done" role="status">{copy.haseDone}</p>}
      </>}

      {kind !== "none" && state.done && <div className="temple-signature-claim">
        <p className="temple-signature-claim-title">{copy.claimTitle}</p>
        <p className="temple-signature-claim-hint">{copy.claimHint}</p>
        <button
          type="button"
          className="temple-goshuin-button temple-signature-claim-button"
          onClick={onClaimGoshuin}
          disabled={goshuinOwned}
        >
          {goshuinOwned ? copy.claimOwned : copy.claimButton}
        </button>
      </div>}
    </section>
  </div>;
}
