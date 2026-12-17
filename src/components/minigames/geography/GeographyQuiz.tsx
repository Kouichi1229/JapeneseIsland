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

/**
 * 旅遊願望與方位問答（2D Modal）。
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
  const [sessionSeed] = useState(() => Math.random().toString(36).slice(2));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<PrefectureId | null>(null);
  const [streak, setStreak] = useState(0);
  const [notice, setNotice] = useState("");
  const unlockRequestedRef = useRef(false);

  const questions = useMemo(() => deterministicShuffle(GEOGRAPHY_QUESTIONS, sessionSeed), [sessionSeed]);
  const question = questions[index % questions.length];
  const answered = picked !== null;
  const correct = answered && picked === question.answer;
  const answerPrefecture = PREFECTURE_BY_ID[question.answer];
  const answerRegion = answerPrefecture ? getRegion(answerPrefecture.regionId) : undefined;
  const options = useMemo(
    () => deterministicShuffle(question.choices, `${question.id}:${sessionSeed}`),
    [question.id, question.choices, sessionSeed],
  );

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
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    if (nextStreak >= GEOGRAPHY_MASTER_STREAK_TARGET && !masterUnlocked && !unlockRequestedRef.current) {
      unlockRequestedRef.current = true;
      void onCollectMasterGoshuin().then((result) => {
        if (!result.ok) {
          // 允許下一個連續答對再次嘗試，避免一次寫入失敗就永久卡住。
          unlockRequestedRef.current = false;
          setNotice("御朱印寫入失敗，請稍後重試（進度已保留）。");
          return;
        }
        setNotice(result.reason === "already-collected"
          ? "這枚地理達人御朱印已在護照中，不會重複發放。"
          : "🎉 連續答對 3 題，解鎖「地理達人御朱印」！");
      });
    }
  };

  const next = () => {
    setIndex((value) => (value + 1) % questions.length);
    setPicked(null);
    setNotice("");
  };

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

      <div className="geo-quiz-status">
        <span>連續答對 <b>{streak}</b> / {GEOGRAPHY_MASTER_STREAK_TARGET}</span>
        <span>最佳連續 {bestStreak}</span>
        {masterUnlocked && <span className="geo-quiz-master-badge">🏅 地理達人御朱印已收藏</span>}
      </div>

      <p className="geo-quiz-prompt-ja">{question.promptJa}</p>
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
            <span>{prefecture?.nameJa ?? id}</span>
            <small>{prefecture?.reading}</small>
          </button>;
        })}
      </div>

      {answered && <div className={`geo-quiz-feedback ${correct ? "correct" : "incorrect"}`}>
        <strong>{correct ? "⭕ 答對了！" : "❌ 再確認一下！"}</strong>
        <p>
          正解：{answerPrefecture?.nameJa}（{answerPrefecture?.reading}）・{answerRegion?.nameJa}
          {answerPrefecture?.nameZh ? `／${answerPrefecture.nameZh}` : ""}
        </p>
        <p className="geo-quiz-explanation">{question.explanationZh}</p>
      </div>}

      {notice && <p className="geo-quiz-notice" role="status">{notice}</p>}

      <div className="geo-quiz-actions">
        <button type="button" className="geo-quiz-next" onClick={next} disabled={!answered}>
          下一題 →
        </button>
      </div>
    </section>
  </div>;
}
