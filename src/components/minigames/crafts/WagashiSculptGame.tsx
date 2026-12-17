"use client";

import { useCallback, useEffect, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import {
  WAGASHI_GOLD_TARGET,
  WAGASHI_SEASONS,
  addWagashiGold,
  createWagashiState,
  findWagashiPointNear,
  getWagashiSeason,
  isWagashiComplete,
  isWagashiShaped,
  pressWagashiPattern,
  traceWagashiPoint,
  wagashiShapeProgress,
  type WagashiSeasonId,
  type WagashiState,
} from "@/features/culture/crafts/wagashiSculpt";
import { playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";

type WagashiStep = "season" | "shape" | "press" | "gold" | "done";

const STEP_LABELS = ["① 選季節", "② 塑形", "③ 壓紋", "④ 金箔", "⑤ 完成"];

export interface WagashiSculptGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function WagashiSculptGame({ craft, onFinished }: WagashiSculptGameProps) {
  const [step, setStep] = useState<WagashiStep>("season");
  const [state, setState] = useState<WagashiState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const season = state ? getWagashiSeason(state.seasonId) : null;

  useEffect(() => {
    if (!state) return;
    if (step === "shape" && isWagashiShaped(state)) {
      setStep("press");
      playDangoChime();
    }
  }, [state, step]);

  useEffect(() => {
    if (!state) return;
    if (step === "gold" && isWagashiComplete(state)) {
      setStep("done");
      playKarutaVictory();
    }
  }, [state, step]);

  const chooseSeason = (seasonId: WagashiSeasonId) => {
    setState(createWagashiState(seasonId));
    setStep("shape");
    setNotice(null);
    playIslandTap();
  };

  const traceIndex = useCallback((index: number | null) => {
    if (index === null) return;
    setState((current) => (current ? traceWagashiPoint(current, index) : current));
    playUiClick();
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.pointerType === "mouse" && event.buttons === 0) return;
    if (!state) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const point = {
      x: ((event.clientX - rect.left) / rect.width) * 200,
      y: ((event.clientY - rect.top) / rect.height) * 200,
    };
    traceIndex(findWagashiPointNear(state, point));
  };

  const pressPattern = (patternId: string) => {
    setState((current) => (current ? pressWagashiPattern(current, patternId) : current));
    setNotice("壓紋完成，接著撒上金箔。");
    playUiClick();
  };

  const addGold = () => {
    setState((current) => (current ? addWagashiGold(current) : current));
    playUiClick();
  };

  return <div className="wagashi-game">
    <ol className="craft-step-track" aria-label="和菓子步驟">
      {STEP_LABELS.map((label, index) => <li
        key={label}
        className={index === ["season", "shape", "press", "gold", "done"].indexOf(step) ? "is-current" : ["season", "shape", "press", "gold", "done"].indexOf(step) > index ? "is-done" : ""}
      >{label}</li>)}
    </ol>

    {step === "season" && <div className="craft-step-panel">
      <p className="craft-step-copy">選一個季節主題。和菓子最重視「季節感」，顏色與紋樣都跟著季節走。<span className="craft-ja">季節を選びます。</span></p>
      <div className="wagashi-season-grid">
        {WAGASHI_SEASONS.map((entry) => <button
          key={entry.id}
          type="button"
          className="wagashi-season-card"
          style={{ ["--wagashi-petal" as string]: entry.petalColor, ["--wagashi-accent" as string]: entry.accentColor }}
          onClick={() => chooseSeason(entry.id)}
        >
          <span className="wagashi-season-swatch" aria-hidden="true" />
          <strong>{entry.nameJa}</strong>
          <span>{entry.nameZh}</span>
          <small>{entry.motifZh}</small>
        </button>)}
      </div>
    </div>}

    {step === "shape" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        沿著虛線軌跡塑形：用滑鼠沿線拖曳，或直接點選虛線上的節點（手機替代操作）。
        <span className="craft-ja">生地を丸めて形を作ります。</span>
      </p>
      <WagashiCanvas
        season={season}
        state={state}
        interactive="shape"
        onPointerMove={handlePointerMove}
        onTrace={traceIndex}
      />
      <p className="craft-note">塑形進度 {state.traced.length} / {season.targetPoints.length}（{Math.round(wagashiShapeProgress(state) * 100)}%）</p>
    </div>}

    {step === "press" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">選一個壓紋圖樣，把季節感壓進菓子表面。<span className="craft-ja">模様を押します。</span></p>
      <WagashiCanvas season={season} state={state} interactive="press" />
      <div className="wagashi-stamp-grid">
        {season.stampPatterns.map((pattern) => <button
          key={pattern.id}
          type="button"
          className={`wagashi-stamp-card ${state.pressedPatternId === pattern.id ? "is-selected" : ""}`}
          onClick={() => pressPattern(pattern.id)}
        >
          <strong>{pattern.nameJa}</strong>
          <span>{pattern.nameZh}</span>
        </button>)}
      </div>
      <button
        type="button"
        className="craft-secondary-button"
        disabled={!state.pressedPatternId}
        onClick={() => { setStep("gold"); setNotice(null); playUiClick(); }}
      >下一步：加金箔 →</button>
    </div>}

    {step === "gold" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">用竹鑷子夾起金箔點綴，點一下加一片（共 {WAGASHI_GOLD_TARGET} 片）。<span className="craft-ja">金箔を飾ります。</span></p>
      <WagashiCanvas season={season} state={state} interactive="gold" onGold={addGold} />
      <p className="craft-note">金箔 {state.goldCount} / {WAGASHI_GOLD_TARGET}</p>
      <button type="button" className="craft-secondary-button" onClick={addGold} disabled={state.goldCount >= WAGASHI_GOLD_TARGET}>
        ✨ 撒上金箔（金箔を飾る）
      </button>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>}

    {step === "done" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        {season.nameZh}練切完成！「<span className="craft-ja">{season.vocabulary.ja}</span>」（{season.vocabulary.reading}）就是這款菓子的季節主題。
      </p>
      <WagashiCanvas season={season} state={state} interactive="done" />
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong>{word.ja}</strong><small>{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={() => { playUiClick(); onFinished(); }}>
        🌸 完成並領取獎勵
      </button>
    </div>}
  </div>;
}

interface WagashiCanvasProps {
  season: ReturnType<typeof getWagashiSeason>;
  state: WagashiState;
  interactive: "shape" | "press" | "gold" | "done";
  onPointerMove?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onTrace?: (index: number) => void;
  onGold?: () => void;
}

function WagashiCanvas({ season, state, interactive, onPointerMove, onTrace, onGold }: WagashiCanvasProps) {
  const guide = season.targetPoints.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ") + " Z";
  const stamp = season.stampPatterns.find((pattern) => pattern.id === state.pressedPatternId);
  const center = { x: 100, y: 100 };

  return <div className="wagashi-stage">
    <svg
      viewBox="0 0 200 200"
      className="wagashi-svg"
      role="application"
      aria-label={`${season.nameZh}練切塑形畫布`}
      onPointerMove={interactive === "shape" ? onPointerMove : undefined}
      onPointerDown={interactive === "shape" ? onPointerMove : undefined}
    >
      <circle cx={100} cy={100} r="86" fill="#fbf6ee" stroke="#e2d4bd" strokeWidth="2" />
      <path
        d={guide}
        fill={season.petalColor}
        fillOpacity={0.55}
        stroke={season.accentColor}
        strokeWidth="2"
        strokeDasharray="6 5"
      />
      {state.traced.length > 0 && <path
        d={`${state.traced.map((index, order) => `${order === 0 ? "M" : "L"} ${season.targetPoints[index].x} ${season.targetPoints[index].y}`).join(" ")}`}
        fill="none"
        stroke={season.accentColor}
        strokeWidth="3"
        strokeLinecap="round"
      />}

      {interactive === "shape" && season.targetPoints.map((point, index) => {
        const done = state.traced.includes(index);
        return <g key={`target-${index}`}>
          <circle
            cx={point.x}
            cy={point.y}
            r={done ? 5 : 7}
            fill={done ? season.accentColor : "#ffffff"}
            stroke={season.accentColor}
            strokeWidth="2"
            role="button"
            tabIndex={0}
            aria-label={`塑形節點 ${index + 1}${done ? "（已完成）" : ""}`}
            onClick={() => onTrace?.(index)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onTrace?.(index);
              }
            }}
          />
        </g>;
      })}

      {stamp && <g opacity="0.9">
        <circle cx={center.x} cy={center.y} r="26" fill="none" stroke={season.accentColor} strokeWidth="2.5" strokeDasharray="3 4" />
        <path
          d={`M ${center.x} ${center.y - 18} L ${center.x + 16} ${center.y + 12} L ${center.x - 16} ${center.y + 12} Z`}
          fill="none"
          stroke={season.accentColor}
          strokeWidth="2"
        />
        <circle cx={center.x} cy={center.y} r="5" fill={season.accentColor} />
      </g>}

      {(interactive === "gold" || interactive === "done") && season.goldFlakes.map((flake, index) => {
        const placed = index < state.goldCount;
        if (placed) {
          return <g key={`flake-${index}`}>
            <rect
              x={flake.x - 4}
              y={flake.y - 4}
              width="8"
              height="8"
              transform={`rotate(20 ${flake.x} ${flake.y})`}
              fill="#e5bf62"
              stroke="#b8912f"
              strokeWidth="0.8"
            />
          </g>;
        }
        if (interactive !== "gold") return null;
        return <circle
          key={`flake-slot-${index}`}
          cx={flake.x}
          cy={flake.y}
          r={9}
          fill="#ffffff66"
          stroke={season.accentColor}
          strokeWidth="1.4"
          strokeDasharray="2 3"
          role="button"
          tabIndex={0}
          aria-label={`加上第 ${state.goldCount + 1} 片金箔`}
          onClick={onGold}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onGold?.();
            }
          }}
        />;
      })}
    </svg>
    <p className="wagashi-stage-caption">
      {stamp ? `壓紋：${stamp.nameJa}（${stamp.nameZh}）` : "尚未壓紋"}
      {state.goldCount > 0 ? `・金箔 ${state.goldCount} 片` : ""}
    </p>
  </div>;
}
