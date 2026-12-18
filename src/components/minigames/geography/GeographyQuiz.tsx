"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GEOGRAPHY_MASTER_STREAK_TARGET } from "@/features/culture/constants";
import { GEOGRAPHY_QUESTIONS, PREFECTURE_BY_ID, getRegion } from "@/features/culture/selectors";
import type { PrefectureId } from "@/features/culture/types";
import { deterministicShuffle } from "@/utils/shuffle";

export interface GeographyQuizProps {
  onClose: () => void;
  onRecordAnswer: (correct: boolean) => void;
  onCollectMasterGoshuin: () => Promise<{ ok: boolean; reason?: string }>;
  bestStreak: number;
  masterUnlocked: boolean;
}

/** 每輪固定題數；答完最後一題進入結算畫面，不再無限循環。 */
const ROUND_SIZE = 5;

/**
 * 旅遊願望與方位問答（2D Modal）。
 *
 * 每輪固定 5 題，最後一題作答後顯示結算畫面（答對題數、本輪最高連勝、御朱印解鎖狀態），
 * 並提供「再挑戰一次」與「返回島嶼」兩個出口。
 *
 * 連續答對 3 題時呼叫 `collectGeographyMasterGoshuin()`，由 useCultureProgress →
 * passportAdapter 寫入獨立的「地理達人御朱印」。寫入端以 shrineId 冪等，
 * 因此重玩或重複達標都不會新增第二筆。
 */
export default function GeographyQuiz({
  onClose,
  onRecordAnswer,
  onCollectMasterGoshuin,
  bestStreak,
  masterUnlocked,
}: GeographyQuizProps) {
  const [sessionSeed, setSessionSeed] = useState(() => Math.random().toString(36).slice(2));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<PrefectureId | null>(null);
  const [streak, setStreak] = useState(0);
  const [roundBestStreak, setRoundBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [unlockedThisRound, setUnlockedThisRound] = useState(false);
  const [notice, setNotice] = useState("");
  const unlockRequestedRef = useRef(false);

  const questions = useMemo(
    () => deterministicShuffle(GEOGRAPHY_QUESTIONS, sessionSeed).slice(0, ROUND_SIZE),
    [sessionSeed],
  );
  const question = questions[index];
  const answered = picked !== null;
  const correct = answered && picked === question.answer;
  const answerPrefecture = PREFECTURE_BY_ID[question.answer];
  const answerRegion = answerPrefecture ? getRegion(answerPrefecture.regionId) : undefined;
  const options = useMemo(
    () => deterministicShuffle(question.choices, `${question.id}:${sessionSeed}`),
    [question.id, question.choices, sessionSeed],
  );
  const isLastQuestion = index >= questions.length - 1;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const choose = (id: PrefectureId) => {
    if (answered) return;
    setPicked(id);
    const isCorrect = id === question.answer;
    onRecordAnswer(isCorrect);
    if (!isCorrect) {
      setStreak(0);
      setNotice("");
      return;
    }
    setCorrectCount((value) => value + 1);
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setRoundBestStreak((value) => Math.max(value, nextStreak));
    if (nextStreak >= GEOGRAPHY_MASTER_STREAK_TARGET && !masterUnlocked && !unlockRequestedRef.current) {
      unlockRequestedRef.current = true;
      void onCollectMasterGoshuin().then((result) => {
        if (!result.ok) {
          // 允許下一個連續答對再次嘗試，避免一次寫入失敗就永久卡住。
          unlockRequestedRef.current = false;
          setNotice("御朱印寫入失敗，請稍後重試（進度已保留）。");
          return;
        }
        setUnlockedThisRound(true);
        setNotice(result.reason === "already-collected"
          ? "這枚地理達人御朱印已在護照中，不會重複發放。"
          : "🎉 連續答對 3 題，解鎖「地理達人御朱印」！");
      });
    }
  };

  const next = () => {
    if (isLastQuestion) {
      setFinished(true);
      setPicked(null);
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
    setNotice("");
  };

  const restart = () => {
    setSessionSeed(Math.random().toString(36).slice(2));
    setIndex(0);
    setPicked(null);
    setStreak(0);
    setRoundBestStreak(0);
    setCorrectCount(0);
    setFinished(false);
    setUnlockedThisRound(false);
    setNotice("");
    unlockRequestedRef.current = false;
  };

  const goshuinUnlocked = masterUnlocked || unlockedThisRound;

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal geo-quiz-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="geo-quiz-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉地理問答">×</button>
      <p className="eyebrow">GEOGRAPHY CHALLENGE · 旅遊願望與方位問答</p>
      <h2 id="geo-quiz-title">🧭 地理挑戰</h2>

      {finished ? <div className="geo-quiz-summary" role="status">
        <p className="geo-quiz-summary-emoji" aria-hidden="true">{correctCount >= questions.length ? "🏆" : correctCount >= 3 ? "🎉" : "🧭"}</p>
        <h3>挑戰結算</h3>
        <p className="geo-quiz-summary-score">
          本輪答對 <b>{correctCount}</b> / {questions.length} 題
        </p>
        <dl className="geo-quiz-summary-stats">
          <div>
            <dt>本輪最高連勝</dt>
            <dd>{roundBestStreak} 題</dd>
          </div>
          <div>
            <dt>歷史最佳連勝</dt>
            <dd>{Math.max(bestStreak, roundBestStreak)} 題</dd>
          </div>
        </dl>
        <p className={`geo-quiz-summary-goshuin ${goshuinUnlocked ? "is-unlocked" : ""}`}>
          {goshuinUnlocked
            ? "🏅 地理達人御朱印已解鎖並收藏於護照"
            : `再連續答對 ${GEOGRAPHY_MASTER_STREAK_TARGET} 題，即可解鎖地理達人御朱印`}
        </p>
        {notice && <p className="geo-quiz-notice" role="status">{notice}</p>}
        <div className="geo-quiz-summary-actions">
          <button type="button" className="geo-quiz-next" onClick={restart}>🔁 再挑戰一次</button>
          <button type="button" className="geo-quiz-next is-secondary" onClick={onClose}>🏝️ 返回島嶼</button>
        </div>
      </div> : <>
        <div className="geo-quiz-status">
          <span>第 <b>{index + 1}</b> / {questions.length} 題</span>
          <span>連續答對 <b>{streak}</b> / {GEOGRAPHY_MASTER_STREAK_TARGET}</span>
          <span>最佳連續 {bestStreak}</span>
          {masterUnlocked && <span className="geo-quiz-master-badge">🏅 地理達人御朱印已收藏</span>}
        </div>

        <div className="geo-quiz-progress" aria-hidden="true">
          {questions.map((item, step) => <i
            key={item.id}
            className={step < index ? "is-done" : step === index ? "is-current" : ""}
          />)}
        </div>

        <p className="geo-quiz-prompt-ja font-jp" lang="ja">{question.promptJa}</p>
        <p className="geo-quiz-prompt-zh">{question.promptZh}</p>

        <div className="geo-quiz-options" role="group" aria-label="選項">
          {options.map((id) => {
            const prefecture = PREFECTURE_BY_ID[id];
            const isAnswer = id === question.answer;
            const isPicked = picked === id;
            const stateClass = !answered ? "" : isAnswer ? "is-correct" : isPicked ? "is-wrong" : "";
            return <button
              key={id}
              type="button"
              className={`geo-quiz-option ${stateClass}`}
              disabled={answered}
              onClick={() => choose(id)}
            >
              <span lang="ja" className="font-jp">{prefecture?.nameJa ?? id}</span>
              <small lang="ja" className="font-jp">{prefecture?.reading}</small>
            </button>;
          })}
        </div>

        {answered && <div className={`geo-quiz-feedback ${correct ? "correct" : "incorrect"}`}>
          <strong>{correct ? "⭕ 答對了！" : "❌ 再確認一下！"}</strong>
          <p>
            正解：<span lang="ja" className="font-jp">{answerPrefecture?.nameJa}（{answerPrefecture?.reading}）・{answerRegion?.nameJa}</span>
            {answerPrefecture?.nameZh ? `／${answerPrefecture.nameZh}` : ""}
          </p>
          <p className="geo-quiz-explanation">{question.explanationZh}</p>
        </div>}

        {notice && <p className="geo-quiz-notice" role="status">{notice}</p>}

        <div className="geo-quiz-actions">
          <button type="button" className="geo-quiz-next" onClick={next} disabled={!answered}>
            {isLastQuestion ? "查看結算 →" : "下一題 →"}
          </button>
        </div>
      </>}
    </section>
  </div>;
}
