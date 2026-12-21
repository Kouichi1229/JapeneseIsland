"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ShrineCultureItem } from "@/features/culture/types";
import { playDangoChime, playIslandTap } from "@/utils/soundEffects";
import { CineCamera } from "./eggCamera";
import { DoneBadge, EggCanvas, EggLights, FloatingTag, Ground } from "./eggStage";
import { StoneLanternOrb } from "./models/props";

export default function LiftStoneEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [phase, setPhase] = useState<"idle" | "lifting" | "done">(finished ? "done" : "idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const lift = useCallback(() => {
    if (phase !== "idle") return;
    playIslandTap();
    navigator.vibrate?.(18);
    setPhase("lifting");
    timerRef.current = window.setTimeout(() => {
      setPhase("done");
      playDangoChime();
      onFinish();
    }, 1100);
  }, [onFinish, phase]);

  return <>
    <EggCanvas camera={{ position: [3.4, 2.6, 4.4], fov: 44 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[3.6, 2.9, 4.8]} to={[2.1, 2.15, 3.2]} lookAt={[0, 1.95, 0]} duration={1.9} />
      <Ground color="#cbbfa8" />
      <StoneLanternOrb phase={phase} onLift={lift} />
      <FloatingTag position={[1.75, 2.55, 0]}>おもかる石</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "點擊 3D 石燈籠上的寶珠，把它舉起來" : phase === "lifting" ? "寶珠正被舉起、發出暖光…" : "思ったより軽い！願いが叶いそうです。"}</p>
      <div className="shrine-egg-hud-actions">
        {phase === "done"
          ? <DoneBadge>比想像中輕！おもかる石已舉起</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={lift} disabled={phase !== "idle"}>
            {phase === "idle" ? "舉起おもかる石寶珠" : "舉起中…"}
          </button>}
      </div>
    </div>
  </>;
}
