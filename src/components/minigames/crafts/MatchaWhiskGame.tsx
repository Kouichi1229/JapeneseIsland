"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import {
  MATCHA_WHISK_TARGET_STROKES,
  createWhiskMotion,
  resetWhiskMotion,
  sampleWhiskMotion,
  whiskMotionIntensity,
  whiskMotionProgress,
} from "@/features/culture/crafts/matchaWhisk";
import { playBeatHit, playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";
import { CraftBurstLayer, useCraftFeedback } from "./craftFeedback";
import { clamp, mixHex, svgPoint, toPercent, type CraftPoint as Point } from "./craftMath";

type MatchaStep = "powder" | "water" | "whisk" | "done";

const BOWL_VIEW = { w: 200, h: 200 };
const POWDER_TARGET = 9;
const WATER_POUR_MS = 1500;

const STEPS: { id: MatchaStep; label: string }[] = [
  { id: "powder", label: "① 篩抹茶粉" },
  { id: "water", label: "② 注熱水" },
  { id: "whisk", label: "③ 刷茶" },
  { id: "done", label: "④ 完成" },
];

interface FoamBubble {
  x: number;
  y: number;
  r: number;
  order: number;
}

function buildFoamBubbles(): FoamBubble[] {
  let seed = 20240517;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 58 }, () => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 68;
    return {
      x: 100 + Math.cos(angle) * radius,
      y: 100 + Math.sin(angle) * radius,
      r: 2.2 + random() * 4.6,
      order: random(),
    };
  }).sort((a, b) => a.order - b.order);
}

const FOAM_BUBBLES = buildFoamBubbles();

function buildFineFoamBubbles(): FoamBubble[] {
  let seed = 778899;
  const random = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 86 }, () => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 72;
    return {
      x: 100 + Math.cos(angle) * radius,
      y: 100 + Math.sin(angle) * radius,
      r: 1.1 + random() * 2.3,
      order: random(),
    };
  }).sort((a, b) => a.order - b.order);
}

const FINE_FOAM_BUBBLES = buildFineFoamBubbles();

export interface MatchaWhiskGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function MatchaWhiskGame({ craft, onFinished }: MatchaWhiskGameProps) {
  const { bursts, burst } = useCraftFeedback();
  const [step, setStep] = useState<MatchaStep>("powder");
  const [motes, setMotes] = useState<Point[]>([]);
  const [waterLevel, setWaterLevel] = useState(0);
  const [pouring, setPouring] = useState(false);
  const [strokes, setStrokes] = useState(0);
  const [progress, setProgress] = useState(0);
  const [intensity, setIntensity] = useState(0);
  const [chasen, setChasen] = useState<Point>({ x: 100, y: 96 });
  const [tilt, setTilt] = useState(0);

  const motesRef = useRef<Point[]>([]);
  const lastMoteRef = useRef<Point | null>(null);
  const powderingRef = useRef(false);
  const waterLevelRef = useRef(0);
  const pouringRef = useRef(false);
  const pourNotifiedRef = useRef(false);
  const motionRef = useRef(createWhiskMotion());
  const whiskingRef = useRef(false);
  const lastBurstStrokeRef = useRef(0);

  useEffect(() => {
    if (step !== "water") return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const delta = now - last;
      last = now;
      if (pouringRef.current && waterLevelRef.current < 1) {
        waterLevelRef.current = Math.min(1, waterLevelRef.current + delta / WATER_POUR_MS);
        setWaterLevel(waterLevelRef.current);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    if (step !== "powder" || motes.length < POWDER_TARGET) return;
    setStep("water");
    burst("ふんわり…", { x: 50, y: 44, tone: "matcha", hapticMs: 20 });
    playDangoChime();
  }, [burst, motes, step]);

  useEffect(() => {
    if (step !== "water" || waterLevel < 1) return;
    setStep("whisk");
    burst("こぽこぽ…", { x: 50, y: 52, tone: "matcha", hapticMs: 25 });
    playDangoChime();
  }, [burst, step, waterLevel]);

  useEffect(() => {
    if (step !== "whisk" || strokes < MATCHA_WHISK_TARGET_STROKES) return;
    setStep("done");
    burst("ふわふわ！", { x: 50, y: 38, tone: "matcha", hapticMs: 40 });
    playKarutaVictory();
  }, [burst, step, strokes]);

  const addPowder = useCallback((point: Point) => {
    if (motesRef.current.length >= POWDER_TARGET) return;
    const last = lastMoteRef.current;
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 9) return;
    lastMoteRef.current = point;
    const next = [...motesRef.current, point];
    motesRef.current = next;
    setMotes(next);
    playBeatHit(1 + (next.length % 3));
    if (next.length % 3 === 0) {
      const percent = toPercent(point, BOWL_VIEW);
      burst("サラサラ…", { x: percent.x, y: percent.y, tone: "matcha", hapticMs: 15 });
    }
  }, [burst]);

  const handlePowderDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    powderingRef.current = true;
    addPowder(svgPoint(event, BOWL_VIEW));
  };

  const handlePowderMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!powderingRef.current) return;
    addPowder(svgPoint(event, BOWL_VIEW));
  };

  const handlePowderUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    powderingRef.current = false;
  };

  const handleWaterDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pouringRef.current = true;
    setPouring(true);
    playIslandTap();
    if (!pourNotifiedRef.current) {
      pourNotifiedRef.current = true;
      burst("トポトポ…", { x: 50, y: 42, tone: "matcha", hapticMs: 20 });
    }
  };

  const handleWaterUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    pouringRef.current = false;
    setPouring(false);
  };

  const handleWhiskDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    whiskingRef.current = true;
    const point = svgPoint(event, BOWL_VIEW);
    setChasen(point);
    motionRef.current = resetWhiskMotion(motionRef.current);
    motionRef.current = sampleWhiskMotion(motionRef.current, { ...point, t: performance.now() });
    playIslandTap();
  };

  const handleWhiskMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const point = svgPoint(event, BOWL_VIEW);
    setChasen(point);
    if (!whiskingRef.current) return;
    const previous = motionRef.current;
    const next = sampleWhiskMotion(previous, { ...point, t: performance.now() });
    motionRef.current = next;
    setIntensity(whiskMotionIntensity(next));
    setTilt(clamp(next.velocityX * 40, -20, 20));
    if (next.strokes === previous.strokes) return;
    setStrokes(next.strokes);
    setProgress(whiskMotionProgress(next));
    if (next.strokes % 6 === 0 && next.strokes !== lastBurstStrokeRef.current) {
      lastBurstStrokeRef.current = next.strokes;
      const percent = toPercent(point, BOWL_VIEW);
      burst("シャカシャカ！", { x: percent.x, y: percent.y, tone: "matcha", hapticMs: 30 });
      playBeatHit(1 + Math.min(3, Math.floor(next.strokes / 6)));
    }
  };

  const handleWhiskUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    whiskingRef.current = false;
    setTilt(0);
  };

  const teaCenter = mixHex("#2e4a1c", "#a9d878", progress);
  const teaEdge = mixHex("#1c3112", "#c6e39b", progress);
  const foamCount = Math.floor(progress * FOAM_BUBBLES.length);
  const fineFoamCount = Math.floor(Math.max(0, progress - 0.18) / 0.82 * FINE_FOAM_BUBBLES.length);

  return <div className="matcha-game">
    <ol className="craft-step-track" aria-label="抹茶點茶步驟">
      {STEPS.map((entry) => <li
        key={entry.id}
        className={entry.id === step ? "is-current" : STEPS.findIndex((item) => item.id === step) > STEPS.findIndex((item) => item.id === entry.id) ? "is-done" : ""}
      >{entry.label}</li>)}
    </ol>

    {step === "powder" && <div className="craft-step-panel">
      <p className="craft-step-copy">
        在碗內來回輕點或拖曳，把抹茶粉篩進碗裡（{motes.length} / {POWDER_TARGET}）。粉越細，之後的泡沫越綿密。
        <span className="craft-ja">抹茶の粉をふるいます。</span>
      </p>
      <div className="craft-stage">
        <svg
          viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
          className="matcha-svg touch-none"
          role="application"
          aria-label="抹茶碗：在碗內點擊或拖曳撒抹茶粉"
          onPointerDown={handlePowderDown}
          onPointerMove={handlePowderMove}
          onPointerUp={handlePowderUp}
          onPointerCancel={handlePowderUp}
        >
          <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
          <Bowl>
            <circle cx="100" cy="100" r="78" fill="#eef3e2" />
            <circle cx="100" cy="100" r="78" fill="none" stroke="#b7a17c" strokeWidth="1.2" opacity="0.6" />
            {motes.map((mote, index) => <g key={`mote-${index}`}>
              <circle cx={mote.x} cy={mote.y} r={7 + (index % 3)} fill="url(#matcha-mote)" opacity="0.85" />
              <circle cx={mote.x - 2} cy={mote.y - 2} r={2.4} fill="#d7edb0" opacity="0.7" />
            </g>)}
          </Bowl>
          <text x="100" y="188" textAnchor="middle" className="matcha-svg-hint">タップ＆ドラッグ</text>
        </svg>
        <CraftBurstLayer bursts={bursts} />
      </div>
    </div>}

    {step === "water" && <div className="craft-step-panel">
      <p className="craft-step-copy">
        按住碗口注入約 80°C 的熱水，水量蓋過茶粉即可。按住不放會持續注水。
        <span className="craft-ja">お湯を注ぎます。</span>
      </p>
      <div className="craft-stage">
        <svg
          viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
          className="matcha-svg touch-none"
          role="application"
          aria-label="抹茶碗：按住注水"
          onPointerDown={handleWaterDown}
          onPointerMove={(event) => { if (pouringRef.current) setPouring(true); }}
          onPointerUp={handleWaterUp}
          onPointerCancel={handleWaterUp}
        >
          <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
          <Bowl>
            <circle cx="100" cy="100" r="78" fill="#eef3e2" />
            {waterLevel > 0 && <circle cx="100" cy="100" r={18 + waterLevel * 58} fill="url(#matcha-tea)" />}
            {waterLevel > 0 && <ellipse cx="80" cy="80" rx="24" ry="14" fill="#ffffff" opacity={0.12 * waterLevel} />}
            <circle cx="100" cy="100" r="78" fill="none" stroke="#b7a17c" strokeWidth="1.2" opacity="0.6" />
          </Bowl>
          {pouring && <g pointerEvents="none">
            <path d="M 100 -6 q -10 26 0 54" fill="none" stroke="#c9e6f2" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
            <path d="M 100 -6 q -10 26 0 54" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
            <ellipse cx="100" cy={36 + waterLevel * 30} rx={12 + waterLevel * 8} ry="4" fill="#dff1f8" opacity="0.5" />
          </g>}
          <text x="100" y="188" textAnchor="middle" className="matcha-svg-hint">押し続けてお湯を注ぐ</text>
        </svg>
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(waterLevel * 100)}>
          <span style={{ width: `${waterLevel * 100}%` }} />
        </div>
        <p className="matcha-progress-label">注水量 {Math.round(waterLevel * 100)}%</p>
      </div>
    </div>}

    {step === "whisk" && <div className="craft-step-panel">
      <p className="craft-step-copy">
        按住碗內快速來回刷動茶筅：偵測「移動速度」與「X／Y 方向折返次數」，像寫 M、W 一樣的節奏最有效。
        <span className="craft-ja">茶筅で点てます。</span>
      </p>
      <div className="craft-stage">
        <svg
          viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
          className="matcha-svg touch-none"
          role="application"
          aria-label="抹茶碗：按住並快速來回刷動茶筅"
          onPointerDown={handleWhiskDown}
          onPointerMove={handleWhiskMove}
          onPointerUp={handleWhiskUp}
          onPointerCancel={handleWhiskUp}
        >
          <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
          <Bowl>
            <circle cx="100" cy="100" r="78" fill="url(#matcha-tea)" />
            <ellipse cx="76" cy="72" rx="34" ry="22" fill="#ffffff" opacity={0.12 + 0.14 * (1 - progress)} />
            <g clipPath="url(#matcha-tea-clip)">
              <circle cx="100" cy="100" r={18 + progress * 62} fill="url(#matcha-foam)" opacity={0.15 + progress * 0.8} />
              <circle className="matcha-foam-sheen" cx="100" cy="100" r={10 + progress * 60} fill="url(#matcha-foam-sheen)" opacity={Math.max(0, progress - 0.1)} />
              {FOAM_BUBBLES.slice(0, foamCount).map((bubble, index) => <circle
                key={`bubble-${index}`}
                cx={bubble.x}
                cy={bubble.y}
                r={bubble.r}
                fill="url(#matcha-bubble)"
                stroke="#ffffff"
                strokeWidth="0.5"
                opacity="0.88"
              />)}
              {FINE_FOAM_BUBBLES.slice(0, fineFoamCount).map((bubble, index) => <circle
                key={`fine-bubble-${index}`}
                cx={bubble.x}
                cy={bubble.y}
                r={bubble.r}
                fill="url(#matcha-fine-bubble)"
                opacity="0.82"
              />)}
            </g>
            <circle cx="100" cy="100" r="78" fill="none" stroke="#8a744f" strokeWidth="1.4" opacity="0.45" />
          </Bowl>
          <Chasen point={chasen} tilt={tilt} intensity={intensity} />
          <text x="100" y="192" textAnchor="middle" className="matcha-svg-hint">シャカシャカ！</text>
        </svg>
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <span style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="matcha-progress-label">
          有效方向折返 <b>{strokes} / {MATCHA_WHISK_TARGET_STROKES}</b>・泡沫 {Math.round(progress * 100)}%
        </p>
      </div>
      <p className="craft-note">速度太慢、只往同一方向推、或只是按住不動都不算有效刷動。</p>
    </div>}

    {step === "done" && <div className="craft-step-panel">
      <p className="craft-step-copy">
        茶面鼓起細緻泡沫，就是「<span className="craft-ja">ふわふわ</span>」的完成狀態。喝起來會帶一點「<span className="craft-ja">苦い</span>」回甘。
      </p>
      <div className="craft-stage">
        <svg viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`} className="matcha-svg" role="img" aria-label="完成的一碗抹茶">
          <MatchaDefs teaCenter={mixHex("#2e4a1c", "#a9d878", 1)} teaEdge={mixHex("#1c3112", "#c6e39b", 1)} />
          <Bowl>
            <circle cx="100" cy="100" r="78" fill="url(#matcha-tea)" />
            <g clipPath="url(#matcha-tea-clip)">
              <circle cx="100" cy="100" r="78" fill="url(#matcha-foam)" opacity="0.9" />
              <circle className="matcha-foam-sheen" cx="100" cy="100" r="70" fill="url(#matcha-foam-sheen)" opacity="0.9" />
              {FOAM_BUBBLES.map((bubble, index) => <circle
                key={`done-bubble-${index}`}
                cx={bubble.x}
                cy={bubble.y}
                r={bubble.r}
                fill="url(#matcha-bubble)"
                stroke="#ffffff"
                strokeWidth="0.5"
                opacity="0.9"
              />)}
              {FINE_FOAM_BUBBLES.map((bubble, index) => <circle
                key={`done-fine-bubble-${index}`}
                cx={bubble.x}
                cy={bubble.y}
                r={bubble.r}
                fill="url(#matcha-fine-bubble)"
                opacity="0.84"
              />)}
            </g>
            <circle cx="100" cy="100" r="78" fill="none" stroke="#8a744f" strokeWidth="1.4" opacity="0.45" />
          </Bowl>
        </svg>
        <CraftBurstLayer bursts={bursts} />
      </div>
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={() => { playUiClick(); onFinished(); }}>
        🍵 完成並領取獎勵
      </button>
    </div>}
  </div>;
}

function MatchaDefs({ teaCenter, teaEdge }: { teaCenter: string; teaEdge: string }) {
  return <defs>
    <radialGradient id="matcha-ceramic" cx="42%" cy="36%" r="70%">
      <stop offset="0%" stopColor="#fbf5e7" />
      <stop offset="70%" stopColor="#e7d7b6" />
      <stop offset="100%" stopColor="#cdb894" />
    </radialGradient>
    <radialGradient id="matcha-tea" cx="42%" cy="38%" r="62%">
      <stop offset="0%" stopColor={teaCenter} />
      <stop offset="70%" stopColor={teaEdge} />
      <stop offset="100%" stopColor={mixHex(teaEdge, "#12240f", 0.5)} />
    </radialGradient>
    <radialGradient id="matcha-foam" cx="46%" cy="40%" r="60%">
      <stop offset="0%" stopColor="#fbfff0" stopOpacity="0.96" />
      <stop offset="65%" stopColor="#e2f2c8" stopOpacity="0.86" />
      <stop offset="100%" stopColor="#c9e3a8" stopOpacity="0.5" />
    </radialGradient>
    <radialGradient id="matcha-bubble" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="60%" stopColor="#f2fbe0" />
      <stop offset="100%" stopColor="#cfe7ac" />
    </radialGradient>
    <radialGradient id="matcha-fine-bubble" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
      <stop offset="55%" stopColor="#eaf8cf" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#b9d98d" stopOpacity="0.55" />
    </radialGradient>
    <radialGradient id="matcha-foam-sheen" cx="38%" cy="30%" r="62%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
      <stop offset="55%" stopColor="#dff4bd" stopOpacity="0.22" />
      <stop offset="100%" stopColor="#a9d878" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="chasen-bamboo" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#b98d4e" />
      <stop offset="45%" stopColor="#f0d79c" />
      <stop offset="100%" stopColor="#a97b3f" />
    </linearGradient>
    <radialGradient id="matcha-mote" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#a7cf74" />
      <stop offset="100%" stopColor="#4d7a30" />
    </radialGradient>
    <filter id="matcha-bowl-shadow" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2a2013" floodOpacity="0.35" />
    </filter>
    <clipPath id="matcha-tea-clip"><circle cx="100" cy="100" r="78" /></clipPath>
  </defs>;
}

function Bowl({ children }: { children: ReactNode }) {
  return <g>
    <circle cx="100" cy="100" r="94" fill="url(#matcha-ceramic)" filter="url(#matcha-bowl-shadow)" />
    <circle cx="100" cy="100" r="94" fill="none" stroke="#c9b38c" strokeWidth="2.5" />
    <circle cx="100" cy="100" r="86" fill="none" stroke="#b7a17c" strokeWidth="1" opacity="0.7" />
    {children}
  </g>;
}

function Chasen({ point, tilt, intensity }: { point: Point; tilt: number; intensity: number }) {
  const tines = Array.from({ length: 11 }, (_, index) => 34 + (index * 112) / 10);
  return <g transform={`translate(${point.x} ${point.y}) rotate(${tilt})`} pointerEvents="none">
    <ellipse cx="0" cy="18" rx="22" ry="8" fill="#20301a" opacity="0.18" />
    <rect x="-3.5" y="-62" width="7" height="50" rx="3.5" fill="url(#chasen-bamboo)" stroke="#8a6532" strokeWidth="0.6" />
    <ellipse cx="0" cy="-11" rx="16" ry="5.2" fill="#d9bd7e" stroke="#a97b3f" strokeWidth="0.6" opacity="0.95" />
    {tines.map((degrees, index) => {
      const radians = (degrees * Math.PI) / 180;
      const length = 26 + (index % 2) * 4 + intensity * 5;
      return <line
        key={`tine-${index}`}
        x1="0"
        y1="-10"
        x2={Math.cos(radians) * length * 0.58}
        y2={-10 + Math.sin(radians) * length * 0.85}
        stroke="#e6cc8f"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.95"
      />;
    })}
  </g>;
}
