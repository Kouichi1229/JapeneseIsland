"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import {
  SANPAI_ACTION_LABELS,
  SHRINE_NPC_NAME_ZH,
  getSanpaiSteps,
  getSanpaiVariant,
  isSanpaiVariantException,
  type SanpaiAction,
} from "@/data/culture/shrineRituals";
import {
  clapPaceVerdict,
  createSanpaiRhythmState,
  getSanpaiClapPlan,
  resolveRhythmAttempt,
  rhythmCursorAt,
  rhythmZoneBounds,
  type SanpaiRhythmState,
} from "@/features/culture/shrine/sanpaiRhythm";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import {
  playCoinDrop,
  playDangoChime,
  playIslandTap,
  playWoodClap,
  playKarutaMiss,
  playKarutaVictory,
  playSuzuBell,
  playUiClick,
  primeShrineRecordings,
} from "@/utils/soundEffects";
import Sanpai3DStage, { type SanpaiClapBurst, type SanpaiCoinFlight } from "./Sanpai3DStage";
import { useI18n } from "@/i18n";

export interface SanpaiSequenceProps {
  shrineId: string;
  shrineName: string;
  onComplete: () => void;
}

const COIN_FLIGHT_MS = 680;
const BELL_RING_MS = 640;
const BOW_MS = 1000;
const WISH_CHARGE_MS = 2000;
const BELL_DRAG_THRESHOLD = 54;

const GESTURE_HINTS: Record<SanpaiAction, string> = {
  coin: "對準綠色區間，點擊右側木框判定條或畫面投入五円。",
  bell: "抓住畫面中央的鈴緒向下拖曳（或輕點畫面）搖響銅鈴。",
  bow: "點擊畫面或向下滑動，3D 鏡頭會向前傾 90 度深鞠躬。",
  clap: "左右浮現手掌光影，跟著節奏點擊拍手。",
  wish: "長按畫面 2 秒集氣許願，放開後自動完成最後一拜。",
};

interface PointerTrace {
  id: number;
  x: number;
  y: number;
  time: number;
  moved: boolean;
}

/**
 * 拜殿 3D 參拜（賽錢 → 搖鈴 → 二拜 → 二拍手 → 許願 → 一拜）。
 *
 * 全程共用同一個 Three.js 舞台：投幣是木框判定條節奏小遊戲，搖鈴、鞠躬、拍手與許願
 * 都在同一個 3D 場景中完成，不會切回 2D 卡片。出雲大社等例外神社沿用同一份變體資料
 * （二拜四拍手一拜），順序錯誤只提示重試、不扣永久進度。
 */
export default function SanpaiSequence({ shrineId, shrineName, onComplete }: SanpaiSequenceProps) {
  const { locale, t } = useI18n();
  const mobile = useMobileViewport();
  const variant = useMemo(() => getSanpaiVariant(shrineId), [shrineId]);
  const steps = useMemo(() => getSanpaiSteps(variant), [variant]);
  const clapPlan = useMemo(() => getSanpaiClapPlan(shrineId), [shrineId]);
  const exception = isSanpaiVariantException(shrineId);

  const [stepIndex, setStepIndex] = useState(0);
  const [taps, setTaps] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [rhythmView, setRhythmView] = useState<SanpaiRhythmState>(() => createSanpaiRhythmState());
  const [coinFlight, setCoinFlight] = useState<SanpaiCoinFlight | null>(null);
  const [bellRingKey, setBellRingKey] = useState(0);
  const [bowKey, setBowKey] = useState(0);
  const [clapBurst, setClapBurst] = useState<SanpaiClapBurst | null>(null);
  const [cheerKey, setCheerKey] = useState<number | null>(null);
  const [wishReady, setWishReady] = useState(false);

  const progressRef = useRef({ stepIndex: 0, taps: 0 });
  const rhythmRef = useRef<SanpaiRhythmState>(createSanpaiRhythmState());
  const cursorRef = useRef(0);
  const cursorElRef = useRef<HTMLSpanElement>(null);
  const pointerRef = useRef<PointerTrace | null>(null);
  const ropePullRef = useRef(0);
  const wishChargeRef = useRef(0);
  const wishReadyRef = useRef(false);
  const wishDoneRef = useRef(false);
  const chargeStartRef = useRef<number | null>(null);
  const chargeRafRef = useRef<number | null>(null);
  const wishRingRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const lastClapRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const current = steps[stepIndex];

  const schedule = useCallback((run: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((timer) => timer !== id);
      run();
    }, delay);
    timersRef.current.push(id);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  const paintCharge = useCallback((value: number) => {
    if (wishRingRef.current) {
      wishRingRef.current.style.setProperty("--charge", value.toFixed(3));
    }
  }, []);

  const stopChargeLoop = useCallback(() => {
    if (chargeRafRef.current !== null) {
      cancelAnimationFrame(chargeRafRef.current);
      chargeRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    primeShrineRecordings();
  }, []);

  useEffect(() => () => {
    clearTimers();
    stopChargeLoop();
  }, [clearTimers, stopChargeLoop]);

  const advance = useCallback(() => {
    const { stepIndex: index, taps: done } = progressRef.current;
    const step = steps[index];
    if (!step) return;
    setHint(null);
    const nextTaps = done + 1;
    if (nextTaps < step.count) {
      progressRef.current = { stepIndex: index, taps: nextTaps };
      setTaps(nextTaps);
      return;
    }
    const nextIndex = index + 1;
    progressRef.current = { stepIndex: Math.min(nextIndex, steps.length - 1), taps: 0 };
    setTaps(0);
    if (nextIndex >= steps.length) {
      setStepIndex(steps.length - 1);
      setFinished(true);
      playKarutaVictory();
      return;
    }
    setStepIndex(nextIndex);
  }, [steps]);

  // 投幣游標：以 DOM style 直接更新，避免每幀 re-render 整個 3D 舞台。
  useEffect(() => {
    if (finished || current?.action !== "coin") return;
    let raf = 0;
    const started = performance.now();
    const loop = (now: number) => {
      const cursor = rhythmCursorAt(now - started);
      cursorRef.current = cursor;
      if (cursorElRef.current) cursorElRef.current.style.bottom = `${(cursor * 100).toFixed(2)}%`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [finished, current?.action, stepIndex]);

  const attemptCoin = useCallback(() => {
    if (finished || busyRef.current || current?.action !== "coin") return;
    const result = resolveRhythmAttempt(rhythmRef.current, cursorRef.current);
    rhythmRef.current = result.state;
    setRhythmView(result.state);
    if (result.hit) {
      busyRef.current = true;
      playCoinDrop();
      navigator.vibrate?.(40);
      const now = performance.now();
      setCoinFlight({ key: now, result: "hit" });
      setCheerKey(now);
      setHint(null);
      schedule(() => {
        busyRef.current = false;
        advance();
      }, COIN_FLIGHT_MS);
      schedule(() => setCheerKey(null), 1500);
      return;
    }
    setMistakes((value) => value + 1);
    playKarutaMiss();
    setCoinFlight({ key: performance.now(), result: "miss" });
    setHint(result.widened ? t("惜しい！再瞄準一次（綠色區間已自動放寬）") : t("惜しい！再瞄準一次"));
  }, [advance, current?.action, finished, schedule]);

  const ringBell = useCallback(() => {
    if (finished || current?.action !== "bell") return;
    playSuzuBell();
    navigator.vibrate?.(35);
    setBellRingKey((key) => key + 1);
    schedule(() => advance(), BELL_RING_MS);
  }, [advance, current?.action, finished, schedule]);

  const playBow = useCallback(() => {
    setBowKey((key) => key + 1);
  }, []);

  const bowNow = useCallback(() => {
    if (finished || current?.action !== "bow") return;
    playUiClick();
    navigator.vibrate?.(20);
    playBow();
    schedule(() => advance(), BOW_MS);
  }, [advance, current?.action, finished, playBow, schedule]);

  const clapNow = useCallback(() => {
    if (finished || current?.action !== "clap") return;
    const now = performance.now();
    const gap = lastClapRef.current > 0 ? now - lastClapRef.current : Number.POSITIVE_INFINITY;
    if (clapPaceVerdict(gap, clapPlan) === "too-fast") {
      setHint(clapPlan.isAncientRite ? t("古禮的四拍手要一拍一拍清楚，再慢一點。") : t("節奏再慢一點，聽清楚再拍手。"));
      return;
    }
    lastClapRef.current = now;
    // 古禮拍手用木質瞬態音，四拍手時音量隨拍數略增，聽起來像真的在拜殿前拍手。
    playWoodClap(1 + progressRef.current.taps * 0.12);
    navigator.vibrate?.(18);
    setClapBurst({ key: now, count: progressRef.current.taps + 1 });
    advance();
  }, [advance, clapPlan, current?.action, finished]);

  const completeWish = useCallback(() => {
    progressRef.current = { stepIndex: steps.length - 1, taps: 0 };
    setStepIndex(steps.length - 1);
    setTaps(0);
    setFinished(true);
    playKarutaVictory();
  }, [steps.length]);

  const startWishCharge = useCallback(() => {
    if (finished || current?.action !== "wish" || wishReadyRef.current) return;
    chargeStartRef.current = performance.now();
    stopChargeLoop();
    const loop = (now: number) => {
      const started = chargeStartRef.current;
      if (started === null) return;
      const value = Math.min(1, (now - started) / WISH_CHARGE_MS);
      wishChargeRef.current = value;
      paintCharge(value);
      if (value >= 1) {
        wishReadyRef.current = true;
        setWishReady(true);
        playDangoChime();
        navigator.vibrate?.(30);
        chargeRafRef.current = null;
        return;
      }
      chargeRafRef.current = requestAnimationFrame(loop);
    };
    chargeRafRef.current = requestAnimationFrame(loop);
  }, [current?.action, finished, paintCharge, stopChargeLoop]);

  const releaseWishCharge = useCallback(() => {
    stopChargeLoop();
    chargeStartRef.current = null;
    if (finished || current?.action !== "wish" || wishDoneRef.current) return;
    if (!wishReadyRef.current) {
      wishChargeRef.current = 0;
      paintCharge(0);
      setHint(t("集氣還不夠，長按 2 秒把心願好好說完。"));
      return;
    }
    wishDoneRef.current = true;
    setHint(null);
    playUiClick();
    playBow();
    schedule(() => completeWish(), BOW_MS);
  }, [completeWish, current?.action, finished, paintCharge, playBow, schedule, stopChargeLoop]);

  const cancelWishCharge = useCallback(() => {
    stopChargeLoop();
    chargeStartRef.current = null;
    if (wishReadyRef.current) return;
    wishChargeRef.current = 0;
    paintCharge(0);
  }, [paintCharge, stopChargeLoop]);

  const skipCoin = useCallback(() => {
    if (finished || current?.action !== "coin") return;
    playIslandTap();
    advance();
  }, [advance, current?.action, finished]);

  const reset = useCallback(() => {
    clearTimers();
    stopChargeLoop();
    progressRef.current = { stepIndex: 0, taps: 0 };
    rhythmRef.current = createSanpaiRhythmState();
    wishReadyRef.current = false;
    wishDoneRef.current = false;
    chargeStartRef.current = null;
    wishChargeRef.current = 0;
    ropePullRef.current = 0;
    cursorRef.current = 0;
    busyRef.current = false;
    lastClapRef.current = 0;
    paintCharge(0);
    setRhythmView(createSanpaiRhythmState());
    setStepIndex(0);
    setTaps(0);
    setHint(null);
    setMistakes(0);
    setFinished(false);
    setCoinFlight(null);
    setBellRingKey(0);
    setBowKey(0);
    setClapBurst(null);
    setCheerKey(null);
    setWishReady(false);
  }, [clearTimers, paintCharge, stopChargeLoop]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (finished || !current) return;
    if (current.action === "wish") {
      event.currentTarget.setPointerCapture(event.pointerId);
      startWishCharge();
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      moved: false,
    };
    if (current.action === "bell") ropePullRef.current = 0;
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const deltaX = event.clientX - pointer.x;
    const deltaY = event.clientY - pointer.y;
    if (Math.hypot(deltaX, deltaY) > 8) pointer.moved = true;
    if (current?.action === "bell") {
      ropePullRef.current = Math.max(0, Math.min(1, deltaY / 150));
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (current?.action === "wish") {
      releaseWishCharge();
      return;
    }
    const pointer = pointerRef.current;
    if (!pointer) return;
    pointerRef.current = null;
    const deltaX = event.clientX - pointer.x;
    const deltaY = event.clientY - pointer.y;
    const duration = performance.now() - pointer.time;
    const downward = deltaY > 0 && Math.abs(deltaY) > Math.abs(deltaX);
    const tap = !pointer.moved && duration < 420;

    switch (current?.action) {
      case "bell":
        ropePullRef.current = 0;
        if ((downward && deltaY > BELL_DRAG_THRESHOLD) || tap) ringBell();
        break;
      case "bow":
        if ((downward && deltaY > 40) || tap) bowNow();
        break;
      case "clap":
        if (duration < 520) clapNow();
        break;
      case "coin":
        if (tap) attemptCoin();
        break;
      default:
        break;
    }
  };

  const handlePointerCancel = () => {
    pointerRef.current = null;
    ropePullRef.current = 0;
    if (current?.action === "wish") cancelWishCharge();
  };

  const handleWishKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    startWishCharge();
  };

  const handleWishKeyUp = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    releaseWishCharge();
  };

  if (finished) {
    return <section className="shrine-ritual-panel sanpai-panel is-finished" aria-label={t("參拜完成")}>
      <div className="shrine-ritual-visual">
        <div className="shrine-ritual-done" role="status">
          <strong>{t("🙏 參拜完成")}</strong>
          <p>{t("{shrine}・{summary}。剛剛的賽錢箱投幣、搖鈴、鞠躬與拍手都在同一個 3D 拜殿完成。", {
            shrine: shrineName,
            summary: t(variant.summaryZh),
          })}</p>
          <p>{mistakes > 0 ? t("過程中修正了 {count} 次動作，沒有扣任何進度。", { count: mistakes }) : t("動作非常順暢。")}</p>
          <p className="shrine-ritual-note">{t("社務所已收到你的參拜，接下來可以領取這座神社的遊戲原創御朱印。")}</p>
        </div>
      </div>
      <div className="shrine-ritual-controls">
        <div className="shrine-ritual-cta">
          <button type="button" className="shrine-primary-button shrine-cta-button" onClick={onComplete}>{t("完成參拜 🎉")}</button>
          <button type="button" className="shrine-ghost-button" onClick={reset}>{t("再練習一次")}</button>
        </div>
      </div>
    </section>;
  }

  const zone = rhythmZoneBounds(rhythmView.half);
  const coinLocked = busyRef.current;

  return <section className="shrine-ritual-panel sanpai-panel" aria-label={t("3D 拜殿參拜")}>
    <div className="shrine-ritual-visual">
      <header className="shrine-ritual-head">
        <p className="eyebrow">SANPAI 3D · 参拝</p>
        <h3><span lang="ja" className="font-jp">{shrineName}</span>・{t(variant.summaryZh)}</h3>
        <p className="shrine-ritual-copy">
          {t("在同一個 3D 拜殿完成賽錢、搖鈴、鞠躬、拍手與許願；這是一般神社常見流程的練習，實際作法請依現場公告。")}
        </p>
      </header>

      {clapPlan.isAncientRite && <div className="sanpai-ancient-card" role="note">
        <p className="sanpai-ancient-title"><span lang="ja" className="font-jp">{clapPlan.chantJa}</span>・{t("出雲古禮")}</p>
        <p className="sanpai-ancient-body" lang="ja">{clapPlan.ancientNoteJa}</p>
        <p className="sanpai-ancient-body is-zh">{locale === "en" ? t(clapPlan.ancientNoteZh ?? "") : clapPlan.ancientNoteZh}</p>
      </div>}

      {exception && !clapPlan.isAncientRite && <p className="shrine-exception-note" role="note">
        {t("{applies}例外：{note}", { applies: t(variant.appliesToZh), note: t(variant.noteZh) })}
      </p>}

      <div
        className="sanpai-stage touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <Sanpai3DStage
          mobile={mobile}
          action={current?.action ?? "coin"}
          coinFlight={coinFlight}
          bellRingKey={bellRingKey}
          bowKey={bowKey}
          clapBurst={clapBurst}
          ropePullRef={ropePullRef}
          wishChargeRef={wishChargeRef}
        />

        {current && <div className="sanpai-hud">
          <p className="sanpai-hud-step"><span lang="ja" className="font-jp">{current.titleJa}</span>・{t(current.titleZh)}</p>
          <p className="sanpai-hud-instruction">{t(current.instructionZh)}</p>
          {current.count > 1 && <p className="sanpai-hud-counter">
            {t("節拍")} <b>{taps}</b> / {current.count}
            {current.action === "clap" && <span className="sanpai-hud-beat" aria-hidden="true"> ♪</span>}
          </p>}
          {current.action === "clap" && <div className="sanpai-clap-dots" aria-label={t("拍手進度 {taps} / {count}", { taps, count: clapPlan.clapCount })}>
            {Array.from({ length: clapPlan.clapCount }, (_, index) => <span
              key={`clap-dot-${index}`}
              className={index < taps ? "is-hit" : ""}
            />)}
            {clapPlan.isAncientRite && <small lang="ja" className="font-jp">四拍手</small>}
          </div>}
        </div>}

        {current?.action === "coin" && <div className="sanpai-rhythm" aria-label={t("賽錢節奏判定條")}>
          <div className="sanpai-rhythm-frame">
            <span
              className="sanpai-rhythm-zone"
              style={{ bottom: `${zone.from * 100}%`, height: `${(zone.to - zone.from) * 100}%` }}
            />
            <span ref={cursorElRef} className="sanpai-rhythm-cursor" />
          </div>
          <button
            type="button"
            className={`sanpai-rhythm-button${locale === "en" ? " is-en" : ""}`}
            onPointerDown={(event) => {
              event.stopPropagation();
              attemptCoin();
            }}
            disabled={coinLocked}
          >
            {coinLocked ? t("投幣中…") : t("投入")}
          </button>
        </div>}

        {cheerKey !== null && <p key={cheerKey} className="sanpai-calligraphy font-jp" lang="ja" aria-live="polite">
          ご縁がありますように！
        </p>}

        {current?.action === "wish" && <div ref={wishRingRef} className="sanpai-wish" aria-hidden="true">
          <span className="sanpai-wish-label">{wishReady ? t("放開完成最後一拜") : t("長按 2 秒集氣許願")}</span>
        </div>}

        {current && <p className="sanpai-gesture">{t(GESTURE_HINTS[current.action])}</p>}
      </div>
    </div>

    <div className="shrine-ritual-controls">
      <ol className="shrine-sanpai-progress" aria-label={t("參拜步驟")}>
        {steps.map((step, index) => <li
          key={step.key}
          className={`${index < stepIndex ? "is-done" : ""} ${index === stepIndex ? "is-current" : ""}`}
        >
          <span>{index < stepIndex ? "✓" : index + 1}</span>
          <strong>{t(step.titleZh)}</strong>
        </li>)}
      </ol>

      {hint
        ? <p className="shrine-npc-hint" role="status">💬 {hint}</p>
        : <p className="shrine-npc-hint is-quiet">💬 {t("{npc}：動作都在同一個 3D 舞台上完成，慢一點也沒關係。", { npc: t(SHRINE_NPC_NAME_ZH) })}</p>}

      <div className="sanpai-controls" role="group" aria-label={t("參拜動作")}>
        {current?.action === "coin" && <>
          <button type="button" className="shrine-primary-button" onClick={attemptCoin} disabled={coinLocked}>
            🪙 {locale === "en" ? t("投入五円") : <>{t("投入")}<span lang="ja" className="font-jp">五円（ご縁）</span></>}
          </button>
          <button type="button" className="shrine-ghost-button" onClick={skipCoin} disabled={coinLocked}>
            {t("不投錢，直接繼續")}
          </button>
        </>}
        {current?.action === "bell" && <button type="button" className="shrine-primary-button" onClick={ringBell}>
          🔔 {t("搖鈴")}
        </button>}
        {current?.action === "bow" && <button type="button" className="shrine-primary-button" onClick={bowNow}>
          🙇 {t(SANPAI_ACTION_LABELS.bow.zh)}
        </button>}
        {current?.action === "clap" && <button type="button" className="shrine-primary-button" onClick={clapNow}>
          {t(SANPAI_ACTION_LABELS.clap.zh)} {taps + 1} / {clapPlan.clapCount}
        </button>}
        {current?.action === "wish" && <button
          type="button"
          className={`shrine-primary-button sanpai-wish-button ${wishReady ? "is-ready" : ""}`}
          onPointerDown={(event) => {
            event.stopPropagation();
            event.currentTarget.setPointerCapture(event.pointerId);
            startWishCharge();
          }}
          onPointerUp={(event) => {
            event.stopPropagation();
            releaseWishCharge();
          }}
          onPointerCancel={cancelWishCharge}
          onKeyDown={handleWishKeyDown}
          onKeyUp={handleWishKeyUp}
        >
          🙏 {t("長按 2 秒集氣許願")}
        </button>}
      </div>

      <p className="shrine-ritual-note">
        {t(clapPlan.guideZh)} {t(variant.noteZh)}
        {rhythmView.widenCount > 0 && ` ${t("判定區已自動放寬 {count} 次，祝你投出好緣分。", { count: rhythmView.widenCount })}`}
      </p>
    </div>
  </section>;
}
