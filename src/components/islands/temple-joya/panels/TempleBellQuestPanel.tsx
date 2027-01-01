"use client";

/**
 * 弁天山鐘樓「108 除夜鐘」的雙模式面板。
 *
 * 模式① 百八煩惱淨化・日文快問快答：住持出十題，答對一題撞鐘一次，
 * 進度推到 107/108，最後一下留給玩家在新年祝福演出中親手敲。
 * 模式② 親手連敲：隨時敲鐘，每敲一下消散一個日文煩惱詞，滿 108 下解鎖隱藏稱號。
 * 面板只讀 `features/culture/temple/engine/templeBellQuest` 的狀態，不自己算規則。
 */
import { TEMPLE_BELL, templeBonnouWordByJa } from "@/data/culture/templeBellQuest";
import { templeGoshuinCopy } from "@/data/culture/templeGoshuinCopy";
import { templeRitualCopy, templeRitualFill } from "@/data/culture/templeRitualCopy";
import {
  templeBellCurrentQuestion,
  templeBellDisplayProgress,
  templeBellQuestionCount,
  type TempleBellQuestState,
} from "@/features/culture/temple/engine/templeBellQuest";
import { useI18n } from "@/i18n";

export default function TempleBellQuestPanel({
  state,
  joyaOwned = false,
  joyaClaimable = false,
  onAnswer,
  onAdvance,
  onFinalStrike,
  onHandStrike,
  onModeChange,
  onReplay,
  onClaimJoyaSeal,
  onClose,
}: {
  state: TempleBellQuestState;
  /** 「除夜百八鐘・心願成就」特別紀念印是否已收進冒險者護照。 */
  joyaOwned?: boolean;
  /** 敲滿 108 下且護照裡還沒有這枚紀念印。 */
  joyaClaimable?: boolean;
  onAnswer: (optionId: string) => void;
  onAdvance: () => void;
  onFinalStrike: () => void;
  onHandStrike: () => void;
  onModeChange: (mode: "quiz" | "hand") => void;
  /** 淨化完成後重新抽十題，再修一次百八煩惱。 */
  onReplay?: () => void;
  /** 領取除夜百八鐘紀念印（寫入冒險者護照）。 */
  onClaimJoyaSeal?: () => void;
  onClose: () => void;
}) {
  const { locale } = useI18n();
  const copy = templeRitualCopy(locale);
  const sealCopy = templeGoshuinCopy(locale);
  const english = locale === "en";
  const question = templeBellCurrentQuestion(state);
  const progress = templeBellDisplayProgress(state);
  const word = state.lastWordJa ? templeBonnouWordByJa(state.lastWordJa) : null;
  const answered = state.lastCorrect === true;
  const totalQuestions = templeBellQuestionCount(state);
  const lastQuestion = state.questionIndex >= totalQuestions - 1;

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal temple-bell-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="temple-bell-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label={copy.bellClose}>×</button>
      <p className="eyebrow">JOYA NO KANE · <span lang="ja" className="font-jp">除夜の鐘</span></p>
      <h2 id="temple-bell-title">{copy.bellTitle}</h2>
      <p className="temple-bell-intro">{copy.bellIntro}</p>

      <div className="temple-bell-modes" role="tablist" aria-label={copy.bellTitle}>
        {(["quiz", "hand"] as const).map((mode) => <button
          key={mode}
          type="button"
          role="tab"
          aria-selected={state.mode === mode}
          className={`temple-bell-mode ${state.mode === mode ? "is-active" : ""}`}
          onClick={() => onModeChange(mode)}
        >
          {mode === "quiz" ? copy.bellModeQuiz : copy.bellModeHand}
        </button>)}
      </div>

      <div className="temple-bell-progress" aria-label={copy.bellProgress}>
        <div className="temple-bell-progress-bar">
          <span style={{ width: `${Math.min(100, (progress / TEMPLE_BELL.total) * 100)}%` }} />
        </div>
        <p className="temple-bell-progress-label">
          {state.mode === "hand" ? copy.bellHandProgress : copy.bellProgress}
          <strong>{progress} / {TEMPLE_BELL.total}</strong>
        </p>
      </div>

      {/* 淨化完成後收起題目，把空間留給鐘聲祝福、重挑戰與紀念印。 */}
      {state.mode === "quiz" && !state.purified && <div className="temple-bell-quiz">
        <p className="temple-bell-question-index">
          {templeRitualFill(copy.bellQuestion, { n: state.questionIndex + 1, total: totalQuestions })}
        </p>
        <p className="temple-bell-prompt-ja" lang="ja" >{question.promptJa}</p>
        <p className="temple-bell-prompt">{english ? question.promptEn : question.promptZh}</p>

        <ul className="temple-bell-options">
          {question.options.map((option) => {
            const picked = state.pickedOptionId === option.id;
            const correct = picked && answered;
            const wrong = picked && state.lastCorrect === false;
            return <li key={option.id}>
              <button
                type="button"
                className={`temple-bell-option ${correct ? "is-correct" : ""} ${wrong ? "is-wrong" : ""}`}
                onClick={() => onAnswer(option.id)}
                disabled={answered || state.awaitingFinalStrike || state.purified}
              >
                <strong lang="ja" className="font-jp">{option.ja}</strong>
                <span>{english ? option.en : option.zh}</span>
              </button>
            </li>;
          })}
        </ul>

        {/* 回饋提示與「下一題 →」並排同一列：手機橫屏一屏看得到，答對後不會卡在第 1 問。 */}
        <div className="temple-bell-feedback-row">
          {answered && <p className="temple-bell-feedback is-correct" role="status">{copy.bellCorrect}</p>}
          {state.lastCorrect === false && <p className="temple-bell-feedback is-wrong" role="status">
            {templeRitualFill(copy.bellWrong, { hint: english ? question.hintEn : question.hintZh })}
          </p>}
          {answered && !state.awaitingFinalStrike && !lastQuestion && <button
            type="button"
            className="shrine-primary-button temple-bell-next"
            onClick={onAdvance}
          >
            {copy.bellNext}
          </button>}
        </div>
      </div>}

      {state.awaitingFinalStrike && <div className="temple-bell-final">
        <p>{copy.bellFinalPrompt}</p>
        <button type="button" className="shrine-primary-button temple-bell-final-button" onClick={onFinalStrike}>
          🔔 {english ? TEMPLE_BELL.finalStrikeEn : TEMPLE_BELL.finalStrikeZh}
        </button>
      </div>}

      {state.purified && <div className="temple-bell-purified-row">
        <p className="temple-bell-purified" role="status">🎍 {copy.bellPurified}</p>
        {onReplay && <button type="button" className="shrine-primary-button temple-bell-replay" onClick={onReplay}>
          {copy.bellReplay}
        </button>}
      </div>}

      {state.mode === "hand" && <div className="temple-bell-hand">
        <p className="temple-bell-hand-hint">{copy.bellHandHint}</p>
        <button type="button" className="shrine-primary-button temple-bell-strike-button" onClick={onHandStrike}>
          🔔 {copy.bellStrikeButton}
        </button>
        {state.asceticUnlocked && <p className="temple-bell-ascetic" role="status">
          <strong>{english ? TEMPLE_BELL.titleEn : TEMPLE_BELL.titleZh}</strong>
          <span>{copy.bellAscetic}・{copy.bellAsceticReward}</span>
        </p>}
      </div>}

      {(joyaClaimable || joyaOwned) && <div className="temple-bell-joya">
        {joyaClaimable && onClaimJoyaSeal
          ? <button type="button" className="shrine-primary-button temple-bell-joya-button" onClick={onClaimJoyaSeal}>
            {sealCopy.joyaClaimButton}
          </button>
          : <p className="temple-bell-joya-owned" role="status">{sealCopy.joyaOwned}</p>}
        <p className="temple-bell-joya-hint">{joyaOwned ? sealCopy.joyaPurifiedHint : sealCopy.joyaLockedHint}</p>
      </div>}

      {word && <p className="temple-bell-word">
        <span>{copy.bellWordsTitle}</span>
        <strong lang="ja" className="font-jp">{word.ja}</strong>
        <span>{english ? word.en : word.zh}</span>
      </p>}

      <p className="temple-bell-note">{copy.bellSoundHint}</p>
    </section>
  </div>;
}
