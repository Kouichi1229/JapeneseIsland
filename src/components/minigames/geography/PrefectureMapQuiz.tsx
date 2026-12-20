"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GEOGRAPHY_MASTER_STREAK_TARGET } from "@/features/culture/constants";
import { PREFECTURE_BY_ID } from "@/features/culture/selectors";
import { parsePathRings } from "@/features/culture/svg/prefectureGeometry";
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

interface PathBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function boundsOfPaths(paths: string[]): PathBounds | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const path of paths) {
    for (const ring of parsePathRings(path)) {
      for (const point of ring) {
        minX = Math.min(minX, point.x);
        minY = Math.min(minY, point.y);
        maxX = Math.max(maxX, point.x);
        maxY = Math.max(maxY, point.y);
      }
    }
  }
  return Number.isFinite(minX) ? { minX, minY, maxX, maxY } : null;
}

/**
 * 預設視野只框住本州、四國、九州等主要列島的實際輪廓；
 * 沖繩移到左上角附圖框，讓日本本土在預設狀態就填滿右側地圖。
 */
const MAINLAND_BOUNDS = (() => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const prefecture of MAP_PREFECTURES) {
    if (prefecture.id === "okinawa") continue;
    const bounds = boundsOfPaths(prefecture.paths);
    if (!bounds) continue;
    minX = Math.min(minX, bounds.minX);
    minY = Math.min(minY, bounds.minY);
    maxX = Math.max(maxX, bounds.maxX);
    maxY = Math.max(maxY, bounds.maxY);
  }
  return { minX, minY, maxX, maxY };
})();

const MAP_PADDING = 0.2;
const VIEW_MIN_X = MAINLAND_BOUNDS.minX - MAP_PADDING;
const VIEW_MIN_Y = MAINLAND_BOUNDS.minY - MAP_PADDING;
const VIEW_WIDTH = MAINLAND_BOUNDS.maxX - MAINLAND_BOUNDS.minX + MAP_PADDING * 2;
const VIEW_HEIGHT = MAINLAND_BOUNDS.maxY - MAINLAND_BOUNDS.minY + MAP_PADDING * 2;
const VIEW_CENTER_X = VIEW_MIN_X + VIEW_WIDTH / 2;
const VIEW_CENTER_Y = VIEW_MIN_Y + VIEW_HEIGHT / 2;

const MAP_VIEWBOX = `${VIEW_MIN_X.toFixed(2)} ${VIEW_MIN_Y.toFixed(2)} ${VIEW_WIDTH.toFixed(2)} ${VIEW_HEIGHT.toFixed(2)}`;

const MIN_ZOOM = 1;
const MAX_ZOOM = 4.5;
const DRAG_THRESHOLD_PX = 6;

/** 沖繩離島附圖框：固定在主圖左上角，內含縮小後的群島輪廓。 */
const OKINAWA_INSET = (() => {
  const okinawa = MAP_PREFECTURES.find((prefecture) => prefecture.id === "okinawa");
  const bounds = okinawa ? boundsOfPaths(okinawa.paths) : null;
  const frame = { x: VIEW_MIN_X + 0.12, y: VIEW_MIN_Y + 0.12, width: 3.4, height: 2.7 };
  const label = { x: frame.x + 0.14, y: frame.y + 0.34 };
  if (!bounds) return { frame, label, transform: "" };
  const padding = 0.12;
  const labelHeight = 0.34;
  const scale = Math.min(
    (frame.width - padding * 2) / (bounds.maxX - bounds.minX),
    (frame.height - padding * 2 - labelHeight) / (bounds.maxY - bounds.minY),
  );
  const translateX = frame.x + padding - bounds.minX * scale;
  const translateY = frame.y + padding + labelHeight - bounds.minY * scale;
  return {
    frame,
    label,
    transform: `translate(${translateX.toFixed(3)} ${translateY.toFixed(3)}) scale(${scale.toFixed(4)})`,
  };
})();

const MAINLAND_PREFECTURES = MAP_PREFECTURES.filter((prefecture) => prefecture.id !== "okinawa");
const OKINAWA_PREFECTURE = MAP_PREFECTURES.find((prefecture) => prefecture.id === "okinawa") ?? null;

/** 面積較小、手指難以精準點擊的縣市。 */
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

const MAINLAND_SMALL_HIT_TARGETS = SMALL_HIT_TARGETS.filter((target) => target.id !== "okinawa");
const OKINAWA_SMALL_HIT_TARGET = SMALL_HIT_TARGETS.find((target) => target.id === "okinawa") ?? null;

interface MapView {
  zoom: number;
  panX: number;
  panY: number;
}

const DEFAULT_MAP_VIEW: MapView = { zoom: 1, panX: 0, panY: 0 };

function clampMapView(view: MapView): MapView {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom));
  const maxPanX = ((zoom - 1) * VIEW_WIDTH) / 2;
  const maxPanY = ((zoom - 1) * VIEW_HEIGHT) / 2;
  return {
    zoom,
    panX: Math.min(maxPanX, Math.max(-maxPanX, view.panX)),
    panY: Math.min(maxPanY, Math.max(-maxPanY, view.panY)),
  };
}

interface MapGesture {
  mode: "pan" | "pinch";
  startX: number;
  startY: number;
  startPanX: number;
  startPanY: number;
  startZoom: number;
  startDistance: number;
  moved: boolean;
}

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
 *
 * 右側地圖支援雙指捏合縮放（1x～4.5x）、單指拖曳平移與滑鼠滾輪縮放；
 * 移動距離未達 6px 才視為點擊作答，避免拖曳時誤判。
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
  const [mapView, setMapView] = useState<MapView>(DEFAULT_MAP_VIEW);

  const startedAtRef = useRef(0);
  const flashTimerRef = useRef<number | null>(null);
  const unlockRequestedRef = useRef(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const mapViewRef = useRef(mapView);
  mapViewRef.current = mapView;
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<MapGesture | null>(null);
  const suppressClickRef = useRef(false);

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

  const clientToViewBox = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return { x: VIEW_CENTER_X, y: VIEW_CENTER_Y };
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const local = point.matrixTransform(matrix.inverse());
    return { x: local.x, y: local.y };
  }, []);

  const zoomTo = useCallback((nextZoom: number, anchorClientX?: number, anchorClientY?: number) => {
    setMapView((current) => {
      const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
      if (Math.abs(zoom - current.zoom) < 0.001) return current;
      let anchorX = VIEW_CENTER_X;
      let anchorY = VIEW_CENTER_Y;
      if (anchorClientX !== undefined && anchorClientY !== undefined) {
        const anchor = clientToViewBox(anchorClientX, anchorClientY);
        anchorX = anchor.x;
        anchorY = anchor.y;
      }
      return clampMapView({
        zoom,
        panX: current.panX + (current.zoom - zoom) * (anchorX - VIEW_CENTER_X),
        panY: current.panY + (current.zoom - zoom) * (anchorY - VIEW_CENTER_Y),
      });
    });
  }, [clientToViewBox]);

  const resetMapView = useCallback(() => {
    gestureRef.current = null;
    pointersRef.current.clear();
    suppressClickRef.current = false;
    setMapView(DEFAULT_MAP_VIEW);
  }, []);

  const zoomBy = useCallback((factor: number) => {
    zoomTo(mapViewRef.current.zoom * factor);
  }, [zoomTo]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0016);
      zoomTo(mapViewRef.current.zoom * factor, event.clientX, event.clientY);
    };
    svg.addEventListener("wheel", handleWheel, { passive: false });
    return () => svg.removeEventListener("wheel", handleWheel);
  }, [phase, zoomTo]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (!pointersRef.current.has(event.pointerId)) return;
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const gesture = gestureRef.current;
      if (!gesture) return;
      const points = Array.from(pointersRef.current.values());

      if (gesture.mode === "pinch" && points.length >= 2) {
        const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
        if (Math.abs(distance - gesture.startDistance) > 4) suppressClickRef.current = true;
        const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, gesture.startZoom * (distance / Math.max(1, gesture.startDistance))));
        const anchor = clientToViewBox(
          (points[0].x + points[1].x) / 2,
          (points[0].y + points[1].y) / 2,
        );
        setMapView(clampMapView({
          zoom,
          panX: gesture.startPanX + (gesture.startZoom - zoom) * (anchor.x - VIEW_CENTER_X),
          panY: gesture.startPanY + (gesture.startZoom - zoom) * (anchor.y - VIEW_CENTER_Y),
        }));
        return;
      }

      if (gesture.mode === "pan" && points.length === 1) {
        if (!gesture.moved && Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) >= DRAG_THRESHOLD_PX) {
          gesture.moved = true;
          suppressClickRef.current = true;
        }
        if (gesture.moved) {
          const start = clientToViewBox(gesture.startX, gesture.startY);
          const current = clientToViewBox(event.clientX, event.clientY);
          setMapView(clampMapView({
            zoom: mapViewRef.current.zoom,
            panX: gesture.startPanX + (current.x - start.x),
            panY: gesture.startPanY + (current.y - start.y),
          }));
        }
      }
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (!pointersRef.current.has(event.pointerId)) return;
      pointersRef.current.delete(event.pointerId);
      const points = Array.from(pointersRef.current.values());
      if (points.length === 0) {
        gestureRef.current = null;
        return;
      }
      if (points.length === 1) {
        // 雙指縮放結束後，剩下的一指直接接續為平移。
        gestureRef.current = {
          mode: "pan",
          startX: points[0].x,
          startY: points[0].y,
          startPanX: mapViewRef.current.panX,
          startPanY: mapViewRef.current.panY,
          startZoom: mapViewRef.current.zoom,
          startDistance: 0,
          moved: true,
        };
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerEnd);
    window.addEventListener("pointercancel", handlePointerEnd);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
    };
  }, [clientToViewBox]);

  const handleMapPointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    suppressClickRef.current = false;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = Array.from(pointersRef.current.values());
    const view = mapViewRef.current;
    if (points.length >= 2) {
      gestureRef.current = {
        mode: "pinch",
        startX: points[0].x,
        startY: points[0].y,
        startPanX: view.panX,
        startPanY: view.panY,
        startZoom: view.zoom,
        startDistance: Math.max(1, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)),
        moved: false,
      };
      suppressClickRef.current = true;
      return;
    }
    gestureRef.current = {
      mode: "pan",
      startX: event.clientX,
      startY: event.clientY,
      startPanX: view.panX,
      startPanY: view.panY,
      startZoom: view.zoom,
      startDistance: 0,
      moved: false,
    };
  };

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
    resetMapView();
    unlockRequestedRef.current = false;
    startedAtRef.current = Date.now();
    setPhase("playing");
  }, [resetMapView]);

  const pickPrefecture = (id: PrefectureId) => {
    if (suppressClickRef.current) return;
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
    resetMapView();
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

  const renderPrefecture = (prefecture: MapPrefecture) => <path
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
  />;

  const renderHitPath = (prefecture: MapPrefecture) => <path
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
  />;

  const mapTransform = `translate(${mapView.panX.toFixed(3)} ${mapView.panY.toFixed(3)}) translate(${VIEW_CENTER_X} ${VIEW_CENTER_Y}) scale(${mapView.zoom.toFixed(4)}) translate(${-VIEW_CENTER_X} ${-VIEW_CENTER_Y})`;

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
            ref={svgRef}
            className="geo-map-quiz-svg geo-map-quiz-svg-zoomable"
            viewBox={MAP_VIEWBOX}
            preserveAspectRatio="xMidYMid meet"
            role="group"
            aria-label="日本地圖：點擊正確縣市作答，可雙指縮放與拖曳平移"
            style={{ touchAction: "none" }}
            onPointerDown={handleMapPointerDown}
          >
            <g transform={mapTransform}>
              {MAINLAND_PREFECTURES.map(renderPrefecture)}

              {MAINLAND_PREFECTURES
                .filter((prefecture) => SMALL_HIT_PREFECTURES.has(prefecture.id))
                .map(renderHitPath)}

              {MAINLAND_SMALL_HIT_TARGETS.map((target) => <circle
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

              <g className="geo-map-quiz-inset">
                <rect
                  x={OKINAWA_INSET.frame.x}
                  y={OKINAWA_INSET.frame.y}
                  width={OKINAWA_INSET.frame.width}
                  height={OKINAWA_INSET.frame.height}
                  rx={0.12}
                  fill="rgba(255,255,255,0.62)"
                  stroke="#7fb7c9"
                  strokeWidth={0.045}
                  strokeDasharray="0.16 0.1"
                />
                <text
                  x={OKINAWA_INSET.label.x}
                  y={OKINAWA_INSET.label.y}
                  fontSize={0.24}
                  fontWeight={800}
                  fill="#3f5654"
                >
                  沖繩・離島
                </text>
                <g transform={OKINAWA_INSET.transform}>
                  {OKINAWA_PREFECTURE && renderPrefecture(OKINAWA_PREFECTURE)}
                  {OKINAWA_PREFECTURE && SMALL_HIT_PREFECTURES.has(OKINAWA_PREFECTURE.id) && renderHitPath(OKINAWA_PREFECTURE)}
                  {OKINAWA_SMALL_HIT_TARGET && <circle
                    cx={OKINAWA_SMALL_HIT_TARGET.cx}
                    cy={OKINAWA_SMALL_HIT_TARGET.cy}
                    r={OKINAWA_SMALL_HIT_TARGET.r}
                    fill="transparent"
                    aria-hidden="true"
                    focusable="false"
                    style={{ pointerEvents: answeredCorrect ? "none" : "all" }}
                    onPointerEnter={(event) => handlePointerEnter(OKINAWA_SMALL_HIT_TARGET.id, event.pointerType)}
                    onPointerLeave={() => setHoveredId(null)}
                    onClick={() => pickPrefecture(OKINAWA_SMALL_HIT_TARGET.id)}
                  />}
                </g>
              </g>
            </g>
          </svg>

          {feedback && <div className={`geo-map-quiz-feedback is-floating ${feedback.tone === "correct" ? "correct" : "incorrect"}`} role="status">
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

          <div className="geo-map-quiz-zoom" role="group" aria-label="地圖縮放與重置">
            <button
              type="button"
              onClick={() => zoomBy(1.35)}
              disabled={mapView.zoom >= MAX_ZOOM - 0.01}
              aria-label="放大地圖"
              title="放大"
            >➕</button>
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.35)}
              disabled={mapView.zoom <= MIN_ZOOM + 0.01}
              aria-label="縮小地圖"
              title="縮小"
            >➖</button>
            <button
              type="button"
              onClick={resetMapView}
              disabled={mapView.zoom <= MIN_ZOOM + 0.01 && Math.abs(mapView.panX) < 0.01 && Math.abs(mapView.panY) < 0.01}
              aria-label="重置全圖"
              title="重置全圖"
            >🔄</button>
          </div>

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

        {unlockNotice && <p className="geo-quiz-notice" role="status">{unlockNotice}</p>}

        <div className="geo-map-quiz-actions geo-map-quiz-footer">
          {answeredCorrect
            ? <button type="button" className="geo-quiz-next" onClick={goNext}>
              {index >= questions.length - 1 ? "查看結算 →" : "下一題 →"}
            </button>
            : <span className="geo-map-quiz-hint">點擊地圖上的縣市作答（可雙指縮放／拖曳平移）</span>}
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
