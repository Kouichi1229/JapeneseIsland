"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GEOGRAPHY_MASTER_STREAK_TARGET } from "@/features/culture/constants";
import { PREFECTURE_BY_ID } from "@/features/culture/selectors";
import { parsePathRings, parseViewBox } from "@/features/culture/svg/prefectureGeometry";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
import { PREFECTURE_SHAPES } from "@/data/culture/prefectureShapes";
import { JAPAN_REGIONS } from "@/data/culture/regions";
import {
  GEOGRAPHY_QUIZ_CATEGORIES,
  GEOGRAPHY_QUIZ_ROUND_LENGTHS,
  generateGeographyQuizRound,
  type GeographyMapQuestion,
  type GeographyQuizCategory,
  type GeographyQuizRoundLength,
} from "@/data/culture/geographyQuizGenerator";
import { REGION_PASTEL_COLORS } from "@/components/islands/japan-geography/regionPalette";

export interface PrefectureMapQuizProps {
  onClose: () => void;
  onRecordAnswer: (correct: boolean) => void;
  onMarkPrefectureExplored: (id: PrefectureId) => void;
  onCollectMasterGoshuin: () => Promise<{ ok: boolean; reason?: string }>;
  bestStreak: number;
  masterGoshuinCollected: boolean;
}

interface MapPrefecture {
  id: PrefectureId;
  regionId: JapanRegionId;
  nameJa: string;
  nameZh: string;
  paths: string[];
}

const MAP_PREFECTURES: MapPrefecture[] = PREFECTURE_SHAPES.flatMap((shape) => {
  const prefecture = PREFECTURE_BY_ID[shape.prefectureId];
  if (!prefecture) return [];
  return [{
    id: prefecture.id,
    regionId: prefecture.regionId,
    nameJa: prefecture.nameJa,
    nameZh: prefecture.nameZh,
    paths: shape.svgPaths,
  }];
});

/** 全部輪廓共用同一套座標系，因此可直接疊成一張日本地圖。 */
const MAP_VIEWBOX = (() => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const shape of PREFECTURE_SHAPES) {
    const box = parseViewBox(shape.viewBox);
    if (!box) continue;
    minX = Math.min(minX, box.minX);
    minY = Math.min(minY, box.minY);
    maxX = Math.max(maxX, box.minX + box.width);
    maxY = Math.max(maxY, box.minY + box.height);
  }
  const pad = 0.12;
  return `${(minX - pad).toFixed(2)} ${(minY - pad).toFixed(2)} ${(maxX - minX + pad * 2).toFixed(2)} ${(maxY - minY + pad * 2).toFixed(2)}`;
})();

/** 面積較小、手機拇指難以精準點擊的縣市。 */
const SMALL_HIT_PREFECTURES = new Set<PrefectureId>(["tokyo", "kagawa", "osaka", "okinawa", "nara"]);

function ringArea(ring: Array<{ x: number; y: number }>): number {
  let sum = 0;
  for (let index = 0; index < ring.length; index += 1) {
    const current = ring[index];
    const next = ring[(index + 1) % ring.length];
    sum += current.x * next.y - next.x * current.y;
  }
  return Math.abs(sum) / 2;
}

const SMALL_HIT_TARGETS = MAP_PREFECTURES
  .filter((prefecture) => SMALL_HIT_PREFECTURES.has(prefecture.id))
  .map((prefecture) => {
    let best = { area: 0, cx: 0, cy: 0, size: 0 };
    for (const path of prefecture.paths) {
      for (const ring of parsePathRings(path)) {
        const area = ringArea(ring);
        if (area <= best.area) continue;
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const point of ring) {
          minX = Math.min(minX, point.x);
          minY = Math.min(minY, point.y);
          maxX = Math.max(maxX, point.x);
          maxY = Math.max(maxY, point.y);
        }
        best = {
          area,
          cx: (minX + maxX) / 2,
          cy: (minY + maxY) / 2,
          size: Math.max(maxX - minX, maxY - minY),
        };
      }
    }
    return {
      id: prefecture.id,
      cx: best.cx,
      cy: best.cy,
      r: Math.min(0.6, Math.max(0.3, best.size * 0.55)),
    };
  });

function formatElapsed(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

type Phase = "setup" | "playing" | "summary";

/**
 * 互動式「日本地圖點擊測驗」（規格 §14.3）。
 *
 * 作答期間隱藏所有縣名，玩家依題目焦點（縣名讀音／美食／名勝祭典／方位線索）
 * 直接點擊八大地方分色地圖；點對即寫入「已探索縣市」，連續答對 3 題可解鎖
 * 地理達人御朱印（由 useCultureProgress 冪等寫入）。
 */
export default function PrefectureMapQuiz({
  onClose,
  onRecordAnswer,
  onMarkPrefectureExplored,
  onCollectMasterGoshuin,
  bestStreak,
  masterGoshuinCollected,
}: PrefectureMapQuizProps) {
  const [mobile, setMobile] = useState(false);
  const [phase, setPhase] = useState<Phase>("setup");
  const [category, setCategory] = useState<GeographyQuizCategory>("all");
  const [roundLength, setRoundLength] = useState<GeographyQuizRoundLength>(10);
  const [questions, setQuestions] = useState<GeographyMapQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [cleanHits, setCleanHits] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundBestStreak, setRoundBestStreak] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [hoveredId, setHoveredId] = useState<PrefectureId | null>(null);
  const [wrongId, setWrongId] = useState<PrefectureId | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "correct" | "wrong"; text: string } | null>(null);
  const [unlockNotice, setUnlockNotice] = useState("");
  const [unlockedThisRound, setUnlockedThisRound] = useState(false);

  const startedAtRef = useRef(0);
  const flashTimerRef = useRef<number | null>(null);
  const unlockRequestedRef = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  const question = questions[index];

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => () => {
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current);
    }, 500);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (!answeredCorrect || mobile) return;
    const timer = window.setTimeout(() => {
      feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [answeredCorrect, index, mobile]);

  const tryUnlock = useCallback((nextStreak: number) => {
    if (nextStreak < GEOGRAPHY_MASTER_STREAK_TARGET || masterGoshuinCollected || unlockRequestedRef.current) return;
    unlockRequestedRef.current = true;
    void onCollectMasterGoshuin().then((result) => {
      if (!result.ok) {
        unlockRequestedRef.current = false;
        setUnlockNotice("御朱印寫入失敗，請稍後重試（進度已保留）。");
        return;
      }
      setUnlockedThisRound(true);
      setUnlockNotice(result.reason === "already-collected"
        ? "這枚地理達人御朱印已在護照中，不會重複發放。"
        : "🎉 連續答對 3 題，解鎖「地理達人御朱印」！");
    });
  }, [masterGoshuinCollected, onCollectMasterGoshuin]);

  const startRound = useCallback((nextCategory: GeographyQuizCategory, nextLength: GeographyQuizRoundLength) => {
    const seed = Math.random().toString(36).slice(2);
    setCategory(nextCategory);
    setRoundLength(nextLength);
    setQuestions(generateGeographyQuizRound({ category: nextCategory, length: nextLength, seed }));
    setIndex(0);
    setScore(0);
    setCleanHits(0);
    setStreak(0);
    setRoundBestStreak(0);
    setElapsedMs(0);
    setHoveredId(null);
    setWrongId(null);
    setWrongAttempts(0);
    setRevealAnswer(false);
    setAnsweredCorrect(false);
    setFeedback(null);
    setUnlockNotice("");
    setUnlockedThisRound(false);
    unlockRequestedRef.current = false;
    startedAtRef.current = Date.now();
    setPhase("playing");
  }, []);

  const pickPrefecture = (id: PrefectureId) => {
    if (phase !== "playing" || answeredCorrect || !question) return;

    if (id === question.answer) {
      const gained = Math.max(4, 10 - wrongAttempts * 3);
      setScore((value) => value + gained);
      if (wrongAttempts === 0) setCleanHits((value) => value + 1);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setRoundBestStreak((value) => Math.max(value, nextStreak));
      onRecordAnswer(true);
      onMarkPrefectureExplored(question.answer);
      setAnsweredCorrect(true);
      setWrongId(null);
      setFeedback({
        tone: "correct",
        text: `就是這裡！${question.answerNameZh}（${question.answerNameJa}）`,
      });
      tryUnlock(nextStreak);
      return;
    }

    const wrongPrefecture = PREFECTURE_BY_ID[id];
    onRecordAnswer(false);
    setStreak(0);
    setWrongAttempts((value) => value + 1);
    setWrongId(id);
    setFeedback({
      tone: "wrong",
      text: `這是${wrongPrefecture?.nameZh ?? id}（${wrongPrefecture?.nameJa ?? id}），再試一次！`,
    });
    if (wrongAttempts + 1 >= 2) setRevealAnswer(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setWrongId(null), 800);
  };

  const goNext = () => {
    if (index >= questions.length - 1) {
      setElapsedMs(Date.now() - startedAtRef.current);
      setPhase("summary");
      return;
    }
    setIndex((value) => value + 1);
    setWrongId(null);
    setWrongAttempts(0);
    setRevealAnswer(false);
    setAnsweredCorrect(false);
    setFeedback(null);
    setHoveredId(null);
  };

  const pathClass = (id: PrefectureId): string => {
    if (question && id === question.answer) {
      if (answeredCorrect) return "is-correct";
      if (revealAnswer) return "is-reveal";
    }
    if (wrongId === id) return "is-wrong";
    return "";
  };

  const progressPercent = questions.length === 0
    ? 0
    : Math.round(((index + (answeredCorrect ? 1 : 0)) / questions.length) * 100);
  const bestRecord = Math.max(bestStreak, roundBestStreak);
  const goshuinUnlocked = masterGoshuinCollected || unlockedThisRound;

  const handlePointerEnter = (id: PrefectureId, pointerType: string) => {
    if (pointerType === "mouse") setHoveredId(id);
  };

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className={`daily-modal geo-quiz-modal geo-map-quiz-modal geo-map-quiz-phase-${phase} flex h-[94dvh] max-h-[94dvh] flex-col overflow-hidden${mobile ? " geo-map-quiz-mobile" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="geo-map-quiz-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉地圖點擊測驗">×</button>
      <div className="shrink-0 pr-10">
        <p className="eyebrow">PREFECTURE MAP QUIZ · 日本地図クリッククイズ</p>
        <h2 id="geo-map-quiz-title">🗺️ 日本地圖點擊測驗</h2>
      </div>

      {phase === "setup" && <div className="geo-map-quiz-setup geo-quiz-scroll">
        <div className="geo-map-quiz-setup-body">
        <div>
          <p className="geo-map-quiz-section-title">選擇題型</p>
          <div className="geo-map-quiz-choice-row" role="group" aria-label="選擇題型">
            {GEOGRAPHY_QUIZ_CATEGORIES.map((option) => <button
              key={option.id}
              type="button"
              className={`geo-map-quiz-choice ${category === option.id ? "active" : ""}`}
              aria-pressed={category === option.id}
              onClick={() => setCategory(option.id)}
            >
              {option.label}
              <small>{option.hint}</small>
            </button>)}
          </div>
        </div>

        <div>
          <p className="geo-map-quiz-section-title">選擇局數</p>
          <div className="geo-map-quiz-choice-row" role="group" aria-label="選擇局數">
            {GEOGRAPHY_QUIZ_ROUND_LENGTHS.map((option) => <button
              key={option.value}
              type="button"
              className={`geo-map-quiz-choice ${roundLength === option.value ? "active" : ""}`}
              aria-pressed={roundLength === option.value}
              onClick={() => setRoundLength(option.value)}
            >
              {option.label}
            </button>)}
          </div>
        </div>

        <p className="geo-map-quiz-note">
          依題目顯示的縣名讀音、代表美食、名勝祭典或方位線索，直接點擊地圖上的縣市。
          作答期間不顯示縣名；連續答對 {GEOGRAPHY_MASTER_STREAK_TARGET} 題可解鎖地理達人御朱印。
        </p>
        <div className="geo-map-quiz-setup-meta">
          <span>🔥 歷史最佳連續 <b>{bestStreak}</b> 題</span>
          {goshuinUnlocked
            ? <span className="geo-map-quiz-badge">🏅 地理達人御朱印已收藏</span>
            : <span>🏅 再連續答對 {GEOGRAPHY_MASTER_STREAK_TARGET} 題即可解鎖御朱印</span>}
        </div>
        </div>
        <div className="geo-map-quiz-actions geo-map-quiz-footer">
          <button type="button" className="geo-quiz-next" onClick={() => startRound(category, roundLength)}>
            開始挑戰 →
          </button>
        </div>
      </div>}

      {phase === "playing" && question && <div className="geo-map-quiz-play geo-quiz-ls-split geo-map-quiz-split">
        <div className="geo-map-quiz-play-body geo-quiz-ls-main geo-map-quiz-ls-main">
        <p className="geo-quiz-ls-heading">🗺️ 日本地圖點擊測驗</p>
        <dl className="geo-map-quiz-stats" aria-label="本局狀態">
          <div className="geo-map-quiz-stat">
            <dt>分數</dt>
            <dd>{score}</dd>
          </div>
          <div className="geo-map-quiz-stat">
            <dt>經過時間</dt>
            <dd>{formatElapsed(elapsedMs)}</dd>
          </div>
          <div className="geo-map-quiz-stat">
            <dt>問題</dt>
            <dd>{index + 1} / {questions.length}</dd>
          </div>
          <div className="geo-map-quiz-stat">
            <dt>最佳紀錄</dt>
            <dd>{bestRecord} 連</dd>
          </div>
        </dl>
        <div className="geo-map-quiz-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent}>
          <span style={{ width: `${progressPercent}%` }} />
        </div>

        <div className="geo-map-quiz-focus">
          <span className="geo-map-quiz-category">{question.categoryLabel}</span>
          <p className="geo-map-quiz-focus-ja font-jp" lang="ja">{question.focusJa}</p>
          {question.focusReading && <p className="geo-map-quiz-focus-reading font-jp" lang="ja">{question.focusReading}</p>}
          {question.focusZh && question.focusZh !== question.focusJa && <p className="geo-map-quiz-focus-zh">{question.focusZh}</p>}
          <p className="geo-map-quiz-prompt">{question.promptZh}</p>
        </div>
        </div>

        <div className="geo-quiz-ls-side geo-map-quiz-ls-side">
        <div className="geo-map-quiz-map">
          <svg
            className="geo-map-quiz-svg"
            viewBox={MAP_VIEWBOX}
            preserveAspectRatio="xMidYMid meet"
            role="group"
            aria-label="日本地圖：點擊正確縣市作答"
          >
            {MAP_PREFECTURES.map((prefecture) => <path
              key={prefecture.id}
              d={prefecture.paths.join(" ")}
              fill={REGION_PASTEL_COLORS[prefecture.regionId]}
              stroke={hoveredId === prefecture.id ? "#0f172a" : "#ffffff"}
              strokeWidth={hoveredId === prefecture.id ? 0.14 : 0.04}
              strokeLinejoin="round"
              className={pathClass(prefecture.id)}
              role="button"
              aria-label={`${prefecture.nameJa} ${prefecture.nameZh}`}
              style={{ cursor: answeredCorrect ? "default" : "pointer", pointerEvents: answeredCorrect ? "none" : "auto" }}
              onPointerEnter={(event) => handlePointerEnter(prefecture.id, event.pointerType)}
              onPointerLeave={() => setHoveredId(null)}
              onClick={() => pickPrefecture(prefecture.id)}
            />)}

            {MAP_PREFECTURES
              .filter((prefecture) => SMALL_HIT_PREFECTURES.has(prefecture.id))
              .map((prefecture) => <path
                key={`hit-${prefecture.id}`}
                d={prefecture.paths.join(" ")}
                fill="transparent"
                stroke="transparent"
                strokeWidth={0.32}
                aria-hidden="true"
                focusable="false"
                style={{ pointerEvents: answeredCorrect ? "none" : "all" }}
                onPointerEnter={(event) => handlePointerEnter(prefecture.id, event.pointerType)}
                onPointerLeave={() => setHoveredId(null)}
                onClick={() => pickPrefecture(prefecture.id)}
              />)}

            {SMALL_HIT_TARGETS.map((target) => <circle
              key={`hit-circle-${target.id}`}
              cx={target.cx}
              cy={target.cy}
              r={target.r}
              fill="transparent"
              aria-hidden="true"
              focusable="false"
              style={{ pointerEvents: answeredCorrect ? "none" : "all" }}
              onPointerEnter={(event) => handlePointerEnter(target.id, event.pointerType)}
              onPointerLeave={() => setHoveredId(null)}
              onClick={() => pickPrefecture(target.id)}
            />)}
          </svg>
          <ul className="geo-map-quiz-legend" aria-label="八大地方分色">
            {JAPAN_REGIONS.map((entry) => <li key={entry.id}>
              <i style={{ background: REGION_PASTEL_COLORS[entry.id] }} aria-hidden="true" />
              {entry.nameZh}
            </li>)}
          </ul>
          <p className="geo-map-quiz-attribution">
            學習用示意地圖｜地圖輪廓：geolonia/japanese-prefectures (GFDL)（實作向量：Natural Earth・Public Domain）
          </p>
        </div>

        {feedback && <div ref={feedbackRef} className={`geo-map-quiz-feedback ${feedback.tone === "correct" ? "correct" : "incorrect"}`} role="status">
          <strong>{feedback.tone === "correct" ? "⭕ 答對了！" : "❌ 再試一次！"}</strong>
          <p>
            {mobile && feedback.tone === "wrong" && revealAnswer
              ? "正解已在地圖閃爍，再試一次！"
              : feedback.text}
          </p>
          {!mobile && feedback.tone === "correct" && <>
            <p className="geo-map-quiz-explanation">{question.explanationZh}</p>
            <p className="geo-map-quiz-culture">
              {question.cultureNoteJa
                ? <span lang="ja" className="font-jp">{question.cultureNoteJa}</span>
                : null}
              {question.cultureNoteZh ? <span>{question.cultureNoteZh}</span> : null}
            </p>
          </>}
          {!mobile && feedback.tone === "wrong" && revealAnswer && <p className="geo-map-quiz-reveal-hint">💡 正確縣市已在地圖上閃爍提示，看看它的位置與鄰縣。</p>}
        </div>}

        {unlockNotice && <p className="geo-quiz-notice" role="status">{unlockNotice}</p>}

        <div className="geo-map-quiz-actions geo-map-quiz-footer">
          {answeredCorrect
            ? <button type="button" className="geo-quiz-next" onClick={goNext}>
              {index >= questions.length - 1 ? "查看結算 →" : "下一題 →"}
            </button>
            : <span className="geo-map-quiz-hint">點擊地圖上的縣市作答</span>}
        </div>
        </div>
      </div>}

      {phase === "summary" && <div className="geo-map-quiz-play geo-quiz-scroll">
        <div className="geo-map-quiz-play-body geo-quiz-summary" role="status">
        <p className="geo-quiz-summary-emoji" aria-hidden="true">
          {cleanHits === questions.length ? "🏆" : cleanHits >= questions.length / 2 ? "🎉" : "🧭"}
        </p>
        <h3>挑戰結算</h3>
        <p className="geo-quiz-summary-score">
          本局得分 <b>{score}</b> 分
        </p>
        <dl className="geo-quiz-summary-stats">
          <div>
            <dt>首次答對</dt>
            <dd>{cleanHits} / {questions.length} 題</dd>
          </div>
          <div>
            <dt>本局最高連勝</dt>
            <dd>{roundBestStreak} 題</dd>
          </div>
          <div>
            <dt>經過時間</dt>
            <dd>{formatElapsed(elapsedMs)}</dd>
          </div>
          <div>
            <dt>歷史最佳連勝</dt>
            <dd>{bestRecord} 題</dd>
          </div>
        </dl>
        <p className={`geo-quiz-summary-goshuin ${goshuinUnlocked ? "is-unlocked" : ""}`}>
          {goshuinUnlocked
            ? "🏅 地理達人御朱印已解鎖並收藏於護照"
            : `再連續答對 ${GEOGRAPHY_MASTER_STREAK_TARGET} 題，即可解鎖地理達人御朱印`}
        </p>
        {unlockNotice && <p className="geo-quiz-notice" role="status">{unlockNotice}</p>}
        </div>
        <div className="geo-map-quiz-actions geo-map-quiz-footer">
          <div className="geo-quiz-summary-actions">
            <button type="button" className="geo-quiz-next" onClick={() => startRound(category, roundLength)}>🔁 再挑戰一次</button>
            <button type="button" className="geo-quiz-next is-secondary" onClick={() => setPhase("setup")}>🎯 更換題型</button>
            <button type="button" className="geo-quiz-next is-secondary" onClick={onClose}>🏝️ 返回島嶼</button>
          </div>
        </div>
      </div>}
    </section>
  </div>;
}
