"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import {
  MATCHA_RHYTHM_FORCE,
  MATCHA_STROKE_FORCE,
  MATCHA_WHISK_TARGET_MS,
  MATCHA_WHISK_ZONE,
  createWhiskState,
  isInWhiskZone,
  isWhiskComplete,
  strokeWhisk,
  tickWhisk,
  whiskProgress,
  whiskRemainingMs,
  type WhiskState,
} from "@/features/culture/crafts/matchaWhisk";
import { playBeatHit, playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";

type MatchaStep = "powder" | "water" | "whisk" | "done";

export interface MatchaWhiskGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

const STEPS: { id: MatchaStep; label: string }[] = [
  { id: "powder", label: "① 加抹茶粉" },
  { id: "water", label: "② 注熱水" },
  { id: "whisk", label: "③ 刷茶 5 秒" },
  { id: "done", label: "④ 完成" },
];

export default function MatchaWhiskGame({ craft, onFinished }: MatchaWhiskGameProps) {
  const [step, setStep] = useState<MatchaStep>("powder");
  const [whisk, setWhisk] = useState<WhiskState>(createWhiskState);
  const strokingRef = useRef(false);
  const lastYRef = useRef<number | null>(null);

  useEffect(() => {
    if (step !== "whisk") return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const delta = now - last;
      last = now;
      setWhisk((current) => (isWhiskComplete(current) ? current : tickWhisk(current, delta)));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    if (step !== "whisk" || !isWhiskComplete(whisk)) return;
    setStep("done");
    playKarutaVictory();
  }, [step, whisk]);

  const stroke = useCallback((amount: number) => {
    setWhisk((current) => (isWhiskComplete(current) ? current : strokeWhisk(current, amount)));
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    strokingRef.current = true;
    lastYRef.current = event.clientY;
    stroke(MATCHA_STROKE_FORCE);
    playBeatHit(1);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!strokingRef.current) return;
    const last = lastYRef.current ?? event.clientY;
    const distance = Math.abs(event.clientY - last);
    if (distance < 8) return;
    lastYRef.current = event.clientY;
    stroke(MATCHA_STROKE_FORCE);
    playBeatHit(1 + Math.min(3, Math.floor(distance / 14)));
  };

  const endStroke = () => {
    strokingRef.current = false;
    lastYRef.current = null;
  };

  const inZone = isInWhiskZone(whisk.force);
  const progress = Math.round(whiskProgress(whisk) * 100);
  const remaining = (whiskRemainingMs(whisk) / 1000).toFixed(1);

  return <div className="matcha-game">
    <ol className="craft-step-track" aria-label="抹茶點茶步驟">
      {STEPS.map((entry) => <li
        key={entry.id}
        className={entry.id === step ? "is-current" : STEPS.findIndex((item) => item.id === step) > STEPS.findIndex((item) => item.id === entry.id) ? "is-done" : ""}
      >{entry.label}</li>)}
    </ol>

    {step === "powder" && <div className="craft-step-panel">
      <p className="craft-step-copy">先舀一匙抹茶粉過篩，避免結塊。<span className="craft-ja">抹茶の粉を入れます。</span></p>
      <div className="matcha-bowl matcha-bowl-empty" aria-hidden="true" />
      <button type="button" className="craft-primary-button" onClick={() => { setStep("water"); playIslandTap(); }}>
        🍃 放入抹茶粉（抹茶の粉を入れる）
      </button>
    </div>}

    {step === "water" && <div className="craft-step-panel">
      <p className="craft-step-copy">注入約 80°C 的熱水，水量蓋過茶粉即可。<span className="craft-ja">お湯を注ぎます。</span></p>
      <div className="matcha-bowl matcha-bowl-water" aria-hidden="true" />
      <button type="button" className="craft-primary-button" onClick={() => { setStep("whisk"); playDangoChime(); }}>
        💧 注入熱水（お湯を注ぐ）
      </button>
    </div>}

    {step === "whisk" && <div className="craft-step-panel">
      <p className="craft-step-copy">
        上下刷動茶筅（按住拖曳），或用節奏按鈕打拍子，讓力道維持在綠色區間累計 {MATCHA_WHISK_TARGET_MS / 1000} 秒。
      </p>
      <div className="matcha-whisk-layout">
        <div
          className={`matcha-bowl matcha-bowl-whisking ${inZone ? "is-in-zone" : ""}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onPointerLeave={endStroke}
          role="application"
          aria-label="茶筅刷茶區，上下拖曳刷動"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === " " || event.key === "Enter") {
              event.preventDefault();
              stroke(MATCHA_STROKE_FORCE);
              playBeatHit(1);
            }
          }}
        >
          <span className="matcha-bowl-foam" aria-hidden="true" />
          <span className="matcha-bowl-hint">按住上下刷</span>
        </div>

        <div className="matcha-meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(whisk.force * 100)} aria-label="刷茶力道">
          <span className="matcha-meter-zone" style={{
            bottom: `${MATCHA_WHISK_ZONE.min * 100}%`,
            height: `${(MATCHA_WHISK_ZONE.max - MATCHA_WHISK_ZONE.min) * 100}%`,
          }} />
          <span className={`matcha-meter-fill ${inZone ? "is-in-zone" : ""}`} style={{ height: `${Math.round(whisk.force * 100)}%` }} />
        </div>
      </div>

      <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="matcha-progress-label">綠色區間累計 <b>{progress}%</b>・還需 {remaining} 秒</p>
      </div>

      <button type="button" className="craft-secondary-button" onClick={() => { stroke(MATCHA_RHYTHM_FORCE); playBeatHit(2); }}>
        🥁 節奏點擊（手機替代操作）
      </button>
      <p className="craft-note">力道太低或太高都不算數；沒刷動時力道會慢慢掉回基線。</p>
    </div>}

    {step === "done" && <div className="craft-step-panel">
      <p className="craft-step-copy">
        茶面鼓起細緻泡沫，就是「<span className="craft-ja">ふわふわ</span>」的完成狀態。喝起來會帶一點「<span className="craft-ja">苦い</span>」回甘。
      </p>
      <div className="matcha-bowl matcha-bowl-done" aria-hidden="true">
        <span className="matcha-bowl-foam" />
      </div>
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong>{word.ja}</strong><small>{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={() => { playUiClick(); onFinished(); }}>
        🍵 完成並領取獎勵
      </button>
    </div>}
  </div>;
}
