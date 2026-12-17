"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import {
  INDIGO_DYE_DEEP_MS,
  INDIGO_DYE_LIGHT_MS,
  INDIGO_FOLDS,
  INDIGO_MIN_DYE_MS,
  buildIndigoPattern,
  classifyIndigoDye,
  getIndigoFold,
  type IndigoDyeLevel,
  type IndigoFoldType,
  type IndigoPattern,
} from "@/features/culture/crafts/indigoDye";
import { playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";

type IndigoStep = "fold" | "tie" | "dye" | "reveal";

const MAX_DYE_MS = 8000;

const LEVEL_LABEL: Record<IndigoDyeLevel, string> = {
  light: "淺藍（藍が浅い）",
  deep: "深藍（藍が濃い）",
};

export interface IndigoDyeGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function IndigoDyeGame({ craft, onFinished }: IndigoDyeGameProps) {
  const [step, setStep] = useState<IndigoStep>("fold");
  const [foldType, setFoldType] = useState<IndigoFoldType | null>(null);
  const [bands, setBands] = useState(0);
  const [dyeing, setDyeing] = useState(false);
  const [dyeMs, setDyeMs] = useState(0);
  const [pattern, setPattern] = useState<IndigoPattern | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const dyeMsRef = useRef(0);

  const fold = foldType ? getIndigoFold(foldType) : null;

  useEffect(() => {
    if (!dyeing) return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const delta = now - last;
      last = now;
      dyeMsRef.current = Math.min(MAX_DYE_MS, dyeMsRef.current + delta);
      setDyeMs(dyeMsRef.current);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [dyeing]);

  const stopDye = useCallback(() => {
    setDyeing(false);
    if (!foldType) return;
    const elapsed = dyeMsRef.current;
    const level = classifyIndigoDye(elapsed);
    if (!level) {
      setNotice(`只浸了 ${(elapsed / 1000).toFixed(1)} 秒，布還沒吃色（至少要 ${INDIGO_MIN_DYE_MS / 1000} 秒）。再試一次。`);
      dyeMsRef.current = 0;
      setDyeMs(0);
      return;
    }
    setPattern(buildIndigoPattern(foldType, elapsed, bands));
    setStep("reveal");
    setNotice(null);
    playKarutaVictory();
  }, [bands, foldType]);

  useEffect(() => {
    if (!dyeing || dyeMs < MAX_DYE_MS) return;
    stopDye();
  }, [dyeing, dyeMs, stopDye]);

  const chooseFold = (next: IndigoFoldType) => {
    setFoldType(next);
    setBands(0);
    setStep("tie");
    setNotice(null);
    playUiClick();
  };

  const tieBand = () => {
    if (!fold) return;
    setBands((current) => {
      const next = Math.min(fold.bandCount, current + 1);
      if (next >= fold.bandCount) {
        setNotice("橡皮筋綁好了，可以放進染缸。");
        playDangoChime();
      } else {
        playUiClick();
      }
      return next;
    });
  };

  const toggleDye = () => {
    if (dyeing) {
      stopDye();
      return;
    }
    dyeMsRef.current = 0;
    setDyeMs(0);
    setNotice(null);
    setDyeing(true);
    playIslandTap();
  };

  const liveLevel = classifyIndigoDye(dyeMs);
  const tied = fold ? bands >= fold.bandCount : false;

  return <div className="indigo-game">
    <ol className="craft-step-track" aria-label="藍染步驟">
      {(["fold", "tie", "dye", "reveal"] as IndigoStep[]).map((entry, index) => <li
        key={entry}
        className={entry === step ? "is-current" : ["fold", "tie", "dye", "reveal"].indexOf(step) > index ? "is-done" : ""}
      >{["① 摺布", "② 綁橡皮筋", "③ 浸染", "④ 展開"][index]}</li>)}
    </ol>

    {step === "fold" && <div className="craft-step-panel">
      <p className="craft-step-copy">先選一種摺法。摺法決定花紋的對稱方式，之後展開就會看到結果。<span className="craft-ja">布を折ります。</span></p>
      <div className="indigo-fold-grid">
        {INDIGO_FOLDS.map((entry) => <button
          key={entry.id}
          type="button"
          className="indigo-fold-card"
          onClick={() => chooseFold(entry.id)}
        >
          <FoldDiagram fold={entry.id} />
          <strong>{entry.nameJa}</strong>
          <span>{entry.nameZh}</span>
          <small>{entry.descriptionZh}</small>
        </button>)}
      </div>
    </div>}

    {step === "tie" && fold && <div className="craft-step-panel">
      <p className="craft-step-copy">用橡皮筋把摺好的布綁緊，綁幾圈會影響花紋的留白。<span className="craft-ja">輪ゴムで縛ります。</span></p>
      <div className="indigo-cloth" aria-hidden="true">
        {Array.from({ length: fold.bandCount }, (_, index) => <span
          key={index}
          className={`indigo-band ${index < bands ? "is-tied" : ""}`}
          style={{ top: `${18 + index * (64 / Math.max(1, fold.bandCount - 1))}%` }}
        />)}
      </div>
      <p className="craft-note">已綁 {bands} / {fold.bandCount} 圈</p>
      <div className="craft-button-row">
        <button type="button" className="craft-primary-button" onClick={tieBand} disabled={tied}>
          {tied ? "✅ 橡皮筋已綁好" : "🪢 綁上橡皮筋（縛る）"}
        </button>
        <button type="button" className="craft-secondary-button" onClick={() => { setStep("dye"); playUiClick(); }} disabled={!tied}>
          進入染缸 →
        </button>
      </div>
    </div>}

    {step === "dye" && fold && <div className="craft-step-panel">
      <p className="craft-step-copy">
        點一下放進染缸、再點一下取出。浸 {INDIGO_DYE_LIGHT_MS / 1000} 秒是淺藍、{INDIGO_DYE_DEEP_MS / 1000} 秒是深藍。
        <span className="craft-ja">藍に浸します。</span>
      </p>
      <div className="indigo-vat-row">
        <div className={`indigo-vat ${dyeing ? "is-dyeing" : ""}`} aria-hidden="true">
          <span className="indigo-vat-liquid" style={{ background: liveLevel === "deep" ? "#1d3f63" : liveLevel === "light" ? "#7aa9c9" : "#bcd7e8" }} />
          <span className="indigo-vat-cloth" style={{ background: liveLevel === "deep" ? "#2f5d8a" : liveLevel === "light" ? "#9cc3dd" : "#eef4f8" }} />
        </div>
        <div className="indigo-dye-meta">
          <p className="indigo-timer">浸染 {(dyeMs / 1000).toFixed(1)} 秒</p>
          <p className="indigo-level">{liveLevel ? LEVEL_LABEL[liveLevel] : "還沒吃色"}</p>
          <div className="indigo-dye-marks" aria-hidden="true">
            <span style={{ left: `${(INDIGO_DYE_LIGHT_MS / MAX_DYE_MS) * 100}%` }}>3s</span>
            <span style={{ left: `${(INDIGO_DYE_DEEP_MS / MAX_DYE_MS) * 100}%` }}>6s</span>
            <i style={{ width: `${Math.min(100, (dyeMs / MAX_DYE_MS) * 100)}%` }} />
          </div>
        </div>
      </div>
      <button type="button" className={`craft-primary-button ${dyeing ? "is-active" : ""}`} onClick={toggleDye}>
        {dyeing ? "✋ 取出晾乾（引き上げる）" : "🫧 放入染缸（浸す）"}
      </button>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>}

    {step === "reveal" && pattern && fold && <div className="craft-step-panel">
      <p className="craft-step-copy">
        {fold.nameZh}＋{LEVEL_LABEL[pattern.dyeLevel]}，展開後是{pattern.symmetry === "radial-180" ? "旋轉 180° 仍對稱的放射花紋" : "上下鏡射的條紋花紋"}。
        <span className="craft-ja">布を広げます。</span>
      </p>
      <div className="indigo-reveal">
        <IndigoPatternSvg pattern={pattern} />
        <dl className="indigo-facts">
          <div><dt>折法</dt><dd>{fold.nameJa}・{fold.nameZh}</dd></div>
          <div><dt>染色</dt><dd>{LEVEL_LABEL[pattern.dyeLevel]}</dd></div>
          <div><dt>橡皮筋</dt><dd>{pattern.bandCount} 圈</dd></div>
          <div><dt>花紋種子</dt><dd>{pattern.seed}</dd></div>
        </dl>
      </div>
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong>{word.ja}</strong><small>{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={() => { playUiClick(); onFinished(); }}>
        🌀 完成並領取獎勵
      </button>
    </div>}
  </div>;
}

function FoldDiagram({ fold }: { fold: IndigoFoldType }) {
  return <svg viewBox="0 0 80 80" className="indigo-fold-diagram" aria-hidden="true">
    <rect x="10" y="10" width="60" height="60" rx="4" fill="#eef4f8" stroke="#9cb8cc" strokeWidth="1.5" />
    {fold === "triangle"
      ? <path d="M10 70 L40 10 L70 70 Z" fill="#9cc3dd" stroke="#3f6f96" strokeWidth="1.5" />
      : [0, 1, 2, 3].map((index) => <rect
        key={index}
        x={12}
        y={12 + index * 14}
        width={56}
        height={10}
        fill={index % 2 === 0 ? "#9cc3dd" : "#cfe4f2"}
        stroke="#3f6f96"
        strokeWidth="1"
      />)}
  </svg>;
}

function IndigoPatternSvg({ pattern }: { pattern: IndigoPattern }) {
  return <svg
    viewBox={pattern.viewBox}
    className="indigo-pattern-svg"
    role="img"
    aria-label={`藍染花紋：${pattern.foldType}、${pattern.dyeLevel}`}
  >
    <rect x="0" y="0" width="200" height="200" fill="#f7fafc" />
    {pattern.shapes.map((shape, index) => shape.kind === "circle"
      ? <circle
        key={`band-${index}`}
        cx={shape.cx}
        cy={shape.cy}
        r={shape.r}
        fill={shape.fill}
        stroke={shape.stroke}
        strokeWidth={shape.strokeWidth}
        opacity={shape.opacity}
      />
      : <path key={`motif-${index}`} d={shape.d} fill={shape.fill} opacity={shape.opacity} />)}
  </svg>;
}
