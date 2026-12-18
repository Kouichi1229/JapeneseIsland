"use client";

import { useEffect, useMemo, useState } from "react";
import {
  PREFECTURES,
  PREFECTURE_BY_ID,
  getPrefectureShape,
  getRegion,
} from "@/features/culture/selectors";
import {
  expandViewBoxForRotation,
  parseViewBox,
  rotationTransform,
} from "@/features/culture/svg/prefectureGeometry";
import type { PrefectureCultureItem, PrefectureId } from "@/features/culture/types";
import { deterministicShuffle } from "@/utils/shuffle";

type SilhouetteMode = "normal" | "craftsman";

export interface SilhouetteQuizProps {
  onClose: () => void;
  onRecordAnswer: (correct: boolean) => void;
  bestStreak: number;
}

const SILHOUETTE_POOL: PrefectureCultureItem[] = PREFECTURES.filter((prefecture) => Boolean(getPrefectureShape(prefecture.id)));
const ROTATION_CANDIDATES = Array.from({ length: 359 }, (_, index) => index + 1);

function buildChoices(answer: PrefectureCultureItem, seed: string): PrefectureCultureItem[] {
  const sameRegion = SILHOUETTE_POOL.filter((entry) => entry.regionId === answer.regionId && entry.id !== answer.id);
  const otherRegions = SILHOUETTE_POOL.filter((entry) => entry.regionId !== answer.regionId && entry.id !== answer.id);
  const distractors = [
    ...deterministicShuffle(sameRegion, `${seed}:same`),
    ...deterministicShuffle(otherRegions, `${seed}:other`),
  ].slice(0, 3);
  return deterministicShuffle([answer, ...distractors], `${seed}:choices`);
}

/**
 * 進階輪廓剪影猜謎（都道府県シルエットクイズ）。
 *
 * 只渲染單一縣市自己的 viewBox，不顯示地名與鄰縣。職人困難模式以 0°–360° 隨機旋轉，
 * 並用 expandViewBoxForRotation() 把 viewBox 換成旋轉後的外接框，因此再小的縣市
 * （東京都、香川縣）旋轉後也不會被裁切。
 */
export default function SilhouetteQuiz({ onClose, onRecordAnswer, bestStreak }: SilhouetteQuizProps) {
  const [sessionSeed] = useState(() => Math.random().toString(36).slice(2));
  const [mode, setMode] = useState<SilhouetteMode>("normal");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<PrefectureId | null>(null);
  const [streak, setStreak] = useState(0);

  const order = useMemo(() => deterministicShuffle(SILHOUETTE_POOL, sessionSeed), [sessionSeed]);
  const question = order[index % order.length];
  const shape = getPrefectureShape(question.id);
  const region = getRegion(question.regionId);
  const answered = picked !== null;
  const correct = answered && picked === question.id;

  const angle = useMemo(
    () => (mode === "craftsman"
      ? deterministicShuffle(ROTATION_CANDIDATES, `${sessionSeed}:${index}:${question.id}`)[0]
      : 0),
    [mode, sessionSeed, index, question.id],
  );
  const viewBox = shape ? expandViewBoxForRotation(shape.viewBox, angle) : "0 0 1 1";
  const transform = shape && angle !== 0 ? rotationTransform(shape.viewBox, angle) : undefined;
  const options = useMemo(
    () => buildChoices(question, `${sessionSeed}:${question.id}`),
    [question, sessionSeed],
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
    const isCorrect = id === question.id;
    onRecordAnswer(isCorrect);
    setStreak((value) => (isCorrect ? value + 1 : 0));
  };

  const next = () => {
    setIndex((value) => (value + 1) % order.length);
    setPicked(null);
  };

  const changeMode = (nextMode: SilhouetteMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setPicked(null);
    setIndex((value) => (value + 1) % order.length);
  };

  const viewBoxSize = shape ? parseViewBox(shape.viewBox) : null;

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal geo-quiz-modal geo-silhouette-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="geo-silhouette-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉輪廓猜謎">×</button>
      <p className="eyebrow">PREFECTURE SILHOUETTE · 都道府県シルエットクイズ</p>
      <h2 id="geo-silhouette-title">🗾 輪廓剪影猜謎</h2>

      <div className="geo-silhouette-modes" role="group" aria-label="難度模式">
        <button
          type="button"
          className={`geo-silhouette-mode ${mode === "normal" ? "active" : ""}`}
          aria-pressed={mode === "normal"}
          onClick={() => changeMode("normal")}
        >
          一般模式（正擺）
        </button>
        <button
          type="button"
          className={`geo-silhouette-mode ${mode === "craftsman" ? "active" : ""}`}
          aria-pressed={mode === "craftsman"}
          onClick={() => changeMode("craftsman")}
        >
          職人困難模式（0°–360° 隨機旋轉）
        </button>
      </div>

      <div className="geo-silhouette-stage">
        <svg
          className="geo-silhouette-svg"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="縣市輪廓剪影"
        >
          <g transform={transform}>
            {shape?.svgPaths.map((path, pathIndex) => <path key={pathIndex} d={path} />)}
          </g>
        </svg>
        <p className="geo-silhouette-meta">
          {mode === "craftsman" ? `旋轉 ${angle}°・外接框已擴張，不會裁切` : "正北朝上"}
          {viewBoxSize ? `・原 viewBox ${viewBoxSize.width.toFixed(2)}×${viewBoxSize.height.toFixed(2)}` : ""}
        </p>
      </div>

      <div className="geo-quiz-options geo-silhouette-options" role="group" aria-label="選項">
        {options.map((prefecture) => {
          const isAnswer = prefecture.id === question.id;
          const isPicked = picked === prefecture.id;
          const stateClass = !answered ? "" : isAnswer ? "is-correct" : isPicked ? "is-wrong" : "";
          return <button
            key={prefecture.id}
            type="button"
            className={`geo-quiz-option ${stateClass}`}
            disabled={answered}
            onClick={() => choose(prefecture.id)}
          >
            <span lang="ja" className="font-jp">{prefecture.nameJa}</span>
            <small lang="ja" className="font-jp">{prefecture.reading}</small>
          </button>;
        })}
      </div>

      {answered && <div className={`geo-quiz-feedback ${correct ? "correct" : "incorrect"}`}>
        <strong>{correct ? "⭕ 答對了！" : "❌ 再確認一下！"}</strong>
        <p>正解：<span lang="ja" className="font-jp">{question.nameJa}（{question.reading}）・{region?.nameJa}</span>／{question.nameZh}</p>
        {question.silhouetteHintJa
          ? <p className="geo-silhouette-hint">💡 <span lang="ja" className="font-jp">{question.silhouetteHintJa}</span>{question.silhouetteHintZh ? `（${question.silhouetteHintZh}）` : ""}</p>
          : <p className="geo-silhouette-hint geo-info-muted">這個縣市的輪廓沒有收錄趣味聯想，記住它的外形吧。</p>}
      </div>}

      <div className="geo-quiz-status geo-silhouette-status">
        <span>連續答對 <b>{streak}</b></span>
        <span>最佳連續 {bestStreak}</span>
      </div>

      <div className="geo-quiz-actions">
        <button type="button" className="geo-quiz-next" onClick={next} disabled={!answered}>
          下一題 →
        </button>
      </div>
    </section>
  </div>;
}
