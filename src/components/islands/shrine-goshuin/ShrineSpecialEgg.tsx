"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GameIcon } from "@/components/ui/GameIcons";
import type { ShrineCultureItem } from "@/features/culture/types";
import {
  playDangoChime,
  playForestBirds,
  playGravelCrunch,
  playIslandTap,
  playKarutaHit,
  playKarutaMiss,
  playSuzuBell,
  playUiClick,
  playWaterPour,
} from "@/utils/soundEffects";
import { getSanpaiClapPlan } from "@/features/culture/shrine/sanpaiRhythm";

export interface ShrineSpecialEggProps {
  shrine: ShrineCultureItem;
  completed: boolean;
  onComplete: () => void;
  onClose?: () => void;
  onOpenOmikuji?: () => void;
  onOpenEma?: () => void;
  onOpenShamusho?: () => void;
  /** inline 模式嵌在參拜流程中，不顯示 Modal 外框與關閉鈕。 */
  variant?: "modal" | "inline";
}

interface EggStepProps {
  shrine: ShrineCultureItem;
  finished: boolean;
  onFinish: () => void;
  onOpenOmikuji?: () => void;
  onOpenEma?: () => void;
}

function LiftStoneEgg({ finished, onFinish }: EggStepProps) {
  const [charge, setCharge] = useState(0);
  const [result, setResult] = useState<"light" | "heavy" | null>(null);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stop, [stop]);

  const start = () => {
    if (finished || result) return;
    startRef.current = performance.now();
    stop();
    const loop = (now: number) => {
      if (startRef.current === null) return;
      const value = Math.min(1.6, (now - startRef.current) / 1000);
      setCharge(value);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const release = () => {
    stop();
    if (startRef.current === null || result || finished) return;
    startRef.current = null;
    const verdict = charge >= 0.6 && charge <= 1.15 ? "light" : "heavy";
    setResult(verdict);
    if (verdict === "light") {
      playDangoChime();
      navigator.vibrate?.(30);
    } else {
      playKarutaMiss();
    }
    onFinish();
  };

  return <div className="shrine-egg-stage is-stone">
    <div className={`shrine-egg-stone ${result ?? ""}`} aria-hidden="true">
      <span className="shrine-egg-stone-base" />
      <span className="shrine-egg-stone-orb" style={{ transform: `translateY(${-charge * 26}px)` }} />
    </div>
    <p className="shrine-egg-meter-label">按住不放舉起寶珠，感受它的重量</p>
    <div className="shrine-egg-meter" aria-hidden="true">
      <span style={{ width: `${Math.min(100, (charge / 1.6) * 100)}%` }} />
      <i className="shrine-egg-meter-sweet" />
    </div>
    <button
      type="button"
      className="shrine-primary-button"
      disabled={finished || Boolean(result)}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        playUiClick();
        start();
      }}
      onPointerUp={release}
      onPointerCancel={() => { stop(); setCharge(0); }}
      onPointerLeave={() => { if (rafRef.current !== null) { stop(); setCharge(0); } }}
    >
      {result ? (result === "light" ? "比想像中輕！" : "比想像中重…") : "按住舉起おもかる石"}
    </button>
    {result && <p className="shrine-egg-result" role="status">
      {result === "light"
        ? "輕輕鬆鬆就舉起來了，願望看來很有機會實現。"
        : "感覺沉甸甸的，代表心願還需要一點時間與努力。"}
    </p>}
  </div>;
}

function WaterFortuneEgg({ finished, onFinish }: EggStepProps) {
  const [phase, setPhase] = useState<"idle" | "soaking" | "revealed">(finished ? "revealed" : "idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const soak = () => {
    if (finished || phase !== "idle") return;
    playWaterPour();
    setPhase("soaking");
    timerRef.current = window.setTimeout(() => {
      setPhase("revealed");
      playDangoChime();
      onFinish();
    }, 1500);
  };

  return <div className="shrine-egg-stage is-water">
    <div className={`shrine-egg-paper ${phase}`} aria-hidden="true">
      <span className="shrine-egg-paper-sheet">
        <b style={{ animationDelay: "0.1s" }}>大</b>
        <b style={{ animationDelay: "0.35s" }}>吉</b>
        <b style={{ animationDelay: "0.6s" }}>縁</b>
        <b style={{ animationDelay: "0.85s" }}>結</b>
        <b style={{ animationDelay: "1.1s" }}>び</b>
      </span>
      <span className="shrine-egg-paper-wave" />
    </div>
    <p className="shrine-egg-meter-label">把空白和紙浸進御手洗川的清水</p>
    <button type="button" className="shrine-primary-button" onClick={soak} disabled={finished || phase !== "idle"}>
      {phase === "idle" ? "浸入御手洗川" : phase === "soaking" ? "字跡正在浮現…" : "運勢已浮現"}
    </button>
    {phase === "revealed" && <p className="shrine-egg-result" role="status">
      水面上浮現「大吉・縁結び」，把好緣分記在心裡就好。
    </p>}
  </div>;
}

function ShakeOmikujiEgg({ finished, onFinish, onOpenOmikuji }: EggStepProps) {
  const [shakes, setShakes] = useState(0);
  const [shaking, setShaking] = useState(false);
  const timerRef = useRef<number | null>(null);
  const target = 5;

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const shake = () => {
    if (finished && shakes >= target) return;
    playIslandTap();
    navigator.vibrate?.(16);
    setShaking(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setShaking(false), 220);
    setShakes((value) => {
      const next = Math.min(target, value + 1);
      if (next >= target && value < target) {
        playKarutaHit(target);
        onFinish();
      }
      return next;
    });
  };

  return <div className="shrine-egg-stage is-omikuji">
    <div className={`shrine-egg-hex-tube ${shaking ? "is-shaking" : ""}`} aria-hidden="true">
      <span className="shrine-egg-hex-stick" />
      <span className="shrine-egg-hex-stick" />
      <span className="shrine-egg-hex-stick" />
    </div>
    <p className="shrine-egg-meter-label">連續搖動六角木籤筒 {target} 次</p>
    <div className="shrine-egg-dots" aria-label={`搖動進度 ${shakes} / ${target}`}>
      {Array.from({ length: target }, (_, index) => <span key={`shake-dot-${index}`} className={index < shakes ? "is-hit" : ""} />)}
    </div>
    <div className="shrine-egg-actions">
      <button type="button" className="shrine-primary-button" onClick={shake} disabled={shakes >= target}>
        {shakes >= target ? "籤筒已搖勻" : "搖動籤筒"}
      </button>
      {shakes >= target && <button type="button" className="shrine-ghost-button" onClick={onOpenOmikuji}>
        打開御神籤所抽籤
      </button>}
    </div>
  </div>;
}

function TieRibbonEgg({ finished, onFinish }: EggStepProps) {
  const [color, setColor] = useState<"sakura" | "rose" | "peach">("sakura");
  const [tied, setTied] = useState(finished ? 1 : 0);
  const [message, setMessage] = useState<string | null>(null);
  const palette = {
    sakura: "#f2a6bd",
    rose: "#d9648a",
    peach: "#f6c1a8",
  } as const;

  const tie = () => {
    if (tied >= 3) return;
    playSuzuBell();
    navigator.vibrate?.(24);
    const next = tied + 1;
    setTied(next);
    setMessage("花帶已繫上，願望隨風輕輕擺動。");
    if (next === 1 && !finished) onFinish();
  };

  return <div className="shrine-egg-stage is-ribbon">
    <div className="shrine-egg-rail" aria-hidden="true">
      <span className="shrine-egg-rail-bar" />
      {Array.from({ length: 3 }, (_, index) => <span
        key={`tied-ribbon-${index}`}
        className={`shrine-egg-ribbon ${index < tied ? "is-tied" : ""}`}
        style={{ background: index < tied ? palette[color] : "transparent" }}
      />)}
    </div>
    <div className="shrine-egg-swatches" role="group" aria-label="花帶顏色">
      {(Object.keys(palette) as Array<keyof typeof palette>).map((key) => <button
        key={key}
        type="button"
        className={`shrine-egg-swatch ${color === key ? "is-active" : ""}`}
        style={{ background: palette[key] }}
        aria-label={`花帶顏色 ${key}`}
        onClick={() => { setColor(key); playUiClick(); }}
      />)}
    </div>
    <button type="button" className="shrine-primary-button" onClick={tie} disabled={tied >= 3}>
      {tied >= 3 ? "花帶已繫滿" : "繫上結緣花帶"}
    </button>
    {message && <p className="shrine-egg-result" role="status">{message}</p>}
  </div>;
}

function ClimbViewEgg({ finished, onFinish, onOpenEma }: EggStepProps) {
  const [phase, setPhase] = useState<"idle" | "climbing" | "view">(finished ? "view" : "idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const climb = () => {
    if (phase !== "idle") return;
    playIslandTap();
    setPhase("climbing");
    timerRef.current = window.setTimeout(() => {
      setPhase("view");
      playDangoChime();
      onFinish();
    }, 1300);
  };

  return <div className="shrine-egg-stage is-view">
    <div className={`shrine-egg-view ${phase}`} aria-hidden="true">
      <span className="shrine-egg-view-sky" />
      <span className="shrine-egg-view-path" />
      <span className="shrine-egg-view-torii" />
      <span className="shrine-egg-view-hall" />
      <span className="shrine-egg-view-caption">鎌倉・段葛參道</span>
    </div>
    <p className="shrine-egg-meter-label">登上大石段頂端，回望筆直的段葛參道</p>
    <div className="shrine-egg-actions">
      <button type="button" className="shrine-primary-button" onClick={climb} disabled={phase !== "idle"}>
        {phase === "idle" ? "登上大石段" : phase === "climbing" ? "一步步往上走…" : "俯瞰完成"}
      </button>
      {phase === "view" && <button type="button" className="shrine-ghost-button" onClick={onOpenEma}>
        前往繪馬掛所
      </button>}
    </div>
  </div>;
}

function FourClapEgg({ shrine, finished, onFinish }: EggStepProps) {
  const plan = getSanpaiClapPlan(shrine.id);
  const [claps, setClaps] = useState(finished ? plan.clapCount : 0);
  const [hint, setHint] = useState<string | null>(null);
  const lastRef = useRef(0);

  const clap = () => {
    if (claps >= plan.clapCount) return;
    const now = performance.now();
    const gap = lastRef.current > 0 ? now - lastRef.current : Number.POSITIVE_INFINITY;
    if (gap < plan.minGapMs) {
      playKarutaMiss();
      setHint("古禮一拍一拍要清楚，再慢一點。");
      return;
    }
    lastRef.current = now;
    playKarutaHit(claps + 1);
    navigator.vibrate?.(20);
    const next = claps + 1;
    setClaps(next);
    setHint(null);
    if (next >= plan.clapCount) {
      playSuzuBell();
      onFinish();
    }
  };

  return <div className="shrine-egg-stage is-clap">
    <p className="shrine-egg-chant" lang="ja">{plan.chantJa}</p>
    <div className="shrine-egg-dots" aria-label={`拍手進度 ${claps} / ${plan.clapCount}`}>
      {Array.from({ length: plan.clapCount }, (_, index) => <span key={`clap-egg-dot-${index}`} className={index < claps ? "is-hit" : ""} />)}
    </div>
    <div className="shrine-egg-hands" aria-hidden="true">
      <span className={claps % 2 === 0 ? "is-open" : ""} />
      <span className={claps % 2 === 0 ? "is-open" : ""} />
    </div>
    <button type="button" className="shrine-primary-button" onClick={clap} disabled={claps >= plan.clapCount}>
      {claps >= plan.clapCount ? "四拍手完成" : `第 ${claps + 1} 次拍手`}
    </button>
    {hint && <p className="shrine-egg-hint" role="status">{hint}</p>}
  </div>;
}

function GravelListenEgg({ finished, onFinish }: EggStepProps) {
  const [listened, setListened] = useState<Record<string, boolean>>(finished
    ? { gravel: true, birds: true, quiet: true }
    : {});
  const done = Object.keys(listened).length >= 3;

  const listen = (key: "gravel" | "birds" | "quiet") => {
    if (key === "gravel") playGravelCrunch();
    if (key === "birds") playForestBirds();
    if (key === "quiet") playSuzuBell();
    navigator.vibrate?.(14);
    setListened((value) => {
      const next = { ...value, [key]: true };
      if (Object.keys(next).length >= 3 && !finished) onFinish();
      return next;
    });
  };

  const items: Array<{ key: "gravel" | "birds" | "quiet"; label: string; description: string }> = [
    { key: "gravel", label: "踩踏玉砂利", description: "沙沙作響的白石腳步聲" },
    { key: "birds", label: "聆聽杉林鳥鳴", description: "古杉林間短促的鳥啼" },
    { key: "quiet", label: "靜心一禮", description: "把呼吸放慢，聽風穿過樹梢" },
  ];

  return <div className="shrine-egg-stage is-gravel">
    <div className="shrine-egg-gravel-bed" aria-hidden="true">
      {Array.from({ length: 14 }, (_, index) => <span key={`gravel-dot-${index}`} style={{ left: `${(index * 37) % 92}%`, top: `${(index * 23) % 70}%` }} />)}
    </div>
    <ul className="shrine-egg-listen">
      {items.map((item) => <li key={item.key}>
        <button type="button" className={`shrine-egg-listen-button ${listened[item.key] ? "is-done" : ""}`} onClick={() => listen(item.key)}>
          <GameIcon name={item.key === "birds" ? "music" : item.key === "quiet" ? "bell" : "footprints"} size={16} />
          <span>
            <strong>{item.label}</strong>
            <small>{item.description}</small>
          </span>
        </button>
      </li>)}
    </ul>
    <p className="shrine-egg-meter-label">{done ? "三種聲音都聽完了，心也安靜下來。" : "依序體驗三種境內聲音"}</p>
  </div>;
}

function PhotoSpotEgg({ finished, onFinish }: EggStepProps) {
  const [phase, setPhase] = useState<"idle" | "flash" | "captured">(finished ? "captured" : "idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const shoot = () => {
    if (phase !== "idle") return;
    playUiClick();
    setPhase("flash");
    timerRef.current = window.setTimeout(() => {
      setPhase("captured");
      playDangoChime();
      onFinish();
    }, 720);
  };

  return <div className="shrine-egg-stage is-photo">
    <div className={`shrine-egg-photo ${phase}`} aria-hidden="true">
      <span className="shrine-egg-photo-sun" />
      <span className="shrine-egg-photo-sea" />
      <span className="shrine-egg-photo-torii" />
      <span className="shrine-egg-photo-stage" />
      <span className="shrine-egg-photo-frame" />
      <span className="shrine-egg-photo-flash" />
    </div>
    <p className="shrine-egg-meter-label">切換夕陽滿潮鏡頭，讓角色與海上大鳥居同框</p>
    <button type="button" className="shrine-primary-button" onClick={shoot} disabled={phase !== "idle"}>
      {phase === "idle" ? "按下快門" : phase === "flash" ? "喀嚓！" : "紀念照已收藏"}
    </button>
    {phase === "captured" && <p className="shrine-egg-result" role="status">
      夕陽把朱紅鳥居染成金色，這張海上大鳥居紀念照已記在參拜回憶裡。
    </p>}
  </div>;
}

function EggInteraction(props: EggStepProps) {
  switch (props.shrine.scene.specialEgg.kind) {
    case "lift-stone": return <LiftStoneEgg {...props} />;
    case "water-fortune": return <WaterFortuneEgg {...props} />;
    case "shake-omikuji": return <ShakeOmikujiEgg {...props} />;
    case "tie-ribbon": return <TieRibbonEgg {...props} />;
    case "climb-view": return <ClimbViewEgg {...props} />;
    case "four-clap": return <FourClapEgg {...props} />;
    case "gravel-listen": return <GravelListenEgg {...props} />;
    case "photo-spot": return <PhotoSpotEgg {...props} />;
    default: return null;
  }
}

/**
 * 八社專屬文化彩蛋。
 *
 * 依 shrine.scene.specialEgg.kind 切換互動（輕重石、水占卜、六角籤筒、結緣花帶、
 * 大石段俯瞰、四拍手古禮、玉砂利音效、海上鳥居打卡），完成後顯示日語文化小知識，
 * 並由外層寫入 CultureProgress.completedShrineEggIds。
 */
export default function ShrineSpecialEgg({
  shrine,
  completed,
  onComplete,
  onClose,
  onOpenOmikuji,
  onOpenEma,
  onOpenShamusho,
  variant = "modal",
}: ShrineSpecialEggProps) {
  const egg = shrine.scene.specialEgg;
  const [finished, setFinished] = useState(completed);

  useEffect(() => {
    setFinished(completed);
  }, [completed, shrine.id]);

  useEffect(() => {
    if (variant !== "modal" || !onClose) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, variant]);

  const finish = () => {
    if (finished) return;
    setFinished(true);
    onComplete();
  };

  const content = <div className="shrine-egg-shell">
    <header className="shrine-egg-head">
      <p className="eyebrow">SPECIAL EGG · 境内の彩り</p>
      <h2 id="shrine-egg-title">
        <span lang="ja" className="font-jp">{egg.nameJa}</span>
        <small>{egg.nameZh}</small>
      </h2>
      <p className="shrine-egg-lead">{egg.actionLabelZh}</p>
      <p className="shrine-egg-shrine"><span lang="ja" className="font-jp">{shrine.nameJa}</span>・{shrine.locationZh}</p>
    </header>

    <EggInteraction
      shrine={shrine}
      finished={finished}
      onFinish={finish}
      onOpenOmikuji={onOpenOmikuji}
      onOpenEma={onOpenEma}
    />

    <div className={`shrine-egg-trivia ${finished ? "is-revealed" : ""}`} role="status">
      <p className="shrine-egg-trivia-label">日語文化小知識</p>
      <p className="shrine-egg-trivia-ja" lang="ja">{egg.triviaJa}</p>
      <p className="shrine-egg-trivia-zh">{egg.triviaZh}</p>
    </div>

    <div className="shrine-egg-actions">
      {finished && onOpenShamusho && <button type="button" className="shrine-primary-button" onClick={onOpenShamusho}>
        前往社務所領御朱印
      </button>}
      {finished && !onOpenShamusho && variant === "modal" && onClose && <button type="button" className="shrine-primary-button" onClick={onClose}>
        完成，回到參道
      </button>}
      {variant === "modal" && onClose && <button type="button" className="shrine-ghost-button" onClick={onClose}>關閉</button>}
    </div>
    <p className="shrine-egg-note">彩蛋為遊戲原創互動示意，文化說明僅供學習參考。</p>
  </div>;

  if (variant === "inline") return <section className="shrine-egg-inline" aria-label="專屬文化彩蛋">{content}</section>;

  return <div className="daily-modal-backdrop shrine-egg-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal shrine-egg-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shrine-egg-title"
      onClick={(event) => event.stopPropagation()}
    >
      {onClose && <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉彩蛋">×</button>}
      {content}
    </section>
  </div>;
}
