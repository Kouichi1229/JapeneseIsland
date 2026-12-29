"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocalizedDataText } from "@/i18n/useLocalizedDataText";
import { useI18n } from "@/i18n";
import { GEOGRAPHY_MASTER_STREAK_TARGET } from "@/features/culture/constants";
import { PREFECTURE_BY_ID, getRegion } from "@/features/culture/selectors";
import type { PrefectureId } from "@/features/culture/types";
import {
  GEOGRAPHY_CHOICE_MAX_COINS,
  GEOGRAPHY_CHOICE_ROUND_SIZE,
  GEOGRAPHY_CHOICE_STREAK_BONUS_TARGET,
  calculateGeographyQuizCoinReward,
  generateGeographyChoiceRound,
} from "@/data/culture/geographyQuizGenerator";

export interface GeographyQuizProps {
  onClose: () => void;
  onRecordAnswer: (correct: boolean) => void;
  onCollectMasterGoshuin: () => Promise<{ ok: boolean; reason?: string }>;
  onEarnCoins: (amount: number) => void;
  bestStreak: number;
  masterUnlocked: boolean;
}

/**
 * 旅遊願望與方位問答（2D Modal）。
 *
 * 每局隨機 10 題四選一，題庫由 PREFECTURES 的美食、名勝、祭典、縣廳與鄰縣線索
 * 動態生成，並固定混入既有旅遊願望題。答對 1 題 +5 金幣，最高連勝達 5 題再 +10，
 * 全對 10/10 再 +15；金幣於結算畫面一次入帳，同一局不會重複領取。
 */
export default function GeographyQuiz({
  onClose,
  onRecordAnswer,
  onCollectMasterGoshuin,
  onEarnCoins,
  bestStreak,
  masterUnlocked,
}: GeographyQuizProps) {
  const L = useLocalizedDataText();
  const { t, locale } = useI18n();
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
  const rewardGrantedRef = useRef(false);

  const questions = useMemo(
    () => generateGeographyChoiceRound({ length: GEOGRAPHY_CHOICE_ROUND_SIZE, seed: sessionSeed }),
    [sessionSeed],
  );
  const question = questions[index];
  const prompt = locale === "en" && question.direction
    ? t("位於{region}、縣廳為{capital}，與{neighbors}相鄰的縣市是？", {
      region: L(question.direction.regionJa),
      capital: L(question.direction.capitalJa),
      neighbors: question.direction.neighborsJa.map((name) => L(name)).join(", "),
    })
    : L(question.promptZh);
  const answered = picked !== null;
  const correct = answered && picked === question.answer;
  const answerPrefecture = PREFECTURE_BY_ID[question.answer];
  const answerRegion = answerPrefecture ? getRegion(answerPrefecture.regionId) : undefined;
  const isLastQuestion = index >= questions.length - 1;
  const reward = calculateGeographyQuizCoinReward(correctCount, roundBestStreak, questions.length);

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
      if (!rewardGrantedRef.current) {
        rewardGrantedRef.current = true;
        if (reward.total > 0) onEarnCoins(reward.total);
      }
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
    rewardGrantedRef.current = false;
  };

  const goshuinUnlocked = masterUnlocked || unlockedThisRound;

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal geo-quiz-modal flex h-[94dvh] max-h-[94dvh] flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="geo-quiz-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉地理問答">×</button>
      <div className="geo-quiz-ls-outer-heading shrink-0 pr-10">
        <p className="eyebrow">GEOGRAPHY CHALLENGE · 旅遊願望與方位問答</p>
        <h2 id="geo-quiz-title">🧭 地理挑戰</h2>
      </div>

      {finished ? <div className="geo-quiz-summary geo-quiz-scroll" role="status">
        <p className="geo-quiz-summary-emoji" aria-hidden="true">{correctCount >= questions.length ? "🏆" : correctCount >= questions.length / 2 ? "🎉" : "🧭"}</p>
        <h3>挑戰結算</h3>
        <p className="geo-quiz-summary-score">
          本局答對 <b>{correctCount}</b> / {questions.length} 題
        </p>
        <dl className="geo-quiz-summary-stats">
          <div>
            <dt>本局最高連勝</dt>
            <dd>{roundBestStreak} 題</dd>
          </div>
          <div>
            <dt>歷史最佳連勝</dt>
            <dd>{Math.max(bestStreak, roundBestStreak)} 題</dd>
          </div>
        </dl>
        <div className="geo-quiz-reward" role="status">
          <p>🪙 本局金幣 <b>+{reward.total}</b>{reward.total >= GEOGRAPHY_CHOICE_MAX_COINS ? "（單局上限）" : ""}</p>
          <ul>
            <li>答對 {correctCount} 題 × 5 = +{reward.baseCoins}</li>
            <li>最高連勝 {roundBestStreak} 題（達 {GEOGRAPHY_CHOICE_STREAK_BONUS_TARGET} 題 +10）= +{reward.streakBonus}</li>
            <li>全對獎勵（{questions.length}/{questions.length} +15）= +{reward.perfectBonus}</li>
          </ul>
        </div>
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
      </div> : <div className="geo-quiz-ls-split geo-geography-ls-split">
        <div className="geo-quiz-ls-main geo-geography-ls-main">
        <p className="geo-quiz-ls-heading">🧭 地理挑戰</p>
        <div className="geo-quiz-status">
          <span>第 <b>{index + 1}</b> / {questions.length} 題</span>
          <span>連續答對 <b>{streak}</b> / {GEOGRAPHY_MASTER_STREAK_TARGET}</span>
          <span>最佳連續 {bestStreak}</span>
          <span>答對 +5 🪙</span>
          {masterUnlocked && <span className="geo-quiz-master-badge">🏅 地理達人御朱印已收藏</span>}
        </div>

        <div className="geo-quiz-progress" aria-hidden="true">
          {questions.map((item, step) => <i
            key={item.id}
            className={step < index ? "is-done" : step === index ? "is-current" : ""}
          />)}
        </div>

        <span className="geo-map-quiz-category">{L(question.categoryLabel)}</span>
        <p className="geo-quiz-prompt-ja font-jp" lang="ja">{question.promptJa}</p>
        <p className="geo-quiz-prompt-zh">{prompt}</p>
        </div>

        <div className="geo-quiz-ls-side geo-geography-ls-side">
        <div className="geo-quiz-options" role="group" aria-label="選項">
          {question.choices.map((id) => {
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
              <span lang="ja" className="font-jp">
                {prefecture?.nameJa ?? id}{prefecture?.reading ? `（${prefecture.reading}）` : ""}
              </span>
              {prefecture?.nameZh && prefecture.nameZh !== prefecture.nameJa
                ? <small>{L(prefecture.nameZh)}</small>
                : null}
            </button>;
          })}
        </div>

        {answered && <div className={`geo-quiz-feedback ${correct ? "correct" : "incorrect"}`}>
          <strong>{correct ? "⭕ 答對了！+5 🪙" : "❌ 再確認一下！"}</strong>
          <p>
            正解：<span lang="ja" className="font-jp">{answerPrefecture?.nameJa}（{answerPrefecture?.reading}）・{answerRegion?.nameJa}</span>
            {answerPrefecture?.nameZh ? `／${L(answerPrefecture.nameZh)}` : ""}
          </p>
          <p className="geo-quiz-explanation">{L(question.explanationZh)}</p>
        </div>}

        {notice && <p className="geo-quiz-notice" role="status">{notice}</p>}

        <div className="geo-quiz-actions">
          <button type="button" className="geo-quiz-next" onClick={next} disabled={!answered}>
            {isLastQuestion ? "查看結算 →" : "下一題 →"}
          </button>
        </div>
        </div>
      </div>}
    </section>
  </div>;
}
